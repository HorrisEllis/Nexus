# CHANGELOG 0.60.902 — a platform's core is its own file

James Brooks, 2026-12-13: "Nothing should be hard coded."

- emerge/kinds/core/platforms/linux.eg and windows.eg (new): each platform's core, a box declaring its runtime bundle.
- platforms.eg reads the target's core file; the table written in code (0.60.901) is gone. A missing core, or a part the compiler does not carry, is refused by name.
- Proof: 3 programs x 2 targets byte-identical; fixed point 09e9b3ce.
- Found, not yet fixed: codegen.eg's own list of targets.
