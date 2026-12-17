# raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec
# The request lifecycle: every input to Nexus, from the words he types to the met contract, stage by stage, with what exists for each
# stage, the phase that owns it, and the gap. One map to keep it all logged and referenceable (his ask). MAPPED 2026-11-17, before any code.
# It indexes; it does not re-map. Each stage names the phase that already owns it (expanded the same day with a pointer here) or says NEW.
# Registered in docs/SPEC-REGISTRY.spec. Logged in docs/atlases/cortex-atlas.md and docs/architecture-spec/architecture-spec.spec.

origin:
  date: 2026-11-17
  james_before: >-
    Asked whether RAID or each caller should reach the agents (the coder had put a local-or-tab switch in the officiator, 0.60.552):
    "wouldn't raid be the bridge?" · then, asked whether to do it now: "yes but look at the nodes."
  james: >-
    "input into nexus goes to raid.
    creates a input node for the whats been reqeuested.
    then creates a dependancy graph of whats needed to fullfill the request creating a contract as setting is as the end state of the
    compartment. the dag is conditions needed in order to complete the request.
    basically no or i dont know isn't a anwser.
    if it doesn't have the capability is can use idearium to build the capability.
    if it doens't know, can query cortex, the vector memory, associative lattice which is the end state for cortex, each node, database,
    component in the component store, each system, everything we can query to give copilot or the agents access for context, chat logs,
    everything but the architecture isn't  complete, i have been focusing on whats needed to get nexus coding from emerge, so i can stop
    using you for coding. use the intelligence system and agent tools for complex reasoning to reduce the complexity an agent or llm needs
    which means they can be drastically, emerge is built to code from structure, which is cie-eg, the architecture for the langauge i
    invented, it works the same bottom up,. same archicture as each system, reducing the friction since its compatable from the bottom up
    which means, its more optimized and stable since its built to work together, this is also to cut dependancy on you, and if im being
    honest, nexus is built to replace you.
    gates hold context, and persistence, nodes to maintain data after restarts, cortex is the bookkeeper for all data architiving to query.
    versionium to version and snapshot each system, rewind engine to rewind to snapshot system states.
     and use the gates
    then creates a contract of what is needed from what system/agent or the user with follow up questions, creating a index for each
    needed dependancy and what was used to fill the request both context, system or user, and the timestamp. also failure modes and
    faults/gaps.
    dag for what is needed whether its context to understand the request from cortex, other systems, anywhere in nexus.
    cortex will be the book keeper for all this at some point. query nexus first, check the component store before building anything,
    basically check from in nexus first, then outward.
    basically give request, creates node file from the input.
    then sends to raid, creates a open loop and a compartment with the input node, uses that as a work area and work surface for copying
    data, context, contracts, and anything else the contract needs to fullfill the request.
    the request becomes
    raid decides what to do with each request. look at the architecture and genesis spec. the system atlas'
    the phases. log what you can to the atlas and the architecture doc. WE need a huge document for all of this, a map keep it all logged
    and referencable."
  context: >-
    After 0.60.552 (the officiator asks local Ollama first, RAID's tunables get a door, intelligence's failure reports land in its folder) and
    his question whether RAID should be the bridge. He gave the lifecycle whole. It is the same lifecycle he gave on 2026-11-08 in the
    request spine (docs/2026-10-12-request-spine-phasemap.spec RQ7/RQ8/RQ13/RQ14, "raid creates compartments using a contract and the test
    and the dag for the stopping conditions"), shelved with the rest of the spine on 2026-11-07 ("Those are all top of my head ideas"), and
    partly picked up by RD9 (2026-11-12 and 2026-11-14). This map revives those phases by his word today and joins them into one line.
  purpose_his: >-
    Nexus coding from Emerge, so that a paid model is not needed for coding: "nexus is built to replace you." Every stage below is judged by
    that: what lets a small local model do the work because the structure (the DAG, the contract, the gates, the context already found)
    carries the complexity.

# ── The lifecycle, stage by stage ───────────────────────────────────────────────────────────────────────────────────────────────────────
# status words: BUILT (code and a test exist), PARTLY (some of it), SHELVED (mapped, set aside 2026-11-07, revived here), GAP (nothing yet)
stages:
  L0_the_input_becomes_a_node:
    his: '"input into nexus goes to raid. creates a input node for the whats been reqeuested." · "basically give request, creates node file from the input."'
    status: BUILT (slice a, 0.60.486)
    exists: "cortex/core/raid/input.js take(): the .input node is written before RAID decides; POST /api/raid/input; `raid input <words>`"
    owner_phase: RD9_every_input_through_raid (docs/2026-10-13-projects-raid-and-gates-phasemap.spec)
    gap: "only the Nexus CLI and the route reach it; cos.exe's command line and the other surfaces do not yet (RD9 slice c)"
  L1_the_open_loop_and_the_compartment:
    his: '"then sends to raid, creates a open loop and a compartment with the input node, uses that as a work area and work surface for copying data, context, contracts, and anything else the contract needs"'
    status: PARTLY
    exists: >-
      COS keeps one folder per pipeline request (cos/pipeline/runs.eg: run.run, dag.dag, steps/, nodes/, gates/; active/ until met, done/
      after) in cos/data/manager. An open loop is a word RAID already uses (snr-filter: friction above a threshold). No compartment is made
      per input, and the .input node is not placed in one.
    owner_phase: RQ13_the_work_surface_and_provenance (docs/2026-10-12-request-spine-phasemap.spec), SHELVED, revived here
    gap: "an input that becomes a request gets its compartment (the work surface) with the .input node in it, and an open-loop record that stays open until the contract is met or the DAG is complete (his 2026-11-14 persistence rule)"
    expanded_2026_12_03_copied_not_routed:
      his: >-
        "all context for each node, contract, pipeline, etc. needs to be copied to the raid compartment to use as a work area. not routes.
        Everything syntheiszes and gets stored in the raid compartment. also the mental models for the models. like we can fallback to copying
        files, context, or whats needed from other systems in read only." (2026-12-03)
      does: >-
        The work area holds the content itself, not pointers to it. Every piece of context a DAG row needs (L2 below), each node's, the
        contract's and the pipeline's, is copied into the compartment when it is gathered, read-only, with its source (system, route or file)
        and its hash, so the work survives the source system going down or changing (§5.15 rule 3, his 2026-11-14 persistence rule). What is
        synthesized from it (L4a) and the models' mental models (EMB8 expanded_2026_12_02_the_gate_is_the_context, the three-layer memory) are
        stored there too. The source is never written: a copy is RAID's, the original stays its owner's (§5.9).
      supersedes_in_part: >-
        Three earlier readings said "by reference": RQ13 ("It stores nothing of its own (a projection)"), RL_D10 expanded_2026_11_24_context_by_id
        ("the rest by reference"), EMB8 ("only what the piece needs, the rest by reference"). Kept (§0.3). The coder's reading, to confirm: the
        index by id (RL_D10) still holds, its ids now name copies in the work area instead of routes; a gate still hands its model only its own ids.
      exists: "cortex/core/raid/contract-intake.js already makes one compartment per contract (lib/compartment-engine.js spawn, JAA-backed queue); nothing is copied into it; lib/context-prereqs.js (SB38/SB39) finds and asks but keeps no copy"
      to_confirm_his:
        - "'the raid compartment': one compartment per request or contract, made by RAID (L1, L16; contract-intake does this today), or RAID's own system compartment holding every work area"
        - "'not routes' and 'fallback to copying': always copy (routes only to fetch the copy), or routes first and a read-only copy only when a system has no route or is down"
        - "a read-only copy taken from another system's folder, not through its route: allowed for RAID's work area, or only what a route serves (§5.9 sovereignty, his 2026-11-03)"
        - "'the mental models for the models': per request (what each gate understood of this request's context) or per model (how each model learns, his 2026-12-02 'i meant the modeszl'), which outlives the request"
      answered_2026_12_04:
        where: '"Yes per request/contract. Upload from copilot or conversation"'
        mental_models: '"A database for a three layer memory for the agent. The gates are a work area."'
        also_his_same_day: '"all files, context and etc. collected before the pipeline forms. not api calls unless its using a capabiliy thats not stored in data."'
        done: >-
          Each request's folder is its compartment (cos/data/manager/pipeline/runs/active/<request>/context, with context/index: one line per copy,
          its sha256 and source). As the request comes in, the phase its pipeline was planned from (endState.from), the phase's files and the
          phases it waits on are copied in from disk (cos/pipeline/gather.eg for_request; cli.eg request). The planner also gathers when the
          pipeline forms, so each gate's slice is put into its own step (plan.eg, workarea.eg). Test: cos/pipeline/test/gather.test.eg 5/5.
        open: >-
          Uploads from Copilot or the conversation into a request's compartment (a route to add, then Copilot's side); the mental models as a
          database, the agent's three-layer memory (EMB8 expanded_2026_12_02_the_gate_is_the_context), with the gates as the work area.
    expanded_2026_12_07_copilot_works_in_compartments:
      his: >-
        "everything uses the gates." · "no. copilot gets full access." · "no wait. the compartment per request, like anything copilot uses
        compartments for each tool. anything for copilot from copilto uses compartments for an working memory" · "yes. that would make it immensely
        capable right? then each task, action, or what ever could use the workflow also" (2026-12-07)
      found: >-
        0.60.771 gave the chat's local model Clear Glass's three tools straight through Co-pilot's tool loop (raid/copilot/chat/server.js): no
        compartment, no memory of what a tool did, every tool's description in every prompt. The whole tool list does not fit a 3b's 4096 tokens,
        which is why it had none before.
      does: >-
        Every chat request to Nexus or the local model opens its own compartment (raid/copilot/data/compartments/<request>/request.eg): his words,
        each tool call made for it (tool, arguments, ok, what came back) and the answer, kept on disk until the request is answered (his
        persistence rule). Every tool Copilot uses has its own compartment (raid/copilot/compartments/tools/<tool>/tool.eg: what it does, when to
        reach for it in his words, how to call it; uses.eg: what it did lately). Per request, only the tools whose compartments match his words go
        to the model, so every tool can be reached and each prompt still fits a 3b (full access, no approval asked); the request's compartment is
        the model's working memory, read back into the prompt, so a reload (PG4, the door's 60 s) carries it again. Emerge: raid/copilot/working/
        (tool.eg, request.eg, prompt.eg, cli.eg, test/). The chat's server only calls it.
      first_slice: "Clear Glass's three tools (clear_glass_browser, clear_glass_command_index, clear_glass_automation); then every other tool gets its compartment"
      next: "each task or action run as a workflow (his: 'each task, action, or what ever could use the workflow also'): clear_glass_automation's workflows and COS's pipeline, read from the request's compartment"
      axioms: "§3.5 (smallest unit, each its own file), §5.18 (the gate is the file), §5.9 (each system owns its data: Copilot's compartments are Copilot's), §8.6 (reuse: Co-pilot's tool loop, Emerge's field files)"
    expanded_2026_12_07_copilot_works_his_framework:
      his: >-
        "we can do one question at a time. then we can build the smallest minimal outcome. then we can expand it from there." · "its only as
        useful as its most accurate data." · "i want copilot to work that way for everything. each layer, each step, everything when its
        needed." (2026-12-07)
      does: >-
        Copilot's request compartment gets a plan, by his framework (raid/pipeline/decompose.eg, its questions read from his framework file):
        his words are asked "what is the smallest representable piece of this step?" once, held to the grammar. UNIT means it is not needed:
        the request runs as before, one step. Otherwise each piece is a step of the plan, kept in the compartment, and the model is handed one
        step at a time, with only that step, its check and what earlier steps gave (one question at a time, a small prompt). What the tools
        gave back for a step is its evidence, a failed call its counter evidence; the step's confidence is worked out (decompose.eg
        confidence, his Fidelity); a step with no evidence is said unverified, never taken as done. A reload goes on from the first open step
        (his persistence rule). "When its needed": his own first question decides, not a list of words. New file raid/copilot/working/plan.eg;
        cli.eg begin plans, new command next records a step and hands the next; the chat server loops begin, then next until done.
      first_slice: "one level of pieces per request; each piece expanded again when it holds (his 'expand it from there') is the next slice, with the hostile attack on each step's claim"
      depends_on: [SE6_the_dag_and_prerequisites]
      files: [raid/copilot/working/plan.eg, raid/copilot/working/cli.eg, raid/copilot/working/test/plan.test.eg, raid/copilot/chat/server.js, raid/pipeline/decompose.eg]
    expanded_2026_12_07_clear_glass_without_the_desktop:
      his: '"no clearglass is cli based.\" · "the desktop should have nothing to do with it" (2026-12-07, after the coder started the Clear Glass desktop app so Copilot''s browser tool could reach its wire on :7704)'
      found: >-
        clear_glass_browser (lib/agent-tools/tools/clear-glass/browser-automation.js) sent every action to POST /automation/step on the desktop
        app's wire (:7704): with the desktop closed, Copilot had no browser. Clear Glass's engine is also driven from the command line by
        clear-glass/src/driver/glass.js (its own Electron host, glass-host/main.js; what the UI tests use, never Playwright).
      does: >-
        clear_glass_browser drives Clear Glass's engine through glass.js, offscreen (no window; GLASS_OFFSCREEN honoured on every platform, not
        only Linux), one page kept for the agent between its calls, closed when idle. open, page, read, wait, click, fill, type, press, select,
        eval, back, forward, reload, screenshot, close. The desktop app is not used. The coder's reading of "cli based" as glass.js is his to
        correct; the sign-ins of the old hidden page (persist:automation) do not carry over: each launch has its own fresh profile (a gap, said).
      files: [lib/agent-tools/tools/clear-glass/browser-automation.js, clear-glass/src/driver/glass.js, clear-glass/src/driver/glass-host/main.js]
    expanded_2026_12_08_copilot_reaches_the_door:
      his: '"Yes, do it" (2026-12-08, to the coder''s "Shall I point Copilot''s tool loop at the inference door''s tool route?")'
      found: >-
        The coder's reading of 2026-12-07 was wrong and is corrected here (§0.0, kept in BENCHMARKS, not rewritten): Copilot's tool loop never
        called the old ollama-bridge. It already posts to the inference door (OL_URL, :3749 /api/jobs) and polls /api/jobs/:id; the door's
        /api/jobs/tools is a 501 (the bridge's loop not yet in Emerge) and is not needed: the loop is Copilot's own. Two faults, both in
        raid/copilot/server.js: (1) its _fetch writes the body with no Content-Length, so Node sends it chunked, and the door does not read a
        chunked body: 400 "the body is not JSON", no job made (every other Copilot caller, analysis.js and lifeline's, sets the length, which
        is why they ran); (2) _pollOllamaJobHeadless took the refusal itself as the job id (jobRef?.jobId || jobRef) and polled
        /api/jobs/[object Object] for its whole wait: the 300 s timeouts, with nothing said (§1.2).
      does: >-
        _fetch sends Content-Length; a dispatch the door refuses ends the tool loop as failed, with the door's own words, at once. The door
        reading a chunked body (HTTP/1.1 asks it of every server) is the door's gap, said here, for inference's map: inference/door.eg:33
        reads a body only by its Content-Length.
      files: [raid/copilot/server.js]
      depends_on: [SE6_the_dag_and_prerequisites]
    expanded_2026_12_08_the_attack_on_each_step:
      his: >-
        "thats what the evidence question and hostile attacks are for also the confidence score" (2026-12-07) · "Yes, build it" (2026-12-08,
        to the coder's "Shall I build the hostile attack on each step's claim next?")
      found: >-
        0.60.780's live chain: a step was "done" when any tool call gave something back, not when what came back answers the step's check
        (run 1: a step made of a broken line's tail was "done" on the page's text; run 3: "read the page title" was "done" on the page's text).
      does: >-
        Each Copilot step that has evidence is attacked before it closes, with his framework file's attack questions word for word (the same
        as the pipeline's claims: decompose.eg attack(), shared, the pipeline's claim() now calls it): the claim is "<step> is done: <its
        check>", what backs it the tools' answers. HOLDS or FAILS, held to the grammar; an answer that says the claim back is a skip. A FAILS
        leaves the step unverified at 0.1 with its reason, never taken as done; all holding adds 0.2 (decompose.eg confidence, his Fidelity).
        A step with no evidence is not attacked (nothing to attack: unverified as before). The attack is asked through the model door when
        cli.eg next is given door and model (the chat passes them); without them the step closes as in 0.60.780, said.
      files: [raid/pipeline/decompose.eg, raid/copilot/working/plan.eg, raid/copilot/working/cli.eg, raid/copilot/working/test/plan.test.eg, raid/copilot/chat/server.js]
      depends_on: [SE6_the_dag_and_prerequisites]
      decision_2026_12_08_a_fails_is_what_the_evidence_shows:
        his: '"What the evidence shows" (2026-12-08, asked: "Should a FAILS need what the evidence shows, or may it name what could happen?")'
        context: >-
          0.60.781's live run: the 3b sank a proven step (the page opened) on "could be a network issue" (a might-happen), and let a step
          backed only by the link list hold as "read the page title". The options were: a FAILS must point at what the evidence shows (his
          choice), or it may name what could happen.
        chosen: >-
          A FAILS must say what in the evidence shows the claim wrong or unshown. The attack prompt says so, and says a might-happen that the
          evidence does not show is not a FAILS. Held deterministically too: a FAILS whose reason only says what could happen (could, might,
          may, possibly, potentially, perhaps, if) is kept as "speculative", no verdict. Both the pipeline's claims and Copilot's steps (one
          attack(), decompose.eg). Coder's reading, his to correct: the hedge words as the test of "could happen".
      expanded_2026_12_08_a_larger_judge:
        his: '"Yes, try a larger judge" (2026-12-08, after 0.60.782: the 3b judged 2 of 3 steps right, a proven step failed as "not shown")'
        does: >-
          cli.eg next takes judge: the model the attack is asked of, apart from the model doing the step (default: the same). The chat keeps
          one model until the run says otherwise (his call). Measured on the same chain with huihui_ai/qwen2.5-coder-abliterate:7b as the judge;
          the door keeps one model on the card (engine.eg sleep, PG4), so each step's attack swaps the engines, and the cost is said.
        files: [raid/copilot/working/cli.eg]
      expanded_2026_12_08_the_attack_by_meaning:
        his: >-
          "Need slope for load bearing assumptions. Each output ranked by a series of variables also look at gap hunter and liminal space
          reader. Look at all of the intelligence system" · "That's probably the point. Don't force exact words. Use the meaning instead so it
          adapts to the model." (2026-12-08; the second said to the coder's two questions, which "slope" and which "liminal")
        found: >-
          Measured on the 3b (greedy, six known cases: three claims the evidence shows, three it does not), the scratchpad probes of 2026-12-08:
          (1) his two questions word for word, verdict first: each wording got 4 of 6, and each wording erred its own way (weakest held the
          false ones; fail-silently failed the true ones). (2) reason first, verdict after (the coder's 0.60.783 hypothesis): 3 or 4 of 6, the
          3b wrote SHOWN under reasons that said the page did not load: refuted for the 3b. (3) the evidence by its meaning, what the tool
          returned without the call's own envelope ("ok":true, engine): 5 of 6 for four of the five wordings. The misses quoted "ok":true as
          the claim's proof: the envelope says the call ran, not that the claim holds. Liminal's contrastive detector, on five judge answers,
          flagged the one HOLDS the judge gave on an empty result (contradiction 0.72); the gap hunter flagged the hedge.
        does: >-
          The meaning, not the words, is what is kept fixed. (a) A step's evidence is what each tool returned ("<tool> returned: <result>"),
          the envelope and the fault history left out (plan.eg answer_of). (b) Each attack question carries its meaning in other wordings
          (the framework file's means:, beside his ask word for word; the wordings are the coder's reading of his questions, his to correct).
          (c) The judge is calibrated per model (raid/pipeline/calibrate.eg): every wording asked of six known cases, the best wording per
          question kept for that model (his words first on a tie), and the judge's accuracy measured on the claim as the step judges it (it
          holds only when every chosen wording holds). Kept per model in RAID's data (raid/data/calibration/<model>.eg), made on the first
          attack a model is asked and kept with a history of runs (the series a slope is read from). (d) The step's confidence is capped by
          the judge's accuracy: his rule of 2026-11-29, a result's confidence is at most its weakest load-bearing support, and the judge is
          one (docs/2026-10-15-automatic-tracking-phasemap.spec expanded_2026_11_29_confidence_by_the_weakest).
        not_yet: >-
          Said, not built here: the slope over the calibration history and the ranking by liminal and the gap hunter go through Intelligence's
          routes (its telemetry slope engine, /api/intelligence/liminal/analyze, /api/intelligence/gap/hunt); Intelligence (:3753) was down on
          2026-12-08 and starting it is his call. The rest of decompose.eg confidence still adds weights (the coder's reading of his Fidelity),
          where his 2026-11-29 rule takes the weakest support: the cap is the first step of it, the rest his to confirm. The hedge words
          (decompose.eg HEDGES) repeat the gap hunter's hedge check (intelligence/gap/hunter.js): to go through its route.
        files: [raid/pipeline/calibrate.eg, raid/pipeline/frameworks/decompose.framework.eg, raid/copilot/working/plan.eg, raid/copilot/working/cli.eg, raid/copilot/working/test/plan.test.eg, raid/pipeline/test/calibrate.test.eg]
        depends_on: [expanded_2026_12_08_the_attack_on_each_step]

      expanded_2026_12_09_the_judges_slope:
        his: >-
          "we were fixing the judge for the building workflow" (2026-12-09) · "Need slope for load bearing assumptions." (2026-12-08) · "none
          of them should be hardcoded" (2026-12-08) · "each system needs to be soverien." · "cross dependancies are what lib and pillar are for.
          share components." (2026-12-09)
        does: >-
          The open items of expanded_2026_12_08_the_attack_by_meaning, built without a route. (a) The judge's slope: calibrated again once per
          request (its first judged step), so its runs are a series; raid/pipeline/calibrate.eg trend() reads it with the one instrument
          (wave.eg) inside RAID, and cap() holds a step's confidence to the lower of the judge's latest accuracy and what its runs reliably
          hold (the lower edge of their band). (b) Confidence by the weakest support (his 2026-11-29 rule), nothing weighted by a fixed number:
          decompose.eg confidence() is the minimum of the calls (the share that returned) and each attack question (HOLDS 1, FAILS 0, no
          verdict 0); no evidence 0; never attacked 0 (not verified). The weights it replaced (0.2, +0.4, -0.2, +0.2, a FAILS 0.1) were the
          coder's reading (SE6). (c) The hedge words once, in Pillar (pillar/hedge.eg): RAID's decompose uses it, Intelligence's gap hunter
          runs it from its own build; before, two lists that differed.
        not_yet: >-
          The ranking by liminal (contrastive detector) is still Intelligence's own, not shared; a calibration costs one pass of the six known
          cases per request (its time not yet measured on the live chain); the known cases are the coder's (bias, said).
        files: [raid/pipeline/calibrate.eg, raid/pipeline/decompose.eg, raid/copilot/working/cli.eg, raid/copilot/working/plan.eg, pillar/hedge.eg, intelligence/gap/hunter.js]
        depends_on: [expanded_2026_12_08_the_attack_by_meaning]
    expanded_2026_12_09_each_chat_its_own_compartment:
      his: >-
        "i want each chat/request in a new compartment. that way it has a persistent work area. then i can delete old chats. with a new chat
        button." · "Each chat becomes one compartment. Each chat in its own compartment. The chat list is built from those compartments, and
        delete acts on one of them. first. also uploads go to the respective chats compartment." · asked whether delete archives or erases:
        "options for both. archive or delete." · "first i want each chat/request in a new compartment." (2026-12-09)
      found: >-
        The chat kept every turn of every conversation in one file, data/chat/turns.jsonl, in the shared root data/ folder (no system's: §5.15
        rule 2), as JSON (his "no json files", 2026-12-09). One conversation, no new chat, nothing to archive or delete. An upload made a COS
        compartment of its own (POST /api/cos/compartments), apart from the conversation it was said in. A request has three homes today
        (raid/data/requests/<id>, raid/copilot/data/compartments/<request>, cos/data/manager/pipeline/runs/active/<request>): §10.3, competing
        truth layers; RAID is the only write authority for requests (§9.1, §10.1) and Copilot is RAID's hat (raid/core/systems.eg), so the one
        home is RAID's. This slice makes the chat's; the three are joined in the next.
      does: >-
        Each chat is a compartment: raid/copilot/data/compartments/<chat>/, its core file compartment.eg (id, title from his first words, when
        made, open or archived) and its turns in <chat>.ledger.eg (CRF-CIE-EG's ledger as an .eg file, lang/cie/ledger_eg.eg, hash-chained,
        one entry per turn: his words, the reply, who answered, the RAID input and the build it started). Its uploads go in <chat>/uploads/,
        and the chat's hat confines Copilot to that compartment (no COS compartment of its own any more). The chat list is read from the
        compartments, newest first. New chat makes one; opening one makes it the current. Archive marks it archived (kept whole, listed apart,
        restorable); delete removes the compartment for good, asked twice in the page (his "options for both"). The old turns.jsonl is carried
        into one compartment, "Earlier chat", the first time, and left in place untouched (§0.3). Emerge: raid/copilot/working/chat.eg and its
        commands in cli.eg; the chat's server (JS) only calls them, its own turn store removed (JS replaced, not added: CLAUDE.md 2026-11-07).
      not_yet: >-
        The three request homes joined into RAID's (next slice); a build started in a chat keeps its own folder in raid/data/requests, named in
        the chat's ledger; a .spec or a .zip uploaded to give Copilot tasks (his, the same day: "also want ot be able to upload a spec to build
        or a zip to import my project. to give copilot tasks for") goes in the chat's compartment, its spec flow unchanged until the spec
        workshop builds it (the next item in his order).
      axioms: "§9.1, §10.1, §10.3 (RAID the one writer of requests), §5.9, §5.15 (Copilot's compartments are RAID's, never the root data/), §2.1, §2.2 (every turn on disk), §0.3 (archive keeps; delete is his explicit choice), §7.8 (a ledger, not a log), §3.5 (one module, its own file)"
      files: [raid/copilot/working/chat.eg, raid/copilot/working/cli.eg, raid/copilot/working/test/chat.test.eg, raid/copilot/chat/server.js, raid/copilot/chat/index.html]
      depends_on: [expanded_2026_12_07_copilot_works_in_compartments]
      built_0_60_842: "chat.test.eg 8/8; the page driven in Clear Glass; 199 turns carried into Earlier chat; the server still Node (N3, RAID's)"
    expanded_2026_12_09_his_next_asks_mapped:
      his: >-
        "raid creates a compartment each request." · "in the compartment that raid creates from the request, has a task ledger, and
        index/database for each task to do one by one. .task executable file." · "each .task has a method like a .framework or .macro. can
        also have a .condition. and .dag or .pre-req. for the condition to be met. dag needs to include: files needed" · "it needs to spec it
        from the spec compiler. look at the idearium pipeline for this. like the spec workshop needs to build it. file tree and file structure
        is vital. mapping every file needed. one by one. as a task." · "yeah exactly its rigid biolerplate garbage." (of idea.spec.eg,
        genesis.compartment.eg, components/core.eg) · "also want ot be able to upload a spec to build or a zip to import my project. to give
        copilot tasks for." · "no reason to do that. just have it ask a bigger model. or use clearglass to ask a provider using cleardriver,"
        · "no hardcoded unless it earns its place." · "no js, json , or anything thats not emerge." · "when you are done with the chat.
        getting copilot working better. continue this. removing node." (2026-12-09)
      order_his: "(1) each chat its own compartment (built 0.60.842); (2) Copilot working better: the items below; (3) Node out, N3 on (the COS app map)"
      where_each_lives:
        - "one home per request, RAID's: raid/data/requests/<id>, raid/copilot/data/compartments/<request>, cos/data/manager/pipeline/runs/active/<request> joined (§9.1, §10.1, §10.3); a build started in a chat lives in that chat's compartment"
        - "the task ledger and index in each request's compartment: raid/pipeline/tasks.eg (.task runs when opened, its .dag), emerge/kinds/task.eg, condition.eg; each .task names its method (a .framework, raid/pipeline/frameworks/, or a .macro), its .condition, its .dag or .pre-req, and the files it needs"
        - "the spec from the spec compiler, file by file: the spec workshop (raid/pipeline/idearium/spec-engine/, docs/2026-12-04-spec-compiler-in-emerge-phasemap.spec) builds the whole file tree before any model fills a field; each file one .task; the fixed four-file scaffold (genesis-compartment.eg) is what it replaces"
        - "forced breakdown: found in run bmxgp7ekd (PC33c1): decompose asked 0, pieces 0, percents 0, because the gates came in as built phases; the 3b then filled 37 gaps with filler (null, module, one sentence five times) and the attack found nothing to attack"
        - "a gap the 3b cannot fill goes to a bigger model through the door, or to a provider through Clear Glass's driver (clear-glass/src/driver/cleardriver.eg), never a fixed rung; nothing hard-coded unless it earns its place"
        - "a .spec or a .zip uploaded into the chat's compartment becomes the request's tasks (the spec flow today: specFlow in raid/copilot/chat/server.js, to move into Emerge)"
        - "the chat's server itself in Emerge (no JS, no JSON): RAID's part of N3"
      status: MAPPED, not built
      depends_on: [expanded_2026_12_09_each_chat_its_own_compartment]
    expanded_2026_12_09_one_home_per_request:
      his: '"raid creates a compartment each request." · "okay now back to one." (2026-12-09)'
      found: >-
        A build's folder is made from its name alone in four places (raid/pipeline/run.eg start, cli.eg run-status/run-answer/run-verdict,
        section0.eg earlier, the chat server's REQS): raid/data/requests/<name>, apart from the chat it was asked in. Copilot's per-turn
        request compartment is raid/copilot/data/compartments/<request>, beside the chats, not in one. COS's pipeline runs
        (cos/data/manager/pipeline/runs/active/<request>) are COS's automation runs, started from its canvas.
      does: >-
        One place says where a request lives: raid/pipeline/home.eg (RAID's). A request asked in a chat lives in that chat's compartment,
        raid/copilot/data/compartments/<chat>/requests/<name>/, so the chat's work area holds its builds (his: the compartment as the agents'
        work area and working memory); a request with no chat keeps raid/data/requests/<name>. By name alone, home.eg finds it in either.
        Slices, smallest first (§3.5): (a) a build started in a chat in that chat's compartment: run.eg, cli.eg, section0.eg and the chat
        server ask home.eg; (b) Copilot's per-turn request compartment inside its chat; (c) COS's pipeline runs: said, not moved here (COS's,
        until the pipeline moves under RAID, RAID4).
      kept: "the 34 builds already in raid/data/requests stay where they are and are found by name (§0.3)"
      axioms: "§9.1, §10.1 (RAID the one writer and placer of requests), §10.3 (one place says where), §5.15 rule 2 (placement is ownership: the chat's compartment is RAID's hat's), §3.5"
      files: [raid/pipeline/home.eg, raid/pipeline/test/home.test.eg, raid/pipeline/run.eg, raid/pipeline/cli.eg, raid/pipeline/section0.eg, raid/copilot/chat/server.js, raid/copilot/working/request.eg, raid/copilot/working/cli.eg]
      depends_on: [expanded_2026_12_09_each_chat_its_own_compartment]
      built_0_60_843: "slices (a) and (b): home.eg; run, cli, section0 and the chat server ask it; a build and Copilot's per-message memory live in the chat they were asked in; a new chat starts clean. Slice (c), COS pipeline runs, unmoved (RAID4)."
    expanded_2026_12_09_a_task_per_file:
      his: >-
        "each task is the smallest representable unit for each step. like whats 1% progress, or what is the smallest next step towards the
        end-state. then in the compartment that raid creates from the request, has a task ledger, and index/database for each task to do one by
        one. .task executable file." · "file tree and file structure is vital. mapping every file needed. one by one. as a task. like each .task
        has a method like a .framework or .macro. can also have a .condition. and .dag or .pre-req. for the condition to be met. dag needs to
        include: files needed" · "continue" (2026-12-09)
      found: >-
        Built and kept: the .task and .condition kinds (emerge/kinds/task.eg, condition.eg) and RAID's graph of them (raid/pipeline/tasks.eg:
        from_phases, from_framework, ready, layers, done, problems, write). RAID's run uses it for its own steps, in memory only: no request's
        compartment holds its tasks, an index of them, or a ledger of their progress. The spec compiler's build_order block is prose; its
        registry block asks a model for the file list and tree from it. No file tree exists as fields.
      does: >-
        Slice 1 (this): the file tree as fields, files.eg in the request's compartment, one field per file: path, does, needs (the files it
        needs: its .dag), method (a .framework or a .macro; nothing else is taken), condition (other conditions it waits on), check (how it is
        known made). raid/pipeline/task-ledger.eg turns it into one .task and one .condition per file (tasks.eg's shapes, written by tasks.eg),
        an index (tasks.index.eg: the layers they can run in) and a task ledger (tasks.ledger.eg on CRF-CIE-EG: made, started, done, failed),
        worked one at a time: next, finish, progress (done of total: the 1%). A needed file not in the tree is met only if it is already on disk;
        otherwise it is a problem, said, and nothing is written.
        Slice 2: the spec workshop writes files.eg (the spec compiler's file list and tree as fields, not prose). Slice 3: RAID's run makes
        the tasks after approval and works them through the build step.
      axioms: "§3.5 (the smallest unit first), §7.8 (ledgers, not logs), §5.18 (the gate is the file), persistence (his 2026-11-14), §8.6 (reuse tasks.eg), §17.13"
      files: [raid/pipeline/task-ledger.eg, raid/pipeline/test/task-ledger.test.eg, raid/pipeline/cli.eg]
      depends_on: [expanded_2026_12_09_one_home_per_request]
      built_0_60_844: "slice 1: task-ledger.eg; files.eg to .task and .condition per file, the index and the task ledger in the compartment; tasks-open, next, finish, progress"
      built_0_60_846: "his 'maps gaps. does not fill them in.' (newer, §8.8, than 'gaps are filled in if they are skipped'): the answer step maps each skipped question as an open gap in gaps.eg; work.eg fill() no longer called"
      built_0_60_845: "slice 2: file-tree.eg; the files step in RAID's run: the 3b alone, one tiny gated task per file, asked again with the gate's reason; no UNKNOWN (his: 'the is no can''t')"
      next_2026_12_09: "his: 'figures it out using my framework. and all innovation toolkits'. A failed gate is worked out with the next way, never the same twice (raid/pipeline/build/ways.eg next_way): each step of his toolkits. docs/innovation-toolkit.framework has 10 steps generate.eg reads; innovation-toolkit-main.md, -2-novelty.md, -x-intelligence.md and -addendum.md are prose with no steps block."
    expanded_2026_12_09_gaps_to_the_intelligence_system:
      his: >-
        "maps gaps. does not fill them in. builds or begins a task, then builds from there, can look at it angd attack it from a different
        angele, what ifs" · "gap hunter and liminal space reader in the intelligence sytem. signal to noise from raud" · "each step is done
        step by step,task by task. never all at once." (2026-12-09)
      found: >-
        GapHunter v3 (intelligence/gap/hunter.js: 8 gap types, reasons, domains), Liminal (intelligence/liminal/index.js: 12 domain-agnostic
        detectors: assumption, contrastive, structural, shadow, negative space, relational, oscillatory, existential, field…) and the liminal
        space (intelligence/liminal-space/: unresolved in-between items held, resolved or dissolved) are JavaScript. intelligence/compartment.eg
        has no drawbridge: no hook RAID may ask (§5.9-§5.16: never its HTTP, never its folder). RAID's signal-to-noise is a first measure in
        raid/pipeline/build/context.eg, "to be replaced by the gap field or RAID's signal-to-noise filter (his to choose)".
      does: >-
        Task by task, each its own release: (1) GapHunter's taxonomy and Liminal's detectors in Emerge, in intelligence (its own module and
        files; the JS kept until the Emerge answers the same); (2) intelligence's drawbridge: a hook gap-hunt (and liminal-read) answered by
        its own program; (3) RAID sends each mapped gap (gaps.eg) through that hook, the answer (type, reason, domain, detector) kept on the
        gap, unresolved ones held in the liminal space; (4) RAID's signal-to-noise on the gaps, his choice of the measure; (5) a gap is
        attacked from another angle: what ifs, his toolkit's next way (build/ways.eg), never the same twice.
      open: "which measure is RAID's signal-to-noise (context.eg names the gap field or a filter of RAID's; his to choose); the three prose toolkits' steps"
      axioms: "§5.9-§5.16 (through the drawbridge only), §3.5, §8.8 (newer wins: gaps mapped, not filled), §17.13 (Emerge), §7.8"
      files: [intelligence/compartment.eg, intelligence/gap/, intelligence/liminal/, raid/pipeline/work.eg, raid/pipeline/build/context.eg]
      depends_on: [expanded_2026_12_09_a_task_per_file]
      built_0_60_847: >-
        His "can't we refeactor using the emerge compiler?": task (1) goes through the compiler's JavaScript re-encoder
        (emerge/emerge/lang/cie/from_js.eg), not by hand. It now takes flat destructuring; GapHunter re-encodes to its line 124 (?.), Liminal
        stops at its line 44 (computed keys). regex.eg let cell → var cell: the re-encoder's proof runs again (7/7).
      built_0_60_848: >-
        His "no json." and the toolkit steps as fields, "convert without next": framework.eg block_of reads an eg framework-steps block (the
        framework a field, each step a field, its prose a section inside it). Four tasks: (1) done; (2) generate.eg and request.eg use
        block_of, not their copies; (3) the toolkit's 10 steps as fields; (4) COS's canvas (raid/automation/pipeline.js) reads them through Emerge.
      built_0_60_849: >-
        His "inference? assumption? guess? claim?" · "do it": raid/pipeline/frameworks/rungs.eg, the rungs lowest first (guess, assumption,
        inference, claim; the order and each does the coder's, his to correct). A step's answers names the rungs it works on; framework.eg
        refuses one that is not a rung. when stays the step's condition. Next: GapHunter and Liminal tag each gap with its rung (task 3).
      built_0_60_850: >-
        His "why rungs. won't that create linearity to possibly get stuck on" · "yes, non-linear. a list not line" (newer wins, §8.8): the
        ladder is gone. raid/pipeline/frameworks/answers.eg (renamed from rungs.eg; the kind named after the answers field he approved) is a
        list with no order: no at, no sort, nothing climbs; a thing can be more than one and moves in any direction. How grounded it is comes
        from what it rests on, not a place in the file. framework.eg answerable() reads it.
      built_0_60_851: >-
        Task 2 of 4 toward the toolkits as fields: generate.eg toolkit_steps and request.eg framework_steps read through framework.eg block_of,
        the one reader, not copies of their own; each now reads a JSON block or fields. Same steps as before: 9 in the toolkit (0.60.848 said
        10; it is 9), 26 in end-state.framework.
      built_0_60_852: >-
        Task 4 of 4: COS's canvas (raid/automation/pipeline.js _frameworks) reads a framework's steps through framework.eg block_of, built as
        a part of the automation bundle (bundle.eg part_tree: the part built with the Emerge files it uses, the tree kept, each use finding
        its build beside it); its own JSON copy is gone. resolveMethod("innovation-toolkit:hostile") reads as before. Next: task 3, the
        toolkit's 9 steps as fields, each with its answers.
      built_0_60_853: >-
        Task 3, the last of 4: docs/innovation-toolkit.framework's 9 steps are fields (the framework a field, each step a field; no next, the
        order from takes, gives and after), read the same as the JSON did (every key of every step equal). Each step's answers is the coder's
        reading, his to correct: gap guess, assumption; constraints, reframe, leverage assumption; sandbox, outside-mind inference; hostile
        assumption, inference, claim; priming and outside-box none yet. Not converted: end-state.framework, run.framework, and the three
        prose toolkits (2-novelty.md, x-intelligence.md, addendum.md), one at a time; Compartment-OS's copies left as he said.
    expanded_2026_12_10_the_progress_shown:
      his: '"copilot end to end?" · "Okay it needs to show the progress though. No blind guessomg" (2026-12-10)'
      found: >-
        Copilot driven end to end in Clear Glass (a new chat, "make me a tip calculator"): every step and its check is listed, but a running
        step says only "working on it" while the model answers, for minutes (decompose: 24 asks); nothing said which ask, what was asked or
        what came back. The model door's jobs name neither the build nor the ask, so the run itself has to say.
      built_0_60_854: >-
        run.eg _asked: each ask a step makes through it is kept in the run's doing.eg (its own file, no second writer on run.eg): the step,
        which ask, the model, the end of what was asked (its own words, the question last), the start of what came back. status gives it
        with the running step, and counts it as the run moving; the chat shows it under the step. decompose and files ask through it.
        Next, one at a time: the steps that ask the model inside their own modules (answer through work.eg, toolkit, kind, plan, elements,
        redteam, compose).
      broke_and_fixed: >-
        While building it, a half-made run.eg was on disk and the live run's status read it: the chat showed "error: run.eg:41:39" for one poll.
        The coder's: code a running test reads was edited in place. Fixed within minutes; the run itself went on (its process had loaded run.eg).
      built_0_60_855: >-
        His "it should be in the canvas.": the pipeline canvas (cos/ui/automation/pages/node-screen.js, a Copilot build as it goes, read every
        4 s through Copilot's /build) shows the running step's ask and answer in its box, as the chat does. A few characters in a JS screen
        RAID10 moves to RAID and DB32 replaces with the Emerge canvas; said, not a rewrite.
  L2_the_dag_of_what_is_needed:
    his: '"creates a dependancy graph of whats needed to fullfill the request" · "the dag is conditions needed in order to complete the request" · "dag for what is needed whether its context to understand the request from cortex, other systems, anywhere in nexus."'
    status: PARTLY
    exists: >-
      contract-template.js takes dag nodes ({ id, needs, type: task|verification|context|phase, pass_when }) and makes each a gate; COS's
      request bundle writes dag.dag with the node types each wire carries. Nothing builds the DAG from the input yet: it is handed in.
    owner_phase: RQ7_the_context_obligations (request spine), SHELVED, revived here; RD9 slice b (the dag field)
    gap: "RAID drafts the DAG itself from the input: what context is needed to understand it, what capability does it, what each step needs first"
    expanded_2026_12_03_the_dag_is_a_table:
      his: >-
        "dag could be a database table for a checklist of everything needed, to understand the request (pre-requesits) whats needed from the
        other systems, tools and context, from the user, any gaps of uncertainty or ambiguity. the conditions, dependancies, files, and the
        relationship, the chunks, each piece working backwards. all context for each node, contract, pipeline, etc." (2026-12-03)
      does: >-
        The DAG is kept as a table in the request's work area, one row per thing needed, read as a checklist (SB38's prerequisites, UD4's
        question table, his 2026-12-02 "database tables to reduce tasks to line by line requests"), built backwards from the end state (L3,
        cos/pipeline/backward.eg): each row's parent is the row it serves, so the walk from the contract back to the first prerequisite is the
        table's own order. No model holds it (his 2026-12-02: "anything that can't survive switching models needs to be in the database").
      row_draft: >-
        The coder's draft, to confirm: { id, request, parent (the row it serves, toward the end state), kind: prerequisite | condition |
        dependency | file | relationship | chunk | gap, need (what, in words), from: context | system | tool | agent | user, source (system and
        route or file), status: open | asked | found | copied | built | answered | closed, copy (its path in the work area and hash, read-only;
        L1 expanded_2026_12_03), question and answers (when it went to him; UD4), filled_by, at }. A gap row is uncertainty or ambiguity; it
        ends answered, built or asked, never "unknown" (RL_D2). Every row a node (his 2026-12-02 "each entry is a node also").
      reuses: "lib/context-prereqs.js (SB38/SB39: the checklist, found or missing, asked not guessed), UD4 first_slice (cos/pipeline/questions.eg, not built), cos/pipeline/backward.eg (built), contract-template.js (each DAG node a gate), L7 (the fill index is this table's filled_by, source and at columns)"
      to_confirm_his: "where the table is kept: Cortex's JAA database (as contract-intake's queue is), or a node file in the compartment that Cortex books (L13)"
  L3_the_contract_is_the_end_state:
    his: '"creating a contract as setting is as the end state of the compartment"'
    status: BUILT (slice b, 0.60.529)
    exists: "cortex/core/raid/contract-template.js fill()/draft(): contract v2 (outcome, done_when = every DAG gate passed, gates, invariants, gaps); booked with Cortex (contract-v2-door.js); a required field nobody can fill is a gap, never guessed"
    owner_phase: RD9 slice b; RQ21_the_contract_file_is_its_record (the .contract file rewritten at every transition), SHELVED, revived here
    gap: "the contract is not yet set as its compartment's end state (the compartment does not exist, L1)"
  L4_nexus_first_then_outward:
    his: '"if it doens''t know, can query cortex, the vector memory, associative lattice which is the end state for cortex, each node, database, component in the component store, each system, everything we can query" · "query nexus first, check the component store before building anything, basically check from in nexus first, then outward."'
    status: PARTLY
    exists: >-
      Sources that answer today, each by its own door: lib/context-sources.js (one list of context sources), lib/component-store.js
      (`components`), lib/vector-memory.js (Cortex, TF-IDF fallback until nomic-embed-text is pulled), the associative lattice
      (lib/emergence/components/associative-lattice/, intelligence/lattice/), each system's node registry (GET /api/system/nodes/:system),
      each system's component registry and routes (its own, §5.16), lib/context-atlas.js (specs, notes, nodes), chat logs (guardian's chat
      transcripts, clear-glass chat-ledger), the atlases (docs/atlases/), Idearium's code intelligence (lib/code-intel/).
    owner_phase: RQ7_the_context_obligations (each obligation answered from Nexus's sources, evidence by reference), SHELVED, revived here
    gap: "one query order RAID walks for each DAG context node: Nexus's own stores first (component store before anything is built), then the systems, then outward (an agent, the web), then him; each answer kept as a reference with its source and hash"
  L5_no_or_i_dont_know_is_not_an_answer:
    his: '"basically no or i dont know isn''t a anwser."'
    status: PARTLY
    exists: "contract-template: a required field that cannot be filled is a gap put to him, never guessed; RQ8 (the gap is a question) mapped"
    owner_phase: RQ8_the_gap_is_a_question (request spine), SHELVED, revived here
    rule: "every node of the DAG ends in one of: answered (with its source), built (L6), or a follow-up question to him (L7). 'No' and 'I don't know' are not end states."
  L6_a_missing_capability_is_built:
    his: '"if it doesn''t have the capability is can use idearium to build the capability."'
    status: PARTLY
    exists: "idearium/pipelines/idearium-build.pipeline (what is ready, the phase covered, mapped, DAG, graph, build, closed, logged); PC3_the_build_request_step (a step becomes a build request)"
    owner_phase: PC3_the_build_request_step (docs/2026-11-08-pipeline-canvas-phasemap.spec)
    gap: "RAID turns a capability no system's registry offers (checked against the component store first, L4) into a build request to Idearium, and the contract waits on it as a DAG node"
  L7_follow_up_questions_and_the_fill_index:
    his: '"then creates a contract of what is needed from what system/agent or the user with follow up questions, creating a index for each needed dependancy and what was used to fill the request both context, system or user, and the timestamp."'
    status: GAP
    exists: "contract data items carry their source and hash (context, file, zip); RQ13 maps provenance as a read-only join"
    owner_phase: RQ13_the_work_surface_and_provenance (provenance), RQ8 (the question)
    gap: "the fill index: one row per needed dependency: what it was, what filled it (context | system | agent | user), the reference (source, hash), when, and the follow-up question if he was asked; kept in the compartment and booked with Cortex"
  L8_failure_modes_faults_and_gaps:
    his: '"also failure modes and faults/gaps."'
    status: PARTLY
    exists: "cortex/self-heal/failure-intake.js (one writer, POST /api/failure-modes), failure-report.js; contract v2's gaps field; diagnostic's gaps; intelligence's failure-mode reports in intelligence/data/failures (0.60.552)"
    owner_phase: FMR2_every_failure_reaches_the_record (docs/2026-10-17-failure-mode-report-phasemap.spec), FM4_the_report
    gap: "each failure, fault and gap of a request is written on its contract (by reference to Cortex's record), so the request's own file says what went wrong where"
  L9_raid_decides_and_delivers:
    his: '"raid decides what to do with each request." · "wouldn''t raid be the bridge?"'
    status: PARTLY
    exists: "RAID decides (index.js decideForContract, router.js route, PC16); delivery is each caller's: copilot/lifeline.js _tryOllama/_tryGuardian, lib/agent-reach.js KIND, and the officiator's local-or-tab switch (0.60.552)"
    owner_phase: PC16_raid_routes_every_interaction (docs/2026-11-08-pipeline-canvas-phasemap.spec)
    gap: "RAID is the bridge: it decides and delivers through the one door that knows each agent's kind (agent-reach KIND), with his preferences and fallback per intent as RAID's tunables; callers stop choosing (decided, RL_D1)"
  L10_gates_hold_context_and_persistence:
    his: '"gates hold context, and persistence" · "and use the gates"'
    status: BUILT in part
    exists: "contract-gates.js (GT1/GS1: commit at a pass, rewind on a fail), cos/pipeline/gate.eg (a gate decides; its types), PC_D1 gates as compartments, PC8 (what passed is kept at the gate; a run resumes from its last passed gate)"
    owner_phase: PC8_operate_a_pipeline, PC5_programmable_gate_types
  L11_nodes_keep_the_data_through_restarts:
    his: '"nodes to maintain data after restarts"'
    status: BUILT in part (the rule, 2026-11-14)
    exists: ".pipeline, .dag, .contract, .process_step and .input are node files (lib/node-export.js); his 2026-11-14 rule: no state in memory only until the contract is met or the DAG is complete"
  L12_versionium_and_the_rewind_engine:
    his: '"versionium to version and snapshot each system, rewind engine to rewind to snapshot system states."'
    status: BUILT in part
    exists: "Versionium (snapshots, lib/versionium-record.js record(), every change and version, §17.12); the rewind engine (clear-glass/src/rewind/engine.js; COS snapshots cos/foundation/snapshot.js, cortex cos state-provider)"
    gap: "a request's compartment snapshotted at its start and at each passed gate, so a failed request rewinds to its last good state"
  L13_cortex_keeps_the_books:
    his: '"cortex is the bookkeeper for all data architiving to query." · "cortex will be the book keeper for all this at some point."'
    status: PARTLY
    exists: "every ledger line also booked with Cortex through an outbox (his 'yes', 0.60.548, D35); the contract booked with Cortex (contract-v2-door.js); Cortex's failure-mode records"
    gap: "the .input, the DAG, the contract's transitions and the fill index all booked, and queryable from Cortex"
  L14_structure_carries_the_complexity:
    his: '"use the intelligence system and agent tools for complex reasoning to reduce the complexity an agent or llm needs" · "emerge is built to code from structure, which is cie-eg … same archicture as each system, reducing the friction since its compatable from the bottom up"'
    status: the direction
    exists: "intelligence (patterns, failures, reuse, CFR); the agent tools (lib/agent-tools/); Idearium's chunker (a step too big for its model becomes chunks, PC8 2026-11-14); Emerge and CIE-EG (emerge/emerge/spec/crf-cie-eg.spec)"
    rule: "each stage hands the next only what it needs (the DAG node, its context by reference, its gate), so the model doing the work can be small and local"

  # ── ADDENDUM 2026-11-24 — his flow, each part placed against what exists (read in the files the same day) ─────────────────────────────
  # James, 2026-11-24: "Every input needs to route into raid, raid needs to route use copilot to complete tasks. Like copilot floats above,"
  # · "Input to raids signal to noise, then signal get through to raid, then the gap field, to determine complexity of request, than raid then
  # queries nexus, through cortex. Using the intelligence system, then uses copilot for any non-deterministic requests or anything that nexus
  # can't reason or outsource the complexity. Creates a contract using the dag, dag from decomposing the request into primitives, principles,
  # or variable using a Multidimential field to strip the noise. Then map to nexus using the graphs, semantic search, and any other query
  # tool, and agent tool." · "Synthesize the overlap or redundancy to preserve context window and tokens. Then anything left that's required
  # to understand the request, prompt the user." · "The dag, prereq and the test file creates the expected outputs. Filenames. Intent.
  # Context. Conditions for the request to be completed." · "Think dialectical and non linear. Agnostic. Tool router."
  L0a_signal_before_raid_commits:
    his: '"Input to raids signal to noise, then signal get through to raid" · "a Multidimential field to strip the noise"'
    status: PARTLY
    exists: >-
      Two different SNR mechanisms, not one. cortex/core/raid/snr-filter.js (raid-snr-filter.spec 1.1.0) is a known-solution pre-gate: a
      verified invariant or fix 1.0, a crystallized pattern its confidence, an open fault loop 0.5, unknown 0.0; RAID's provider selector runs it
      only when a faultClass is given, and an unknown is still dispatched. intelligence/topo-kernel/snr.js runs eight gates (entropy, variance,
      consistency, fidelity, causality, pattern, implicit memory, Bayesian trust) over numeric signals with a field and value, not over words.
    gap: >-
      One agnostic assessment of any input, kept whole as a profile rather than one score (the coder's reading of "a multidimensional field",
      to confirm): signal, noise, fidelity, coverage, uncertainty, complexity, dependency, resource demand, risk, novelty (reuse). Both
      mechanisms feed it as assessors. Low signal never discards: it sends the input to more analysis, decomposition or a question.
    owner_phase: NEW (reuses snr-filter.js and topo-kernel/snr.js; nothing rewritten)
  L1a_complexity_from_the_gap_field:
    his: '"then the gap field, to determine complexity of request"'
    status: PARTLY
    exists: "lib/gap-field.js (the one agnostic gap-reporting entry, his 2026-08: 'Needs to stay agnostic. Gap field ... Reducing ambiguity'); intelligence/gap (hunter.js, predicate.js, ledger.js): structural gaps found and escalated"
    gap: "the field measures a request before its DAG: how many gaps, how deep, which depend on which; that measure sets how far RAID decomposes and whether a small model, Copilot or he is needed"
    owner_phase: NEW (reuses lib/gap-field.js and intelligence/gap)
  L1b_economy_in_the_dag:
    his: '"we need the system to be able to do what its good at. i was also thinking we introduce economy to the dag, like which step can use a small model determined by complexity, to determine how much reasoning, we could also, use the pipeline to determine what capabilites are missing from nexus to fullfill the request, and have it built in nexus using the pipeline." (2026-11-24)'
    status: PARTLY
    exists: >-
      cortex/core/raid/contract-gates.js Boundaries: one row per check (agent, kind, size, ok) and budget(agent, kind), the size an agent passes
      reliably (its passes' 75th percentile, capped below its first failure); shouldSplit splits a piece over an agent's budget or after two
      failures. RAID's provider selector (index.js) weighs health and role confidence. Measured 2026-11-23 (EMB6, EMB7): the 3b fills a piece
      with its structure and its examples, and fails one that asks it to choose or invent.
    gap: >-
      Each DAG node is priced before it runs: its complexity (L1a), how much reasoning it needs, and what each capability costs. RAID gives it
      to the cheapest that can do it, in order: deterministic Nexus (no model), the small model, a bigger model, Copilot, him. Each outcome goes
      back into Boundaries, so the prices are learned, not guessed. A node no capability can do is a missing capability: the pipeline makes it
      a build request in Nexus (L6, PC3), and the request waits on it as a node of its DAG.
    owner_phase: NEW (reuses contract-gates.js Boundaries and shouldSplit; L6 for the missing capability)
  L2a_the_dag_from_primitives:
    his: '"dag from decomposing the request into primitives, principles, or variable" · "The dag, prereq and the test file creates the expected outputs. Filenames. Intent. Context. Conditions for the request to be completed." · "the primitives are the boundaries for the structure. Anything that can''t be changed without changing the shape of the structure." (2026-11-23)'
    status: PARTLY
    exists: >-
      contract-template.js makes each DAG node a gate (L2); contract-gates.js splits a gate after two failures and never into the same pieces;
      intelligence/synthesis/engine.js normalizes, resolves dependencies, clusters, corroborates, ranks by centrality and leverage, and plans;
      EMB8 (docs/2026-10-17-pieces-not-order-phasemap.spec, 0.60.645+) gives every level the same contract block: signature, examples,
      constraints (invariant, boundary, rule, resource).
    gap: >-
      RAID decomposes the input itself: each node a primitive (an invariant, the shape that cannot change), a principle (the rule over it) or a
      variable (what changes), with its prerequisite (what must be known before it starts) and its contract. The expected outputs of each node
      come from the DAG, its prerequisites and the request's test file: file names, intent, context, conditions for done. Recording from
      existing code (EMB6) is only for code that already exists.
    owner_phase: RQ7 (L2) expanded; EMB8 for the contract block
  L4a_synthesize_the_overlap:
    his: '"Synthesize the overlap or redundancy to preserve context window and tokens. Then anything left that''s required to understand the request, prompt the user."'
    status: PARTLY
    exists: "cortex/core/raid/context-synthesis.js unions five query tools (recall, movement, meta-query, nexus-map, agent chat search) and loom-scan into one candidate stream; it says itself that it does not rank or dedupe. intelligence/synthesis/engine.js clusters and corroborates gaps."
    gap: "the candidates ranked and merged per DAG node, each merged record keeping every source's claim and reference (a merge that drops a source is information lost); what is still missing after Nexus first, then outward (L4), is the only thing asked of him (L5, L7)"
    owner_phase: RQ7 (L4) expanded
  L9a_copilot_above_for_what_nexus_cannot_reason:
    his: '"raid needs to route use copilot to complete tasks. Like copilot floats above" · "uses copilot for any non-deterministic requests or anything that nexus can''t reason or outsource the complexity"'
    status: PARTLY
    exists: "RL_D1b (his 2026-11-17): Copilot is a hat any agent RAID picks can wear. RAID decides (index.js, router.js); copilot/ assist-loop, adaptive-fulfillment."
    reading: "the coder's, to confirm: 'floats above' and 'a hat' agree. RAID routes each DAG node to the deterministic capability first; only a node Nexus cannot settle gets an agent wearing the Copilot hat, which coordinates and may delegate deterministic work back through RAID. Copilot never changes the contract it fulfils without RAID: a change is versioned and checked against the acceptance conditions."
    gap: "the node-level choice (deterministic, Copilot, him) made by RAID from L0a and L1a, and kept on the contract with why"
    owner_phase: PC16 (L9) expanded
  L15_the_pipeline_is_the_decision_tree:
    his: '"Using the pipeline as a dicision tree. Like dynamic, like a lineage. A visual canvas. Mapping and exploring the terrain. Then we have a map we can use for debugging, visual history, etc. like the pipeline is everything." · "Maybe each step can use a command or agent tool with an intent, agent, and system. Like I can program it, add steps, basically a visual surface for adding steps to use nexus like Tasker, like BrainOS, which needs to mirgage its features to the pipeline and automation engine."'
    status: PARTLY
    exists: "RL_D6, RL_D8 (the pipeline programs it; programmable, observable, diagnosable); COS's pipeline runs (cos/pipeline/runs.eg: run, dag, steps, nodes, gates); the pipeline canvas map (docs/2026-11-08-pipeline-canvas-phasemap.spec PC4 the box kinds, PC8 operate); BrainOS's map (raid/spec/2026-10-21-brainos-into-idearium-phasemap.spec): BX1 census and BX2 flow sources DONE, BX3 flow canvas, BX4 agents, BX5 node controls, BX6 pipeline edit, BX7 automation PLANNED"
    gap: "each step a box naming its intent, its agent and its system, running one command or agent tool through RAID; he adds and wires steps on the canvas; each run kept as its lineage (which branch was taken and why), so the canvas is also the debugger and the history"
    owner_phase: PC4, PC8 (pipeline canvas); BX3, BX6, BX7 move to COS (RL_D9)
  L16_the_contract_compartment_and_its_record:
    his: '"each contract, sent to the pipeline would have a ledger from the moment the compartment gets created, maybe a contract compartment, maybe make a template in cos, to reuse them, and any more that you need, from gates, to steps," · "a visual record of the entire contract." (2026-11-24)'
    status: PARTLY
    exists: "L1 (one folder per pipeline request in COS, cos/pipeline/runs.eg: run, dag, steps, nodes, gates); L3 (the contract v2 drafted and booked, contract-template.js); RQ21 (the contract file rewritten at every transition, shelved, revived by L3); the gate types (PC5) and the gate record (RL_D10); COS's archetypes (cos/archetype) for whole systems"
    gap: >-
      A contract compartment: when a contract reaches the pipeline, COS makes its compartment from a template (a new archetype beside the system
      ones: the work surface, the .contract, the .dag, the gates, its ledger), and its ledger starts with that first entry: every gate's id,
      attempt, failure, fault, fix and pass, every file and every fill (L7), to the contract met. Templates in COS for a gate and a step too,
      so they are made, not written. The visual record is the contract's own page: its DAG with each gate's state over time, replayable from the
      ledger, the same lineage the canvas shows (L15).
    owner_phase: NEW (reuses L1, L3, RQ21, PC5, PC8, cos/archetype)
decisions:
  RL_D1_raid_is_the_bridge:
    status: "DECIDED 2026-11-17 by James — 'wouldn't raid be the bridge?' · 'yes but look at the nodes.'"
    chosen: >-
      RAID decides and delivers. One door knows each agent's kind (the local bridge for ollama and mistral, guardian's NCP for the browser
      agents) from lib/agent-reach.js KIND; his preferences and the fallback live in RAID's tunables per intent, not in each caller. The
      officiator's 0.60.552 switch and its officiatorAgents move into RAID (replaced, not duplicated). Axioms: §5.2 everything routes through
      RAID, §9.1 RAID the only write authority for requests, §10.3 competing truth layers (four copies of 'how to reach an agent').
    same_as: >-
      His own decisions of 2026-11-13 (docs/2026-11-08-pipeline-canvas-phasemap.spec): PC_D15 "let's hook in RAID finally as the hub for all
      the interactions. Everything routes through RAID." and PC_D16 "let's start using Olama instead. And then use Guardian if we have to."
      RL_D1 restates them; it adds no new decision. 0.60.552 built the Ollama-first order in the officiator alone, not in RAID: that is the gap.
    phase: PC16_raid_routes_every_interaction (expanded today)
    found: "the DAG checker reads PC16's depends_on (PC_D15, PC_D16) as dangling: they sit under a 'decisions_2026_11_13:' key it does not parse. Said, not changed here."
  RL_D1b_copilot_is_a_hat:
    status: "DECIDED 2026-11-17 by James — 'copilot is meant to be a hat that any agent casn wear'"
    chosen: "copilot is a persona (.hat) any agent RAID picks can wear, not a system that routes or delivers; its routing and delivery are RAID's (PC16 expanded_2026_11_17_copilot_is_a_hat)"
  RL_D2_no_is_not_an_answer:
    status: "DECIDED 2026-11-17 by James — 'basically no or i dont know isn't a anwser.'"
    chosen: "every DAG node ends answered (with its source), built (Idearium), or asked (a follow-up question to him); never 'no', never 'unknown'"
  RL_D3_nexus_first_then_outward:
    status: "DECIDED 2026-11-17 by James — 'query nexus first, check the component store before building anything, basically check from in nexus first, then outward.'"
    chosen: "the query order for any context or capability: Nexus's own stores (component store first), then each system by its door, then outward (an agent, the web), then him"
  RL_D4_cortex_keeps_the_books:
    status: "DECIDED (his 2026-11-09, restated 2026-11-17) — 'cortex is the bookkeeper for all data architiving to query.'"
    chosen: "each system keeps its own data (his 2026-11-17 'All systems keep their own data'); Cortex books every record of the lifecycle by its route, for query"

  # ── ADDENDUM 2026-11-17 (b) — map before executing; the pipeline is how it runs (his) ─────────────────────────────────────────────────────
  # James, 2026-11-17: "each requests need a dag. the system needs to map before executing. that way it doesn't drift. it knows what it building towards. it has stopping conditions for the end state. a test flle to shape expectations. like i want this all editable and programmable in nexus using the pipeline. like .frameworks or .pipelines. as executable instructions for each step. to make it more deterministic and repeatable. make it persistent, reduce the amount of effort it takes from the llms and agents, makes nexus aware if its processes. idearium does a lot of this already and its meant to be in cos instead."
  # · then: "yes and the pipeline makes this programmable, observable, diagnosable, debuggable, and bottlenecks. emerge can use the pipeline per word, primative, to make an size llm capable. visual coding and debugging. like please write this somewhere."
  RL_D5_every_request_has_its_dag_before_it_runs:
    status: "DECIDED 2026-11-17 by James"
    chosen: >-
      No request runs before it is mapped. Every request gets its DAG first (L2), and with it three things written as files before any step
      runs: what it builds towards (the contract's end state, L3), its stopping conditions (the DAG's gates, each with pass_when: the run
      stops when they all pass, or a gate holds it), and a test file that shapes what is expected (the acceptance the end state is checked
      against; it cannot be moved once the run starts: RQ23_acceptance_conditions_that_cannot_be_moved). So a run cannot drift: every
      step answers to a node it was mapped for. Axioms: §3.3 map before build (now for every request, not only for code), §2.1 persistence.
  RL_D6_the_pipeline_programs_it:
    status: "DECIDED 2026-11-17 by James"
    chosen: >-
      All of it is editable and programmable in Nexus through the pipeline: a request's steps are executable instructions, kept as node
      files (.pipeline, .framework, each step a .process_step; the .dag and .contract beside them), edited on the canvas or as text, run by
      COS. Deterministic and repeatable (the same file runs the same way), persistent (his 2026-11-14 rule), and Nexus aware of its own
      processes (every run, step and gate is a file it can read). The agents and LLMs do less: the structure carries what they would
      otherwise have to hold. The formal pipeline is cos/spec/pipeline.spec (lifecycle 1–9, PL-001..PL-011; PL-012 added today); frameworks
      as steps are PC2_procedures_and_frameworks_as_steps.
  RL_D7_idearium_s_mapping_belongs_to_cos:
    status: "DECIDED 2026-11-17 by James (the same as IF_D1, 2026-11-15)"
    chosen: >-
      "idearium does a lot of this already and its meant to be in cos instead." Idearium's map-before-build machinery (phases, the DAG and
      its graph, the census, the build loop, the chunker) runs through COS's pipeline, as IF_D1 decided (docs/2026-11-15-the-factory-phasemap.spec:
      "the pipeline is the factory, and the factory builds Nexus, itself included"). This lifecycle's L2 (the DAG drafted) reuses it, moved,
      not rebuilt.
  RL_D8_programmable_observable_diagnosable:
    status: "DECIDED 2026-11-17 by James"
    chosen: >-
      Because each request is a pipeline, it is programmable (its file), observable (every step and gate live on the canvas), diagnosable and
      debuggable (each step's input, output, gate verdict and error kept: PC8), and its bottlenecks measured (each step's delta against its
      baseline: PC8 slice a, cos/pipeline/baseline.eg). Emerge uses the pipeline per word, per primitive: a step small enough that a model of
      any size can do it (the chunker, PC8 2026-11-14; PC17), with visual coding and debugging on the canvas (PC4).

  RL_D10_the_gate_is_the_unit:
    status: "DECIDED 2026-11-24 by James"
    expanded_2026_11_24_gap_is_an_end_state: >-
      His words: "each gap or bug, can become the end-state dynamically, with the same decomposition proceedure." (2026-11-24). A gap or a bug
      found by any gate is not a dead end: it becomes an end state of its own, a contract with its own DAG, decomposed the same way (back from
      what done looks like, each piece a gate), and the gate that found it waits on it as a node. The rung's split already does this for a
      function (a stuck body links a helper, EMB4); this makes it the rule for every gap at every level.
    expanded_2026_11_24_context_by_id: >-
      His words: "also works backwards from the end-state. each gate only needs the context it needs, requests from the workarea compartment,
      context id, in relation to the dag and pre-req? like raid builds an index?" · "the smallest amount of works that don't change the meaning,
      brevity or semantic density. also semantic flexibility? like adapt to the models grammer, or lexicon? like meet in the middle?" (2026-11-24).
      Read, the coder's, to confirm: (1) the DAG is walked back from the end state: what the end state needs names what each gate before it
      must give. (2) RAID builds an index of the contract compartment's work area, each piece of context with an id; a gate holds only its own
      ids, by its place in the DAG and its prerequisites, and asks the work area for one by id when it needs it. (3) What a gate hands a model is
      the fewest words that keep the meaning: dense, not cut. (4) The words meet the model in the middle: Nexus learns the grammar and words each
      model uses (its habits, its refusals) and says what it needs in those words, while the compiler and the contract keep the meaning fixed.
      Measured the same day, before this was written: the small gate brief (replace_all 1,591 characters, from up to 6,390) passed first try
      where the long one failed 11 of 11; a card line that used the model's habit (starts_with as a call) against Emerge's own grammar (a word
      between two values) blocked every try until it was fixed.
    his: >-
      "the gates are the intelligence system, yes. any system should be that way. each gate should generate with an id." · "also each gate could
      have intent, run, and context. previous failure mode report, fault, the solution, the previous attemp, completely programmable, each gate can
      build upon the last, steps can be websites, commands, entire complex gates per step." · "like raid runes the input through the pipeline,
      removes the noise before feeding it into copilot. then creates the compartment for the workarea, for all of the context, files, and gates
      to build from, using dag, pre-requesits, like raid collects whats needed, from nexus, the intent, all the context, whats needed, even if it
      means nexus needs to build something new, then each gate can run a framework, command, data to a pipeline or agent, step wise
      instructions," · "each function a step, nothing too small, no layers off limits. feedback loops. iterative loops, etc."
    chosen: >-
      One gate shape, in every system and at every level, each with its id from the moment it is made: intent (what it is for), run (what it
      does: a framework, a command, a website, data to a pipeline or an agent, step-wise instructions, or a whole gate of its own), context
      (only what it needs, the rest by reference), and its record: the previous attempt, its failure mode report, the fault, the solution. A gate
      builds on the gates before it; loops (feedback, iteration) are gates that run again until their condition holds. RAID runs every input
      through this: the noise taken out before Copilot sees it (L0a), the compartment made as the work area (L1), what is needed collected from
      Nexus first and built if Nexus lacks it (L4, L6), each step a gate. No step too small and no layer off limits: a function is a step.
    exists: "RAID's contract gates (cortex/core/raid/contract-gates.js: id, depends_on, requires, actions, pass_when, split); the pipeline's programmable gate types (PC5 slice a, cos/pipeline/gate.eg, cos/gate/types/<id>.gate); at the smallest level each function's .gap file (an id, every attempt, what refused it, the fix, the diagnosis, its contract as the gate's check, EMB8)."
    gap: "one gate record across the three (id, intent, run, context, record), so a function's gate, a pipeline step's gate and a RAID contract's gate are read and run the same way"
    axioms: "his framework; persistence (his 2026-11-14); §8.6 reuse (the three gates that exist become one shape, none rewritten)"
  RL_D9_brainos_moves_to_the_pipeline:
    status: "DECIDED 2026-11-24 by James — 'like BrainOS, which needs to mirgage its features to the pipeline and automation engine.'"
    chosen: "BrainOS's planned features (BX3 flow canvas, BX4 agents layer, BX5 node controls, BX6 pipeline edit, BX7 automation) land in COS's pipeline and automation engine, not in Idearium. The same direction as RL_D7 (Idearium's mapping belongs to COS). BX0a's landing in Idearium (2026-10-21) is kept as history and superseded."
