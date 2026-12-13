# CHANGELOG 0.60.901 — RB2 slice a: a platform's core declares its runtime bundle

James Brooks, 2026-12-13: "The compiler updates previous iterations automatically and the language encoder is modular. A field also. The shape of the structure is the constraints. The field is the contents."

- emerge/emerge/lang/native/platforms.eg (new): linux and windows each declare the runtime parts they are made of, as data.
- emerge.eg: the runtime is joined from the target's declared bundle; the hardcoded `if target == "windows"` append removed; an undeclared platform or part is refused by name.
- Proof: emg33-cli, the terrain tests and the narrow tests compile byte-identical with the old and new compiler, on Linux and Windows. Compiler fixed point 3e87c7ed.
- PROOF-OF-COMPETENCY: "nothing hardcoded" measured on EMG33c.
