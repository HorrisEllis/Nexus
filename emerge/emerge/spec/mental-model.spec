# emerge/spec/mental-model.spec — an agent's mental model as one .eg file: a tiny brain, dynamic to the request, kept between sessions.
# James Brooks's idea (2026-12-15). The name "mental model" is his words; the file name and any primitive's name are his to change (§16.8).
# Status: MAPPED (spec first, his law), nothing built. Every piece named under "already in Emerge" exists; the whole does not.
#
# His words, 2026-12-15, 23:04 (verbatim):
#   "i want the models to be able to use a eg file as a mental model thats dynamic to the request. like memory systems, types, like tiny brain as
#   small as possible. like nested by a tiny id or something. uses it as external memory to hold between sessions. anything that it can lose
#   after a restart or another chat. like adapts to the agent. can you spec that also. with emerge thats more possible than ever like
#   neuroplasticity. holy fuck. spec itr"
# Earlier words it stands on: 2026-10-18 (gate-memory map): "gates hold context for each gate, maintain persistence, maybe with ids ... that way
#   restarts don't affect it, context isn't lost ... cystalization memory. associative lattice" · 2026-11-20: "the smaller we can get llms in
#   ollama coding the better" · 2026-12-15: "it all needs to be fields. nothing static" · "anything additive or expands emerge i want added to
#   emerge."

## End state (his framework, backward)
#   A small model, after a restart or in another chat, opens one .eg file and is where it was: what it knows, what it was doing, what worked
#   and what failed for it, shaped to this request. The file grows where it is used and quiets where it is not, measured, never guessed.
# Conditions that must hold for that:
#   C1 nothing it needs lives only in the model's context: everything it can lose is in the file (his "anything that it can lose")
#   C2 it is small enough for the smallest model: only the part the request touches is loaded (his "dynamic to the request", "as small as possible")
#   C3 every piece is addressable by a tiny id, nested (his "nested by a tiny id")
#   C4 it changes with use, by measure (his "adapts to the agent", "neuroplasticity")
#   C5 every change has its cause and can be replayed or undone (WARP 2; §0.3 nothing lost)
#   C6 it is a field like everything else, nothing static (his 2026-12-15)

## First principles (forward, from what Emerge already is)
#   P1 the unit: one node, a field: { id (tiny), kind, value, edges }. Kinds are data (types: fact, step, lesson, gap, preference, pattern, ...),
#      a new kind is a new row, never code.
#   P2 the tiny id: a short path, the nesting itself (e.g. "a.3.1"): its parent is its prefix, so nesting costs nothing and a model can name any
#      node in a few characters. A uuid is kept beside it for identity across files (genesis: UUID per file, every boundary an id).
#   P3 the edges: relational field edges with their constraints (crf.eg). Strength is measured, not set: sigma/delta (sigma_delta.eg) on how often
#      an edge is used and whether using it worked.
#   P4 the change: every write is a crossing (crf.cross) with its cause, into the file's own WARP 2 ledger (ledger_eg.eg); cause-and-effect
#      readable both ways (effects.eg: effects, cause_of, chain).
#   P5 the encoding: CRF-CIE-EG, so it is Emerge's own bytes, hashed, with its relations.

## Where they meet: the mental model
#   One file per agent (the agent's identity is the file's root). A request opens it as a view: the nodes the request's words and task reach,
#   and their neighbours to a depth the model's size allows; the rest stays on disk. The model reads the view, works, and writes back only
#   crossings (what it learned, what it did, what failed). Between sessions the file is the memory.
#   Neuroplasticity, as measure (his word, the coder's reading): an edge used and proven grows its baseline (SD.grow); an edge that leads to a
#   refusal or a regression weakens (the regression gate's record); a node unused across many requests goes quiet (not loaded) but is never
#   deleted (§0.3): it can wake when a request reaches it again. Two nodes reached together often get an edge between them (the association,
#   gate-memory GM4's lattice). Nothing here is a fixed number: thresholds are the file's own settings, declared as fields (crf settings).

## Already in Emerge or Nexus (reuse first, §8.6)
#   crf.eg constraint fields, cross, settings · sigma_delta.eg measure and grow · core/regression.eg · effects.eg · ledger_eg.eg · box.eg (nested
#   boxes with ids) · field/warp.eg, field/causal.eg · gate-memory GM4 the node lattice (BUILT 0.60.157), GM5 the context ladder (BUILT 0.60.156)
#   · learn.spec (lessons that break themselves down) · warp-crystals · the Ollama tape and flight recorder (what each attempt did).

## Phases (each its own file, smallest unit first; non-linear: held back only by a real depends_on)
#   MM1 the node and its tiny id: a node kind and the id path (P1, P2). depends_on: []
#   MM2 the file: one agent's mental model as a CRF-CIE-EG .eg file with its WARP 2 ledger; open, cross, verify. depends_on: [MM1]
#   MM3 the view: the part a request reaches, sized to the model (C2). depends_on: [MM2]
#   MM4 the writing back: a session's learning as crossings with causes; replay and undo. depends_on: [MM2]
#   MM5 plasticity: edges strengthened, weakened, associated and quieted by measure, all by the file's own settings. depends_on: [MM2, MM4]
#   MM6 in the loop: RAID's agents (the .task's agent, the Ollama rung) open their mental model before a task and write to it after.
#       depends_on: [MM3, MM4]
#   MM7 proof: a 3b model, restarted, continues a task from its file alone; measured against the same task without the file (its own baseline,
#       §11.5), the failures kept. depends_on: [MM6]
# Where it lives: Emerge's core, by his law of 2026-12-15 (it expands Emerge); each agent's file in the system that owns the agent.

## Open, his
#   - its name, and the names of its kinds (§16.8)
#   - one file per agent, per agent and project, or per request with a shared root
#   - what "adapts to the agent" should measure first: what worked, speed, or fewest tokens
