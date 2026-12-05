# 0.60.715 — 2026-12-04 — every component's CRF-CIE-EG ledger on disk (AD17 a)
James, 2026-12-04: "Commit then countinue" · before it: "Each component builds with the crf-cie-eg. Then emerge.exe uses it."

### Built
- `lang/cie/world.eg`, the judge every component is compiled onto, hands each ledger entry to a sink as it writes it (`ledger_to`). It
  holds no file code, so it still runs in the interpreter; entries and hashes are unchanged.
- `lang/cie/ledger_file.eg` `world_to(path)`: a program keeps its components' crossings (transition, rejected, gap) on disk as they happen.
  The field is read from that file (observe(), adapt.eg). A file already there is refused: a world starts at genesis, each run its own file.
- Both modules embedded again; emerge.exe rebuilt to its fixed point (stages 1, 2, 3 byte-identical), and the Linux binary.

### Verified
- world_to.test.eg 4/4: every entry on disk in order and the chain verifies; an admitted crossing is a transition, a refused one rejected
  naming its boundary; the field read from the file; a second run refused the same file.
- Interpreted and native are the same: test/world counter and components print the same; one pump program's ledger head is the same hash.
- crf 6/6, adapt 9/9, service 14/14, pulse 5/5, emerge-adaptive 43/44 (ADN-S4, already failing: a stale message pattern).
- lang/test/native.test.js skips on Windows (it runs Linux executables), so parity was checked by hand as above.

### Fixed (shipped broken in 0.60.714)
- open.eg's build key read crf.eg beside the kinds folder. A copy of the kinds elsewhere (the adaptive tests) has none, and 6 kinds stopped
  opening (ADK-01, ADD-01, 02, 04, ADN-S1, S2). The key now reads only the files that are there.

### No new builtin
- The checker's builtin list is generated from lang/runtime.js (JS); a builtin `ledger_file(path)` would need JS. world_to is a module function.

### His call: one judge (AD17 b)
- world.eg's judge (CIE-EG: hard, soft with cost, boundary, a null read is a gap; equal to the interpreter, hash for hash) and field.eg's
  (RF1: hard, and "?why" a gap) are two contracts. Readings in emerge.adaptive.spec, ADDENDUM 0.60.715.
