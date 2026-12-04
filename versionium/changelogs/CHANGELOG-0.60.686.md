# 0.60.686 — 2026-12-04 — Emerge adaptive to the bottom: kinds are bundles; the service rebuilt in Emerge, phased
James: "We need to rebuild nssm in emerge and from the bottom up. I want to design this. This is the kind of thing I want to be able to open in
architect and look at the layers. And edit the pieces using emerge." · "We should build that into cie-eg including the field. Crf-cie-eg" ·
"i want it adaptive, like do we need to update emeger" · "can we do that? then the service manager, then the service. i want it adaptive. nexus is
meant to be an adaptive system." · "can you update all of the intention of nexus to the atlas for the system so i don lose sight of what im
building towards." · "No it's shouldn't run as a limited account. This is an autonomous system."

### Found
- NSSM has been gone since 2026-11-13: the service runs cos-svc.exe, COS's own C# host (CA9). C# was chosen then because Emerge had no Windows
  target (CA_D9); native Emerge now builds Windows exes, calls any DLL and takes a Windows callback, so that reason is gone.
- AD0's handlers were written into open.eg: a new kind meant editing the opener (A_D2, "no hardcoded kinds", half met).

### Built (AD10, emerge/emerge/spec/emerge.adaptive.spec)
- emerge/kinds/handler.eg: what every handler stands on (its arguments, the registry, the box) and the build cache (AD1).
- emerge/kinds/program.kind.eg, test.kind.eg: the program and test kinds' handlers, out of open.eg.
- emerge/kinds/open.eg: names no kind but node; every other box goes to the handler its kind names, built once and kept.
- emerge/kinds/kinds.eg: each kind names its handler; the settings name kinds_dir.

### Written (phases, nothing built)
- AD11 adapts by the field (A_D9 taken up: the CIE-EG field decides how a box adapts while it runs).
- AD12 the Windows service handshake in native Emerge (the floor).
- CA9 expanded: b the service manager in Emerge (his NSSM, for anything), c COS's service as one file of boxes on it. CA_D10 LocalSystem stays
  (his). CA_D11 one file of boxes, each a CIE-EG component; hooking in is a road; health is a field reading.
- docs/atlases/nexus-atlas.md: "What Nexus is becoming (added 2026-12-04, his words)".

### Tested
- test-emerge-adaptive 25/25 (3 skipped: the Windows interpreter cannot wait on a process, as before): ADN-01..12 as before through the new
  handlers; ADK-01 a kind dropped in opens with open.exe unchanged; ADK-02 a kind with no handler is refused, saying where it is named.

### Open Loops
1. AD2 (a file of boxes, each to its own handler), AD9 (emerge.exe opens by kind), AD11, AD12, then CA9 b and c, in that order (his).
2. test-nexus-atlas-refs crashes on Windows before it reads the atlas (an import by a d: path): seen, not fixed.
