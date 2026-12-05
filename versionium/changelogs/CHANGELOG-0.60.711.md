# 0.60.711 — 2026-12-04 — the migration finished: Idearium into RAID; Copilot and Ollama into inference
James, 2026-12-04: "it was mnigrated right. get it all moved. raid. idearium all of it." · "copilot, ollama need to migrate into inference.
also finish the migration" · "raid is basically the brain right? … systems announce themselves." · "its the hub. copilot above it as the mind
right next to me." · "i need to be treated like im never here. unless absolutely neccessary we have the raid compartments. rewind engine,
ledgers, for a reason"

### Moved (the refactor tool; its records in data/refactor/RAID3 and INF1)
- `idearium` → `raid/idearium` (377 files' references rewritten). RAID is declared by `raid/raid.cos`. Its process is still Idearium's server,
  under the name idearium and on port 4800, so no caller breaks.
- `copilot` → `inference/copilot`, `ollama` → `inference/ollama` (223 files rewritten). `inference/inference.eg` now carries each member's
  own process (from its compartment.json) in `inference/inference.cos`, under its own name: copilot, ollama-bridge.
- `lib/system-registry.js` `folderOf`: a system that moved inside another keeps its name; its folder is where it went (idearium →
  raid/idearium, copilot → inference/copilot, ollama → inference/ollama).
- Fixed by hand where the tool cannot see a path:
  - paths climbing to the Nexus root by joined `'..'` segments, one level deeper now: 10 in Idearium and 6 in Copilot;
  - `path.join(ROOT, 'idearium' | 'copilot' | 'ollama', …)` joins outside them: 146 + 35 lines.
- CLAUDE.md's commands point at `raid/idearium/spec-engine/…`.

### Found: the refactor tool drops a backslash after a path it rewrites
- `'copilot/server.js\'s'` became `'inference/copilot/server.js's'`, and `\/` inside a regex lost its backslash. Eight files stopped
  parsing. All eight were found by checking every edited JS file and fixed by hand.
- Every edited JS file now parses, and every edited JSON file parses (checked in Emerge). The tool's own fix (keep an escape that follows a
  path) is open: idearium/refactor is now raid/idearium/refactor/rewrite.eg.

### Verified
- Idearium: the phase ledger reads from raid/idearium; refactor move.test.eg 10/10; test-emerge-rung 14/14; RAID routing 4/4.
- Copilot and Ollama: copilot-orchestrates 3/3, person-model 26/26, resource-adaptive 28/28, ollama-command-index 19/19, cli-consolidation 7/7.
- Not settled:
  - LT-005 fails, but it failed before the move: the line it looks for is not in Copilot's server.
  - version-sync-and-registry has 4 failures (route and component counts, build-verify). Whether they were there before was not checked.

### Open
- COS reads raid/raid.cos and inference/inference.cos only at a restart. Until then Idearium, Copilot and ollama-bridge are down (the old
  paths are gone).
- RAID announces itself by the heartbeat and pulse (§5.17). The crash loop goes through RAID: RAID reasons, the supervisor acts, and Copilot
  decides what RAID cannot.
- A project pulled into a COS compartment through RAID (CP9). EGX as its own compartment: a pipeline of steps from Emerge to EGX.
