# 0.60.697 — 2026-12-04 — Emerge's data in Emerge's own folder; install says when the service is already installed
James, 2026-12-04, on the CA9 b proof run: "axiom is being broken. why in the data folder? each system is in charge of its own data."
(AXIOMS §5.9 sovereignty.) Then: "i said commit and push."

### Fixed
- Emerge wrote to the shared data/emerge. Moved to emerge/data/ (Emerge's state folder; the Emerge lock already skips it):
  emerge/kinds/core/settings.eg (cache emerge/data/kinds-cache), emerge/kinds/service.eg (services under emerge/data/services),
  emerge/kinds/tests/service.eg (emerge/data/tests/service), handler.eg's comment. Existing files moved, not deleted.
- His proof run failed at install ("cannot write …/EmergeStandIn.exe"): a service left installed from an earlier run held its exe.
  The service kind's install now says "already installed; remove it first" and records it in the ledger, instead of a failed write.
- The proof (emerge/data/ca9b, not committed: data) rewritten for the 0.60.696 layers (process, ledger, unwind_sequence); it removes a
  leftover service first and shows the service's ledger and the stand-in's output.

### Verified
- emerge/kinds/tests/service.eg: 9 passed, 0 failed, after the move.

### Open Loops
1. His step: double-click emerge/data/ca9b/Prove CA9 b - double-click me.cmd again (admin).
