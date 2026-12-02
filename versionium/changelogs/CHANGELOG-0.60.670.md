# 0.60.670: a new way past a gap, and the method that solved it, listed

James Brooks, 2026-12-02, asked whether a new way past a gap comes next: "yes and i want the method listed when they solve a problem with my framework methods, a agent tool or a system." · 2026-11-29 (PC40a): "does not persist without finding the solution, no repitition."

Map: docs/2026-10-17-pieces-not-order-phasemap.spec, EMB8, expanded_2026_12_02_ways_and_methods.

**The ways are data on the gate.** `build-pieces.gatetype` and `build-defined.gatetype` now carry `ways:`, in this order, and you can reorder them:
- your framework's steps first: innovation-toolkit priming, gap, constraints, reframe, leverage, outside-box, sandbox, outside-mind, hostile;
- then the models: strong-readers, fresh-plan, top-model.

**Past a gap, the next way not yet tried.**
- The choice is Emerge's (cos/build/ways.eg), and it never takes the same way twice.
- build-phase.js reads your own copy of the gate type in COS's data first, then the shipped one.
- A framework way hands the build its method (`--method innovation-toolkit:reframe`). COS's method.eg resolves it, and the step's text reaches the heal's diagnosis and every piece's context.

**The method that solved it, listed.**
- The list covers the way (a framework step, a tool, a system or a model), the agent tools the models used (from the tool door's log), the systems, and the models that wrote the passed pieces.
- **On the gate:** a gate that opens after being closed or a gap keeps the solution in its own node: the problem in the step's own words, the methods, and when.
- **In Cortex:** the fault is marked solved with those methods. This is a new route, `POST /api/failure-modes/solved`, written by Cortex's one failure-mode writer and listed in Cortex's registry.
- **In the build record:** a build that lands gets a `solved` row.

Checked:
- cos/build/test/ways.test.eg: 3 of 3.
- COS's gate door, in-process:
  - the pieces gate closed on `move` and filed its fault (Cortex answered 200);
  - it then opened after the reframe way, and its node keeps "problem: 1 of 4 planned functions not built: move (blocked); solved by framework innovation-toolkit:reframe, tool read_file, tool search_code, model huihui_ai/qwen2.5-coder-abliterate:3b".
- The builder on RQ1 takes `--way` and `--method`. The live COS decided all four gates. A method COS doesn't have is refused by name.

Not live until restarts:
- Cortex's solved route (its running copy answers 404).
- COS's door recording solutions.

Not done:
- A system way that asks RAID to reason (RAID names no reasoning route today).
- Six test faults from 2026-12-01/02 remain open in Cortex.
- No real build has yet gone through a framework way to a pass.
