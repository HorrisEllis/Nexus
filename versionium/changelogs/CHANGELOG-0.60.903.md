# CHANGELOG 0.60.903 — the platform core decides, the compiler reads

James Brooks, 2026-12-13: "That keeps it easier to use. Small llms more capable. Let's get that and everything that the core need implimented to the core."

- Platform core files declare bundle, system, suffix, backslashes and doors; emerge.eg and codegen.eg read them; no target names in the compiler's decisions.
- A door (surface, speaker, net, proc_pid, env_set, service) is answered only where a platform core declares it; elsewhere refused by name.
- 5 programs x 2 targets byte-identical (emg33-cli, terrain tests, narrow tests, Emergence play, the compiler itself); fixed point bd680c78.
- terrain.eg: the status words are data, kinds/spec/status-words.eg; tests 8/8.
- Still in code, said: the default target, and the two systems the code generator can write for.
