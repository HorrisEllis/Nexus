# 0.60.668: a gate after each build step; nothing goes on while a step is red

James Brooks, 2026-12-01: "thats the point of the dag. idearium pipeline. like each step should be mapped out, phased, in steps, etc. like it shouldn't be bline" · "continue. yes, like it shouldn't contintinue without solving soft, constraints and hard ones when applicable. iterative action only" · "It should be branching off to fix anything red before moving on. Like errors or problems or constraints, should be fixed before progressing."

Map: docs/2026-10-17-pieces-not-order-phasemap.spec, EMB8 (the contract at every level), expanded_2026_12_01_a_gate_after_each_step.

Why: the builder checked only at the end. RQ1 showed three ways that fails:
- The reader saw 5 of its 9 examples, and every rung was refused "missing: view" 30 minutes later.
- The rebuild tested a module whose `move` was blocked after 3,518 tries.
- With no model reachable, the rung reported "every gap passed" for four functions that were each `return null`.

Built in Emerge, with no model (cos/build/steps.eg and its test):
- **Read:** the examples read must equal the examples the phase lists. They are counted from the map's own lines, so a comment between them no longer ends the list.
- **Plan:** the plan must hold every function the examples call and every one the phase requires.
- **Pieces:** every planned function must have a piece that passed. A skeleton's empty body is never counted as built.
- **Defined:** every name a function calls must be written, be a parameter, or be an Emerge builtin.
- **Constraints:** the phase's own constraints, soft and hard, are held before landing when they're written in HN7's form. Constraints written only as words are reported, not counted as solved.

Each gate is a constraint, and HN7's own check (cos/automation/constraints.eg) decides whether the next step may start. Every gate leaves a row in the build record. A red pieces or defined gate heals the function to blame, and the round goes again.

Checked:
- cos/build/test/steps.test.eg: 11 of 11, counting HN7's 5.
- The real builder on the real RQ1 map: the read gate passed (9 of 9) and the plan gate passed.
- With no model reachable, it stops at pieces: "4 of 4 planned functions not built", instead of testing four `return null`.
- On RQ1's real gap store, the pieces gate names what is actually red: "move (blocked)".

Not proven:
- A full build through all the gates on a model.
- Whether `move` ever passes. Healing it the same way again is PC40a's "never the same way twice", which is still open.
- The defined gate on a real failed round: that round's module sat in a locked Windows TEMP folder, so the 3b's claim that it called a missing `move_request` is unchecked.
