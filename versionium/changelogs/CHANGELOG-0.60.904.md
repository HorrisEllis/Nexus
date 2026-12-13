# CHANGELOG 0.60.904 — nothing chooses where a program is built for

James Brooks, 2026-12-13: "I'm saying why would that choose. It's agnostic"

- codegen.eg: built_for(), the system a program was written for, as its code generator knew it.
- platforms.eg here(): the core whose system is the one the compiler was built for. emerge.eg: no hardcoded default target; with none named, the compiler reads where it stands. Two cores with that system, or none, are said by name.
- Programs byte-identical (3 programs x 2 targets); no --target on Linux gives the same bytes as --target linux; fixed point d8fa77ff.
