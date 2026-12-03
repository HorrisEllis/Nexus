# 0.60.680 — 2026-12-03 — the Runs list lists contracts: a pipeline is a contract as its end state
James: "but then it should be listing contracts" · "instead of this i mean" (his screenshot of the Runs list) · "like a pipeline is a contract as the end state"

### Changed
- cos/ui/automation/index.html: the list is headed Contracts. Each card leads with its contract, the end state it runs to (endState.says), or
  "end state not given: a gap" in red; under it "runs through <pipeline>", its framework and intent. Grouping by domain, then kind, stays.
  The New pipeline / Rename form has an End state field (saved as endState.says, its from/by kept).
- cos/ui/run-console-preview/server.js: the view feed carries endState.

### Verified
- In the cockpit: RQ2 shows its end state; the other four show the gap.

### Open Loops
1. Four pipelines have no end state: each is a gap until given (the form's End state field).
2. RAID's own queue (93 queued, mostly self-heal memory_pressure) does not run through COS's pipelines: nothing links a RAID contract to a run yet.
   His direction (2026-12-02): "everything routes through raid, raid uses the pipeline to run the request".
3. COS restart still owed: GET automation/pipeline-types (Domain and Kind choices) and the framework field load at start.
