# docs/2026-11-26-raid-queue-and-signal-field-phasemap.spec — the request held in RAID's queue until its pipeline meets it; one ledger by id;
# the signal-to-noise metrics of every input, through WARP 2 and the constraint field, to the questions that matter, adjustable so it learns.
# author: james-brooks (the ideas and the direction are his; the coder wrote this origin and the phases from his words, 2026-11-26)
meta:
  status: "MAPPED 2026-11-26, from his words in the session that started the pipeline building end to end. Nothing built."
  james: >-
    "work from inside nexus and use what you can to reduce all you usage as much as possible using nexus. give capacity, not hand holding. get
    nexus building from the inside out. get the pipeline working, using the pipeline as much as possible. like the canvas needs to expand. need
    the raid queue to be where the request is stored until its moved through the raid pipeline. needs a ledger that corralates with the
    contracts, nodes, and all the context by id." · "we need metrics for the signal to noise filter for inputs to run through warp 2, and the
    constrain field using axioms and the combined synthesized metrics as multidimential fields to remove the noise, then we can have pre-req
    from those metrics so we know what questions are important, using the intelligence system. it needs to have these adjustable so it can
    learn overtime. as fluid or dynamic as possible, for learning over time."
  reuse: >-
    RAID's queue and contract intake (cortex/core/raid/contract-intake.js: "the one door every build source", one-contract-raid-releases map);
    COS's request kept as files (cos/pipeline/runs.eg: run.run, dag.dag, steps/*.step, gates/*.gate); the DAG from the end state
    (cos/pipeline/backward.eg); RAID's per-edge SNR pre-gate (cortex/core/raid/snr-filter.js, docs/raid-snr-filter.spec); the metric point,
    compartment stats and learning loop (ML1-ML3, docs/2026-10-30-compartment-metrics-and-learning-loop-phasemap.spec); WARP 2 and the
    constraint relational field (EM2, RF1, CF1; sigma measures deviation, delta measures gaps); PC31 (the first node the request, the last the
    end state).
  credit: "WARP 2, the constraint relational field and this framing are James Brooks's. RAID's SNR filter is Nexus's; SISO is his mentor's and is not used here."

