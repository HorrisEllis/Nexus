# 0.60.681 — 2026-12-03 — the canvas's layout no longer read from the pipeline's kind
James (the RQ2 canvas scattered, its wires crossing): "why does it look like that?"

### Fixed
- The coder's mistake (0.60.672–0.60.678): the canvas chose its layout (branching, radial, constraint field) from `kind`; when the pipelines
  were given their kind (linear, nonlinear), "nonlinear" was no layout and the canvas fell to the constraint-field layout.
  cos/ui/automation/index.html: modeOf reads `layout` (a kind that is a layout still counts, else branching); the Type menu writes `layout`;
  savePipe sends it. cos/automation/pipeline.js _clean keeps `layout`. The view feed carries it.

### Verified
- In the cockpit: build RQ2 draws branching again (steps in rows, gates on the wires).

### Lesson (failure mode)
- One field, two meanings: before naming a field, grep what already reads it. `kind` was the canvas's before it was the pipeline's.

### Open Loops
1. Saving a layout from the Type menu needs COS's manager restarted (pipeline.js loads at start), with the pipeline-types route.
