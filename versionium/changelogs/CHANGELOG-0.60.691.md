# 0.60.691 — 2026-12-04 — COS measured: 141 stalls in a day; each stall now says whether it is COS or the machine
James: "juyst log it somewhere. check cos performance. lets get back to that emerge and the service manager and stuff. thats what it all depends
on is cos being stable and optimized, then the pipeline working with emerge. then we need to upgrade the spec compiler to use the new primitives,
to spec emerge code instead. that way we can map first then each primitive be chunked like emerge does automatically." · "like i dont want things
to get burried."

### Found (COS's own ledger, cos/data/manager/ledger.jsonl, the last 24 hours)
- 141 event-loop stalls over 5 s: 6,174 s in all (1.7 hours), median 21.8 s, 90th percentile 104 s, longest 293.5 s.
- Only 17 were slow child processes (MG20's slow-sync): git fetch and git cherry, up to 20.9 s. The rest have no recorded cause.
- 8 crashes (copilot 3, clear-glass 1, three Ollama models 1 each), 60 restarts, 359 missed pulses (cortex 59, orchestrator 37, idearium 36).
- No sleep or resume in Windows' System log in 24 hours; uptime 2 days 9 hours; CPU 2-4 % and paging near zero when measured.
- /api/cos/health answers in 1-2 ms when not stalled.

### Changed
- cos/manager/server.js: each stall line now carries the CPU COS used during it and the free memory. Near the stall's length means COS's own
  synchronous work; near zero means the machine (paging while models load, starvation). Measured, not guessed (MG20's rule). Live after the
  service restarts (his step: Services app → Nexus (COS supervisor) → Restart).

### Recorded
- His order, in CLAUDE.md ("The order, 2026-12-04") and the COS map: COS stable and optimised (CA9 a, b, c, then PR6, PR4, CP6); then the
  pipeline with Emerge (RAID's process as a .pipeline he edits, the gap logged in the pipeline canvas map); then the spec compiler on the new
  primitives. It reverses 2026-11-10.

### Tested
- test-cos-outlive 11/11.

### Open Loops
1. After the restart: read the next stalls and fix their cause (COS's work moved off the event loop, or the machine's load balanced: CP6).
2. git fetch on the event loop (MG20's slow-sync lines): to run asynchronously.