open_his:
  - "the request becomes …: the sentence ends there. What does the request become (a pipeline run, a contract, a project in Idearium)?"
  - "'and use the gates' stands alone in his message: which gates, where (the reading in L10 is the coder's: the contract's DAG gates and COS's gate types)."
  - "'which means they can be drastically …': the sentence ends there (the coder's reading: drastically smaller models)."

order: >-
  Bottom up, each phase backend → route → command → UI (his order):
  1. RL_D1 (PC16 expanded): RAID delivers. Small, and it ends the paid-agent leak at its root.
  2. L1 (RQ13): the compartment and the open loop per request, the .input node inside.
  3. L7 (RQ13, RQ8): the fill index and the follow-up question.
  4. L4 (RQ7): the Nexus-first query order for each context node.
  5. L2 (RQ7): RAID drafts the DAG from the input.
  6. L6 (PC3): a missing capability becomes an Idearium build request.
  7. L12, L13: the compartment snapshotted per gate; every record booked with Cortex.
  The pipeline can carry 2-7 once 1 is in: each is a phase Nexus builds through idearium-build, with Claude only on a failure's root cause.

# ADDENDUM 2026-11-24 — his flow placed stage by stage (L0a, L1a, L2a, L4a, L9a, L15; RL_D9). Found the same day: the map did not load as
# YAML (three \' escapes inside single-quoted words; YAML writes ''), so every tool reading it failed; fixed. Checked in the files, not assumed:
# the two SNR mechanisms (different inputs, both kept), context-synthesis (no ranking, said in its own header), lib/gap-field.js, BrainOS's map.
# Nothing built by this addendum.

