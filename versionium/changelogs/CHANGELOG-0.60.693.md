# 0.60.693 — 2026-12-04 — a file of boxes: each box opens by its own kind, built on its own; the gate is the file
James: "any edge between where something ends and something new begins is a contraint field. what defines something. each file." · "thats why
the gates would be per layer. each exe would have the event ledger like cie-eg. warp 2s field in cie-eg." · "builds gate per box right but
wouldn't need to run that way, thats why they would be a different eg file. the \"gate\" in this context would be a litteral seperation each
component thats why per file." · "yes."

### Decided (his), recorded in emerge/emerge/spec/emerge.adaptive.spec
- A_D11: a gate per layer, and the gate is the file: each component its own .eg file, judged once when built (its kind, its schema, its edges,
  by the field), keyed by its hash; nothing is checked again when it runs. Every exe carries CIE-EG's event ledger, with WARP 2's field judged
  inside CIE-EG's gate.
- Found: today a native exe links the ledger only when the program uses components, wires, events or contracts, or runs its tests (lower.eg).
  A ledger in every exe is the gap A_D11 opens.

### Built (AD2 slice a)
- emerge/kinds/core/open.eg: a file of several boxes, with no --id and no --as, opens each top box by its own kind. Each is judged at its
  boundary (its kind, what it adapts to, its kind's file and handler) and built on its own, its code its own .eg file in the cache. A refused
  box is said, the boxes after it still open, and the exit code says some were refused. One box asked for opens as before.
- emerge/kinds/core/handler.eg: opened() also gives the file's boxes and whether one was picked.

### Recorded, not built (his brainstorm)
- The ledger as a kind; the exe not holding everything; a store kept as "an associative lattice of interconnected nodes", like the component
  registry. Mapped to RF1 (the relational field in lib/nexstore). To settle with him: a kind named ledger exists already (the atlas's
  changelog ledger), and "name.ledger.eg" is a double extension where plain .eg was chosen.

### Tested
- test-emerge-adaptive 40/40 (3 skipped as before): ADB-01 two programs and a node in one file each open by kind; ADB-02 a box of a kind that
  does not exist is said and the box after it still runs; ADB-03 --id opens one box. README.md rendered by emerge.exe: unchanged.

### Open Loops
1. AD2: boxes inside boxes opened by their own kinds; a memory region per box.
2. A_D11: the ledger in every exe.
3. AD11: a box adapts by the field. AD12: Windows' service handshake, for the new COS service.
