# 0.60.675: the 3b gets its tools again; helpers that add no meaning are refused; the rung's hold goes through the gates

James Brooks, 2026-12-02: "yes, the pipeline needs to work. right now." · earlier the same day: "when it requests data should be injected into the gate not the model ... use dynamic context allocation per gate." · 2026-11-24: "i dont see any reason why breaking it down would hit a limit" · EMB9: break down "before it loses its meaning".

Maps: docs/2026-10-17-pieces-not-order-phasemap.spec EMB8 (settled_2026_12_02), docs/2026-11-26-raid-queue-and-signal-field-phasemap.spec RQ_D3 (memory_types_2026_12_02).

What RQ2's build showed:
- Every tool request was 4,109 to 5,927 tokens against the 3b's 4,096, so the 3b never got its tools.
- The rung nested helpers without end: `get_lineage_helper_helper_helper_helper_helper`, 69 pieces growing to 106.
- The rung held before any gate saw the problem, so the build ended "no error text".

Changed:
- **The gate holds its tools and its budget.** `build-pieces.gatetype` and `build-defined.gatetype` now carry `tools` (read_file, search_files, file_tree, query_recall, each with its measured size) and `context` (4,096; answer room; room for each tool call).
- **The builder no longer asks in discover mode.** `toolPlan` in cos/build/emerge-build.js ranks the gate's tools by relevance to the piece with `context.eg`, and offers only what fits beside the brief. A brief too big for any tool is asked plainly, and that is recorded.
- **`context.eg` counts a tool by its measured size** (`size_of`). Test: 3 of 3.
- **A helper that only renames its parent, or repeats its job word for word, is refused.** That's `adds_meaning` in idearium/lib/gaps.eg, rebuilt into the copy the rung runs (eg-build/gaps/main.js only; its bundled runtime is untouched). It's a meaning check, not a count. The gap then climbs the next way. Test: 21 of 21.
- **The rung's hold goes through the pieces gate.** The red is named, its fault is filed, and the same red twice is a gap that holds.

Checked:
- The budget on three briefs: 2,000 characters gets 4 tools; 6,000 gets 1; 9,000 gets none and is asked plainly, recorded.
- The rebuilt gaps module answers `adds_meaning` and keeps `guard` and `may_name`.

Not proven: RQ2 was started again on this code (run 534f706f), but COS was not answering under load when this was released. Its result is the proof still owed.
