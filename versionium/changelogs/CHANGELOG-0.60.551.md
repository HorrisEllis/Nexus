# 0.60.551: each try a fresh session with the gate's context and what failed here before (EMB2 slice e)

James, 2026-11-15: "ollama should start a fresh session, using the gates for context, and the previous failure mode or fault" · the same
message: "yes idearium has all of this and i feel like it needs to either move or get copied. look for the phases."

## What changed
- **Each try already starts fresh.** The rung sends one message per try, with no carried history, and Idearium's agent call uses a session
  per try with the cache bypassed from try 2. **The gate's context** was already passed (Idearium's context per gate).
- **What was missing:** what Nexus's failure record holds for that place. Now:
  - Idearium's build reads Cortex's record by its route (`GET /api/failure-modes`) before the rung, filtered to the phase (`<map>#<phase>`)
    and the file, and **every try's brief** shows those entries under "What failed here before (Nexus's failure record): do not repeat it",
    most occurrences first. CS12 alone has been refused 23 times.
  - **A rung that gives up** posts its last failure to the record (`lib/failure-post.js`, where `<map>#<phase>:<file>`, class
    `emerge-rung.<stage>`), so the next fresh session at that place starts from it.
- `idearium/lib/emerge-rung.cjs` 1.2.0 gains `historyFrom(modes, places)` (pure). The rung stays dumb: the history is handed in and the post
  is the caller's.

## The phases for Idearium's parts (his "move or get copied")
- **SW8** (Idearium's census) and the factory map **IF1–IF8** (IF_D1, his: what runs work is COS's) hold the move.
- By the axioms it is a **move, not a copy**: a copy is a second writer of the same thing (§10.3, §5.15, §16.5).
- Where each part goes (RAID, his SW8 leaning for chunks, bricks and steps; or COS, IF_D1) is the census's to show him first. Nothing moved
  in this release.

## Proof
`test-emerge-rung` 9/9. ER-09: the record filtered to the place, most occurrences first; both tries of a run carry the gate's context and the
record's failures, and the last try's failure only from try 2; a give-up posted as the caller posts it appears in the next session's brief;
the wiring in Idearium's build.

## Not done (said)
- No live run with a real model in this slice: the 3B model is the limit (0.60.550).
- Not merged: the D: checkout has another session's uncommitted changes in six of the files these commits touch.
