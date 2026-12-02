# The spec compiler's copy of SISO, archived 2026-12-02

SISO (Event -> Gate -> Stream) is his mentor's (Jonathan Bailey's), not James Brooks's. This copy ran Idearium's spec compiler until 2026-12-02.
James, 2026-12-02: "i want siso replaced asap. like emerge needs to use it for code." · "i feel like the spec compiler in idearium needs to be using emerge primitives now."

Replaced by WARP 2, his own: idearium/spec-engine/spec-compiler/warp/index.js (Pillar's event and gate; every event a link in Emerge's field,
emerge/emerge/field/warp.eg, caused by the event whose gate made it; expectations declared before the run; a broken one is a gap naming both ends).
Proof: the compiler's 8 suites (215 tests) pass on WARP 2; a real compile of warp/spec/warp-2.spec records spec.load <- ... <- compiler.complete.
