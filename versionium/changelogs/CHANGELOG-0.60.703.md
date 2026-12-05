# 0.60.703 — 2026-12-05 — scene is a kind: a scene box opens in EmergentGraphics (AD3, its scene part)
James, 2026-12-05, continuing Looking Glass (EmergentGraphics): "okay lets continue looking glass. enterprise grade code. looks axioms in docs."
· asked about the rename of scenes to fields: "eg files are adaptive so we can use scene as a kind right? eg files are fields." · "continue"

The reading: every .eg file is already a field (his "box = field", emerge.adaptive.spec, ADDENDUM 2026-12-04), so nothing is renamed; a
scene is a field of kind scene. His UI files already declare it (`box chat : scene …`). What was missing was the kind. It is AD3's scene
part, mapped since 2026-12-02 as "scene (opened by EmergentGraphics)". AD3's status still said "pinned", which was stale: the pin was lifted
2026-12-02 (A_D0).

### Added
- `emerge/kinds/scene.eg`: the scene kind, one file (AD14: delete it and a scene box is read as node; nothing else breaks).
  - Opening a scene box hands the file to EmergentGraphics' player, `player` in the kind box. It is set to
    `D:/Projects/1-Active/EmergentGraphics/build/egx.exe`, the path his own launchers use.
  - What was asked of the player is passed through in order: `--build` (the builder), `--shot <bmp>`, `--select`, `--set`, `--add`,
    `--delete`. Open's own `--exe` is not passed.
  - A scene inside another box is refused, named, and the player is not started. EGX plays a file that holds one scene box
    (`egx/host/scenefile.eg`). It is still read with `--as node`.
  - No player at that path: refused, naming the path and the file that sets it.
  - Emerge draws nothing; EGX owns drawing (§5.9).

### Fixed (a test)
- `tests/modules/test-emerge-adaptive.test.js` built the handlers for Windows on every machine (it copied `target = "windows"` from the
  kinds' settings), so on Linux ADI-01, 02 and 04 failed (10 passed, 3 failed). The handlers are now built for the machine the test runs on.
- The cases that used `scene` as the example of an unregistered kind (ADx-06, ADB-02) now use `gadget`: scene is registered.

### Verified (Linux; nothing of this was run on Windows)
- test-emerge-adaptive: 17/17 on Linux (was 10/3). New: ADI-S1 (played, flags passed, `--exe` not), S2 (nested refused, player not
  started), S3 (nested read as node), S4 (no player, named). The test's player is an Emerge program that stands in for egx.exe.
- His `scenes/chat.eg` opens through the opener as node, whole.
- EmergentGraphics on this machine with the compiler rebuilt from source: `tests/core.eg` 93/93; `rect.bmp` and `panel.bmp` byte-equal to
  the goldens. The compiler built from source reproduces itself (stage 2 = stage 3).

### Not done
- The ADN-S1..S4 cases (native, Windows) are written and not yet run: they need his machine.
- AD3's schema and spec kinds are not started.
- A scene opened by double-click (AD5) is not started.
