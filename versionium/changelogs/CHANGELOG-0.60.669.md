# 0.60.669: the build's checks are gate options; a closed gate files its fault first; each gate keeps its own history

James Brooks, 2026-12-01, on 0.60.668: "that should be a gate condition option. not hardcoded. faults and failure modes are first priority data, have been from the start, raid is the reasoning system also, which the models should have access to or they can talk to copilot. need the pipeline capable of building itself. the gates are supposed to be the most intelligent part. also the goal is to get copilot as capable as nexus is. like the system works for copilot and copilot understands nexus." · the same day: "Each node, step, gate, needs to have its history contained within its respective node."

Map: docs/2026-10-17-pieces-not-order-phasemap.spec, EMB8, corrected_2026_12_01_gates_are_options.

- **The builder only measures now.** cos/build/steps.eg records what each step gave: examples unread, functions the plan lacks, red pieces, names never written. Whether the step goes on is decided by its gate.
- **Each gate is a COS gate type, as data** (cos/pipeline/types/):
  - The five shipped types are `build-read`, `build-plan`, `build-pieces`, `build-defined` and `build-constraints`. They use COS's existing `number` condition, so no new decision code was added.
  - Each one can be edited or replaced. The type for a step is chosen by `--gates`, or by the phase's own `gates:` map. "none" skips a step's gate, and the skip is recorded.
- **Faults first.** A closed build gate files its fault with Cortex (POST /api/failure-modes), under a named fault class: `examples-unread`, `plan-incomplete`, `piece-unbuilt`, `name-undefined` or `constraint-unsolved`.
- **The same red twice is a gap.** The gate files the fault again as repeated and holds. The builder doesn't heal the same way a second time.
- **Each gate keeps its own history.** A gate decided outside a request has its own node file: `<COS data>/pipeline/gates/<pipeline>/<step>.gate`, holding its context and every verdict.
- **Route and command:** POST /api/cos/gates/decide (in cos/manager/contract.json) and `cos gate-decide`.

Checked:
- COS loads all five types.
- Decided by COS's own pipeline module on the real types, against the real Cortex:
  - read: open;
  - pieces with `move` red: closed, and its fault was filed (Cortex answered 200);
  - the same red again: a gap, filed again, and held.
- The gate's node file holds both verdicts and a streak of 2.
- cos/build/test/steps.test.eg: 11 of 11.

Not live yet: the decide route runs only after COS's manager restarts. Until then, a build stops at its first gate with "COS did not decide its gate", and never passes unchecked.

Not done (mapped elsewhere):
- RAID reasoning on a closed gate: a gate's asks can name a RAID route, but RAID has to say which one.
- The models reaching RAID or Co-pilot (RQ10, PC29).
- Co-pilot as capable as Nexus (PC29).
- A new way after a gap (PC40a).