# ── ADDENDUM 2026-12-04 — L9 expanded: everything RAID does, each choice and each step, as pipeline steps he can see and change (his) ──
# James, 2026-12-04: "like everything raid does could to that, like each choice, each step etc" (said of the pipeline whose steps are pages he
# fills and buttons he clicks; docs/2026-11-08-pipeline-canvas-phasemap.spec, ADDENDUM 2026-12-04 PC13 expanded). Earlier the same day: "like raids
# process, so i can edit it manually without writing new code." This is his word for the gap mapped there ("no phase yet makes RAID's process
# itself a pipeline ... to be written as an expansion of PC_D13 / L9, on his word"). L9 grows: RAID's lifecycle L0–L14 is a .pipeline in RAID's
# own folder, each decision (route, agent, fallback, ask him) a step with its choice recorded; a choice he wants to make himself becomes a page
# step that waits for him. Nothing RAID decides is outside a step. Built only after the page step kind exists (PC13) and in his order (step 2).

# ── ADDENDUM 2026-12-06 (after 0.60.750) — context once, at the start, from RAID's compartment (his) ────────────────────────────────────────
# James, 2026-12-06, verbatim, after the RQ2 build's first step called Idearium's /api/context/find six times while Idearium was degraded:
# "remember that everything is mapped out before building. raid the initial compartment, then can use synthesis to fill context. no calls like
# that, its going to destroy the memory. one call, in the begubbub" · "like i want to be able to have copilot help me with the pipeline. i want
# to replace you. thats the point of the step by step so the slms can break down anything into steps"
# Where it lives (found): RAID's context synthesis (cortex/core/raid/context-synthesis.js, request-spine map) filling the request's compartment
# (the spatial void's "synthesis filling a compartment", V8); the build pipeline's per-phase context step (cos/pipeline/plan.eg, its first
# step calling Idearium's context/find on every run and retry). His rule: the context is gathered once, when RAID opens the compartment, and
# every step and retry reads it from the compartment; no step calls for context again. To build after it is mapped: the context step reads
# the compartment; a retry never re-asks a system for context. Copilot helping him with the pipeline: its commands already read runs
# (cos pipeline-runs, pipeline runs); the step-by-step breakdown is how the small models take any request.

