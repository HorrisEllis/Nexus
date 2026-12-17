# raid/spec/2026-11-30-each-hat-a-mini-nexus-phasemap.spec — each hat a mini Nexus: a compartment with its own ledger, thinking one thought at a time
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

  HN_D2_no_bigger_model:
    status: "DECIDED 2026-11-30 (his)"
    chosen: >-
      "i don't see any reason why it would need a bigger model. always use my problem solving framework." The small model is the model; when it
      cannot, the answer is the method (his framework, the constraints, decomposition), not a larger model. HN4 is read against this.
  HN_D3_gates_pass_when_the_constraints_are_solved:
    status: "DECIDED 2026-11-30 (his; the exact rule for hard constraints to confirm)"
    chosen: >-
      "could nexus do that for the agents? maybe gates won't pass until the constraints are solved. maybe rate them by hard or soft, and all
      soft constraints have to be solved before the gates pass." Read: every constraint on a step is rated hard or soft (Emerge's own
      constraint types); a gate passes only when all of them are solved; hard ones are never violated at any step. Same idea as his PC32
      note of the same day ("the pipeline should focus on its constraints maybe we could make that a gate condition. pillar for components").

  HN_D4_raid_reasons_the_model_thinks:
    status: "DECIDED 2026-11-30 (his)"
    chosen: >-
      "what about the model uses raid each choice it makes, like so raid can use tool or agent routing. like raid is the reasoning engine for
      nexus. the llm is the mind." Every choice the model makes (which tool, which agent, which next thought) is a request to RAID, which
      routes it (tool or agent) and records it; the model proposes, RAID decides and acts. HN2's thought-by-thought pipeline and HN3's
      reach go through RAID. Same message: "also can replace node per system with emerge.exe soon. the chat needs to be able to be useful soon."
      (emerge.exe per system is CIE10/CIE11 of docs/2026-11-06-cie-eg-build-phasemap.spec.)
phases:
  HN0_his_framework_for_every_agent:
    status: OPEN
    depends_on: []
    files: [copilot/chat/server.js, docs/innovation-toolkit.md]
    james: '"always use my problem solving framework. could nexus do that for the agents?" (2026-11-30)'
    does: >-
      Nexus runs his problem-solving framework (the Innovation Toolkit, Section 0) for the agent before and around each thought: the problem,
      its constraints (hard and soft), its gaps, the dialectic alternatives; the agent receives the framework's output as the step's brief,
      so a small model never has to hold the method itself.
    proof: "a request in the chat: the step's brief shows the framework's parts filled by Nexus, deterministically, before the model is asked"

  HN7_gates_closed_until_the_constraints_are_solved:
    status: OPEN
    depends_on: [HN0_his_framework_for_every_agent]
    files: [cos/automation, docs/2026-11-08-pipeline-canvas-phasemap.spec]
    james: '"maybe gates won\''t pass until the constraints are solved. maybe rate them by hard or soft, and all soft constraints have to be solved before the gates pass." (2026-11-30)'
    does: >-
      A gate's pass condition is its step's constraints: each rated hard or soft; the gate stays closed while any is unsolved, and reports
      which, so the next thought works on exactly that. Shared with the pipeline's gates (PC32, PC40a notes of 2026-11-30).
    proof: "a step with one soft constraint unsolved does not pass; solving it passes the gate; the gate's record names each constraint and its state"

  HN8_learn_index_bound_decompose:
    status: OPEN
    depends_on: [HN1_the_hat_is_a_compartment_with_a_ledger]
    files: [lib/hat-forge.js, copilot/chat/server.js]
    james: '"a processes for the agents to learn, like a dag, index context into a table, then use the tables boundaries as boundaries? then maybe like a decomposition tool?" (2026-11-30)'
    does: >-
      The agent's learning process: what it reads is indexed into a table (rows of facts, each with its source); the table's edges are the
      agent's boundaries (it acts only on what the table holds, a gap is named when it needs more); work is laid out as a DAG; what is too
      big is decomposed with Nexus's own decomposition and chunking tools (reused, not rewritten), each part within the model's window.
    proof: "a task bigger than the 3b's window: its context table, its DAG and its parts shown, each part answered inside the table's bounds"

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

order: "HN0 and HN1 first, then HN7 and HN8, then HN2 and HN3 side by side, then HN4 and HN5, then HN6. His same message: \"also need more stability. need to get nexus working end to end.\" — that is SB1 and the session ledger's open items; this map does not jump ahead of them without his say."
