# emerge/audio/audio.spec — the kernels' home: ERAVOS's audio engine, one component's kernel a file, in Emerge.
# Owner: James Brooks (the engine, its spec, the calls). The coder's part (the ports, the tests) is named as the coder's.
# His words: 2026-11-24 "invent our own? specifically made more eravos?" · "dynamic, load balancing, signal to noise? wait for emerge"
#   (Eravos-Canvas specs/eravos.engine.spec, EN0-EN6) · 2026-12-11 "we had this all specced" · "like emerge is meant to build the smallest
#   possible eg file. smallest primitives, for the smallest core. like you should be using emerge in nexus so you improve it" · "i want the
#   audio engine done in relatinon with the spec" · (where the kernels live) "that would be emerge right?"
# The spec this follows, unchanged: eravos.engine.spec EN3 "each component's kernel written in Emerge against its contract; checked equal
# (bit-close) to today's JavaScript kernel by its own tests and the null render". Made stricter here (2026-12-12): equal, bit for bit.
# The work as a pipeline on his canvas: raid/pipeline/pipelines/audio-engine.pipeline (49 kernels in the order v1's tools use them).

shape:
  kernel: "<id>.eg — v1's tools/music/components/<id>/<id>.js line for line; its state in float buffers; ins, outs a float buffer per
    channel (v1's Float32Arrays); a knob a number or a float buffer of n (a-rate); float32 rounding (M.f32) where v1 stores into a Float32Array"
  test: "tests/<id>.eg — v1's own checks (<id>.test.mjs), then exact against v1's kernel: tests/oracle/<id>.mjs writes v1's input and output as
    bit patterns (tests/golden/<id>-*.bits); tests/kit.eg reads them and counts differing samples, which must be 0"
  run: "(from emerge/audio) emerge tests/<id>.eg -o build/t-<id> && build/t-<id>"

axioms: ["§17.13 a missing capability is built into Emerge (the maths, the float buffer)", "§1.1 nothing exists until proven", "§3.5 every
  component its own file", "§0.3 nothing lost (the Looking Glass copies kept there, superseded here)", "his 2026-12-09: a borrowed standard
  is said (fdlibm, in <emerge>/math.eg)"]

kernels:
  filter-svf: { status: BUILT, at: "2026-12-12", version: 0.60.894, tools: 39, proof: "tests/filter-svf.eg 32/32; SVF-10 8 scenes, 48 000 samples, 0 differ" }
  delay-line: { status: BUILT, at: "2026-12-12", version: 0.60.894, tools: 15, proof: "tests/delay-line.eg 16/16; DL-10 3 scenes, 36 000 samples, 0 differ" }
  next: "lfo (25) · pattern-store (24) · osc-va (23) · env-adsr (18) · spectral-features (15) · stereo-tools (14) · … (the pipeline's order)"

open:
  - "arithmetic on fractions boxes (16 bytes an op): every process() runs in a region a block; filter-svf ~2.4x real time mono. gap-floats is
    half closed (storage flat since 0.60.894, arithmetic not)."
  - "Looking Glass's music zip (apps/emergence/zips-src/music/engine) still carries its own copies; it takes these at its next build (EMERGE_BIN's
    tree), the Looking Glass copies then kept as superseded."
