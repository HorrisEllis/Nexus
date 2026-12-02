# 0.60.672: WARP 2 replaces SISO in the spec compiler; the pipeline understands its failures; COS holds Clear Glass

James Brooks, 2026-12-02: "i want siso replaced asap. like emerge needs to use it for code. like siso." · "warp 2 makes deterministic more
dynamic." · "get the pipeline working end to end. need proof." · "when it fails, it needs to understand why, the conditions and how to fix it."
· "cos is going to be an operating system at some point. i prefer one program unless there is a benifit to it."

**WARP 2 (his own; SISO is his mentor's, Jonathan Bailey's)**
- The spec is `warp/spec/warp-2.spec` (moved from `emerge/emerge/spec/field.spec`, history kept; his: "identity is important"). WARP 2 is the
  engine; a field is what it builds. Decisions W_D1 (one engine, an API channel, a config per system), W_D2 (its channel on RAID's drawbridge),
  W_D3 (packaged and shipped on its own) in `docs/2026-11-29-warp-2-constraint-relational-field-phasemap.spec`.
- Built in Emerge: synthesis (`emerge/emerge/field/synth.eg`, 6/6: a layer's variables combined into a field, fields managed per layer), the
  front door (`translate.eg`, 7/7: intent, signal, noise, gaps as questions), the one instrument (`wave.eg`, 5/5: sigma and delta on a baseline
  each signal learns from its own peaks, his T4). Replayed on 9,352 recorded Orchestrator events: CFR as it ran opened 0 gaps (sigma never above
  0.234); the instrument opened 1,442. T4-P1 confirmed; T4-P2 open (about 15% flagged, likely too many on a bursty pulse).
- The front door is on RAID's drawbridge: `POST /api/raid/field/translate`; every `POST /api/raid/input` keeps its understanding on its node and
  its gaps go with the contract as questions (test-raid-input RI-08). The chat asks it: "warp" now finds WARP 2; "what have we talked about?"
  answers from his turns; something unknown is one question.
- **SISO replaced in Idearium's spec compiler:** `idearium/spec-engine/spec-compiler/warp/index.js` (Pillar's event and gate; every event a link
  in Emerge's field, caused by the event whose gate made it; expectations declared before the run; a broken one a gap naming both ends). The five
  compiler files and four tests moved; the compile declares it must reach `compiler.complete`; 8 suites, 215 tests pass; a real compile of
  warp-2.spec records spec.load ← … ← compiler.complete. The compiler's SISO copy is archived (`_archive/2026-12-02-spec-compiler-siso/`).
  21 files elsewhere still load SISO.

**The build pipeline**
- A failing script's own reason now reaches the run (19 runs had said only "no error text").
- The gate's clipboard (`cos/build/notes.eg`, 3/3): each failure read into its condition and fix; a condition (memory, a system down, time) is
  fixed and the same way tried again; the queue starts Idearium through COS when it does not answer.
- The plan works backwards (`cos/build/backplan.eg`, 8/8): pieces wait only on what they need; each piece is read word for word by Emerge's say
  through RAID (`POST /api/raid/read`) and mapped to Pillar's primitives, Emerge's operations and Nexus's own functions before it is built.

**COS**
- COS holds the windowed systems in his session (`cos/app/desktop-systems.js` hold(), the decisions in Emerge: `cos/session-hook/decide.eg` 4/4):
  started when health misses twice, never twice, restarted 1/3/8 s, ten an hour then it says so; the supervisor asks by `.ask` and reads `.state`;
  their process ids go to the resource manager and the balancer. No start error is ever uncaught again ("spawn electron ENOENT").
- The model engine's RAM prompt cache is capped per model (`--cache-ram 512`; its default 8,192 MiB took COS down three times).
- Nexus's dependencies: `GET /api/cos/deps` (132 of 368 packages and npm's `.bin` were missing after 2026-12-01's delete), `POST
  /api/cos/deps/install`, and a popup in COS's shell with Download and install.

**Emerge native**
- Processes on Windows (`rt_win.eg`: CreateProcessA, WaitForSingleObject, GetExitCodeProcess, TerminateProcess), chosen on `--target windows`;
  `tests/modules/test-native-windows-proc.test.js` 4/4. `emerge.exe` rebuilt itself natively in 4 s (not installed over the 11-30 build).

**Not done, said:** the pipeline has not yet landed a phase end to end today (RQ1's run was cancelled; IH7 had no agreed examples); the small
briefs and WARP 2's causes are not yet in the retries; 21 files still load SISO; CF1 parts (b), (d)–(i) open; Looking Glass not started in Emerge.
