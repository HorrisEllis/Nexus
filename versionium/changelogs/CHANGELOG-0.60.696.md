# 0.60.696 — 2026-12-04 — the service manager reworked by the day's laws: each layer carries its own code; the stop is unwind_sequence; the test is Emerge
James, 2026-12-04, on the layers the coder had named job and sequence: "task? or ask? but sequence could be boot also so maybe shutdown_sequence?
or unwind_sequence?" · then, choosing A (layer 6 folded into 7 as unwind_sequence; boot_sequence later): "yes if they are good ideas. i want coding
in emerge to be as simple as possible. something i could do by hand if needed. continue" · earlier: "heartbeat and pulse dude... each system uses
that to anounce itself. logs: ledger.eg why logs over ledgers? also i hate when you name the primitives" · "dude js.. again." · on release:
"run it then commit with a changelog in versionium. can you make sure each changelog is written before commiting."

### Changed (docs/2026-11-02-cos-the-application-phasemap.spec, CA9 b; ADDENDUM 2026-12-04 latest)
- **Each layer kind carries its own code**, used by the service through its file (`use "./process.eg"`), instead of one 316-line handler:
  - emerge/kinds/process.eg: run, restart spacing (the wait doubling);
  - emerge/kinds/ledger.eg: the record, every act a hash-chained entry;
  - emerge/kinds/unwind_sequence.eg (his name): ask, wait, then end everything the process started, in reverse. Layer 6 folded into it (his A);
    boot_sequence is its counterpart when start order is built. "task" is not used: it already means the gap files per contract.
  - emerge/kinds/service.eg keeps identity and the Windows handshake and composes the layers.
- **The record is CIE-EG's ledger on disk** (MOD-LEDGER-FILE, emerge/emerge/spec/cie-eg.spec): emerge/emerge/lang/cie/ledger_file.eg, a u32
  length then the canonical entry, hash-chained; a torn tail is cut off and said on open. Native Emerge has no append yet: appending rewrites.
- **Health by polling is removed** (no probe kind); health returns as the beat (PR4, announce never poll, AXIOMS §5.17).
- **Kinds probe, log, job and sequence archived**, not deleted (§0.3): emerge/kinds/_archive/ with its README saying where each went.
- **The service's test is an Emerge test box**: emerge/kinds/tests/service.eg. The JavaScript test it replaces,
  tests/modules/test-emerge-service.test.js, is retired to tests/modules/_archive/ (never committed; kept, §0.3).
- VERSION brought in line (it still read 0.60.682 through 0.60.689–0.60.695).

### Verified (run before this commit)
- `emerge.exe emerge/kinds/tests/service.eg`: 9 passed, 0 failed (SV-01 restart spacing 200, 400, 800, 800 ms; SV-02 starts in the last minute;
  SV-03 the stop file; SV-04 one hash chain; SV-05 stopped by asking, code 0; SV-06 the ask carries its body; SV-07 a process that does not stop
  is ended with its child; SV-08 serve refused from a console; SV-09 an unknown verb refused).
- tests/modules/test-emerge-adaptive 40/40; test-native-windows-proc 5/5; test-readme-atlas 1/1.

### Open Loops
1. His step: double-click data/emerge/ca9b/Prove CA9 b - double-click me.cmd (admin) to prove install, restart, stop-by-asking and remove
   under Windows.
2. The beat (PR4) for the service's health, replacing the removed probe.
3. boot_sequence: start order (NSM v2 after:).
4. Native append for the ledger file; a full ECF reader in Emerge.
5. His thought, not a request (2026-12-04): CLAUDE.md as an index to the maps and axioms, with sub-files loaded only when needed.
6. His thought (2026-12-04): the ledger itself as a .eg file ("why not just an eg file?"), one entry per line: his call; it changes CIE-EG 4.8.
