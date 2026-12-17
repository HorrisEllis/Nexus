# emerge/spec/crwf.spec — CRWF: the field's shape (Constraint · Relational · WARP · Field). James Brooks's primitive and naming (§16.8).
# Status: MAPPED (spec-first, his law), not built. The pieces named under "already in the stack" exist; the unified field does not yet.
#
# His words, dated:
#   2026-12-10: "nodes should be fields. edges defined by constraints ... specs, schemas, templates define the shape of the structure of the field.
#     the field is what makes everything dynamic." · "we stop using gates. we use relational fields."
#   2026-12-14: "should we also add wf as wap field? also crwf for all 4?" · "uses warp 2, chained hashed cause ledger." · "it changes the shape
#     of the fields" · "this needs to start replacing you."
#
# Why it exists: a field today carries only its SPATIAL shape — Relational (nodes/edges) and Constraint (the edges' rules). It does not carry its
# TEMPORAL/CAUSAL shape as a first-class dimension. WARP 2 is that missing dimension. CRWF makes it first-class, so a field knows not only what it is
# but how it got here and why, provably. This is the primitive meant to start replacing the paid coder (nexus's purpose): a field that can measure
# its own divergence from its spec and close it, without a model in the loop except where a gap is genuinely novel.

## The four dimensions (his "all 4")
#   C — Constraint: the edges' rules (what may relate to what, and how). Today: the constraint relational field (CF1), the contract's relationalfield {}.
#   R — Relational: nodes are fields, edges are relations. Today: emerge/emerge/field/process.eg (W6), 55/55 field tests.
#   W — WARP: the field's causal/temporal dimension = WARP 2 = a CHAINED, HASHED CAUSE LEDGER. Each entry holds a change and its cause, linked to
#       the prior entry by hash; the chain is ordered and tamper-evident (change one entry and every downstream hash breaks). This is "WF", the
#       WARP field (his, 2026-12-14). It is the history: what changed, in what order, from what cause, provable end to end.
#   F — Field: the dynamic shape itself, defined by a spec/schema/template. Change the spec → the field reshapes ("it changes the shape of the fields").
#
#   CRWF is a field carrying all four at once: structure (R), rules (C), history (W), and a shape (F) its spec defines.

## The WARP dimension in detail (WF — the chained hashed cause ledger)
#   An entry: { content (the change), cause (the semantic reason + the hash of the prior entry), hash (of this entry) }.
#   Chained by hash → immutable, ordered, tamper-evident. Already in the stack as leaves and slices:
#     - CRF-CIE-EG: every file carries its cause and a SHA-256 proof (AD15, crf.eg) — a LEAF of the WARP field.
#     - Ripple (media/ripple.eg): a self-proving header (SHA-256), body hashed, cause named — a chained-hash proof in one file.
#     - delta-replay sync (emerge.spec ADDENDUM 2026-12-14): sync = ship the ledger entries the other side is missing; the WARP field IS the substrate.
#     - the regression gate (sigma/delta, FC4): runs OVER the chain — refuse an entry that would regress a proven-good one. The ledger is where
#       sigma (deviation) and delta (gap) live.

## How CRWF drives the self-building loop (the thing that replaces the coder)
#   1. The spec defines the field's shape (F). shape.eg (idearium/refactor/shape.eg, RF0c) measures the field's distance from its spec — in ALL four
#      dimensions, not just the spatial ones. That distance IS tension: the divergence between intended shape (map) and actual field (terrain).
#   2. Each divergence is a GAP, opened in Idearium's gap store (GapOpenGate). Its TENSION rating = how load-bearing it is: its place in the
#      relational graph (FC3's calls) and the reach of its shadow. High-tension (load-bearing) gaps close first.
#   3. RAID routes each gap to its closer: mechanical syntax -> the compiler's autocorrect (deterministic, no model); how-to-see -> the lenses
#      (.lens); method -> his frameworks; genuinely novel -> the 3b loop up the model ladder (escalate, do not re-roll). FC3 scopes it (takes/gives).
#   4. Every close is a new WARP entry: provable, replayable, and refused by the delta if it regresses. The field reshapes to its spec; the ledger
#      records how; sigma/delta keep it from backsliding.
#   This is "struggles are gaps": every struggle/escalation/repeat opens a gap (it stops the ledger lying "passed"), gets a tension rating, and is
#      routed — the mechanical ~86% closed deterministically, only the novel reaching a model. The loop that was stuck at 635 re-rolls collapses.

## Open, his to settle (do not guess — §16.8, do not guess)
#   - "all 4": read here as the four DIMENSIONS (C, R, W, F). If he meant the four LAYERS (Emerge / EGX / Pillar / Emergence), this attaches to each
#     layer's field instead; to confirm.
#   - the names CRWF and WF are his; renameable.
#   - where the WARP ledger lives per field, and how shape.eg reads the causal dimension (not only the structural one): to map.
#
## Order: spec (this) -> shape.eg reads a field against it -> the gaps it finds route through RAID (refactor tool moves/measures; the gap machinery
#   fills) -> each close a WARP entry. Build: the core builds it; the rest receive it (emerge.spec API3 ripple).

