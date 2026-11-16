# 0.60.549: Emerge teaches itself to a model, and a planned .eg is built as itself (EMB2 b, c)

James, 2026-11-15: "okay. the pipeline is meant to program nexus. where is emerge currently? ollama coding it? any coding it?" The answer
was no: EMB2 was mapped and not built. His reply: "Yes, build EMB2".

## What changed
- **The card is Emerge's own (slice b).** `emerge/emerge/lang/cie/card.eg` builds the card that teaches a model Emerge from `self.eg`, the
  language's map of itself. That covers every builtin the interpreter, the native table and the prelude carry, each with its arguments:
  123 today. Above them sit syntax lines kept by hand that now teach `use`, test blocks, lambdas, `try`/`raise` and literal braces. The
  hand-written card of 2026-11-06 said "No imports" and named none of the file, folder or process builtins. It is deleted, not kept as a
  fallback: if Emerge can't give its card, the rung stops and says `no-card`.
- **A planned .eg is built as itself (slice c).** `idearium/lib/emerge-rung.cjs`:
  - The agent writes the module from the card, with its planned `.test.eg` shown in the brief.
  - `eg check` checks it in a shadow: a temporary copy of its system's `.eg` files with the candidate written over them, so its `use`
    lines resolve. Nothing is written to the repo.
  - `eg test` runs its planned `.test.eg`.
  - What failed goes into the next try word for word: the compiler's line and column, or the test's failures.
  - Only the `.eg` lands.

  Idearium's ▶ build now sends a new planned `.eg` (not a `.test.eg`) to the rung before the JavaScript ladder. It finds the test among
  the plan's files.
- **The benchmark no longer hides a model that never ran.** `emerge/bench/bench.js` printed FAIL 0/4 with 0 tokens when Ollama could not load
  the model, as if the model had tried. It now prints the model's error and stops (exit 2), without writing a result file.

## Proof
- `eg test lang/cie/test/card.test.eg`: 3/3. Every primitive `self.eg` finds is on the card; what the hand card lacked is there.
  `self.test.eg` 3/3, unchanged.
- `tests/modules/test-emerge-rung.test.js`: 8/8.
  - ER-07: the card comes from Emerge, and no hand card is left.
  - ER-08: a stand-in model's three tries go compile error → test failure → pass. Only `sys/lib/clamp.eg` lands, and its `use` of a
    sibling is read.

## Not done (said)
- **Slice a, the measurement, did not happen.** On his PC the model did not load:
  - on the GPU, out of memory for a 1.9 GB buffer (GTX 1650, 4 GB);
  - on the CPU, `std::bad_alloc`: only 2.0 GB of commit was free (RAM plus page file) with 4.8 GB of RAM free, and explorer.exe held 2.4 GB.

  The prediction was registered before any run (FRAMEWORK-THREADS T2-P5). The runs are written down in the map, to repeat once memory
  allows.
- **No model has written a .eg through the rung yet.** Only the stand-in has.
- **Slice d (the remaining slices filed as pipeline requests) is held for him.** It would run builds on his live COS, which doesn't have
  this rung until the branch is merged.
- Built on branch `emb2-ollama-writes-emerge` (on top of `pc12e-executable-pipelines`), in a worktree of
  `D:\Backups\Downloads\nexus-0.60.356\nexus`. Not merged.
