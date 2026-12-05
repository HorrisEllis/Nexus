# 0.60.706 — opening a scene .eg plays it: the scene kind builds EmergentGraphics' player itself

James Brooks, 2026-12-05: "dont talk to me again until you give me the demo i asked for with a .eg do not give me one more file that isn't
an .eg"

## What changed
- `emerge/kinds/scene.eg`: a `source` setting (EGX's folder, `D:/Projects/1-Active/EmergentGraphics`). When it is there, opening a scene
  builds the player from it in EGX's own order (its README): compose the components and hooks, then compile `apps/play.eg`. The build is
  kept in the kinds cache by the hash of every .eg under `egx/`, of `apps/play.eg` and of the compiler (AD1): a changed byte builds again,
  so a stale `build/egx.exe` is never what plays. Without the source, the `player` setting is used as before.
- `emerge/emerge/lang/native/bin/emerge.exe` and `bin/emerge` rebuilt with `surface_rate` (0.60.704) and `pixel_blend_row` (0.60.705), which
  the player needs; their `.sha256` files and `emerge/emerge.cos` hashes.
- EmergentGraphics (its own commit): compose writes whole `use` paths when it is given a whole components folder; the player finds a
  scene's face in `fonts/` beside the scene's folder, so it plays from any working folder.

## Checked
- Fixed point: `bin/emerge` built by the previous stage equals that stage, and `bin/emerge.exe` is byte-equal whichever of them builds it.
- On Linux, `open scenes/seal.eg` from an unrelated folder: the handler built, EGX composed (4 components, 7 hooks), then the player's compile
  refused on Linux by name (the surface door is Windows-only so far). The same composed sources compile to a Windows `egx.exe` (MZ, 794 KB).
- Not run on Windows here: the first play on his machine is the test.

## The coder's part
The cache key and the build-on-open are the coder's; the request is his.