# ── ADDENDUM 2026-12-09 — L9: RAID's reasoning, choices and lineage run through a pipeline (his) ──
# James, 2026-12-09: "raid should run through it for its reasoning, choices and lineage." RAID decides (L9) as a run of a pipeline the canvas
# draws: each choice a step, caused by the one before. Mapped in docs/2026-11-08-pipeline-canvas-phasemap.spec ADDENDUM 2026-12-09 (PC16).

  # ── ADDENDUM 2026-12-09 (0.60.811) — the end state is agnostic (his) ─────────────────────────────────────────────────────────────
  # James, 2026-12-09: "the end-state is agnostic. ideas. systems. outcomes. problem solving. strategy, planning, risk assessment, possible
  # paths. anything."  So L3 (the contract is the end state) holds for any kind of end state, not only code or a system: an outcome, a
  # problem solved, a strategy, a plan, a risk assessed, the possible paths. The pipeline works backward from any of them the same way
  # (L2 the DAG of what is needed; the judge of 0.60.808 on each step). What differs by kind is what counts as evidence at the end, named
  # in each contract, never assumed by the pipeline.

# ── ADDENDUM 2026-12-09 (after 0.60.818) — L9 expanded: the end-state first is a framework, not a pipeline; each of its steps an editable workflow (his) ──
# James, 2026-12-09: "the end state first isn't meant to be a pipeline its a framework. its meant to be agnostic. like anything can be an end
# state. its emergence. reverse engineering the conditions to achieve the end state. its systems thinking and emergent thinking. like each step
# in the pipeline should be a editable workflow. each step in the framework." (Idearium idea e45cbc99.) This is the word the 2026-12-04 gap
# waited for (docs/2026-11-08-pipeline-canvas-phasemap.spec: "RAID's own process editable by hand, no new code … on his word").
# What is there (read 2026-12-09):
# - docs/end-state.framework: the questions are editable; RAID reads it each time (his, 2026-12-06).
# - raid/pipeline/frameworks/decompose.framework.eg: the break-down's own questions, editable.
# - raid/pipeline/run.eg: the steps themselves (idea → intent → decompose → answer → compartment → approve → toolkit → plan) are fixed in code.
#   That is the pipeline he says it is not.
# L9, expanded (the coder's reading, to confirm): the framework is the file, and the runner knows no steps. run.eg reads the framework's steps
# from a file, in order. Each step names the workflow it runs, a .pipeline node file he edits on the canvas (canvas.spec §8 run), and what it
# takes and gives. A step is added, removed, reordered or swapped by editing files, with no code (his 2026-12-04 "so i can edit it manually
# without writing new code"). Agnostic by construction: the runner never learns what an end state is, so an idea, a system, a strategy, a risk
# or a plan each run the same way, working backward from the end state to the conditions that produce it.
# Evidence the fixed steps bite (run canvas-spec-3, 2026-12-09). raid/pipeline/grow.eg changed so the maps' search leaves a node it found
# nothing for open, instead of closing it with no conditions. Before: the end node was never broken down (bmxgbkyxz: 1 node). After: 42 nodes,
# 10 pieces, 24 asked. But the break-down came out as clicks ("Click on the \"Add\" button", "Drag a primitive onto the canvas"), not as the
# components and primitives a canvas needs at minimum. His deduction ("if its a browser, than it would need … an ipc, an engine, a way to
# resolve dns") is a step the framework should hold as an editable workflow, not code to add to decompose.eg.
# Order: after Emerge is finished (his "finish emerge. then i want the pipeline working end to end. bottom up.").

