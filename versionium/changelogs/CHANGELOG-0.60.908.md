# CHANGELOG 0.60.908 — Emerge's own core declares its bundle; the compiler is built from it

James Brooks, 2026-12-13: "so everything builds from the core right? including emerge itself? nothing is hardcoded." · "okay were working on emerge. getting all of this built into the core and encoder". Earlier the same day: "the core starts blank, crf-cie-eg the structure, then the field gets filled in from the bottom up. this is recursive all the way down. for each component. everything starts from the core, even the core of emerge"

Made in the Emerge repo first (HorrisEllis/Emerge 806a021), received here (Emerge -> Nexus).

- emerge/kinds/core/emerge.eg (new, CRF-CIE-EG): Emerge's own core: its version and the 37 pieces the compiler carries (modules, the prelude, the runtime parts, the machine cores), each with as, from and kind.
- emerge/emerge/lang/native/carry.eg (new; bin/carry.exe): reads the core and writes carried.eg; every use mapped by one rule; a use of a file the core does not carry is refused by name.
- emerge.eg: the table it held by hand is gone (35 use lines, EMBEDDED, part_text, prelude, the VERSION literal). platforms.eg reads the carried machine cores, so the compiler finds them wherever it runs: the Emerge repository now builds itself from its own root (it needed Nexus's folder layout before).
- 35 lang/native/*_text.eg removed. Found: the compiler had been carrying an old regex.eg; it now carries the source.
- wave.eg's three-turning-points is primitives.eg wave.held_after; sigma_delta's gap direction is the spec's way on a constraint (none declared: sigma read, delta not, the missing way said); wave.deviation() for sigma alone.
- Proof: compiler fixed point 8e31bff2 from the repository root or its parent; 121 lang/cie and field tests pass (sigma_delta 9/9); 30 programs byte-identical to 0.60.907's compiler, 6 differ by carrying primitives through wave (their tests pass). In Nexus: sigma_delta 9/9 and Idearium's ideas-cli build and run with it.
- Correction: 0.60.907 said 129 tests; the count was 120.
- Not yet: the core starting blank and filled from the bottom; a stale carried.eg refused by the compiler; check_env_text.eg a piece of the core; emerge.units.eg and the Node stage-0 test still name the old files.
