# 0.60.709 — regions never free what is still reachable

James Brooks, 2026-12-05: "can you make sure that is implimented and enfourced in emerge in nexus?" Before it, his Windows run of
EmergentGraphics' player: the particles drew, the scene did not, and the held message began "egx-play: a fn h…" (a fn has no fields).

## What changed
- `emerge/emerge/lang/native/rt.eg`: `region_end` copies out, besides what is handed on, everything a module variable reaches (`rt_roots`)
  and what values made before the mark were given during the pass (`rt_fix_old`: a map that got entries, a list that grew, their arrays
  too). Old values are walked once per copy through a table at the top of the heap (`rt_seen`), cleared slot by slot. A walk too large for
  the table is a named failure (CIE-EG P2). `rt_text.eg` regenerated.
- `codegen.eg`: the slots of every module variable (and its export) listed in `rt_roots_table`, handed to the runtime at the start.
- `emerge/emerge/lang/native/tests/region.eg`: R-01..R-06. `bin/emerge`, `bin/emerge.exe` rebuilt; `emerge.cos`; `cie-eg.spec` ADDENDUM.
- EmergentGraphics (its own commit): the kept layer is in the player's state; `bin/egx.exe` rebuilt with this runtime.

## Checked
- Fixed point at stage 3; `bin/emerge.exe` byte-equal whichever compiler builds it.
- tests/region.eg: 6/6 with this compiler; the compiler before it fails R-01 ("push needs a list, got fn"), the same failure his window had.
- Cost: 2000 passes 3033 ms against 2755 ms before (about 0.14 ms a pass). Memory still freed: 1.3 MB peak over 2000 passes.
- EGX: core 93, interaction 13, layers 9, builtin 9, components 33, fluid 523/0.
- Not run on Windows here (Wine does not run in this container).

## The coder's part
The roots, the walk and its table are the coder's; the request, "regions per gate" (2026-12-02) and "cie-eg is meant for all of this" are his.
