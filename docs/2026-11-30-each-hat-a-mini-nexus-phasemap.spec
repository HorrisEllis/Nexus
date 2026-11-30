# docs/2026-11-30-each-hat-a-mini-nexus-phasemap.spec — each hat a mini Nexus: a compartment with its own ledger, thinking one thought at a time
# through a small pipeline, with every Nexus system in reach. Inventor: James Brooks; the ideas and the calls are his, quoted and dated. The
# reading, the cut into phases and the order are the coder's, named as such, to confirm with him.

origin: >-
  James, 2026-11-30: "using models or compartments as working memory for agents? or node files? or what about compartment for copilot. what if
  we give hats, and models tiered memory, long, short and working. associative, pattern, crystalization, like each of them a mini nexus?" ·
  "no. hats are agnostic." · "yes like a hat is a compartment. like expanding their context window in a way. like each hat has a ledger,
  context can use a mini pipeline." · "nexus is my cognition externalized, so what if they had a small version themselves. all of their
  thoughts, a pipeline, that isn't fixed. just one though or word at a time. use the ledger, model, etc as a external context window." ·
  "yes. and has full access to the intelligence system. like copilot also uses raid. all the agent tools. all the commands from each system.
  connected to the chat. like we could have copilot wired in. like always default to the small relational model. like the chat needs to be
  like you. also need more stability. need to get nexus working end to end."

status: "MAPPED 2026-11-30. Nothing built."

reading: >-
  The coder's reading, to confirm. A hat is agnostic (any model or agent wears it) and a hat is a COS compartment: the memory is the hat's, not
  the model's. Each hat holds a ledger (node files, persistence law of 2026-11-14) and tiers in it: working, short, long; associative, pattern,
  crystallised. The model thinks one thought (a step with its own end state, gated) at a time; before each, the hat's mini pipeline puts into
  the model's window only what that thought needs from the ledger, so the ledger is the context window and a small model is not held to its
  own. The pipeline is not fixed: the next step is chosen from the last. The hat reaches the Intelligence system, RAID (as Co-pilot does), every
  agent tool and every system's commands through their routes, and the chat is wired to it. The default is the small local model ("the small
  relational model": read as the smallest model, reading through his relational field; to confirm); a larger one only when it cannot.
  Costs said: one word at a time is likely too fine (each step a model call; errors compound): a thought per step is the proposed size; what
  is pulled back into the window decides quality and is measured on its own; a hat's ledger grows and needs crystallisation (short into long).

decisions:
  HN_D1_where_the_memory_lives:
    status: "DECIDED 2026-11-30 (his)"
    chosen: "With the hat, never the model: \"no. hats are agnostic.\" · \"a hat is a compartment\""
    axioms: ["§5.9 each system holds its own data (a hat's memory is its compartment's)", "persistence law 2026-11-14 (every part a node file)", "§0.3 nothing lost"]

phases:
  HN1_the_hat_is_a_compartment_with_a_ledger:
    status: OPEN
    depends_on: []
    files: [lib/hat-forge.js, copilot/chat/server.js, cos/manager/server.js]
    does: >-
      A hat is made as a COS compartment (POST /api/cos/compartments, as the chat's upload does today) holding the hat's ledger: one node per
      thought and per exchange, in tiers (working, short, long), with the hat's own rules (hat-forge validate). Any model may wear it; what it
      remembers is read from the hat. The chat's own hat (Co-pilot's) is the first.
    proof: "the chat's hat exists as a compartment; two models in turn answer from the same hat and each sees what the other said, from the hat's ledger"

  HN2_one_thought_at_a_time:
    status: OPEN
    depends_on: [HN1_the_hat_is_a_compartment_with_a_ledger]
    files: [copilot/chat/server.js, cos/automation]
    does: >-
      The hat's mini pipeline: each thought is a step with an end state, run through a gate; before it, the context it needs is assembled
      from the hat's ledger into the model's window; after it, the thought is written to the ledger; the next step is chosen from the last (not
      a fixed list). The size of a step (a thought, not a word) is measured, not assumed.
    proof: "a question too big for the 3b's window answered in steps, each step's window under the model's limit, every step a node in the hat's ledger"

  HN3_everything_in_reach:
    status: OPEN
    depends_on: [HN1_the_hat_is_a_compartment_with_a_ledger]
    files: [copilot/chat/server.js, idearium/cli/route-commands.js]
    does: >-
      The hat reaches the Intelligence system (patterns, crystals), RAID (every request goes chat → RAID → the system that answers, as Co-pilot
      does), every agent tool and every system's commands, each through that system's route (sovereignty), and the chat is wired to it, so
      the chat can do what the coder does: investigate, read logs and stores, run commands, in plain words.
    proof: "in the chat, in plain words, the chat finds why a store went stale (the 2026-11-30 split) without the coder"

  HN4_the_small_model_first:
    status: OPEN
    depends_on: [HN2_one_thought_at_a_time]
    files: [copilot/chat/server.js]
    does: >-
      The default is the smallest local model ("always default to the small relational model"); a larger one, then the lifeline, only when it
      cannot, said and recorded why (his 2026-11-29: "no lifeline. only when it can't handle it").
    proof: "a day of chat: the share answered by the 3b, each escalation with its recorded reason"

  HN5_crystallise:
    status: OPEN
    depends_on: [HN2_one_thought_at_a_time]
    files: [lib/hat-forge.js]
    does: "Working memory folds into short, short into long; what recurs crystallises (WARP's crystals) so a hat's ledger stays small enough to read."
    proof: "a hat's ledger after a week of use: its size bounded, and an old answer still found from its crystal"

  HN6_the_proof:
    status: OPEN
    depends_on: [HN2_one_thought_at_a_time, HN3_everything_in_reach, HN4_the_small_model_first]
    files: [docs/FRAMEWORK-THREADS.md]
    does: >-
      Predictions written before running (his proof rule): the same questions on the 3b with and without the hat's ledger and pipeline,
      judged by someone other than the hands that built it where possible; failures kept.
    proof: "the predictions, the runs and the results in FRAMEWORK-THREADS.md"

order: "HN1, then HN2 and HN3 side by side, then HN4 and HN5, then HN6. His same message: \"also need more stability. need to get nexus working end to end.\" — that is SB1 and the session ledger's open items; this map does not jump ahead of them without his say."