# ── ADDENDUM 2026-12-09 (later) — L9 corrected by him: each step a .framework, the framework in RAID; genesis the whole system; the order ──
# James, 2026-12-09: "autocomplete is in emerge, as emerge is the coding language. the framework in raid since its the reasoning system. no it
# should be a .framework. like tiny 3bs i want coding full systems. genasis covers an entire system. the core would slot the idea in, and adapt
# to the end state." · "order to fullfill the request." · on the browser in his earlier words: "okay but those are examples. don't litterally
# list them" (Idearium idea 7c44de88).
# Corrections to the addendum above (kept, §0.3):
# - each step of the framework is a .framework, not a .pipeline ("no it should be a .framework"). A step can itself be a framework of steps,
#   recursive, as he said 2026-11-09 ("its meant to be recursive and meta"); raid/pipeline/framework.eg already compiles a .framework that
#   declares its steps (PC2 slice b), so the runner runs .frameworks through it, never a second format.
# - the end-state framework lives in RAID, the reasoning system: moved from docs/end-state.framework to
#   raid/pipeline/frameworks/end-state.framework (beside decompose.framework.eg); request.eg reads it there (test/framework-home.test.eg).
# - his browser words were an example of how to reason, never content: no list of a kind's parts is written anywhere. The deduction step works
#   a kind's minimum out from the end state each time.
# - genesis covers an entire system: the core slots the idea into genesis and adapts to the end state, so every slot the end state needs is
#   filled (worked out where he skipped), not the four basic components genesis-compartment.eg picks today.
# The order to fulfil the request (his "order to fullfill the request"; bottom up, each proven before the next, §3.1; the coder's, his to change):
#   1. Emerge finished, the language the 3B codes in: WARP 2 in the core (each written text's cause and each ledger entry a WARP 2 link);
#      the autocomplete in Emerge (lang/ide.js's, from the compiler's own knowledge); then CIE9 → CIE10 → CIE13 → CIE14 → CIE12 → CIE11.
#   2. The framework in RAID runs as a framework: run.eg knows no steps; it reads the end-state framework's steps, each a .framework
#      (compiled by framework.eg), in order; a step added, removed or changed by editing a file.
#   3. Genesis covers the whole system: the core slots the idea in and adapts to the end state; each slot the end state needs is filled, the
#      skipped ones worked out by the deduction step (a .framework), with nothing listed by hand.
#   4. Tiny 3Bs code it: each unit given to the smallest model with the encoder's mapped context, the autocomplete and WARP 2's causes for that
#      unit, one primitive at a time (EMB2's rung), checked by the compiler.
#   5. Proven end to end: a whole system idea through Copilot, from his words to a built and tested system, measured (BENCHMARKS.md).
#   6. The canvas (EmergentGraphics/canvas.spec, DB32): every .framework of the framework edited on it.

