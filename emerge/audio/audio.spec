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
  lfo: { status: BUILT, at: "2026-12-12", version: 0.60.895, tools: 25, proof: "tests/lfo.eg: v1's own test scenarios and more, 63 510 values, 0 differ" }
  osc-va: { status: BUILT, at: "2026-12-12", version: 0.60.895, tools: 23, proof: "tests/osc-va.eg: v1's renders and more, 82 000 samples, 0 differ" }
  env-adsr: { status: BUILT, at: "2026-12-12", version: 0.60.895, tools: 18, proof: "tests/env-adsr.eg: v1's scenarios and more, 98 648 levels, 0 differ" }
  next: "pattern-store (24) · spectral-features (15) · stereo-tools (14) · seed-registry · onset-detector · scale-key · unison-stack · … (the
    pipeline's order; 44 to go)"
  proof_by_replay: "a kernel whose v1 test drives it sample by sample (lfo, osc-va, env-adsr) is replayed: the oracle runs every scenario of
    v1's <id>.test.mjs and more, Emerge's test runs the same list in the same order, and every value must be v1's; equal on v1's own inputs,
    v1's own checks hold for it"

open:
  - "speed (tests/speed.eg, one channel, 48 kHz): 0.60.896 (the compiler's fast paths) filter-svf 44x real time (1 stage) / 27x (3 stages),
    delay-line 7x (its LFO's sin a sample: Emerge's fdlibm sin 365 ns), lfo 37x, osc-va 96x, env-adsr 99x; before, 8x / 4x / 2x / 8x / 37x / 40x.
    What is left: a box per fractional intermediate (16 bytes, ~10 ns): unboxed fractional locals (type inference in codegen) is the next lever."
  - "Looking Glass's music zip (apps/emergence/zips-src/music/engine) still carries its own copies; it takes these at its next build (EMERGE_BIN's
    tree), the Looking Glass copies then kept as superseded."
