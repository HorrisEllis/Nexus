# docs/2026-11-29-reliance-handoff.spec — the quickest path to Nexus building itself without Claude. A handoff, written at the end of a
# session out of tokens. James Brooks, 2026-11-29: "okay. we need the quickest path to remove reliance on you. like what about warp 2? should
# be a handoff doc" · before it: "Why not make a tool for it. Since each component will only have to map the component registry." · "Can you
# make a pipeline for building loooking glass? Like I want to be able to import a spec and and have it build in the pipeline. Like idearium
# does. I want to move the pipeline tools to the automation engine. Have idearium use it instead of the inverse."
# Read first: CLAUDE.md (law: map to Nexus first, never guess), docs/AXIOMS-v3.1.md Part IV, handoff_2026_11_29 + later_2026_11_29 at the
# end of docs/2026-10-23-cos-spine-phasemap.spec. Repo: D:\Backups\Downloads\nexus-0.60.356\nexus, main, not pushed (his: after SB1).

handoff_2026_11_29_reliance:
  why_claude_is_still_needed: >-
    Measured today, not guessed: COS's pipeline builds phases with the local models (cos/build/build-phase.js → emerge-build.js), but
    (1) the builder never reads what its own screen already knows (each node's constraints and Section 0 branches: cos/ui/run-console-preview/
    progress.eg, gap-tries.eg, open-loop.eg), so it asks the same way up to 170 times (PC39); (2) seven runs started at once when COS restarted
    and held free memory at 5% with failing calls (context overflow, timeouts), because nothing admits work by free memory (CP6f); (3) a
    model's reserved-word mistake (`let constraint`; Emerge keyword) is not explained to it. Each of these is why a person or Claude steps in.
  quickest_path: [
    "1. PC40 items 1-4 (the session started for it hit the usage limit before writing anything; brief in this file's next_session): reserved words in the brief and the error; the builder reads constraints and branches before each try; a gap/constraint becomes a .branch node with its own end state that returns to the gate it left; route + command to take one.",
    "2. CP6f admission (docs/2026-11-01-the-compartment-phasemap.spec expanded_2026_11_29_freeze_or_stop_through_raid): a run starts only while free memory allows (the machine's own baseline less 2σ, lib/prevention.js), RAID freezes or stops one under pressure, RFR2 keeps its state. Then resume the 7 paused runs (PC38, PC39, PC41, RQ1, RQ2, RF0b, one unnamed) under it.",
    "3. The pipeline tools into COS's automation engine, Idearium a user of it (his, today): the map is docs/2026-10-25-automation-engine-to-orchestrator-phasemap.spec, which his order of 2026-11-08 moved to COS (CLAUDE.md, 'The order'); Idearium's build pipeline is already a .pipeline COS imports (OC9: idearium/pipelines/idearium-build.pipeline). Read that map's open phases before anything.",
    "4. Import a spec, build it in the pipeline: Looking Glass first (docs/looking-glass/SPEC.spec, roadmap-phasemap.spec). Same steps as Idearium's build pipeline (idea → spec → phases → build), run by COS's engine.",
    "5. The registry-mapping tool he asked for: RF0c (idearium/refactor/shape.eg) reads a system against genesis; extend it to genesis COMPONENT_BUNDLE (each component: ≥1 capability, ≥1 command, ≥1 event, its nodes) read from each system's registry-components.js, so each system is mapped once and COS then enforces the boundary (CS12)."
  ]
  also_read_the_other_session: >-
    His other session's work today is on branch model-server-timeline (worktree D:\Backups\Downloads\nexus-0.60.356\nexus-model-server),
    11 commits not on main: handoff_2026_11_29_a_canvas_he_can_use (end of docs/2026-11-08-pipeline-canvas-phasemap.spec there: PHASE, TALK,
    EDIT, MANAGE on the canvas) and docs/2026-11-29-warp-2-constraint-relational-field-phasemap.spec (W1_one_map_built_in_order: he picks a
    phase map on the canvas, the pipeline builds its open phases in dependency order). W1 is the lever for "have Nexus do it": once a map can
    be handed to the pipeline, every item of quickest_path is a map the pipeline builds, one run at a time (CP6f). Merging that branch into
    main is his call.
  the_gate_to_all_of_it: >-
    His, 2026-11-29: "i need this building itself, decoupleing. anything the pipeline can do. the quickest path to removing reliance on you."
    Read from the map (docs/2026-11-08-pipeline-canvas-phasemap.spec, expanded_2026_11_24_nexus_builds_itself): SB1 (one module passes end
    to end on the 3b) → SB6 (his words in) → SB8 (each wall becomes a request the pipeline builds: Nexus builds what stopped it) and SB7
    (beyond Emerge files: routes, UI). Until SB1 passes, every route or screen (node controls, PC8) still needs the coder. So the order is:
    PC40a (running in the pipeline since 2026-11-29: branch, fix, return; no repetition) → wire it into the builder → SB1 passes → SB8.
    Decoupling runs beside it in the pipeline (RF0b running). One or two runs at a time until CP6f admits by memory.
  hats_keep_copilot_and_the_pipeline_apart: >-
    His, 2026-11-29, seeing the chat's Co-pilot calls ("ask", qwen2.5-coder:3b, "Hello! How can I assist you today?") in a build pipeline's
    MODEL CALLS on the canvas: "this is an issue. considering thats the point of the hats. copilot is for copilot. the pipeline workers are the
    for the pipeline". Fix: every model call carries its hat and caller (the bridge already logs "for copilot.lifeline" vs "for
    cos.emerge-build"); the canvas lists only its pipeline's calls, the chat only its own; Co-pilot and the pipeline workers do not share one
    model queue (each hat its own lane).
  chat_menus_done_right: >-
    His, 2026-11-29 (end): "the paper clip looks bad. looks cheap. also have a menu like yours so nexus/raid can know how to handle it." ·
    (on the Personalities panel) "okay, now make this right. not a after thought. a full menu. stop having lazy, type every single word boxes
    everywhere." Build, preview first, in copilot/chat (each part its own file): (1) the 📎 becomes a clean + button opening a menu like
    Claude's: what the file is for, so RAID knows how to handle it (Build this spec · Put it in a compartment and understand it · Save as an
    idea in Idearium · …), each choice a route RAID handles; (2) Personalities as a full profile editor, not text boxes: picks and sliders and
    chips for tone, traits, how it talks, what it knows, values, with free text only where nothing else fits; a profile previewed by a sample
    reply. Same rule everywhere: choose, don't type.
  FIRST_clear_glass_background_only: >-
    His, 2026-11-29 (last words of the day): "Clear Glass background-only mode. this is important" · earlier: "clearglass isn't loading. can we
    have background only mode. to reserve resources?" Found: COS starts it as `electron .` (clear-glass/compartment.json runtime.process);
    windows are made in clear-glass/src/main/compartment-window.js, src/main/float-cli.js, src/driver/glass-host/main.js and its main entry.
    Build: a background-only mode (a COS setting for Clear Glass, and its --background flag in the declaration): no window opens and nothing
    is painted, its browser sessions and agents keep serving Guardian; a window opens only when he asks (tray or COS). Check memory before and
    after (his machine sits at ~80% used). His, after: "clearglass is meant to be cli first, ui additive." So background-only is Clear
    Glass's true default: its CLI and driver (sessions, agents, automation) run with no UI; the UI is added on top only when opened.
  when_a_model_does_not_know: >-
    His, 2026-11-29: "what if when a model doesn't know something it tries to find the closest example. template. schema, spec, file anything and
    reverse engineer it using the pipeline." Read: a gap the model cannot fill is first searched against what Nexus holds (Pillar, the node
    index, templates, schemas, specs, files; reuse §8.6), the closest match taken as the example, and a pipeline reverse-engineers it (what it
    does, its parts, its contract) into the piece needed, before any bigger model or the lifeline.
  the_chat_remote_and_ideas: >-
    His, 2026-11-29: "just get me building with nexus." · "i want to be able to connect remotely to this chat. using the cloudflared. pump ideas
    into and log them into idearium or a compartment. somewhere they wont get lost. i want to be able to go for a walk and still talk to nexus
    on my phone." The chat is COS-supervised now (copilot-chat, copilot/chat, :47160). Next: (1) reach it from his phone through COS's
    cloudflared tunnel (cos/manager/tunnel.js; his own sign-in in front, never open to the world); the page laid out for a phone; (2) an idea
    said in the chat ("idea: …", or the chat recognising one) saved to Idearium's ideas (the store nexus_save_idea writes) with his words and
    the date, and listed back on asking; (3) everything in "the_chat_next_his_words" below.
  the_chat_next_his_words: >-
    His, 2026-11-29 (last of the day): "nope full settings, not a after thought. each page its own file." · "clearglass isn't loading. can we
    have background only mode. to reserve resources?" · "needs to route to fallback if: Couldn't reach RAID: Failed to fetch ... use the
    smallest model possible. only if nothing else works." · "do you think it's time for round table?"
    Built that day (cos/ui/chat-preview, commits 410def591 → this): model picker under the input, right, no border; memory by date; spec
    upload → phases, DAG, checklist, end states, a COS pipeline ("start building"); personalities (⚙). Next, in order: (1) the chat's server
    supervised by COS (its "Failed to fetch" is the chat's own server down, not RAID), and when the chat cannot reach RAID or Co-pilot, the
    smallest model on the model server answers directly, last; (2) a full Settings page for the chat, its own file (personalities, agents
    and names, models, tools, frameworks, apps, widgets), and the chat split into one file per part; (3) Clear Glass "background only": no
    window, its browser and agents still serving Guardian, to save memory; (4) the round table (his idea: several agents at once on one
    question), after (1).
  the_chat_his_design: >-
    His, 2026-11-29 (end): "nope. stop. decompose it" · "it needs to wake the system up, or route to guardian. like it needs to wait for
    copilot, if it isn't online. raid and cos create one." · "can we have it so when we try like chatgpt, claude or any guardian model, if it
    isn't logged have it popup with the login to fix it." · "like chat to raid, raid to everything else. that way it uses the same process for
    requests like you do." · before: "the upload is vital" · "it needs to use raid and the model server" · "talk like its a person".
    State (cos/ui/chat-preview, server :47160, not yet supervised by COS): / menu, his names (data/chat/names.json), "talk to <name>",
    replies through Co-pilot /api/prompt (local, then the lifeline), turns kept (data/chat/turns.jsonl); 📎 upload: COS makes a compartment
    (POST /api/cos/compartments), the file goes in (data/chat/uploads/<id> when the service's folder is not writable), a hat checked by
    lib/hat-forge.js validate(), RAID gets the request; Co-pilot restarted with the local-wait fix. Wrong today: the chat calls Co-pilot
    itself and pastes the file's text into the prompt.
    Build, in his order: (1) chat → RAID → everything: the chat sends only to RAID; RAID decides who answers, wakes the system it needs (COS
    starts Co-pilot or the model server, and RAID waits for it), or routes to a Guardian agent; the chat shows RAID's answer. The same
    request path as everything else. (2) An uploaded file is DECOMPOSED by Nexus's own tools (its chunking and decomposition, the agent
    tools), not pasted: its parts become nodes in the compartment, and the model reads parts, within its window. His, after: "always breaks
    it down, if it is too big. like the same size model uses the same model of the compartment? agnostic." Read: the part size is set by the
    window of the model that will read it (read from the model server's settings, never a fixed number), so any model, any size, works; a
    piece too big for the chosen model is broken down again, always. His, after: "no lifeline. only when it can't handle it. only than, if
    the 3b can code the 3b can handle requests" · "it always needs to understand the request, index, map to nexus, use my framework, using a
    relational model." So: the local 3b answers requests; the lifeline only when the local model truly cannot (said, and recorded why); every
    request first understood: indexed, mapped to Nexus (its maps, atlases, registries), read through his framework (Section 0) and the
    relational field (what it relates to, constrains, leaves open as gaps), before anything acts. Using the pipeline (each a gate).
    His, after (pointing at a command line someone had typed into the chat): "i am never typing anything like this, or anyone. needs to all
    be user friendly, at any knowledge level like a 60 year old who thinks its a fad could use it. fluid and dynamic. if it needs lifeline,
    only if absolutely necassary, but the 3b talks to the agents. like a bridge. and it can be invited in?" · "also need a bunch of settings
    for all of this like you do. like tools, frameworks, apps, widgets, like think of all we can make with this. ai assistance for everything,
    especially once looking glass gets done and we can make that copilot specific ui". Read: plain words only, never a command to type (the
    3b turns what he says into the commands); the 3b is the one he talks to and it talks to the other agents for him (a bridge), and an agent
    can be invited into the conversation (it joins, answers in it, leaves); a Settings page for the chat: tools, frameworks, apps, widgets,
    agents and their names, each on or off. (3) A Guardian agent that
    is not logged in: the chat pops up that agent's login (Clear Glass) to fix it, then goes on.
  next_ui_build_first: >-
    His, 2026-11-29 (end of the day; supersedes next_ui_preview below, whose sidebar preview he rejected and which was deleted): "yes gates
    are the most intelligent part of the pipeline but i can't do anything also need a pipeline builder ui for when creating a new pipe;line".
    State of cos/ui/automation/index.html: restored to the original (d9362e32c), then df78e2f60 added only: side tabs pull out OVER the canvas
    (no style change), Chat as a left tab and a side tab (cos/ui/chat-preview, its server on :47160), double-click on a piece zooms to its
    tries (single click waits 260 ms then opens the piece's screen). Do not change the style; no dropdowns; icons; nothing removed; preview
    first, then his yes. Build, in order, each previewed first:
    (1) A FULL-SCREEN GATE EDITOR when a gate is opened (PC32 + its 2026-11-29 ledger notes): everything COS's engine can set on a gate (read
    the engine's gate and step schema in cos/automation first, never guess): its type, the conditions to pass and to start the next step,
    retries (the regression gate a type), schedule, events, variables, saved in the pipeline's node file. Today a gate can only be seen.
    (2) A PIPELINE BUILDER for a new pipeline (PC23 expanded_2026_11_29_a_pipeline_builder_in_human_terms + PC26 notes): he types the
    request or picks a contract / phase / phase map; Nexus maps it to end-state conditions; the steps are made from its DAG / prereqs as a
    checklist of nodes (PC43: every step a node); "run your script" only by choice; on a problem, his Section 0 and dialectic thinking give
    fallback fixes (PC40a, PC40). Then (3) the side-tab panels filled with Idearium's features (Code tab right panels, agent chat + context,
    phases, settings; copied, Idearium keeps them).
  next_ui_preview: >-
    His yes, 2026-11-29 ("Yes, preview first"): a live-data PREVIEW at cos/ui/automation/preview/ (http://127.0.0.1:7797/automation/preview/)
    of Idearium's side panels copied into COS's Automation canvas, replacing COS's Steps/Pipeline/Context/Changes tabs (his: "worthless"):
    (1) Idearium's Code tab right panels (activity, response ledger, each agent call's context: idearium/ui/js/code-tab-panels.js,
    code-surface.js, code-dock.js), (2) the agent chat with its context (agent-blocks.js, agent-options.js), (4) phases and settings.
    "don't remove them from idearium, copy until the backend migrates." No dropdowns; icons/buttons; reads through contract routes; show him a
    screenshot and wait for his yes before the real tab. Ledger: PC26 notes of 2026-11-29 (commit 78d07ba68). Done the same day on the real
    canvas (checked live): only changed nodes redraw; ⌖ locate; a click on a piece opens its screen; a double-click zooms to its tries.
  warp_2: >-
    His: WARP 2 and the constraint relational field are his (CLAUDE.md, 'Ownership'); third in his order of 2026-11-08 (EM2, RF1, CF1;
    CIE_D5; sigma measures deviation, delta gaps). Maps: docs/2026-10-15-warp-builds-and-spec-framework-phasemap.spec,
    docs/2026-10-24-emerge-warp-system-phasemap.spec; code: lib/warp/core, lib/warp-rung.js (RAID uses both). Its state today was NOT read
    in this session: read those two maps and the ledger (phase-ledger.cjs ledger) before saying where it stands or how it shortens the path.
    Do not guess what he means by it here; if the maps do not say how WARP 2 removes reliance, ask him with the readings side by side.
  state_today: [
    "COS's drawbridge: cos/registry-components.js (137 routes from its contracts; Loom reads it). POST /api/cos/compartments live and tested; RAID uses it. Cortex 8 system crossings left (3 Emerge runtime → core; 3 snapshot → CS1; Idearium spec engine via an uncalled function; CFR ledger).",
    "RF0c built: node emerge/emerge/lang/eg.js run idearium/refactor/shape.eg <root> all idearium/refactor/targets/genesis.target.json",
    "Models: 7B and 3B stopped by his yes; models wake on demand. The 7 runs paused (not cancelled; met pieces kept).",
    "His ideas mapped today, not built: PC23 (pipeline builder in human terms; the model's place shown; dependencies as top-layer nodes), PC26, PC39, PC40, CP6f, DB3, PIL5, OC9, ML1 (Idearium idea), FRAMEWORK-THREADS T19, PROOF-OF-COMPETENCY 2026-11-29 entries."
  ]
  next_session: "Start with quickest_path 1 (PC40), the brief in docs/2026-11-08-pipeline-canvas-phasemap.spec PC40 expanded_2026_11_29_branch_and_circle_back; each item a commit with a phase-ledger line; no restart without his yes; he does not use the CLI (give UI steps)."
