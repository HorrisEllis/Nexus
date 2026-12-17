# CHANGELOG 0.60.913 — his questions are a .framework RAID runs at every layer

James Brooks, 2026-12-13: "im saying thats a decomposition pipeline for reverse engineering an end state." · "can you make those questions into a .framework that raid can use? like recursive decomposition. each layer and each architecture."

The questions, the recursion and the direction are his; the answer shapes, the stopping rule and the code are the coder's.

## What it is
- **raid/pipeline/frameworks/breakdown.framework**: his questions word for word, in order, editable. Also in the file: the architectures (program, plan), how deep it goes (3), and when a piece counts as only a few pieces (7). It replaces breakdown.framework.eg of 0.60.912.
- **raid/pipeline/breakdown-layers.eg**: the recursion. Each piece is asked its size. Over one function, it is the end state of a layer of its own. Each layer is a table in a folder inside the one above; a run cut off goes on from disk.
- **RAID**: the decompose step of run.framework names its framework. It still says "decompose"; "breakdown" there, or on a request, uses this one. Every layer goes into the request's DAG.
- framework.eg builds natively now: a function inside a block was the only thing stopping it. Same behaviour, its 10 tests pass.

## Measured (qwen2.5-coder 3b)
- His changing canvas: 3 layers, 32 tables, 73 smallest pieces, 308 questions in 383 s. 33 gaps: 17 still too big at layer 3, 13 in two homes, 2 circles, 1 unreadable list. The first layer's spec compiles. In the request's DAG: 73 units, none open.
- What failed on the way, and what each taught:
  - "About how many lines of code?" with the idea around it: everything was 1 or 10, so nothing was broken down (6 right of 12). "How many separate functions?", the piece alone: 12 of 12 on pieces not used before.
  - Every question asked of a piece 2 functions big: it made up a whole app inside each. A small piece is now asked only for its own pieces.
  - "behavior:" and "platform:" as labels came back as components. Answers are now shown under their question.
  - "List the N functions it is made of": 1 of 9. "Inside, it does its work in N steps": 9 of 9.
- A plan instead of a program ("get the first paying customer"): 114 questions, 1 layer, 38 pieces, and a poor answer. It described a customer database, not how to find a customer. The 3b writes code; this needs another model or his answers.
- Tests: breakdown 9, breakdown-layers 9, run-graph 5, run-idea 3, framework 10, all passing.

## Not done
- A whole request run through RAID with it, from Copilot. The step is tested with handed-in answers and the layers with the real model, not the two together.
- Worked examples for each smallest piece, so the queue (iterate.eg) can write them.
- The pieces of one small layer do not say which needs which.