## ADDENDUM 2026-12-15 — into the encoder: every crossing carries its fields, its measures and its effects (his; MAPPED, not built)
# His words: "the leddger is for crf-cie-eg. warp ledger, event ledger, lineage ledger, all of it can use warp 2. look at crf-cie-eg. like as
#   much needs to be baked intrinsically into the code through the encoder as possible including the sigma and deltas for benchmarks, expected
#   runtime behavior, friction, and iteration but staying agnostic. the point is adding structure to creativity, with restricting it. also it
#   could measure drift, gate regressions," · "i want any of that added to the encoder. think of how powerful coding would become with that.
#   all the components relational, constraint and warp fields. cause and each effect, sigmas and deltas to measure behavior also than it could
#   optimize itself overtime, especially if the outputs feed back into itselofg"
#   ("with restricting it" read as "without restricting it": to confirm.)
# What the encoder (lang/cie/encoder.eg) already does: every crossing is judged by the relational field (field.eg) and is a WARP 2 link from
#   its cause (warp.eg); a crossing with no cause is refused, nothing written (0.60.909). Beside it, not in it: sigma_delta.eg (a module of
#   CRF-CIE-EG, 0.60.907: values measured against the spec's bands and the learned baseline), regression.eg (the gate over the chain, FC4).
# What it gains (each its own file, §3.5; the encoder names none of them by meaning, agnostic; each a field a crossing may carry):
#   E1 every crossing carries its three fields: C (the constraints it crossed), R (the relation it made), W (its cause and, as they happen,
#      each effect: an effect is a later crossing naming it as cause, so cause and every effect are one chain, read both ways)
#   E2 every crossing measured as it is written: sigma (its deviation from its own baseline) and delta (its gap from the spec's band), by
#      sigma_delta.eg; benchmarks, expected runtime behaviour, friction (a soft constraint's cost) and iteration (which try) as values like any
#   E3 drift measured over the chain (sigma growing across iterations); a regression gated: a crossing that would undo a proven-good one is
#      refused by regression.eg, named, kept as a refusal (§1.2)
#   E4 the loop closed: what a crossing measured feeds back as the next one's baseline, so the code optimises itself over time ("especially if
#      the outputs feed back into itself")
# Proof, when built: one program's crossings, each carrying C, R, W, sigma and delta; an effect found from its cause and a cause from its
#   effect; a regression refused by name; a baseline moved by what ran; every suite of lang/cie and field unchanged.
# STATUS, later the same evening (his: "use my framework to reduce as much tokens as possible, and use the lenses for any gaps"):
#   Corrected, the coder's earlier line above was wrong in part: E2 and E4 are already inside CRF-CIE-EG's crossing (lang/cie/crf.eg, 0.60.907):
#   a measured constraint field (crf.measured) gives every crossing its sigma and delta (sigma_delta.measure) in its result and its ledger,
#   measures drift, and grows its baseline from what crossed (sigma_delta.grow): the loop closes. Off unless a field is measured.
#   E1 BUILT: lang/cie/effects.eg (effects, cause_of, chain: a cause to every effect, an effect back to its root, on the real ledger, by the
#   crossing ids its causes name); test/effects.test.eg 1/1, sigma_delta 9/9 unchanged, compiled natively.
#   OPEN: E3 the regression gate (core/regression.eg) as a constraint a crossing passes; and his "baked in": measured by default, not off
#   unless asked (changes every field's crossing: his call).
#   "with restricting it": his, "i meant withoout restricting it."
# DONE, 2026-12-15 (his: "okay add those additions to the emerge core."):
#   Measured by default: crf.constraint_field returns a measured field; crf.unmeasured(g) turns it off where a field asks (the old behaviour).
#   E3 BUILT inside the crossing: a crossing that names its target is refused when it leaves more gaps than the best this field proved for that
#   target (core/regression.eg gate); the refusal is kept in the ledger (constraint "regression", its why), the field unchanged; an admitted
#   one is added to the field's proven record. Nothing is restricted that does not name a target.
#   Core: kinds/core/emerge.eg carries cie.regression and cie.effects (reached as <cie>/regression.eg, <cie>/effects.eg); carried.eg re-carried
#   (39 pieces); the compiler rebuilt from it and reaches its fixed point (stage 3 = stage 4); emerge, emerge.exe, carry.exe rewritten.
#   Tests: effects 3/3 (E3 and measured-by-default added), sigma_delta 9/9 (its "off unless asked" now reads unmeasured), crf 7/7, every
#   lang/cie, field and kinds/spec suite as before. Failing before and after, not touched: convert.test 2 (the crf-by-default write_file,
#   his own binary fails them the same), kinds/spec genesis.eg 3, self.eg 1.
# CHANGED, the same night (his: "it all needs to be fields. nothing static"): nothing about the crossing is fixed in crf.eg any more. A field's
#   spec declares how its crossings behave, as settings beside its constraints (the way its bands already were):
#     { setting: "measure", on: true }                                       sigmas and deltas on every crossing
#     { setting: "regression", key, record, refusal, allow }                 the gate: the crossing's key naming its target, where the proven
#                                                                            record is kept, the refusal's id, the gaps allowed
#   Nothing declared, nothing assumed: an undeclared field crosses as it always did. "Measured by default" now means declared by default in
#   the spec, not written into the code. Rebuilt to its fixed point; effects 3/3, sigma_delta 9/9, crf 7/7, every other suite as before.
