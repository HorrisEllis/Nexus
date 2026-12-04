# 0.60.692 — 2026-12-04 — emerge.exe opens a box file by its kind: Emerge itself is adaptive
James: "i want emerge adaptive like i said ealier. that way everything downstream uses it." Earlier, 2026-12-02, asked whether the opener should
be emerge.exe itself: "yes emerge.exe".

### Built (AD9, emerge/emerge/spec/emerge.adaptive.spec)
- emerge.exe, given a file whose first line of code is `box …`, opens it by its kind instead of compiling it: `emerge app.eg` runs its program
  box, `emerge app.eg --as node` gives its data, `emerge docs/atlases/nexus.atlas.eg` renders the README. A plain .eg compiles as before.
- Nothing about kinds is written into the compiler. It reads the settings (--kinds, else emerge/kinds/core/settings.eg), builds the kinds'
  opener (emerge/kinds/core/open.eg) once into the cache, keyed by the opener, the core and the compiler, and hands it the file. Editing the
  opener, a handler or a kind takes effect without rebuilding emerge.exe.
- emerge.exe rebuilt: stage 1 = stage 2 = stage 3 (sha256 150d7394…). lang/native/box_text.eg re-embedded from emerge/kinds/core/box.eg.

### Recorded in the spec
- A_D9 (cfr-cie for adaptive files): confirmed by his words of 2026-12-04 ("We should build that into cie-eg including the field. Crf-cie-eg").
- AD2: no longer pinned (A_D0 lifted 2026-12-02); it is next.
- A_D10 (one folder, flat): superseded in part by his 2026-12-04 choice: the kinds flat at emerge/kinds/, the core in emerge/kinds/core/.

### Tested
- test-emerge-adaptive 37/37 (3 skipped as before): ADE-01 a program box run by emerge.exe; ADE-02 --as node; ADE-03 a kind not adapted to,
  refused; ADE-04 no settings, refused saying where it looked. test-native-windows-proc 4/4, test-native-regions 5/5.
- README.md rendered by emerge.exe: the same, apart from the 0.60.691 row.

### Open Loops
1. AD2: a file of boxes, each box handed to its own handler behind its own gate.
2. AD11: a box adapts by the field (CFR over CIE-EG's ledger), the editable axioms (CRF1) as the field's constraints.
3. AD12: Windows' service handshake in native Emerge, for the new COS service.
