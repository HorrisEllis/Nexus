# CHANGELOG 0.60.899 — the spec reads its held phases back from the maps (OH4a)

James Brooks, 2026-12-13: "It needs to finish while we do this. No point in wasting time doing one thing when there is two of us." · 2026-12-12:
"UPDATE THE SPEC SHOULD UPDATE THE RESR" · "Both ways".

- `emerge/kinds/spec/terrain.eg` (new): a spec part's held phases read from the maps that own them (handed in as text, no I/O); the part's
  state derived (built, open, or a gap naming each phase no map holds); a disagreement with the hand-written state named. Unknown is never done.
- `emerge/kinds/spec/tests/terrain.eg`: 7 passed, 0 failed.
- First run, on `docs/2026-12-12-the-timeline.spec.eg`: 7 of 8 parts agree. The part `built` disagreed: Looking-Glass's map still said
  `EMG33_our_own_format: status: MAPPED` under the addendum that built it; corrected there (a474fc6).
- Failed run and what it taught: the first reader split every map whole for every id and ran out of memory; it now splits only the stretch after the key.
- `docs/BENCHMARKS.md` restored: 0.60.898 overwrote the 971-line record with its one row (a write meant to append). Put back whole, the row kept.
- Mapped: OH4a in `docs/2026-12-12-architecture-other-half-phasemap.spec` (expands OH4); slice b open (compile.eg's report prints it).