# ── ADDENDUM 2026-12-09 (later still) — L9: examples are schemas or specs, never hardcoded (his) ──
# James, 2026-12-09: "what? raid uses the framework. hardcoded has to earn its place. so the examples are schemas or specs not hard coded in."
# Corrects the line above "no list of a kind's parts is written anywhere" (kept, §0.3): what a kind needs at minimum can be written down, as
# data (a schema or a spec RAID reads through the framework), never in code. RAID uses the framework; the framework reads those schemas and
# specs; adding or changing one is an edit of a file, no code. His rule of 2026-10-05 ("hardcoded has to earn its place").

# ── ADDENDUM 2026-12-09 (after 0.60.819) — L9: every project built as EGX and Emerge are; cause, the dominoes between, effect (his) ──
# James, 2026-12-09: "egx is the framework for build applications in emerge. its also a framework for building layered ui to replace electron,
# html, its something new, look at the spec. that how i want each project. the smallest representable unit for the core component, which would
# be either the kernal, the engine or the runtime, a mix or all three. then each layer builds from the core. just like emerge. modular from the
# ground up. the core adapts to the end state. emerge adapts, or the end state does, if you can't innovate the solution, innovate the method,
# there is always somethere else to look." · "cause: the idea / in between the pendulum swing: is the conditions, patterns, relationship
# between. the dominoes. / effect: the end state" · "this is meant to code an operating system at somepoint. how much code would nexus be able
# to code from that? like nexus building nexus. i want to be able to do this the canvas." · "test copilot end to end."
# Mapped (the coder's reading, to confirm):
# - every project Copilot builds has a core that is its smallest representable unit: the kernel, the engine or the runtime (genesis's three,
#   already the end-state framework's kernel/engine/runtime steps), one, a mix, or all three; each layer is an addition, its own file, built on
#   the core (§3.5), as EGX's layers and Emerge's modules are. The core adapts to the end state.
# - the shape of the framework is WARP 2's: the idea is the cause (a root), the end state the effect, and what lies between, the conditions,
#   patterns and relationships (his dominoes), are the links and expectations worked backward from the effect (backward.eg, decompose).
# - when the solution cannot be found, the method changes (a step's .framework swapped), or the end state does: neither is fixed.
# - the operating system is the far end state; Nexus building Nexus is the measure (how much of it Copilot can code); the canvas is where it is
#   done (EmergentGraphics/canvas.spec).

