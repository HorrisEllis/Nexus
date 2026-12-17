# CHANGELOG 0.60.912 — the 3b writes small pieces without going backwards; his questions take an idea apart

James Brooks, 2026-12-13: "can you do this in away that a 3b could make it? could even make it iterative using sigmas and deltas for regression gating via the relational field, so it can iterate over and over without regressing. i need copilot to have that. using the contract drainer. like a queue." · "idea -> analysis pipeline working bidirectionally from the end state." · "maybe use ids or uuids per piece so they can be injected into the next task. tagged with complete when they are mapped out?" · "each missing piece would place a gap so it doesn't halucinate"

The ideas are his; the code, the examples and the wordings marked so are the coder's.

## raid/pipeline/iterate.eg, iterate-emerge.eg, iterate-cli.eg
- A piece is one function with worked examples, a contract on a queue. A new version crosses into its relational field only when it loses nothing the best one held (delta 0) and, once all hold, is not slower than the best's own band. Every crossing is in the piece's ledger. A finished piece given a new example goes back on the queue, the old examples still binding.
- The queue goes straight to the next piece. RAID's present drainer (raid/reasoning/worker.js) takes one contract every 15 seconds.
- Measured with qwen2.5-coder 3b, alone:
  - 14 sound pieces, first run: 5 of 14, and no retry ever helped. The cause was in what it was given: the syntax card's sample returned `{ items: out }`; the compiler's reason never reached it; shown its failed try it copied it; it left out a parameter.
  - those four fixed, the same pieces: 13 of 14 in 80 s (the card was fixed looking at these, so this number flatters).
  - 12 pieces it had never met, run once: **10 of 12 in 127 s**, 7 on the first try. That is the fair number.
  - The 23 finished functions hold all 100 examples, shown and not shown (raid/pipeline/pieces/sound.eg, between.eg). Nothing held was ever lost.
- Tests: iterate 8 of 8, iterate-emerge 6 of 6.

## raid/pipeline/breakdown.eg, breakdown-cli.eg, frameworks/breakdown.framework.eg
- His questions, word for word, as data. The table is the memory, on disk; every component and primitive has a uuid and is mapped or a gap. What it gives: the order to build in, the file tree, a .task for each primitive, and a spec.
- What keeps the model honest is not the model: "could it work without this?" the 3b answers YES to everything (8 right of 14). "Does this need what that gives?" it gets 13 right of 14, so that is asked, both ways round, the running order settling a tie. Load bearing is read from the table, not asked.
- Two ideas run: a sound tool (69 questions, 65 s, 7 gaps) and a canvas that changes into another tool (53 questions, 45 s, 1 gap). Both specs compile: no circles, no relational field missing.
- Tests: breakdown 7 of 7.

## Not done
- Between the two halves: a primitive needs worked examples before the queue can take it, and nobody writes them yet. A model must not be the only one to write what judges it.
- Copilot does not call either yet. Nothing is on COS's canvas.
- The table still misses things (file_saver is not said to need the processor), and the 3b puts Python words in a description (numpy).
- The model door sometimes garbles an ask (once in this session; the same ask then passed). Cause not found; the queue asks again up to three times.
