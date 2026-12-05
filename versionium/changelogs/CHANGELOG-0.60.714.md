# 0.60.714 — 2026-12-04 — the drawbridge is CRF-CIE-EG: the gate in Emerge, adapting through it
James, 2026-12-04: "Call the drawbridge crf-cie-eg. Upgrade crf-cie-eg in emerge and enforce it. Then they can hook in. Each component builds
with the crf-cie-eg. Then emerge.exe uses it. The drawbridge from the system gets integrated into also as one whole adaptive and fluid system"

### Mapped first (emerge/emerge/spec/emerge.adaptive.spec, AD15–AD19, in his order)
AD15 the gate · AD16 adapting crosses it · AD17 each component builds with it · AD18 emerge.exe opens through it · AD19 each system's
drawbridge into it. The drawbridge map (docs/2026-10-17-system-drawbridge-phasemap.spec) records his name for it.

### AD15 built: CRF-CIE-EG in Emerge (emerge/emerge/lang/cie/crf.eg)
- A gate holds a state, its constraints and its ledger. A crossing is judged by every constraint through field/field.eg's propose (RF1,
  reused, not rewritten). It is written to the CIE-EG ledger before anything applies: transition (admitted), rejected (refused, naming the
  constraint) or gap (a value it cannot tell). The state changes only when admitted.
- The field is read back from the same ledger by CIE-EG's observer: the judging and the reading are one record.
- Constraints are code or data. A box file can declare its own: `{ id, field: "process.restart_min_ms", min, max, one_of, required }`.
- crf.test.eg 6/6, natively. A run of refusals raises the field's friction.

### AD16 built: adapting crosses the gate (emerge/kinds/core/adapt.eg)
- The variant AD11 would take is a crossing of the box's gate. The box's own constraints judge it; a refused variant leaves the box as it was,
  written as rejected. adapt.eg now reads the ledger through crf.eg (its own copy removed).
- tests/adapt.eg 9/9 (AD16-01: a variant over the box's cap is refused), service 14/14, pulse 5/5.

### AD17 found mostly built
- The compiler already lowers every component onto lang/cie/world.eg. Each in hook runs on a working copy, every constraint judges the next
  state, and rejected, gap or transition is written to the hash-chained ledger before it applies; observe() reads the field from it.
- Open: that ledger is in memory, not on disk, so a system's exe has none to adapt from; world.eg and crf.eg judge in two places (one judge,
  field.eg's, for both); the name.

### Not yet
- AD18 waits on the interpreter's append_bytes (new JS, his word) or on open running only natively.
- AD19: each system's JS drawbridge into CRF-CIE-EG, one system first.
- AXIOMS §5.16 still says "drawbridge": the axiom's wording is his to change.
