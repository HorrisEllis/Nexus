# CHANGELOG 0.60.909 — the event gate replaced by the relational field; the registry is a relational field

James Brooks, 2026-12-13: "crf-cie-eg is massive. can we replace the event gate in the encoder," · "replace the event gate with the relational field" · "can we and should we" · "replace the event gate with the relational field" · "yes do it. also the relational field is what makes the registry work." · "this all needs to stay agnostic".

Made in the Emerge repo first (HorrisEllis/Emerge 3d8dc73), received here (Emerge -> Nexus).

- What was left of the event gate (removed as a module in 0.60.748, his "what event gate? i didn't ask for an event gate.") was world.eg's own judging loop beside the field, and the encoder's crossings written unjudged.
- emerge/emerge/field/field.eg: a constraint not hard admits at its cost; a constraint that stops ends the judging; verdict.first, verdict.soft, verdict.cost; unrelate and relations_from. It knows nothing of what its nodes are. Additive: every verdict it gave before, it still gives.
- emerge/emerge/lang/cie/world.eg: each handler's transition is proposed to the relational field over the compartment's state and constraints, its cause the signal; the verdict decides gap, rejection or transition and its cost. The registry's wires are relations in a relational field (hooks and signals its nodes); delivery, components() and despawn read it.
- emerge/emerge/lang/cie/encoder.eg: cross() judged first as a WARP 2 link from its cause; a crossing with no cause is refused, nothing written. convert.eg names its cause.
- Proof: compiler fixed point bac387a4; 125 lang/cie and field tests pass (4 new); 27 programs with compartments, components, wires, spawns, gaps, rejections and soft costs give the same output and ledger as on 0.60.908's compiler; encode.exe to-crf the same bytes. In Nexus: field 7/7, Idearium's ideas-cli builds and runs.
- Not yet: lang/runtime.js (the Node reference) still judges in its own loop (same results); self.test fails 1 of 3 on both compilers (pre-existing).
