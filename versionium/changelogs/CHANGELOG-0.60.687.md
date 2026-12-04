# 0.60.687 — 2026-12-04 — the Nexus atlas: what it is, what it can do, what it cannot, what it is going to do
James: "can you update all of the intention of nexus to the atlas for the system so i don lose sight of what im building towards." · "like
everything it is going to do. what it is. what it can do. what it can't do. needs to be fully updated."

### Found
- The atlas's narrative was written at 0.60.153 (October 2026): Nexus as a Node.js monorepo driving provider tabs, autopilot booting twelve
  kernels, Loom as the registry, Copilot as the router. Each of those has since been superseded by his calls.

### Changed (docs/atlases/nexus-atlas.md)
- "Read this first" kept, with "What Nexus is becoming (added 2026-12-04, his words)" (0.60.686).
- New: What Nexus is · The systems today (live from COS's manager and the 2026-12-04 code census) · What it can do now (each line a built phase,
  94 since 2026-11-15) · What it cannot do yet (each with its owning phase) · What it is going to do (his order) · How a request moves today ·
  How Nexus knows itself · Governing law. The file structure listing kept, marked as of 0.60.153.
- The October narrative kept whole: docs/atlases/_archive/nexus-atlas.narrative.before-2026-12-04.md.

### Not verified
- test-nexus-atlas-refs (every link on the page) crashes on Windows before it reads the atlas (an import by a d: path); the new links were
  checked by hand against the tree, not by the test.
- System states are one reading (2026-12-04); they change as COS wakes and idles systems.
