# 0.60.550: Clear Glass starts with no window (a setting of its compartment); the 3B model measured; the coder's faults on the record

James, 2026-11-15: "that first. then what if we disable clearglass ui to startup, have it in the settings for the compartment?" · then,
mid-work: "supposed to use failure mode reports, fault taxonomy, graphs, and memory to not repeat the same mistakes."

## A system's window at start (SC2 expanded)
- A new COS setting, **Window at start** (`start.window`): open or tray. It is offered for a system whose compartment declares how it starts
  without its window (`runtime.process.ui: { start, trayEnv }`). For a system that declares none it is refused, with the reason.
- **Clear Glass declares tray by default.** It uses its own tray-only mode (`CG_HEADLESS=1`): its backend on :7704, co-pilot and the
  automation engine run, and a window opens from its tray. Choosing open in its Configuration tab brings the window back at its next start.
- No new Clear Glass code: the tray-only mode was already there.
- Proof: `test-cos-console` CC-13 checks that the setting is offered with its declared default, that tray is in the spawn and open isn't,
  that a system with no window declaration is refused, and that Clear Glass's compartment declares tray. CC-01 to CC-12 are green. CC-09
  fails: it is Clear Glass's page driver, which exits on opening a window on this PC, on the unchanged base too.
- Not seen live: COS applies it at Clear Glass's next start, once this branch is what COS runs.

## EMB2 slice a, measured
His installed model (qwen2.5-coder-abliterate 3B) loaded on the GPU once memory was freed: 7.4 s to load, 62 tokens/s.
- **The task benchmark:** Emerge 0/4 and JavaScript 0/4.
- **The chunk benchmark:** 0/1 whole and 0/1 chunked.
- **Through the rung:** it fixed the compiler error it was given. Then it returned the same wrong answer three times, writing `if` branches
  as values the way Rust does, so the function returned null.
- **The card:** it gained a line about `return`. Rerun, nothing changed.

The model is the limit: it fails the JavaScript control too. The rung did its job. Prediction T2-P5: its first half failed; its second half
held but shows nothing about Emerge.

## Failures on the record (his rule)
Six of the coder's faults from this session went to Cortex's failure record by its route (`lib/failure-post.js`), each with the rule that
prevents it:
- `coder.shell-escaping` (6 times this session)
- `coder.crlf-anchor`
- `coder.edit-swallowed-line`
- `coder.stale-tree`
- `coder.unchecked-record` (the model run hit memory pressure the record already held)
- `bench.hid-a-model-that-did-not-run`

The same rules are in the coder's memory. Found in the record: `memory_pressure` is stored as 5 separate failure modes with 1 occurrence
each, not one with 5. The intake doesn't dedup that class.
