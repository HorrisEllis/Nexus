# 0.60.667: every pipeline keeps a ledger, one entry per run: the work, the models, what was learned, the constraints, what it solved, and its trajectory

James Brooks, 2026-12-01: "the pipeline needs a ledger for each run, for each pipeline. with what work, what model, what was learned, what contraints, what problems it solved, need a field to track trajectoru" · asked what trajectory should track, his answer: "warp 2 will be a layer above the drawbridge. almost like a translation layer. or like discernent. the interaction point or relationfield. i need though to know the pipelines history. I have no idea what is has actually done. and that way copilot can track and query the history of the pipeline. and keep me updated. behavior drift engine needs to be wired in also to track drift from original intent or end state for the pipeline. for when it branches."

Map: docs/2026-11-08-pipeline-canvas-phasemap.spec, PC8 (operate a pipeline), expanded_2026_12_01_the_pipeline_ledger (slice d).

- **The ledger** (COS's automation engine, cos/automation/pipeline.js): every run of every pipeline appends one JSON line to `<pipelines>/ledgers/<pipeline id>.ledger` when it ends. A run cut off by a restart gets its line too. Lines are never rewritten. It is a file on disk, never memory (his 2026-11-14 law).
- **The entry, in Emerge** (cos/automation/run-ledger.eg, its test cos/automation/test/run-ledger.test.eg, 6 of 6):
  - **work:** every step as it ended (status, attempts, time, agent, the step it branched from).
  - **models:** each step's model, provider or agent, the ladder's rung and RAID's choice; a `{{template}}` is never counted as a model.
  - **learned, constraints, solved:** what each step said in its own output (`learned`, `constraints` in HN7's form, `solved`), plus what the run shows: a step that passed on a later attempt (the error it got past), a failure a branch recovered, a gate that closed, a hold, the end state met.
  - **trajectory:** the path in order (every event of every step and attempt), each branch with its depth and its alignment with the pipeline's intent, end state and planned steps, the branches that drifted, and what changed since the run before.
- **The drift engine wired in:** the BDA's pendulum (lib/bda/pendulum.js) reads the branches' alignment series and gives the regime (STABLE to COLLAPSING), its trend, its prediction and its own confidence. It is not certain on short runs: three points gave "UNGROUNDED" at 15% confidence, and the entry says so.
- **A failed attempt's error is now on the step's own event ledger.** The ledger can say what a retry solved.
- **Route:** GET /api/cos/automation/pipeline-ledger?pipelineId=&run=&q=&limit= (no id: every pipeline; `q`: only entries holding every word, for Co-pilot's questions).
- **Command row:** `cos pipeline-ledger [<pipeline id>] [--run] [--q] [--limit]` (idearium/cli/route-commands.js), so every agent and Co-pilot can query it.
- **UI:** the canvas's RUNS tab. Each run opens to its entry: work, models, learned, constraints, solved, and its trajectory with branches, drift and the change since the run before. A run from before the ledger says so.

Checked: tests/modules/test-pipeline-ledger.test.js, 4 of 4 (a run that fails, branches and recovers; a second run appended; the reader and the route; the command row). One real run on COS's real automation engine (real script steps, a real retry, a real branch) in a scratch folder: 3 of 3 steps. Its line held the work, the learned count of 54 PC phases, a hard constraint solved, the retry's error solved, the branch at 62.5% on course, and the BDA's reading.

Not proven: a run in the live COS. COS's manager was not running (:7799) this session, and its live store's ledgers fill from its next start. The RUNS tab has not yet been seen in Clear Glass. Co-pilot's "keep me updated" (telling him on its own when a run ends or drifts) is not built: the `automation.pipeline.ledger` event is emitted for it. WARP 2 as the layer above (his words) is not in this release.