# ── ADDENDUM 2026-12-09 (later) — L9: any end state (his) ──
# James, 2026-12-09, during the Copilot end-to-end test: "i want to give it any end state. imagine: Help me find work. runs clearglass with
# macros. or help me solve this problem or help me increase my bank account. or lets build this spec. like i upload a spec and tell it to build it."
# Measured against what is there (read 2026-12-09):
# - the chat enters the framework only on a build word (raid/copilot/chat/build.intent: build, make, create, design, ui, …); "help me find
#   work" or "help me solve this problem" has none, so it goes to a plain chat reply, never the end-state framework. That is the gap.
# - an uploaded spec already has a way in: the chat's "start the build" runs the last uploaded spec pipeline (server.js, lastPipeline).
# - raid/pipeline/intents.eg already maps his words to a kind and the fields Nexus fills (screen, project, idea, service, test…), editable.
# L9, expanded (the coder's reading, to confirm): every request is an end state and enters the framework; the intent picks which .framework
# runs its steps (his "a module per intent", Idearium): a system's steps build and test it; a goal's steps (work found, a problem solved, money
# grown) plan, act through the tools Nexus has (Clear Glass and its macros for the web, COS's workflows) and measure the outcome against the
# end state. His examples are examples: each intent is a row in intents.eg and a .framework file, never code. What touches money or sends
# anything for him stays his to approve at the step that does it (RAID's constitution: USER_AUTONOMY).

