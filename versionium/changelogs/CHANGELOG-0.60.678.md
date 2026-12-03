# 0.60.678 — 2026-12-03 — the Runs list organized by domain, then kind
James: "need to update the canvas" · "what you just said. remove them and organize them correcly"

### Changed
- cos/ui/automation/index.html: the Runs tab's flat list of pipelines is replaced by groups: domain (build, experiment, mapping, reasoning, …),
  then kind (linear, nonlinear, …). Each card's meta line shows its kind. A pipeline without a domain or kind sits under "not given" (a gap).
- cos/ui/run-console-preview/server.js: COS's view feed (/api/cos/view/data) carries each pipeline's domain, kind and intent (it dropped them).

### Verified
- In the running cockpit (:7797/automation, Runs): BUILD 2 (linear: Idearium build pipeline; nonlinear: build RQ2), EXPERIMENT 1, MAPPING 1, REASONING 1.

### Open Loops
1. Intent is empty on all 5 pipelines (a gap): not shown until given.
2. New pipeline / Rename do not yet let him set domain, kind, intent or framework.
