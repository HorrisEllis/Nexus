# 0.60.721 — every system's way in is a box: the drawbridge layer, on CRF-CIE-EG

James Brooks, 2026-12-05: "no json. emerge.exe that contains both emerges crf-cie-eg and the systems drawbridge version ingrated into one."
Before it, the same day: "ewmergent graphics i haven't even gotten to use yet. import it so i can play with it. we can build it, use it in the
pipeline. copilot can use it". His direction of 2026-12-04, already mapped (emerge.adaptive.spec, ADDENDUM 2026-12-04 later): "i want each
system to have an adaptive exe from emerge with the drawbridge, hooked into the cie-e, maybe upgrade to crf-cie-eg".

## What changed
- `emerge/kinds/drawbridge.eg` (new kind): a layer of a system's service box. Its hooks are boxes (`emerge/kinds/hook.eg`, new kind: does,
  needs, answers). An ask is a box file. It crosses CRF-CIE-EG (`lang/cie/crf.eg`) first: the hook must be one the drawbridge declares and
  the ask must carry what that hook needs. The verdict is written to the ledger before anything runs. Admitted, the system's own program
  answers with a box (`<exe> <hook> <ask file>`). Anything that is not a box, going in or coming out, is refused or written as a gap, never
  passed on. Nothing on the way is JSON.
- `emerge/kinds/service.eg`: two verbs when the box has a drawbridge layer:
  - `--do hooks`: the registry, as boxes.
  - `--do ask --hook <name> --ask <file>`: the answer box.

  So `emerge.exe <system>.eg` is the system's service and its drawbridge at once.
- `emerge/emerge/lang/native/rt.eg`: `proc_start_io` on Linux as well as Windows (the child in its folder, its output appended to a file),
  so the drawbridge runs on both. The Windows side is renamed `rt_w_proc_start_io`. The compiler rebuilt itself to its fixed point (stage 2 =
  stage 3); `emerge.exe` was built from that fixed point.
- `emerge/kinds/tests/drawbridge.eg` (new; its stand-in system `drawbridge_system.eg`): DB-00..DB-08, 9 passed.
- EmergentGraphics (its own repository) is the first system:
  - `egx.eg`: its service box. The process is the player; the ledger is build/drawbridge; the drawbridge has scenes, check, shot and field.
  - `apps/hooks.eg`: answers with boxes; built as `bin/egx-hooks.exe`.

## How he uses it
In EmergentGraphics' folder, ask EGX for a frame by writing an ask box (a file):
`box ask : ask id "a.1" uuid "…" { scene = "scenes/counter.eg" }`. emerge.exe opens egx.eg and answers with a box naming the .bmp.
COS does not call it yet (below), so today it is the coder's and the agents' way in. It is not yet a button.

## Not done here
- COS reads a system's declaration from its JSON or YAML `.cos` node. Reading `<system>.eg` instead is AD6 (the kind as what COS loads), not
  built. Until it is, COS's drawbridge route cannot ask EGX, and EGX cannot be imported as a COS compartment without a `.cos` node. This is
  the next step.
- Not run on his Windows PC. The service handler with the drawbridge compiles for Windows, and the whole path ran on Linux.
- Wine is in the container but aborts on every exe (even hello.exe), so no Windows exe was run here.

## The coder's part
The layer's shape (hooks as boxes, an ask as a file, the verdict before the answer) is the coder's reading of his words and of the spec's
ADDENDUM. The field names (needs, answers, ask, answer) are the coder's and his to rename (AXIOMS §16.8). The direction is his.