# ── ADDENDUM 2026-12-09 (0.60.820) — L9: .condition and .task built (his) ──
# James, 2026-12-09: "what about .condition. which maps to a domain. .condition leading to the endstate, which has a corrosponding list of
# pre-requisits per conditions. basically needs or dependancies. .dag for each .condition? then it wouldn't be linear. yes then .tasks become an
# executable file. with its .dag. one dependancy with its list of conditions?" · then: "build the .condition and .task nodes. tasks can be a lot. look at the phases, the spec"
# Built: two kinds (emerge/kinds/condition.eg, data; emerge/kinds/task.eg, runs its run field, exit 0 done) and RAID's reader
# (raid/pipeline/tasks.eg): from_phases (every phase of a map a task, its depends_on the task's needs, a "<id>.done" condition checked by its
# relationalfield_out, met when built, done or closed), from_framework (every step of a .framework a task, its takes the conditions it needs, its gives the
# ones it meets), join, ready, layers, problems (a need nothing gives; a cycle), done, write (each node its own .condition or .task file).
# Proven: raid/pipeline/test/tasks.test.eg 5/5 on the real drawbridge map (DB27 before DB28 before DB29) and the real end-state framework.
# Found by building it: (1) the framework's "fail" step takes the contract and gives it back (it refines it), so a condition is met once any
# task gives it, not when every giver is done, or it waits on itself; (2) Emerge maps are shared, so marking a task done copies its graph.
# Not yet, said: tasks from a spec's modules (MOD-…), a workflow's steps, macros, tests; RAID's run (run.eg) reading the graph instead of its
# fixed order; the canvas drawing it (DB32).

# ── ADDENDUM 2026-12-09 (0.60.821) — L9: the run follows its graph (his) ──
# James, 2026-12-09: "yes. also look at the other graphs" — to the question: make RAID's run follow the .task graph next?
# Built: raid/pipeline/frameworks/run.framework is the run's order (15 steps, each a task; takes/gives the conditions; the kind step a branch:
# kind-fields → fields, kind-screen → plan → elements → redteam → refix → compose → output). run.eg start() reads it each time and runs
# whatever tasks.eg's ready() gives; each step's body moved unchanged into its own _do_<id>; an unknown step is held, said. tasks.eg gave(g, id,
# given): a branch meets only what it gave. status(): a run with no step moving for 30 min reads stopped.
# The other graphs, where each stands: the request's DAG (backward.eg/decompose.eg/grow.eg) is grown by the decompose and answer steps;
# runmap.eg maps a pipeline before it runs; tasks.eg from_phases reads a map's phases. run.framework is the level above.
# Found: bmxgepbda held after nine tries on a missing gate (EGX moved to D:/Emergence/Projects); attempt.eg now holds at once on a missing check.
# Decisions: §3.3 map before build (the framework file is the map); §5.18 the gate is the file; "hardcoded has to earn its place" (his, 2026-12-09).
# Open: start the tally run again (his click); spec modules, workflows, macros, tests as tasks; the canvas draws run.framework (DB32).

# ── ADDENDUM 2026-12-09 (later) — L9: .condition, its .dag, the .task; every step a task (his) ──
# James, 2026-12-09: "okay so the task needs to be one step method.eg and task.eg? why not have every step a task?" · "what about .condition.
# which maps to a domain. .condition leading to the endstate, which has a corrosponding list of pre-requisits per conditions. basically needs or
# dependancies. .dag for each .condition? then it wouldn't be linear. yes then .tasks become an executable file. with its .dag. one dependancy
# with its list of conditions?" · "do it" (Idearium idea c9b5ad6f).
# L9, expanded (the shape his; how it is read, the coder's, to confirm):
# - the end state is the effect; each .condition is one thing that must hold for it, mapped to a domain; each .condition has its .dag: its
#   prerequisites (needs, dependencies), each one a condition too. Cause (the idea) → the dominoes (conditions) → effect (the end state):
#   WARP 2's shape, worked backward by backward.eg, never linear: any condition with nothing open under it can be worked, in any order.
# - a .task is the executable file: it satisfies one dependency, carries its .dag and the conditions it serves; its method is a .framework
#   (raid/automation/method.eg); its do is what acts (agent, workflow, macro, tool, command, build phase); the automation engine runs it,
#   with what the engine already gives a step (reuse.eg, ladder.eg, constraints.eg, run-ledger.eg). Every step of the framework is a task.
# - the solver between them is WARP 2's narrowing (emerge/emerge/field/narrow.eg, his, built 2026-12-09): each condition a node, its
#   prerequisites the edges, the end state the contract; narrow leaves each node one (no model), few (ranked by his weighting; the 3b picks
#   only among them) or gap (named, asked). That is the autocomplete and the 3b's grammar in one.
# Order: the node types first (.condition, its .dag, .task's dag and conditions fields, in lib/node-schemas with their ledger lines, EQ5),
# then backward.eg writing .conditions, then run.eg handing .tasks to the engine.
# ── NOTE 2026-12-09 (coder): the "Order" in the addendum above is stale. His: "thats done already". The .condition and .task kinds
#   (emerge/kinds/condition.eg, task.eg), RAID's reader raid/pipeline/tasks.eg (0.60.820, c69f88e7b) and the run following its graph
#   (raid/pipeline/frameworks/run.framework, 0.60.821) were built by another session before that addendum was written. What remains of it:
#   narrow.eg (0.60.829) wired in as the solver over that graph.
