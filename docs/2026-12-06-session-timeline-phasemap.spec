# docs/2026-12-06-session-timeline-phasemap.spec
# The bottom-up timeline of the session of 2026-12-05 to 2026-12-06 (releases 0.60.736 to 0.60.743): each step a phase, each standing on the
# ones below it (depends_on), each its own .phase node (phase-specs.cjs writes <owner>/phases/<map-id>/<phase>.phase). Read from TL1 up.
# His words verbatim; what was done; what is open. The phases that do the work live in their own maps (named in each phase's map_of); this
# map is the record of the order, so every session can see what each step was built on.
origin:
  date: 2026-12-06
  james: '"can you make a full timeline of what we talked about i feel like we need that for every phase we have. like a bottom up timeline. also each phase should be its own .phase node."'
status: OPEN — one timeline map per session from now; TL19 onwards is open work.
decisions:
  TL_D1: "A timeline is a phase map, not a separate format (§8.6 reuse before build; §3.3 map before build): its phases are the session's steps, depends_on is the bottom-up order, and phase-specs.cjs makes each a .phase node."
phases:
  TL1_the_adversarial_system_in_copilot:
    status: MAPPED 2026-12-05 — not built
    depends_on: []
    files: [raid/copilot/server.js]
    does: >
      His: "anything without a source. low confidence. gaps. like it keeps making shit up. ... copilot should always present evidence. ... a
      database as working memory and the compartment as a workarea". Mapped: evidence, confidence, gaps. Stands on the database-as-working-memory
      law (CLAUDE.md, 2026-12-02) and UD4 the question table.

  TL2_copilot_a_module_of_raid:
    status: DONE 0.60.736
    depends_on: [TL1_the_adversarial_system_in_copilot]
    files: [raid/raid.cos]
    does: >
      His: "move it to an module to raid. don't couple it." · "luke a subprocess" · "inference should be in the supervisor. raid is the
      reasoning." Done: inference/copilot moved to raid/copilot by the refactor tool (577 renames, 163 path edits); declared in raid/raid.cos as
      RAID's subprocess (:3750). PC25 expanded.

  TL3_the_chat_tunnel_and_the_models:
    status: DONE 0.60.737, 0.60.738 — the recall blocking Cortex about 110 s is open
    depends_on: [TL2_copilot_a_module_of_raid]
    files: [raid/copilot/server.js]
    does: >
      His: "i need copilot working for the chat tunnel end point and the models working" · "make sure the tunnel connects". Done: the tunnel up,
      the chat answers (about 3 min); inference puts other engines to sleep before waking one (PG4: one model on the 4 GB card).

  TL4_the_drawbridge_and_gaps_mapped:
    status: MAPPED 2026-12-05
    depends_on: [TL3_the_chat_tunnel_and_the_models]
    files: [emerge/kinds/drawbridge.eg]
    does: >
      His: "crf-cie-eg becomes the drawbridge inside the core" · gap types "System wide." Done: CS12, UD4 and EGX Phase 11L expanded with his words.

  TL5_stop_agreeing:
    status: KEPT as a rule 2026-12-05
    depends_on: [TL4_the_drawbridge_and_gaps_mapped]
    files: []
    does: >
      His: "Stop agreeing with me. You're not good at systems thinking and you making the overwhelm worse." Kept: critique, and narrow to one
      thread that runs end to end.

  TL6_the_whole_system_run_the_orchestrator_removed:
    status: DONE 0.60.739 — versionium does not answer (35 GB), open
    depends_on: [TL5_stop_agreeing]
    files: [cos/nexus.config.json]
    does: >
      His: "Okay try to run the whole system. It used to all run. It's fragmented." · "Remove the orchastestor." · "Guardian should not be a
      system it should be an engine inside the model server." Done: 10 of 11 systems up through COS; the orchestrator's declaration archived; its
      port table moved to cos/nexus.config.json; Guardian into inference mapped (PC18a). Found: Cortex's memory opened directly by 5 systems.

  TL7_is_the_pipeline_running:
    status: FOUND 2026-12-05 — no run since 12-04
    depends_on: [TL6_the_whole_system_run_the_orchestrator_removed]
    files: [raid/automation/engine.js]
    does: >
      His: "Is the pipeline running? Raid is the orchestrator." Found: the last three runs failed (RQ2 waits on RQ1; RAID move 1 left 92 lines for a
      person; CA11 named a phase not in its map). The engine's code is in raid/automation but runs in COS's process.

  TL8_unneeded_systems_stopped:
    status: DONE 2026-12-05
    depends_on: [TL7_is_the_pipeline_running]
    files: [cos/nexus.config.json]
    does: >
      His: "now shut down each system that we don't need". Done: architect, clear-glass, diagnostic, emerge, guardian, loom stopped through COS.

  TL9_the_pipeline_s_purpose:
    status: FOUND 2026-12-05
    depends_on: [TL7_is_the_pipeline_running]
    files: [raid/idearium/pipelines/his-request.pipeline]
    does: >
      His: "pipelines are meant to be steps in each step of the pipeline ... something copilot can run a contract through" · "the pipeline is for
      breaking everything down into achievable steps for any slm". Found: RQ2's pipeline was a workflow with retries bolted on; the His request
      pipeline is the one built for his words.

  TL10_missing_work_brought_in:
    status: DONE 0.60.740 (EGX d882330)
    depends_on: [TL8_unneeded_systems_stopped]
    files: [emerge/kinds/drawbridge.eg, emerge/kinds/hook.eg, clear-glass/src/main/nexus-system-uri.js]
    does: >
      His: "theres been work that nexus is missing from another session" · "Yes, commit and merge". Done: EGX L-086 to L-094 committed; into
      Nexus the drawbridge layer, his notebook pages 17-20, Clear Glass nexus:// through RAID. emerge.exe rebuilt to its fixed point; drawbridge 9/9.

  TL11_what_crf_cie_eg_is:
    status: MAPPED 2026-12-06 (AD15 expanded)
    depends_on: [TL10_missing_work_brought_in]
    files: [emerge/emerge/spec/emerge.adaptive.spec]
    does: >
      His: "crf-cie-eg is a constraint relational field, component registry, interaction contract and event gate/ledger." · "its the replacement to
      utf-16" · "integrate the contrained relational field (warp 2 and rfr2 and cfr into the encoder) then it could track the entire process of its
      lineage." Found: crf.eg holds the field and the gate/ledger; the registry and the contract are outside it.

  TL12_the_lineage_of_a_build:
    status: DONE 0.60.741 — AD15c (each passing build a lesson) mapped, not built
    depends_on: [TL11_what_crf_cie_eg_is, TL10_missing_work_brought_in]
    files: [emerge/emerge/lang/native/lineage.eg, emerge/emerge/lang/native/emerge.eg, emerge/emerge/lang/native/test/lineage.test.eg]
    does: >
      His: "I just mean when it compiles. Like it's a lineage of its build." · "Do it. Expand it. And enforce through the compiler. Agnostic. Then
      each compiler passing can be a lesson fed into the model". Done: every compile writes <out>.lineage (a CRF-CIE-EG ledger) before the program,
      or fails; 5/5 tests; the compiler at its fixed point.

  TL13_kinds_are_fields_specs_on_creation:
    status: DONE 0.60.742
    depends_on: [TL12_the_lineage_of_a_build]
    files: [emerge/kinds/compartment.eg, emerge/emerge/spec/crf-cie-eg.spec]
    does: >
      His: "kinds should be fields also" · "specs should always be build on first creation. and updated each change." Done: 18 kinds' 29
      declarations open with field; MOD-LINEAGE specced.

  TL14_the_move_to_d_nexus:
    status: STARTED 2026-12-06 — the data copy cut off; his clicks in the COS app (Stop, Unlink, Link folder) still to come; nothing deleted
    depends_on: [TL13_kinds_are_fields_specs_on_creation]
    files: []
    does: >
      His: "D:/Nexus for the purge. probably need to migrate the data right?" · "cos ui has that feature so use that". Cloned into D:/Nexus at 0.60.742.

  TL15_any_sovereign_system_moved_through_the_pipeline:
    status: RAN 2026-12-06 — HR2 written; the add step timed out and was retried six times, writing HR3 to HR8 as copies (removed 0.60.743)
    depends_on: [TL9_the_pipeline_s_purpose, TL14_the_move_to_d_nexus]
    files: [docs/2026-11-13-his-requests-phasemap.spec]
    does: >
      His: "move any sovereign system anywhere in cos ui and have it tracked through the supervisor. like vmnware does" · "why not have the pipeline
      do it?" · "its perfect because its a reverse engineering pipeline". Already his: docs/2026-11-02-cos-disk-phasemap.spec. Open: a retried add
      step must not write again what it already wrote (the step is not idempotent).

  TL16_his_ideas_written_down:
    status: WRITTEN 2026-12-06
    depends_on: [TL15_any_sovereign_system_moved_through_the_pipeline]
    files: [raid/spec/2026-11-14-idea-hub-phasemap.spec]
    does: >
      His: the build contract as .eg, a gate per block; RAID compartment templates on genesis; Copilot builds compartments as constraint fields;
      templates packed as .disk or .eg; an idea system and tracker in Idearium; the open loop with experimental belief. Verbatim in the idea hub.

  TL17_cleardriver_written_down:
    status: WRITTEN 2026-12-06 — not built
    depends_on: [TL16_his_ideas_written_down]
    files: [raid/spec/2026-11-14-idea-hub-phasemap.spec]
    does: >
      His: "use dom elements as api routes" · "I want it agnostic." Keyed by bookmark (uuid and URL), per account; the element picker, autofill,
      macros; RAID's list. Guardian is the provider API side; ClearDriver is Clear Glass's.

  TL18_the_empty_model_calls_and_the_work_area:
    status: DONE 0.60.743
    depends_on: [TL15_any_sovereign_system_moved_through_the_pipeline]
    files: [cos/ui/run-console-preview/server.js]
    does: >
      His: "this first right? then the work area, i need to be able to see it working". Found and fixed: the models answered all along; COS's view
      read an answer only from an object and the bridge gives plain text, so every call showed 0 characters. Now 1,560 to 2,187 characters each.
      The work area was not broken: the divider sat at its lowest (20%) under the play bar; drag it up, or press C.

  TL19_the_pipeline_rebuilt_in_emerge:
    status: WRITTEN 2026-12-06 — its phase is PC49 in docs/2026-11-08-pipeline-canvas-phasemap.spec
    depends_on: [TL18_the_empty_model_calls_and_the_work_area, TL15_any_sovereign_system_moved_through_the_pipeline, TL12_the_lineage_of_a_build]
    files: [docs/2026-11-08-pipeline-canvas-phasemap.spec]
    does: >
      His: "like with the pipeline we should rebuild it in emerge since it has the branching and primitives we need that work better than js. we
      need per node like: run ... if then ... what if". Open: the next thread, against ClearDriver (TL17); the order is his.

  TL20_egx_with_the_3bs_and_his_feedback:
    status: OPEN 2026-12-06 — PC48 expanded
    depends_on: [TL19_the_pipeline_rebuilt_in_emerge]
    files: [docs/2026-11-08-pipeline-canvas-phasemap.spec]
    does: >
      His: "need the pipeline done. i feel like it could have done that but its fine. need to test egx with the 3bs and see if they can build a ui
      with it. like i want to be able to with copilot and have it show the file created with the location, and i can give him feedback so it can
      be changed and revised or iterated."
