# docs/2026-11-13-his-requests-phasemap.spec
# His requests, each a phase written by the pipeline from his own words (PC13, docs/2026-11-08-pipeline-canvas-phasemap.spec). The pipeline
# (idearium/pipelines/his-request.pipeline) adds each phase here with ids HR<n>; his words are its title and what it does, verbatim.
origin:
  date: 2026-11-13
  james: '"put a pin in the can be moved anywhere. need the pipeline building all of my requests."'
status: OPEN — phases are added by the pipeline, one per request.
decisions: {}
phases:
  HR0_the_requests_map:
    status: DONE 2026-11-13
    depends_on: []
    files: [docs/2026-11-13-his-requests-phasemap.spec]
    does: "this map: where the pipeline writes each of his requests as a phase"
    proof: "the pipeline's add step writes HR1 here"

  HR1_idearium_build_vars_repo_nexus_phase_pc8_operate:
    status: pending
    depends_on: []
    does: >
      idearium-build --vars {"repo":"nexus","phase":"PC8_operate_a_pipeline","does":"slice c: the pipeline ledger, run.ledger in the request bundle, written by runs.eg; the agent step keeps Guardians jobId,why:<your words>}' cos requests cos request-show <request id>