decisions:
  RQ_D3_raid_runs_the_request_through_the_pipeline:
    status: "HIS DIRECTION, 2026-12-02 (\"im thinking\"): recorded, each part mapped below; what is to confirm is named"
    james: '"yes raid actually is better since its the reasoning. but also stored in cortex. i am thinking for cortex to have serveral memory types, ledgers for each new piece of date the meta data for where, why, status, date and time, the agents involved, everything important for provenance. the gates hold the context. the system needs to learn from faults and failure modes, which is the point of the event ledgers for each systems events, like each event is recorded per request or contract, one at a time, like in the pipeline should the lifecycle of each contract. than it records causality, can debug, visual canvas for all of the systems activity, cause and effect, help it improve itself or the users reasoning, systematize things, optimize the process, the pipeline is going to be unbelievably huge, then it can eventually be for the memory architectures, like spacially which is one point of the nodes. and the automation engine. like everything routes through raid, raid uses the pipeline to run the request im thinking."'
    reading: >-
      The coder's map of it, each part to the phase that carries it:
        - RAID is the reasoning, so a fault is RAID's to reason over, and stored in Cortex (the book keeper): Cortex's one failure-mode writer
          (FMR2) now keeps cause, effect and liesIn (0.60.671, EMB8); RAID reading them is RQ6/RQ7's.
        - everything routes through RAID; RAID runs each request through the pipeline: RQ1 (the request in RAID's queue until its pipeline's
          contract is met), PC16, CS_D8 (RAID's always-on half in COS).
        - a ledger for each new piece of data, with its provenance (where, why, status, when, the agents involved): RQ2, expanded below.
        - the gates hold the context: PC5, PC32, EMB8 (each gate's own node, 0.60.669).
        - each system's events, recorded per request or contract, one at a time, the contract's lifecycle in the pipeline: PC28, SW3, TL3.
        - causality, debugging, the canvas of every system's activity, cause and effect: RFR2 (Intelligence), PC26, IF10, the flight map.
        - several memory types in Cortex: today only by time (cortex/memory/tiers.js: working, short, long); which types he means is his.
        - spatial memory (one point of the nodes) and the automation engine: later, on the same ledger.
      To confirm with him: the memory types; whether a fault's record lives in RAID's data (RAID in COS, CS_D8) with Cortex keeping a copy, or
      in Cortex with RAID reading it.
    settled_2026_12_02: >-
      James, 2026-12-02: "cos is supposed to be the service. not nexus. the systems will use emerge.exe instead of js. then cos can hook them
      into the service through that. i am building this from the goal of a operating system." With CS_D15 (his, 2026-11-30: COS is the
      service, later the operating system; Nexus one project it runs) and CS_D8 (RAID's always-on half in COS's exe): a fault's record lives with
      RAID, inside COS the service, and Cortex keeps a copy (his "but also stored in cortex"). Each system runs on emerge.exe, not node, and
      COS hooks it into the service through it (CA4's session hook, CIE13). The deciding parts built so far are Emerge already (gate.eg,
      steps.eg, ways.eg, run-ledger.eg) and move with RAID; their JavaScript doors (COS's manager routes, Cortex's failure-mode route) are what
      emerge.exe replaces. Still his to confirm: the memory types.
    memory_types_2026_12_02: >-
      James, 2026-12-02, answering the memory types (his reply quoted the architecture he agrees with): "Yes. You're describing externalizing
      context into a database so a model can work beyond the limits of its native context window" · three layers: working context (in the window),
      persistent context (outside the model), retrieval and assembly · "Different databases serve different kinds of memory": relational
      (canonical records, requirements, task status, decisions, contracts, results), graph (relationships, dependencies, causal links), vector
      (semantic recall), document (original conversations, source, artifacts), event log (what happened, when, what changed and why: chronology
      and provenance) · "storage capacity is not reasoning capacity".
      Each type to what Nexus has (the coder's map, to check): relational, Cortex's JAA tables (cortex/memory/jaa-db.js) and RQ2's ledger by id;
      graph, RFR2's causal kernel (intelligence/rfr2) and Cortex's causal lookup; vector, Cortex's semantic search (nomic-embed through Ollama,
      SNR-gated); document, the node files and the repos; event log, each system's event ledger (SW3, TL3, PC28) and the run ledgers. Settles
      the memory types that were his to confirm above.
  RQ_D1_which_metrics:
    status: PENDING — his
    question: "Which measures make an input's signal-to-noise? (the field's dimensions)"
    readings:
      a: "RAID's SNR filter's own resolution (known invariant, cached pattern, novelty) as the first dimensions, then sigma (deviation from the baseline) and delta (the gap to the declared boundary)."
      b: "One dimension per axiom group that constrains the input (Part IV), each scoring how far the input sits inside its boundary; the SNR filter's score is one of them."
    coders_recommendation: "(a) first: it is computable today from what RAID and Intelligence already record; (b) is the constraint field (RQ5) layered on it."
  RQ_D2_who_adjusts:
    status: PENDING — his
    question: "What moves the weights over time?"
    readings:
      a: "Outcomes only: a weight moves when a question it ranked high turned out to change the result (its gate flipped), and back when it did not."
      b: "Outcomes and him: his edits to a weight are kept as rows and outrank the learned value until the outcomes disagree three times (his three-gap rule)."
    coders_recommendation: "(b): his edits stay his (USER_AUTONOMY), the learning is said beside them."
    answered_2026_12_09: >-
      James, 2026-12-08, on how sigma's and delta's thresholds are set: "c but what about raid since it's the reasoning system? just an idea,
      what do you thin?" · 2026-12-09, asked whether RAID's proposal applies on its own once its replay passes: "this is an autonomous system."
      So what moves them: learned from the signal, overridden by the system's setting, and RAID, the reasoning system, moves that setting on
      its own when its proposal passes a replay of the recorded history. Neither (a) nor (b) as written: outcomes still decide (the replay),
      but RAID proposes and nothing waits on him. The coder's guardrails, not contradicted: never a threshold that measures RAID itself (his);
      off the hot path; his edit outranks RAID's (to confirm). The full decision: CF1 decided_2026_12_09_learned_then_overridden_by_raid in
      docs/2026-10-02-emerge-field-memory-build-phasemap.spec.

phases:
  RQ1_the_request_waits_in_raid_s_queue:
    status: OPEN
    depends_on: []   # the pure queue; COS taking from it is PC31's
    files: [cortex/core/raid/request-queue.eg, cortex/core/raid/test/request-queue.test.eg]
    does: >-
      A request (his, an agent's, a rule's) is a row in RAID's queue from the moment it is asked until its pipeline's contract is met: its id,
      who asked, the words, the end state, the pipeline that carries it, where it stands (queued, running, held, met, refused). COS takes the
      next row; it never holds a request RAID does not have. Pure: enqueue, take_next, move(id, state, why), view.
    examples:
      - 'move({ id: "r1", state: "queued" }, "running", "taken by COS") == { id: "r1", state: "running", why: "taken by COS" }'
      - 'take_next([{ id: "a", state: "met" }, { id: "b", state: "queued" }]) == { id: "b", state: "queued" }'
      - 'take_next([{ id: "a", state: "met" }]) == null'
      - 'enqueue([], { id: "r1" }) == [{ id: "r1", state: "queued" }]'
      - 'enqueue([{ id: "r1", state: "queued" }], { id: "r2" }) == [{ id: "r1", state: "queued" }, { id: "r2", state: "queued" }]'
      - 'enqueue([{ id: "r1", state: "running" }], { id: "r2" }) == [{ id: "r1", state: "running" }, { id: "r2", state: "queued" }]'
      - 'take_next([{ id: "a", state: "running" }, { id: "b", state: "queued" }, { id: "c", state: "queued" }]) == { id: "b", state: "queued" }'
      - 'view([{ id: "a", state: "met" }, { id: "b", state: "queued" }, { id: "c", state: "queued" }]) == { queued: 2, running: 0, held: 0, met: 1, refused: 0 }'
      - 'view([]) == { queued: 0, running: 0, held: 0, met: 0, refused: 0 }'
    requires: [enqueue, take_next, move, view]
    expanded_2026_11_30_tightened: >-
      His "Tighten, then rebuild": the first end-to-end build (cbuild-b28a9816) passed the first five examples while enqueue reset every row to
      queued and view was missing. The last four examples close both; view is the coder's reading of "view" (a count per state), his to change.
    proof: "a request asked through COS is RAID's queue row first; its pipeline run names that row's id; met closes the row"
  RQ2_one_ledger_by_id:
    status: OPEN
    depends_on: []   # 2026-11-29: the lineage function needs nothing of the queue; the queue's rows join the ledger when RQ1 lands
    james_2026_11_29: '"Probably be in Cortex would be better, considering it''s the bookkeeper." (of the causal graph: each row names its cause, its parent, by UUID; Cortex keeps it and answers a lineage by id)'
    files: [cortex/core/raid/id-ledger.eg, cortex/core/raid/test/id-ledger.test.eg]
    does: >-
      One ledger where every id meets: the request, its contract, its pipeline run, each node (.step), each gate (.gate) and the context each
      holds, each model call. A row is { id, kind, parent, at, what }; any id gives back its whole lineage, up to the request and down to the
      last gate (replayable, reversible, debuggable: PC3, FX1a).
    examples:
      - 'lineage([{ id: "g1", kind: "gate", parent: "s1" }, { id: "s1", kind: "step", parent: "r1" }, { id: "r1", kind: "request", parent: null }], "g1") == ["r1", "s1", "g1"]'
      - 'lineage([], "x") == ["x"]'
    proof: "from one gate's id the ledger names its node, run, contract and request, and the request's id lists every node it grew"
    expanded_2026_12_06_every_project_start_to_finish: >-
      James, 2026-12-06: "the atlas and readme on github. like emerge needs an immensely detailed lineage as we build it. thats what the pipeline
      was for. to track the entire process from start to finish. like we need documentation tracking the progress of every project like a
      ledger." Said after emerge.eg was named the core every project grows from (MG2, 2026-12-06).
      Adds: the ledger by id is also every project's progress, start to finish, as documentation: for each project (Emerge first, then each
      seed planted in emerge.eg, inference first) the ledger holds its seed and end state, each phase written, expanded and built, each
      pipeline run, step, gate and model call, each test and its result, each release, each gap opened and closed, each row naming its parent.
      From the project's id the whole lineage reads back as its documentation (rendered, not written by hand; the atlas's and changelog's
      kind is the form: .eg, never .md). The pipeline writes the rows as it runs (that is what it was for); the canvas shows the same lineage.
      Found the same day: the record is split today: the phase ledger (raid/idearium/phases/LEDGER), docs/SESSION-LEDGER.jsonl, docs/BENCHMARKS.md,
      versionium/changelogs/*.eg, Versionium's records, the pipeline's runs under cos/data/manager/pipeline/runs; none joins them by id.
    corrected_2026_12_06_each_system_holds_its_own: >-
      James, 2026-12-06, the same hour, when asked to commit: "nope each system holds its own data." · "cortex is the bookkeeper for archived
      information." Supersedes "one ledger" above for live work (kept, §0.3): each system (each project) holds its own lineage ledger in its
      own data folder (§5.9; Emerge's in Emerge's, inference's in inference's), written as it builds; rows name their parents by id, so a
      lineage crosses systems by id through their doors, never by one central store. Cortex keeps what is archived: a finished or retired
      lineage is booked with Cortex, which serves it from then on. The progress document is read from the system's own ledger while live and
      from Cortex once archived. Nothing was committed or pushed.
    proof_2026_12_06: "from Emerge's project id: its whole lineage read back (phases, runs, gates, tests, releases, gaps) from one ledger, rendered as its progress document; a new seed planted in emerge.eg starts its own lineage at its first row"
    expanded_2026_12_02_provenance: >-
      James, 2026-12-02: "ledgers for each new piece of date the meta data for where, why, status, date and time, the agents involved,
      everything important for provenance." Each row also keeps: where (the system and file or route it was made in), why (the request's or
      the step's own words), status (as it changes, each change a new row, never rewritten), at (date and time), agents (every agent and model
      involved), and cause (the id that caused it, RFR2's declared edge). Its home stays Cortex (his 2026-11-29), RAID's reasoning reads it.
    examples_2026_12_02:
      - 'provenance([{ id: "p1", kind: "piece", parent: "r1", where: "cos/build", why: "move", status: "built", at: 2, agents: ["qwen"] }, { id: "p1", status: "open", at: 1 }], "p1") == { id: "p1", status: "built", at: 2, history: ["open", "built"] }'
      - 'agents_of([{ id: "p1", agents: ["qwen"] }, { id: "g1", parent: "p1", agents: ["raid"] }], "g1") == ["qwen", "raid"]'
  RQ3_signal_metrics_of_an_input:
    status: OPEN
    depends_on: [RQ_D1_which_metrics, ML1_metric_point]
    files: [intelligence/signal-metrics.eg, intelligence/test/signal-metrics.test.eg]
    does: >-
      Each input to a request gets its metrics, one number per dimension (RQ_D1), each from what Nexus records (RAID's SNR resolution, the
      baseline's sigma, the boundary's delta), kept as a metric point (ML1) with the input's id.
    proof: "an input's metrics are a row in the id ledger (RQ2) and can be recomputed from it"
  RQ4_through_warp_2:
    status: OPEN
    depends_on: [RQ3_signal_metrics_of_an_input]
    files: [intelligence/warp2-pass.eg, intelligence/test/warp2-pass.test.eg]
    does: >-
      The inputs and their metrics run through WARP 2 (his): the combined, synthesized metrics are a field over the inputs, and each input's
      place in it is said (signal, noise, tension between them).
    proof: "two runs on the same inputs and metrics give the same field (pure); a changed weight moves the field and the change is said"
  RQ5_the_constraint_field_removes_the_noise:
    status: OPEN
    depends_on: [RQ4_through_warp_2]
    files: [intelligence/constraint-field.eg, intelligence/test/constraint-field.test.eg]
    does: >-
      His constraint relational field, multidimensional: the axioms (Part IV) are the boundaries, the synthesized metrics the dimensions. An
      input outside the field on any dimension is noise for this request, set aside with the dimension and the axiom that excluded it (never
      deleted: a set-aside input can be brought back).
    proof: "an input set aside names its dimension and axiom; bringing it back is a row in the ledger"
  RQ6_the_questions_that_matter:
    status: OPEN
    depends_on: [RQ5_the_constraint_field_removes_the_noise]
    files: [intelligence/prereq-questions.eg, intelligence/test/prereq-questions.test.eg]
    does: >-
      From the field, the prerequisites: what must be known before the end state can be met (backward.eg's open conditions), ranked by how much
      of the field each would settle. The highest are the questions to ask; a question the axioms settle is answered, not asked; one that is his
      goes to him with its readings side by side.
    proof: "a request's first questions are the open conditions of its DAG ranked by the field, each naming why it ranks where it does"
  RQ7_adjustable_so_it_learns:
    status: OPEN
    depends_on: [RQ_D2_who_adjusts, RQ6_the_questions_that_matter, ML3_learning_loop]
    files: [intelligence/field-weights.eg, intelligence/test/field-weights.test.eg]
    does: >-
      Every weight of the metrics and the field is a row he can edit (Cortex rows, as CA6), and moves with the outcomes (RQ_D2): a question
      ranked high that changed the result raises its dimensions; one that did not lowers them. Each move is said with its evidence.
    proof: "after a run, the weights that moved name the gates that moved them; his edit outranks the learned value as RQ_D2 says"
    expanded_2026_12_09_raid_moves_the_thresholds: >-
      James, 2026-12-09: "this is an autonomous system." (RQ_D2 answered_2026_12_09.) RQ7 grows from the field's weights to every sigma and
      delta threshold a system overrides (emerge/emerge/field/regime.eg's layer 2): RAID proposes a setting with its reasons and evidence,
      replays the recorded history with it, and applies it on its own through the owning system's route when it catches the gaps that
      happened without new false ones; otherwise it is kept as a refused proposal, said. Never a threshold that measures RAID itself.

order: "RQ1, RQ2 (the request and its ledger: the frame; independent since 2026-11-29, RQ2 depends_on [], its lineage needs nothing of the queue) · RQ3 → RQ4 → RQ5 → RQ6 → RQ7 (the field), after RQ_D1 and RQ_D2 are his."

## ADDENDUM 2026-11-29 — a request deploys what it needs
# James, 2026-11-29: "Routing through raid. Also imagine with cos. Deploying servers, applications, systems, anything needed to get a request
# filled. Testing. Web servers. Game servers. Anything in cos. That's one thing that makes nexus massive. Automated compartments, emerge already
# accounts for that." The idea is his; the cut into a phase and its gate are the coder's.

addendum_2026_11_29:
  stands_on: >-
    Read 2026-11-29 (reuse before build): the ledger's covers found no phase that joins a request to the compartments it needs. The pieces exist
    apart: PC16_raid_routes_every_interaction (RAID is the hub), PC7_iterate_to_the_end_state (the end state worked backwards to a checklist),
    MG20_add_deploy_connect (COS deploys a compartment from a template), CS7_spawn_despawn_and_balance (replicas; shelved as an idea, its own
    concern), and Emerge already has the words: template T(params) is K, spawn T("id", args), despawn x (emerge/emerge/lang/MAP.md).
  phases:
    RQ8_a_request_deploys_what_it_needs:
      depends_on: [RQ1_the_request_waits_in_raid_s_queue, PC7_iterate_to_the_end_state, MG20_add_deploy_connect, SBP2_loom_idearium_template_to_cos_blueprint_bridge]
      files: [cos/pipeline/needs.eg, cos/pipeline/test/needs.test.eg]
      expanded_2026_11_29_idearium: >-
        His, the same day: "Yes, and look at Iderium." Read: most of the deploy side exists, in Idearium and COS. Idearium's spec engine
        offers COS archetypes and blueprints in the workshop's template picker (/api/workshop/templates, idearium/spec-engine/templates.js
        readCompartmentTemplate) and runs a compartment's CI in a real sandbox (POST /api/repos/:uuid/ci/run, with its runs and stage logs).
        COS has blueprints, reusable multi-compartment topologies (cos/blueprint: schema, registry), and archetypes (cos/archetype: nexus-system,
        the eravos ones, a detector). The agents already hold the tools: sandbox/cos-blueprint (create an instance from a blueprint, status,
        destroy), sandbox/cos-compartment (create, start, stop, destroy, files scoped to one compartment), sandbox/cos-archetype. Missing: no
        blueprint is saved yet (a web server, a game server, a database, a test environment), and SBP2 (an Idearium template becomes a COS
        blueprint) is open. So RQ8 builds only needs.eg (an end state's need to a blueprint's name); the spawn is cos-blueprint create, the test
        is Idearium's sandbox CI, the teardown is cos-blueprint destroy. Each blueprint is written once, through SBP2, from Idearium's templates.
      does: >-
        A request's end state, worked backwards (PC7), names what must exist for it to be met: a web server, a game server, a database, a test
        environment, an application. Each is a compartment template COS can deploy (MG20), written in Emerge (template … spawn … despawn). RAID
        routes the request, COS spawns what its checklist needs inside the request's own compartment, the tests run against them, and when the
        contract is met each is despawned or kept as his rule says. Every spawn and despawn is a node on the canvas (PC26), with its resources
        (PC28).
      examples:
        - 'needs({ end: "a page answers on /health", has: [] }) == [{ kind: "web-server", why: "a page answers on /health" }]'
        - 'needs({ end: "a page answers on /health", has: ["web-server"] }) == []'
      proof: "a request whose end state is a page answering /health: RAID routes it, COS spawns a web server compartment, the test reaches it, the contract is met, the compartment is despawned; every step a node on the canvas"
    RQ9_the_cockpit:
      depends_on: [RQ1_the_request_waits_in_raid_s_queue, RQ2_one_ledger_by_id, PC26_lineage_is_the_canvas, PC29_copilot_orchestrates_nexus, PC34_every_agent_s_work_is_a_pipeline_shown_on_the_te]
      files: [cos/ui/cockpit-raid-preview/server.js, cos/ui/cockpit-raid-preview/index.html]
      james: '"Like I need a cockpit to control and command the agents. Track and manage them. To them what to build. Like through raid. I feel like" · "yes." (2026-11-29)'
      does: >-
        One screen over RAID, the only way in: left, RAID's queue (every request, its state, his to add, order, pause or cancel); centre, the
        chosen request's canvas (PC26: each step a node in plain words, its agent or model, system, tool and intent, growing toward the end state,
        editable); right, the agents (each one's work now, its model, its load, its walls). A command, typed or clicked, goes to RAID, which
        routes, approves and records it (RQ2); the cockpit never commands an agent itself. Replaces the rejected three-canvas cockpit preview.
        Preview first on live data (his rule), then COS.
      proof: "a request added in the cockpit waits in RAID's queue, is routed, its steps appear on its canvas as they happen, and its ledger reads the same by its id"
      revised_2026_11_29_a_chat: >-
        His words on the three-column preview: "No. Like I need a chat console. Exactly like this one. Not overwhelm. A way to talk to the
        system." So the cockpit is a chat, as Claude Code's: he writes, the system answers; what it does shows under its answer, folded, one
        line each, opened on a click; nothing else on the screen. Every message goes to RAID (POST /api/raid/input, by person); the answer is
        RAID's own: who it routed to, the contract booked, and the contract's open gaps asked back as plain questions; his answers fill them.
        The queue, the canvas and the agents stay one click away from a message, never on screen at once. Preview: cos/ui/chat-preview.
    RQ10_the_chat_that_remembers:
      depends_on: [RQ9_the_cockpit, PC29_copilot_orchestrates_nexus, PC22_each_request_to_the_smallest_model_that_can]
      james: '"Needs to use copilot. I want it to be agent agnostic. Use the pipeline. Keep track of history for persistent memory. Like I want it to be what current ai isn''t. Like understand me. Build a model. Remember what I want it to. Synthesize across past conversation. Can reference each chat. Can use guardian and the models. Like I talk to Alexander a lot and it doesn''t remeber enough. None of you guys do. Wasting potential." (2026-11-29)'
      reuse: "copilot/lib/user-model.js (what he is, as hypotheses with confidence that decay and reconfirm; topics linked by co-occurrence), copilot/lib/activity-recall.js, Guardian's captured chats (GET /api/chats: transcripts from Claude and ChatGPT), the coder's session transcripts, his dated words across docs, RAID's inputs and ledger (RQ2), the model server and Guardian as the agents"
      does: >-
        Every message of his goes to RAID, which hands it to Co-pilot; Co-pilot answers with any agent (a local model, Guardian's ChatGPT or Claude,
        Claude last), the agent chosen by RAID's routing, never fixed: agent agnostic. Before it answers, it is given what it needs from his memory,
        by reference and small (RL_D10, context by id): what he has said on this before, across every chat (Nexus's, Guardian's, the coder's), the
        model of him (his hypotheses and their confidence), and what he asked it to remember. Each conversation is a node with its own ledger;
        any chat can be referenced by its id ("like we said on the 24th"), and a synthesis across chats is a step of the pipeline, kept, not
        recomputed. "Remember this" is his: pinned, never decays, never overwritten by what is learned; what is learned decays unless seen again;
        he can see, correct and delete any of it. Work the chat starts runs as a pipeline (each step a node, PC26), shown folded under the answer.
      slices: "a) Co-pilot answers the chat through RAID (the reply understands, asks only what is missing); b) every chat, his and Guardian's and the coder's, read into one index of his words by date and chat id; c) before each answer, what he said on this before, with its chat and date, given to the agent; d) his model (user-model.js) read and grown from every chat, shown to him, editable; e) remember this: pinned memory, his; f) a synthesis across chats as a pipeline step, kept"
      proof: "he asks about something he said in another chat days ago; the answer names it, with its chat and date, without him repeating it; a thing he asked to be remembered is there a week later, unchanged"
      expanded_2026_11_29_every_capability: >-
        His words: "Yes, I didn't think of it. Can add whatever I want to its capability. To any of the systems, like the intelligence system.
        Look at what I mean." Read 2026-11-29: the systems' own registries hold 595 capabilities (idearium 136, clear-glass 131, copilot 81,
        intelligence 69: its patterns of him, failure modes, reuse index, assembled context, friction and tension, the live loom map, …). The
        chat's agent has no tool list of its own: its tools are what the registries hold when it answers, reached through each system's
        drawbridge (§5.16), offered to it by intent (only what the request needs, RL_D10). A capability he adds to any system's registry is the
        chat's in its next answer, with no wiring between. Slice g: the registries as the agent's tools (PC21's hats and agent tools, by registry).
