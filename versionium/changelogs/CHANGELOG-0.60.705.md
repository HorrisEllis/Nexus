# 0.60.705 — pixel_blend_row: a row of pixels blended natively, for EmergentGraphics' see-through fills

James Brooks, 2026-12-05: "show me the fluidity, i want to see it transform from one kind to another in a transition" · "were adding capability
and fluid applications. android, windows, apple, any architecture agnostic"

## What changed
- `emerge/emerge/lang/native/rt.eg`: `rt_b_pixel_blend_row(px, first, n, colour, alpha)`: n pixels from the first blended toward one colour
  at alpha 0..255, each channel (d*(255-a) + s*a + 127) / 255, the same rounding as EGX's `col.blend`. Refused by name outside the pixels or
  with an alpha out of range. Every target (it lives in rt.eg, which Windows' runtime extends).
- `codegen.eg`: `pixel_blend_row` in the builtin table (five arguments). `rt_text.eg` regenerated; `emerge/emerge.cos` hashes.

## Why
Filming EGX's morph (a button becoming the page) found its soft light, eight see-through discs, cost 2161 ms a frame. EGX now blends a
see-through fill's inside a row at a time with this, after two changes of its own (no shape math inside the fill; corners shaded only past
their arc). 211 ms, the same pixels (EGX's design frames byte-equal).

## Checked
- The compiler reaches its fixed point at stage 3 (a new runtime builtin: stage 2 differs from stage 1, stage 3 equals stage 2).
- EGX: every suite green with the new compiler; goldens byte-equal; egx.exe compiles.

## The coder's part
The builtin's shape and the rounding chosen to match EGX are the coder's; the request is his.
