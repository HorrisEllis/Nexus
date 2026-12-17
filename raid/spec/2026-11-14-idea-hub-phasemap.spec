# raid/spec/2026-11-14-idea-hub-phasemap.spec — one hub for his ideas, notes and conversations: said once, kept forever, built from.
# The ideas and the calls are James's; the reading of them, the cut into phases and the order are the coder's, said where they are.

origin: >-
  James, 2026-11-14: "im going to lose this idea. I have no central hub for this. my notes, ideas, or anything besides notion." ·
  "i only express this once if i can i hate repitition." · "i need a hub. open loops was meant to track my open loops. adhd toolkit to
  account for my deficits" · "okay. need to build it." · "like idearium/cos is meant to help with all of this. thats one lens of nexus. cos
  to hold all of my ideas. idearium to build them. versionium to back them up. ai to back and fourth with and orchastrate the system." ·
  "i want this expierence in nexus that i can type in, have it logged … then i want persistence across agents, using copilot, like continue
  a conversation in chatgpt, while injecting relevant context, and giving it access to query prior conversation" · "i hate dependancy, on
  something that could leave at any minute." · "i hate losing data, and ideas. its always been a fear, because of how much i regress sometimes"
  Shown with: HorrisEllis/Perspect preview/app/idea.html (an idea and everything built on it; each piece keeps its author; forks).
  Interim hub until this is built: the "Idea Hub" doc (2026-11-14), one row per idea in his words.

status: "MAPPED 2026-11-14. Nothing built by this map yet."

stands_on: >-
  Read 2026-11-14 (reuse before build, §8.6):
  - Idearium already captures his ideas: THE SPATIAL VOID (idearium/ui/void.html, /api/void; his rule there: "the ideas come from me though
    not agents") and /api/ideas (idea.list, idea.create).
  - Guardian already logs every provider chat, one versioned transcript per chat (guardian/lib/chat-transcripts.js, 0.39.254: "i want nexus
    to help remember. persistent memory for ai agents.").
  - Cortex already recalls, ranked (cortex/push-recall.js: lexical, recency, failure lanes).
  - Guardian already dispatches to any provider; copilot is the mind.
  - Versionium already snapshots (Idearium's snapshot path, every build).
  - Open Loops v0.2 and OPEN-LOOPS-SPEC.md were already sent on 2026-11-01 (_archive/imports/2026-11-01-uploads/, map
    docs/2026-11-01-build-from-cos-phasemap.spec) and again on 2026-11-14 — the repetition he hates is the gap this map closes: Nexus held
    them and could not show him that it did.

readings_to_confirm:
  - "\"cos to hold all of my ideas\": read as COS holding the compartment (the hub is a compartment like any system: its data, its wall, its limits), and Idearium's Void as where he writes. Not COS's UI as a notes app."
  - "\"type in like i am now\": read as a chat-shaped journal — his entries, and an AI's replies when he asks for one, both kept as nodes."
  - "MASTERMIND as \"the hub\" (his, earlier) and Nexus as this lens: read as one store with two surfaces. The store is Nexus's (sovereign, versioned); MASTERMIND's vault keeps what he marks private (the ledgers). To confirm which owns what."

decisions:
  IH_D1_said_once:
    status: DECIDED 2026-11-14 (his)
    chosen: "Anything he says, writes or sends is kept once, as a node, and found again by search. Nothing he gives is asked for twice: before asking, the hub is searched."
    by: "his, 2026-11-14: \"i only express this once if i can i hate repitition.\""
    by_the_axioms: "§0.3 (information is never lost), §8.6 (reuse before build)"
  IH_D2_memory_is_his_agents_are_swappable:
    status: DECIDED 2026-11-14 (his)
    chosen: "The record lives in Nexus, not in any provider. Any agent can continue any thread: Cortex recalls what is relevant, the prompt carries it, Guardian dispatches; an agent can also query the record itself."
    by: "his, 2026-11-14: \"i hate dependancy, on something that could leave at any minute.\""
  IH_D3_authorship_kept:
    status: DECIDED 2026-11-14 (his, from Perspect's idea.html)
    chosen: "Every piece of an idea keeps its author and its time; ideas fork; nothing is merged without the trail. This is also his evidence of authorship (he asked for acknowledgement and IP)."
    by: "his, 2026-11-14: \"I want acknowledgement and ip if im inventing something novel.\""

phases:
  IH1_journal_in_the_void:
    depends_on: []
    does: "He types entries in the Void (chat-shaped); each is a node (author, time, text, tags), versioned, never edited in place; an AI reply only when he asks, stored as its own node with its provider named."
    files: [idearium/ui/void.html, idearium/lib/void.js, idearium/api/index.js]
    gate: "An entry written, Idearium restarted, the entry read back unchanged with its author and time; an edit makes a new version, the old one still readable."
    expanded_2026_12_07_the_hub_screen:
      his: '"we need the idea hub in idearium, merged with the ideas and notes tab features, like an enterprise gRAde idea tracking system." (2026-12-07)'
      does: >-
        Idearium's Ideas tab gets the hub view: his ideas only (repo-ingest rows set aside), each with where it came from, the date he said it
        and what it became (seed, specced, built; the map's status), searchable, newest first; his notes of kind idea, decision and quote shown
        in the same list. The Ideas tab and the Notes tab stay; the hub is one view over both. Enterprise grade, in order after this slice:
        status lifecycle, owners and links (Perspect's chain, IH6), history per idea (Versionium, IH2), export.
      files: [raid/idearium/ui/js/app.js, raid/idearium/ui/index.html]
    expanded_2026_12_10_a_screen_to_see_them:
      his: '"also need a ui for the ideas so i can see them." · "remember with idearium for ideas" (2026-12-10)'
      does: >-
        The hub view of 2026-12-07 above, made where his screens are now made: "all ui and applications are made in looking glass" (his,
        2026-12-10, EmergentGraphics LEDGER L-103), an EmergentGraphics face over Idearium's ideas, read through Idearium's door, never copied
        (§5.9). Ideas are Idearium's (architecture-spec ADDENDUM 2026-12-10). Coder's reading, to confirm: the same list (where it came from,
        the date he said it, what it became), on the RAID screens of RAID10.
  IH2_backed_up:
    depends_on: [IH1_journal_in_the_void]
    does: "Every journal node goes to Versionium as a change (only the change); a restore brings back any day."
    files: [idearium/api/index.js, versionium/]
    gate: "The journal's data folder deleted, restored from Versionium, every entry back."
  IH3_import_once:
    depends_on: [IH1_journal_in_the_void]
    does: "One door brings in what already exists: the Idea Hub doc's table, a Claude or ChatGPT data export, Notion pages, Open Loops' loops, Guardian's transcripts. Each item keeps its source and date; duplicates are recognised, not doubled."
    files: [idearium/lib/void.js, idearium/api/index.js]
    gate: "The same export imported twice gives no duplicates; every imported item names where it came from."
    expanded_2026_12_07_every_idea_he_already_said:
      his: >-
        "we need the idea hub in idearium, merged with the ideas and notes tab features, like an enterprise gRAde idea tracking system. which
        would hold all my ideas. that way it would also be proof for the framework" · "get it working please. we need to get nexus outputting
        value as soon as possible." (2026-12-07)
      found: >-
        Idearium's ideas (/api/ideas) held 226 rows on 2026-12-07: 221 were repo-ingest rows ("Repo: raid-contract-…"), 5 his. Notes
        (/api/notes) held 0. His ideas live verbatim and dated in 272 phasemap origins, 98 session-ledger lines, 172 chat turns and 967
        changelogs; nothing gathers them. idea.create stamps every idea "now" and source "api", so an import would lose when he said it.
      does: >-
        The first sources are Nexus's own records of his words, starting with every phasemap's origin (his idea, dated, verbatim; what became of
        it is the map's status). Each comes in through Idearium's own door (POST /api/ideas) with its source, the date he said it and a ref
        (phasemap:<file>); a ref already in is returned, never doubled (IH_D1). Then the session ledger's his_words, the chat turns, the
        Idea Hub doc, exports. Emerge: raid/idearium/hub/ (origins.eg, import.eg, test/). idea.create keeps source, said and ref (a change to
        the route that exists, not a new door).
      axioms: "§8.6 (reuse: Idearium's ideas store and route), §5.9 (Idearium owns his ideas; the importer reads docs, writes through Idearium's route), IH_D1 (said once), IH_D3 (authorship kept)"
  IH4_continue_anywhere:
    depends_on: [IH1_journal_in_the_void, IH3_import_once]
    does: "From any entry or transcript: 'continue in <provider>'. Cortex recalls the relevant past, the prompt carries it (shown to him before it is sent), Guardian dispatches; the reply lands back in the journal."
    files: [idearium/api/index.js, cortex/push-recall.js, guardian/server.js]
    gate: "A thread started with one provider continued with another; the second reply shows it used the recalled context; both turns in the journal."
  IH5_agents_can_look_back:
    depends_on: [IH4_continue_anywhere]
    does: "A memory.recall tool (Open Loops spec §17) any agent can call through copilot: search his record by words, date, idea or person, read-only."
    files: [copilot/tool-runtime.js, cortex/push-recall.js]
    gate: "An agent asked about a past idea answers from the record with the entry's date; a query outside his record returns nothing, not a guess."
  IH6_ideas_to_builds:
    depends_on: [IH1_journal_in_the_void]
    does: "Any entry can become an idea (/api/ideas), an idea a spec, a spec a build in Idearium — each step linked back to the words it came from, with forks (Perspect's idea chain)."
    files: [idearium/api/index.js, idearium/ui/void.html]
    gate: "An entry turned into an idea, then a spec; the spec names the entry it came from, and the entry shows what was built on it."
    expanded_2026_12_06_copilot_first: >-
      His, 2026-12-06, verbatim: "hook in copilot first for the ideas" · "like have it log to idearium first. like it specs but then it needs to
      send to the pipeline once i approve it." · "just like i can build the uis or applications. i want an idea to set the end state." BUILT 0.60.761
      in raid/pipeline/run.eg: a build asked for in Copilot's chat is first logged in Idearium (POST /api/ideas, tags copilot and build); the idea
      (its uuid) is the run's end state, kept in the run and in request.contract; after the spec (the genesis compartment, idea.spec.eg) the run
      asks him in the chat, and only his yes goes on to the pipeline (a no is held with his words). Test raid/pipeline/test/run-idea.test.eg 3/3.
      Not yet: the idea's page in Idearium showing its run, and its phase moved as the run passes.

explicitly_not_decided:
  - "Where the private ledgers live: MASTERMIND's vault, a private repo, or both (he asked about a private repo, 2026-11-14)."
  - "Open Loops and the ADHD Toolkit as their own compartments under COS, or folded in. Their kernel's port :7820 is Guardian's; one must move."
  - "The paper spec of his agentic system (Gemini's suggestion) — to be photographed and imported by IH3 before anything is designed from memory."
  - "Overlap to settle before IH1 is built (his rule: phases expand, they are not written again): the ledger's covers finds V2_void_engine and V8_the_void_sets_the_end_state (docs/2026-10-02-spatial-void-phasemap.spec) and SD6_an_idea_logged_asked_expanded (docs/2026-10-10-idearium-solid-phasemap.spec) on idearium/lib/void.js. IH1 may be an expansion of SD6 rather than a new phase; read SD6 first."

## ADDENDUM 2026-11-29 — the "about me" store, and Open Loops with the ADHD Toolbox as one compartment
# James, 2026-11-29: "i was hoping we could have a database or document about me that we can pull from. like to make it dynamic. This is
# something that could really help people like me" · asked "Should I map it as a phase … connected to the user model that already exists?",
# he answered: "yes and look at my open loops and adhd. look at this also." (sent: D:\Projects\2-Products\Open Loops\ADHD toolbox.zip and
# OPEN-LOOPS-SPEC.md). The ideas are his; the cut into phases, the order and the consent default are the coder's, named as such.

addendum_2026_11_29:
  stands_on: >-
    Read 2026-11-29 before mapping (reuse before build, §8.6; "always use what Nexus has"):
    - copilot/lib/person-model/index.js (copilot.person-model, 2026-08-17) already keeps him as STATED facts (he said it, never decays, only he
      changes it) and OBSERVED ones (evidence that can be checked), on top of copilot/lib/user-model.js (confidence, decay, pin/reject/correct).
      UM1–UM4 (docs/cortex-schema-registry-phasemap.spec, DONE 2026-07-30) put that user model on every path. The store exists; it has no
      "may be used where", and the autofill profile, the gig vars and docs/JAMES-BROOKS.md each keep their own copy of him.
    - The ledger's covers, asked for this intent, found phases on the same files but none for one source with consent: FI2, AF1, AC16, AT1,
      JB4, JB6, GA1a (clear-glass/src/autofill/store.js), VP3, PI3 (person-model). Those stay; IH8 makes them readers of IH7.
    - OPEN-LOOPS.spec §17 already names the tools: memory.remember, memory.recall, commitment.upcoming. IH5 already carries memory.recall.
    - Nexus already held OPEN-LOOPS.spec (docs/open-loops/, received 2026-11-01) and open-loops-v0.2.zip. The ADHD Toolbox is new: nine pages
      on one bus, its kernel v0.3 (listener intake for DMs, SMS and appointments; serves /app/ on :7820). Archived 2026-11-29 in
      _archive/imports/2026-11-29-uploads/adhd-toolbox/. The zip also carried a powershell.exe (454,656 bytes): it was not extracted or run.
  decisions:
    IH_D4_one_source_about_him:
      status: DECIDED 2026-11-29 (his yes to the proposal)
      chosen: "One store of facts about him, each with where it came from and when. Every form, proposal, gig, Copilot answer and proof line reads from it; none keeps its own copy. The .autofill file becomes an export of it."
      by: "his, 2026-11-29: \"a database or document about me that we can pull from. like to make it dynamic\"; IH_D1 (said once)"
      by_the_axioms: "§0.3 (never lost), §8.6 (reuse before build), §5.9 (the store is Copilot's, read through its routes)"
    IH_D5_narrowest_use_by_default:
      status: DECIDED 2026-11-29 (the coder's caution, in the proposal he said yes to)
      chosen: "Each fact carries 'may be used where' (applications, proposals, copilot, proof, or nowhere outside). A new fact starts at copilot only; health, history and family start at nowhere outside. Only he widens a fact; nothing leaves Nexus without his yes."
      by_the_axioms: "Group 5C (sovereignty: his data is his), §0.3"
    IH_D6_asked_the_open_loops_way:
      status: DECIDED 2026-11-29 (his contract, OPEN-LOOPS.spec §1)
      chosen: "When the store wants a fact confirmed, it asks the way Open Loops does: Yes / Not now / Reframe, Not now costs nothing, no count of what is missing, never asked twice (IH_D1)."
      by: "his, OPEN-LOOPS.spec §1: \"Any future feature added to this module must pass these five constraints before merge\""
  phases:
    IH7_one_about_me_store:
      depends_on: []
      does: "Copilot's person model holds facts as records: id (UUID), text, kind, source (he said it / a document / an application), date, STATED or OBSERVED, and use (where it may be used). The logic is Emerge (facts.eg): add, correct (a new version, the old kept), widen or narrow use, list for a use. Served on copilot's routes."
      files: [copilot/lib/person-model/facts.eg, copilot/lib/person-model/index.js, copilot/routes/person-model.js]
      gate: "A fact added, Copilot restarted, it reads back with its source and date; asked for 'applications' it is absent until he widens it; a correction keeps the old version."
    IH8_every_reader_reads_it:
      depends_on: [IH7_one_about_me_store]
      does: "The autofill profile, the proposal and cover-letter writer, the Fiverr gig vars, Copilot and docs/JAMES-BROOKS.md read from IH7 through copilot's route (the drawbridge), each asking only for its own use. The .autofill export and import (AT1) become a view of the store."
      files: [clear-glass/src/autofill/store.js, copilot/routes/person-model.js, lib/nexus-client.js]
      gate: "A fact changed once in the store shows in the autofill chip and the next proposal; a fact marked copilot-only never reaches a form."
    IH9_it_grows_from_use:
      depends_on: [IH7_one_about_me_store]
      does: "A finished application (JB6's ledger), an answer he wrote (GA1a) and a correction he makes each propose a fact, shown to him as Yes / Not now / Reframe (IH_D6). Nothing becomes STATED without his yes; nothing is asked twice."
      files: [copilot/lib/person-model/facts.eg, clear-glass/src/autofill/store.js]
      gate: "An answer typed into one form is offered as a fact once; after Yes the next form fills it; after Not now nothing changes and it is not asked again that day."
    IH10_open_loops_and_the_toolbox_in_cos:
      depends_on: []
      does: "Open Loops v0.2 and the ADHD Toolbox come into COS as one compartment (its data, its wall, its server.js), on a port that is not Guardian's :7820. OPEN-LOOPS.spec §1's five constraints become its gate. Its memory.remember and commitment.upcoming (§17) are offered to Copilot through the compartment's routes; what it remembers about him goes to IH7 with use copilot-only."
      files: [_archive/imports/2026-11-29-uploads/adhd-toolbox/, docs/open-loops/OPEN-LOOPS.spec]
      gate: "The compartment starts from COS; its kernel's 10 tests pass; a 'Not now' leaves no count anywhere; an appointment told to Copilot is listed by commitment.upcoming."
    IH11_for_people_like_him:
      depends_on: [IH7_one_about_me_store, IH8_every_reader_reads_it, IH9_it_grows_from_use]
      does: "The same store for anyone: it starts empty, the person sets every use, exports and deletes it whole. His Section 9: an observable fact (forms ask the same things in a hundred shapes, and that costs more with ADHD or BPD) scaled up."
      files: [copilot/lib/person-model/facts.eg]
      gate: "A fresh profile filled from nothing by three applications; exported, deleted, imported, identical."
  explicitly_not_decided:
    - "Whether Open Loops and the Toolbox stay his sovereign project that COS runs, or fold into Nexus (still open from IH's first list)."
    - "The Toolbox and the Open Loops kernel are JS. Run as received (they are his, and replace nothing), or ported to Emerge first? His rule is no new JS; this is not new."
    - "Which kinds count as sensitive beyond health, history and family."

# ── ADDENDUM 2026-12-04 — his ideas this session, kept here until the hub is built (IH_D1: said once) ──────────────────────────────────
# James, 2026-12-04, verbatim: "everything new component, module, system, what ever needs to be specced/mapped first, each part of the system.
# we need to update the spec compiler with all of this and remove the old noise." · "like the system has a full spec of everything.
# identity(kind and file name) context (history and relationship if applicable) intent(what its functions, capabilites, and purpose serve.)
# like the gap field primitives. as clean and ledgable as possible." · "i think im mapping the conditions for desgn and build axioms. like they
# need to be editable. design philosophy. quaility checks. like how i tell you enterprise grade. like we need a way to define what that means
# and how to enforce it." · "like unless specified, the human end points should be as simple and powerful as possible." · "need to map
# everything needed for any type of system while remaining agnostic." · "why not use node files? or should we just consider eg nodes? like i
# want to route to components also, primitives if it makes it run faster or less coupling." · "i also need a system to log all these ideas.
# somewhere like the open loops project to keep track. i dont have random ideas that arent of use."
# Earlier the same day: "editable axioms you mean? warp 2, constrained relational field? like the relationship between everything is the
# relational field. where the gates would be between all nodes." · "i want merge adaptive. thats the point of warp 2 and the contrained
# relational field"
# Where each maps today (the coder's reading; the calls are his):
#   - specced/mapped first             → law already (§3.3 map before build, §8.6 reuse); CLAUDE.md "Phased only".
#   - the spec compiler                → idearium/spec-engine/spec-compiler (SPEC_COMPILER.spec, ~10,000 lines of JS); "old noise" not yet named.
#   - identity / context / intent      → the shape of Pillar's primitive contracts (pillar/contracts/contracts.eg: id, meaning, gives, fails,
#                                        from, version), e.g. pillar:gap. No spec schema of that shape exists for systems or components yet.
#   - editable design and build axioms → CRF1_the_axioms_as_constraints (warp/spec/warp-2.spec, emerge/emerge/field/axioms.eg), HELD since
#                                        2026-11-06 on his "I'm not confident about the axioms. They were an example." Today's words reopen
#                                        it with a new aim: design philosophy, quality checks, "enterprise grade" defined and enforced.
#   - gates between all nodes          → RF1 (emerge/emerge/field/field.eg, judge on every transition and relation; core built 0.60.601).
#   - Emerge adaptive by the field     → AD11_adapts_by_the_field (emerge.adaptive.spec), mapped.
#   - human endpoints simple, powerful → no axiom says it yet; nearest, his 2026-11-17 "i dont do cli".
#   - node files or .eg nodes; routing → node files are the persistence law (.pipeline, .dag, .contract); native Emerge refuses .node today
#                                        (emerge.eg load_as). Routing to components: each system's component registry, the drawbridge (§5.16).
#   - a log for these ideas            → this map (IH), MAPPED, nothing built; OPEN-LOOPS.spec (docs/open-loops/) is his contract for it.
# Open, his: node files or .eg boxes as the one format; what "the old noise" in the spec compiler is; whether the contract or the axioms are
# the field's top layer (open since 2026-11-19); whether the hub (IH) is built before or after the axioms.
# His answer the same day, on the idea log: "they live with you or in my head. phasemaps or specs. ideaos in idearium. i have ideas like theyre
# my second language. thats a whole other project. mapping my ideas to nexus and sorted them using models. like the model server will have a
# fuck ton of use. when we get nexus coding stable code." Read: his ideas go into phasemaps and specs now, and into Idearium; mapping and sorting
# them with models is its own project, after Nexus codes stable code with the model server. Not started here.

# ── ADDENDUM 2026-12-04 (after 0.60.695) — his ideas: talk through Copilot; emerge.exe only what is needed; his own OS; snapshots and a file
# ledger in EmergentGraphics; what-ifs, if-thens, counterfactuals, cause and effect, feedback loops; the pipeline as Emerge; steps as macros ──
# James, 2026-12-04, verbatim: "i want to talk to you through copilot so it would log our conversation." · "each emerge.exe would only have to
# use what is needed. keep in mind we will be making our own operating system." · "we could also hook in system snapshotting and a ledger to
# monitor file changes. thats what emergentgraphics is for (formally looking glass)(" · "like the scope of emerge.exe is enourmous" · "also what
# ifs can be useful in emerge for tons of things. also if thens. like counterfactuls. if x then y. or what if x was y. if x is y then: could have
# it loop or run another script or a toast. like expiraments, timing, branching in the pipeline. holy shit that is it." · "could also be a chain
# for cause and effect. or feedback loop. that could also be what the pipeline needs. should the pipeline be emerge? like the pipeline is way
# bigger than i though it would be." · "like steps can also be like a macro. like to replicate human behavior to automate beyond just thinking
# and typing like mouse movement, and like the remote desktop, this is phased out. the layers of clearglass render and tv ui. like those are the
# kinds of layers that emergentgraphics could build and leverage it. like with emergentgraphics. we have full control of an" (his message ends
# there; the rest is his to finish).
# Where each already lives (read 2026-12-04, recorded only, nothing built):
#   - talk through Copilot, logged    → Copilot writes chat_log to Cortex on every exchange (copilot/spec/copilot.spec); this coder's sessions
#                                        are not in it. How it is to be logged is his to say (asked 2026-12-04).
#   - emerge.exe only what is needed  → the pattern exists: a ledger is linked only when a program uses world features (lower.eg uses_world;
#                                        emerge.adaptive A_D11). His own OS: recorded as direction, no map yet.
#   - snapshots and a file ledger     → EmergentGraphics (EGX, renamed from Looking Glass 2026-12-02, D:/Projects/1-Active/EmergentGraphics);
#                                        after Emerge, in his order of 2026-12-04.
#   - what-if, if-then, counterfactual → Emerge has whatif (a preview that leaves no trace, lang/core/selftest.eg); say.spec maps "what if" to a
#                                        whatif preview and "if / then / else" to a conditional step; his 2026-11-19 counterfactuals for
#                                        experiments (docs/2026-10-02-emerge-field-memory-build-phasemap.spec, ADDENDUM 2026-11-19 later still).
#                                        New today: a condition that triggers an act (loop, run a script, a toast), timing, cause-and-effect
#                                        chains, feedback loops, as the pipeline's branching.
#   - the pipeline as Emerge          → his order's step 2 (the pipeline working with Emerge; RAID's process a .pipeline he edits). The coder's
#                                        reading, to confirm: a pipeline becomes a box file of a pipeline kind (AD14), its steps boxes, its
#                                        branches if/whatif, so it is edited, judged per box and built like any .eg.
#   - steps as macros, human behavior → Clear Glass macros (recorded steps), its render and TV UI layers; remote desktop already phased (his
#                                        "this is phased out"); EmergentGraphics to build and use those layers.

# ADDENDUM 2026-12-04 (late) — Looking Glass is the framework for Emerge applications (his)
# James: "no looking glass is the framework for emerge application" (correcting the coder, who had called it the render surface). Looking Glass
# (EmergentGraphics) is what an Emerge application is built with: its framework, as Emerge is its language. Its render and TV UI layers, snapshots and
# file-change ledger (ADDENDUM 2026-12-04 after 0.60.695) are parts of that framework.

# ADDENDUM 2026-12-04 (later) — the UI and the component are one file (his)
# James: "think of the ability to be able to click on any element in the ui and change its shape, like its component aware. like they can be show
# as the ui in the forground but..... wait they could be the same file." Earlier the same day: "this is a ui, i should be able to do this my self.
# thats one thing egx is for eventually".
# Mapped, not new: EmergentGraphics PHASEMAP-EMERGE.md LG11 (the self-hosted editor: built from the same elements, editing the live scene, Emerge
# generated from the UI data with no AI in the path) and LG-I1 (an Electron/HTML surface read into UI data). His "the same file": the scene file
# is both what is shown and the component's declaration, so clicking an element edits the component itself. The coder's reading; LG-E0 (does
# the editor come earlier?) stays his question. Nothing built.

# ── ADDENDUM 2026-12-06 — the build contract as .eg; a gate per block; RAID compartment templates on genesis; Copilot builds compartments (his) ──
# James, 2026-12-06, verbatim: "yes like the spec compiler. like idearium has. but we can make pipeline specific ones. that would have tools
# specific to the intent. yeah like yaml but .eg. like the spec is the build contract. each block in the contract could map a gate for the
# pipeline. maybe as small as possible. and since emerge would define the clear line of seperation for each primitive and component its easy to
# break down. a primitives primitives? fields? list which model per gate. what tools to run. method to use. retry logic. fail conditions. pass
# conditions built from the dag and pre-req. like plans everything using the raid compartment as the work area for the build request. like maybe
# compartment templates for raid to use for each type of pipeline. then using the templates for a deterministic foundation using genesis so it
# maintained consistency from the ground up. need to edit genesis at some point, also need a place to write this down really bad. also copilot
# needs to be able to build compartments. i want to replace it with constaint fields like my ideation method. they can be anything. a system,
# lab with a sandox, a webserver, anything, a new system to build." · earlier the same day: "the pipeline is for breaking everything down into
# achievable steps for any slm" · "its perfect because its a reverse engineering pipeline" · "i need this to replace you soon. like asap."
# His, as said (no reading added), to be mapped into phases one at a time, smallest first:
#   - a spec compiler per pipeline (as Idearium's spec compiler), with tools specific to the intent;
#   - the build contract written in .eg ("like yaml but .eg"); each block of the contract maps one gate, as small as possible;
#   - per gate: which model, which tools, the method, retry logic, fail conditions, pass conditions built from the DAG and the prerequisites;
#   - the plan made in RAID's compartment, its work area for the build request;
#   - compartment templates for RAID, one per type of pipeline, on genesis as the deterministic foundation; genesis to be edited;
#   - Copilot builds compartments; compartments replaced by constraint fields (his ideation method): a system, a lab with a sandbox, a web server,
#     a new system to build.
# Found the same day, run 35ea04ca of the His request pipeline: the intent step passed; "phase" timed out on POST /api/repos/nexus/phases/add
# though the phase was written (HR2 in docs/2026-11-13-his-requests-phasemap.spec), so its retry failed; its model calls (qwen2.5-coder:3b)
# returned 0 characters; the canvas did not show the run's work area (his screenshot). Open.
# James, 2026-12-06, next message, verbatim: "compartments can have each template compressed in a .disk or .eg format filled with the resuable
# components though image how fucking simple it is now that it is dynamic and can adapt to the requesrt". Already his, mapped 2026-11-02:
# docs/2026-11-02-cos-disk-phasemap.spec ("Cos is the wmware. The compartments are the virtual machines/disks."); expand its phases, not new ones. No file ends in .disk
# yet; the extension is defined first (EQ5: what it is, its schema, owner, writers, readers, kind) before any is written.
# James, 2026-12-06, after: "this is why i need open loop, for all my ideas in my head its how i do this. force an open loop using expiramental
# belief then leave my mind to wonder." · "like in idearium we need an entire idea system and tracker. its got most of the pieces, like idearium is
# massive and what i need for this. its another layer of each system management". Pieces already there to build it from: repo notes
# (lib/repo-notes.js: idea, decision, quote, todo, question), this idea hub map, the His request pipeline (intent, gaps, phase), the open
# loop named in docs/2026-10-12-request-spine-phasemap.spec and three other maps.

# ── ADDENDUM 2026-12-06 (later) — ClearDriver: any site, any element, keyed by bookmark (his) ──
# James, 2026-12-06, verbatim, in order: "I want clearglass to be able to use dom elements as api routes to pipe date to. ... I want to have a
# plugin for accepting jobs that route to websites dom elements using element engine to pick elements. Map them to per site settings.
# Cleardriver. That would make it so much simpler" · "I want it agnostic." · "Then we nap it to autofill and autofill to element picker to set an
# autofill target per sure." · "Yes but any site and element. Using the element engine and per site settings?" · "yes and maybe it uses the
# bookmarks. or has a uuid or an identifier. like we could like bookmarks to macros or something. like we only load a bookmark by url and the
# system knows what to do with the request." · "yes. simple. elegant. per account. so we can do fallback routing from bookmarks alone. then raid
# could have a list. maybe we store it in the profile? annd the node anchor and dom mutator sends it to the defined dir or to raid. like
# expanding the element engine and bookmarks and per site settings. erosmancersos. also. yes than we can use the macros, autofill, resume and
# application features, per site settings, search engine tools, dom mapper, like the ui is going to be rebuilt using looking glass at one point
# so the interaction field, nexus nerve etc can be built to fit the slm better but we could have all of this mapped to cli commands. url is better
# though especially with tamper monkey style scrips but in emerge, same with the erosmanceros type scrips making it use emerge and using macros
# to do what it does."
# As discussed (the coder's part named): a bookmark (uuid, its URL) is the address; its targets (picked once with the element engine) and its
# macro hang off it; per account, so fallback routes from bookmarks alone; RAID holds the list; the anchor and the DOM mutator send what a page
# gives back to a defined folder or to RAID; every piece a CLI command; userscripts and Erosmanceros scripts in Emerge. A per-site switch "this
# site allows automation", set by him after reading that site's terms; the driver refuses a site not switched on. First proof: one site end to
# end (Fiverr: its autofill exists), stopping before Publish.

# ── ADDENDUM 2026-12-06 (0.60.745) — his ideas after ClearDriver's decision (written down; one acted on) ─────────────────────────────────
# James, 2026-12-06, verbatim: "Make sure it's updated to use the newest source of truth for the cookies. More ideas 😩
# Yes. Which one? The black chip or the blue ui in the bottom right? Just saying there shouldn't be 2.
# Id love the context menu to be hidden to not be shown in the browser like the floating menu button doesn't. Also need to start adding changelogs.
# Maybe create a schema for changelogs so we can have the 3bs do it. Why is fiverr the only  one? If it's per site. Like we need clearglass to track
# what to do with. Like everything must be tracked per version.
# What about a learning pipeline that's only job is to learn emerge.
# The faster I can get you replaced the better and the gates are meant to make them agnostic."
# Where each lives (found, not new):
#   - the cookies' source of truth: profiles.eg (AC10). ACTED ON 0.60.745: ClearDriver's plan names the profile and its jar (BM2, CD-06).
#   - "Yes": the door written (clear-glass/src/driver/door.js, two routes). "there shouldn't be 2": the blue one is the floating CLI (BS6), its own
#     transparent window; the black one, by the coder's reading (to confirm with a screenshot), the macro toast (MT1) drawn in Clear Glass's window.
#     ClearDriver's held notice goes to one of them, not a third.
#   - the context menu hidden from the page like the floating button: the floating button is its own window, so a page never sees it; the context
#     menu moved into one the same way. Not mapped yet; its own phase in Clear Glass's shell map when taken up.
#   - changelogs by the 3bs: today a changelog is Markdown converted to .eg sections (markdown.eg, AD7). A changelog kind (emerge/kinds) with fixed
#     fields (his words, what changed, proof, not done) is what a 3b can fill and a gate can check. Not built.
#   - "Why is fiverr the only one?": it is not. ClearDriver names no site; Fiverr was only the proposed first run. Fiverr-only code is autofill's gig
#     flow (clear-glass/src/autofill/gig*.js) and its userscript, built before ClearDriver.
#   - "everything must be tracked per version": §17.12 (every change to Versionium); per site in Clear Glass, each site's settings and picks
#     recorded as they change (0.60.279 records site settings). To check the picks are among them.
#   - a learning pipeline whose only job is to learn Emerge: AD15c (each passing build a lesson), EMB2 (the rung), OL10 (the training ledger).
#     Its pipeline is not written. The gates make the model agnostic: the method per gate (cos/automation/method.eg).

# ── ADDENDUM 2026-12-06 (0.60.747) — Nexus all his (his) ────────────────────────────────────────────────────────────────────────────────────
# James, 2026-12-06, verbatim: "no it will not use his name. no siso anywhere on it;" · "like i want nexus completely mine. once we replace electron,
# and add glass engine. nexus is all mine." · "though i would love my own model. like thats 100% mine that doens't rely on a outside party."
# Where each lives (found): the event layer of his own, CRF-CIE-EG's event gate (emerge.adaptive.spec AD20), carrying no name of the old one;
# Electron replaced and the glass engine: Clear Glass's render and TV UI layers in EGX (ADDENDUM 2026-12-04 after 0.60.695); his own model: the
# training ledger (OL10) and a base model for Emerge (the focus of 2026-11-20), the lessons from passing builds (AD15c). Not built.

# ── ADDENDUM 2026-12-06 (after 0.60.748) — Guardian's work split, Clear Glass as the surface; the 3bs and the loop as gates (his) ──────────
# James, 2026-12-06, verbatim: "i want the 3bs knowing when its too much, also have iteration or feedback loop be a gate command. this will help
# the slms immensely" · "should we retire guardian?" · "thats what we just added to clearglass... the bookmarks, per site settings, expanding the
# element engine? good test surface right? like all the tools could move to raid. we can have the listener have extensive options for the reponse."
# Where each lives (found): Guardian is the one system that talks to AI providers, through browser tabs (NCP) and its Ollama bridge
# (docs/atlases/guardian-atlas.md); 490 JS files in cos, clear-glass, raid, cortex and lib name it or its routes. Clear Glass now holds what
# NCP needs: per-site profiles and bookmarks (BM2), ClearDriver's plan and door (clear-glass/spec/cleardriver.spec), the element engine; its
# live fill is the open piece. So Guardian's work splits three ways, his: provider tabs to Clear Glass, the tools (Guardian's tool, agent and
# command nodes) to RAID, the response to the listener with its options. Order: the census of the 490 first (as EM2's for the old event
# layer), then a provider tab driven through ClearDriver as the test surface, then Guardian retired; not before his current order (the
# canvas, EGX, the encoder, the tests). The listener, his (the same day): "or they go to the element engine. like listener options like
# corrolation. we can do this in the canvas also. like if thens." · "like the canvas is to remove as much need for code as possible . make it as
# simple as possible to code, debug, edit, cause effect chains. track lineage, etc./" So the response's options (correlation, if-thens) are the
# element engine's, set as nodes on the canvas, not code. For that the canvas reads its node kinds from .eg files (data): each new thing it
# shows (a build's lineage, a listener's if-then, a gate's iterate) is a kind, never new canvas code.
# The 3bs knowing when it is too much: a gate measuring the size of what a model is asked against its own baseline (§11.5), splitting it
# instead of letting it fail. Iteration as a gate command: "iterate" a step a gate runs, carrying the last attempt's error and output (the gap
# at cos/automation pipeline.js ~589, where a retry's vars never carry them). Neither built.

# ── ADDENDUM 2026-12-06 (0.60.751) — the build surface, the attempts on Open, lessons per gate (his) ─────────────────────────────────────────
# James, 2026-12-06, verbatim: "do the 3bs end to end, this needs to produce something. i need to stay motivated. we could even put nexus in the
# pipeline with each new addition added as a node in the lineage. another time get workflow end to en. i only see this when i hit open still. the
# one you showed before (second image) to show the prompt, the context, each attempt and what it did differently, the code it generated. and
# controls for branching and retrying. we could have lessons learned per gate, the most useful add to a database in cortex?" · "also where is the
# lineage map you made? you need to decompose these pages man you have fucked this canvas up immensely also i meant the code generating on the
# canvas gate by gate as a build surface for me to use. i want the ability to edit emerge code as easy as possible. like i need a demo of egx."
# Where each lives (found): Open on a build step to lead with the attempts screen (lineage-preview.html: each try's prompt, what it was told,
# what it wrote, the fix; open-loop.eg's branches from his framework), with branch and retry controls (PC8 retry from a step, PC49 what if);
# the code generating on the canvas gate by gate, editable, as his build surface (PC26, the EGX demo: EmergentGraphics updated after Emerge);
# lessons per gate, the most useful kept in Cortex's database (gaps.eg lesson; AD15c; OL10); Nexus's own additions as lineage nodes (AD15e's
# view, generalised); the canvas's pages decomposed further (PC42, his "decompose the ui into pages", 2026-12-04). The lineage map of 0.60.749:
# Automation › More › Open a build's lineage (Emerge). First of all of these, his order: the 3bs end to end, producing something.
# James, the same day: "you can right? this is meant ot be an autonomous system" · "yes then each ui element can be a fluid eg file as well.
# imagine how powerful that is and it would make the 3bs more capable. i think thats the key. also primitives." · "continue the 3b build end to
# end. i want copilot being able to read the pipeline and show me what it produces." Where it lives: each UI element a .eg file, the canvas
# reading node kinds from .eg (PC26, AD15e's door), EGX's elements; primitives defined by schema (CIE-EG's schemas, his "remember the schemas
# for emerge to make it simpler. like also defining the primitives"). Autonomy as built: an agent runs a pipeline with RAID's yes and its proof
# (raid/automation/routes.js, PC29); restarting COS stays a person's act, COS reloading its own changed code with RAID's yes (code-moved).

# ── ADDENDUM 2026-12-09 — the work's ledger is Idearium's idea tracker: open loops are tasks (his) ──
# James, 2026-12-09, asked which ledger: "a ledger so we can track progress. stay on task. and note changes. that the idea track in idearium is
# for. like open loops are tasks. that track ideas, progress, devolopment". Maps to what exists: Idearium's notes (lib/repo-notes.js, one
# writer; kinds todo, question, decision, idea, quote; status open/done/archived, never deleted; agents write through the same routes) and the
# hub view over them (IH1, 0.60.773). The work goes in as: each slice of his order a todo (an open loop, done when its release lands, the
# release named), each decision of his a question, each branch an idea, each change of course a decision quoting him; all tagged the-work.
# The work pipeline (raid/pipeline/pipelines/the-work.pipeline) stays the run on the canvas; the tracker is the ledger it is kept against.
# Phase: IH1 (the hub), expanded. Not done, said: Idearium was down (COS state "declared") and COS refuses a start from outside its pages,
# so the entries go in once he starts Idearium from COS.
# James, 2026-12-09, next: "yes but each idea would be a end state mapped to tasks and gaps, pre-req- and dependandencies like checklists for
# progress." Maps to what exists: his 2026-12-06 "i want an idea to set the end state" (IH6, BUILT 0.60.761: an idea's uuid is a run's end
# state); lib/end-state.js (conditions frozen at declaration: the checklist); lib/intent-flow.js (intent → DAG → found → gaps → contract);
# V8_the_void_sets_the_end_state (docs/2026-10-02-spatial-void-phasemap.spec, OPEN). So each entry is an idea that sets an end state: its
# conditions (the checklist, ticked as releases land), its tasks (the work pipeline's steps), its gaps (his decisions), its prerequisites and
# its dependencies on other end states. The work shaped so: six end states (E1 Intelligence measured against itself; E2 RAID reasons and
# moves settings, every choice on the canvas; E3 CRF-CIE-EG its own encoding; E4 strict boundaries; E5 Emerge's coding through the pipeline;
# E6 this itself). Not built: an idea's page showing its checklist and run (IH6's "Not yet", V8) — mapped, held for his order.

  # ── ADDENDUM 2026-12-09 (0.60.817) — IH6: the spec asks him what the model does not know ──
  # James, 2026-12-09: "it is meant to spec it out first, where is all of the questions, judging like this is somewhere" · "like idea to spec
  # to end state. like check the changelogs. like i want to use copilot to build my ideas. thats the point"
  # Read in the changelogs: 0.60.753 (a request to a kind, field by field, each gated, unknown kept a gap), 0.60.755 (the idea mapped onto
  # genesis), 0.60.761 (Copilot's idea to Idearium first, the idea the end state, his OK before the pipeline). Found and fixed: work.eg kept
  # a model's "not sure" and its idea-said-back as answers, so he was asked nothing (run bmxgbkyxz). Open, his: whether questions about his
  # idea go to him before any model answers them.

  # ── ADDENDUM 2026-12-09 (0.60.818) — IH6: what he skips, Nexus fills ──
  # James, 2026-12-09: "it can think for itself. gaps are filled in if they are skipped. this is meant to be for anyone to be able to use and
  # understand." work.eg fill: a skipped question answered by the model from everything known, kept as Nexus's (nexus-fill:<model>).

# ADDENDUM 2026-12-09 (0.60.842) — every idea an open loop until its contract is fulfilled or deleted (his)
# James, 2026-12-09, verbatim: "also logging each new idea in the idearium hub. as open loops until the contract is fullfulled or deleted."
# Built in Idearium's own core, no port: raid/pipeline/idearium/ideas.eg keeps each idea with loop = "open"; loop(dir, uuid, how, why, version)
# closes it only as "fulfilled" (its contract met) or "deleted" (its contract deleted), the idea kept either way with the close in its became
# (§0.3); open(dir) gives the loops still open (an idea from before loops reads as open). ideas-cli.eg: log, open, close. Test: ideas.test.eg 6/6.
# The coder's reading of "deleted" (the contract deleted, the idea kept, its loop closed as deleted) is his to correct.
# Logged the same day: 20 of his sayings from the session; four closed as fulfilled by 0.60.842 (each chat its own compartment, archive or
# delete, uploads in the chat's compartment, ideas as open loops); 84 loops open.
# Not yet: the hub's screen showing the open loops; a contract's close closing its idea's loop by itself (the contract names its idea's uuid).

# ── ADDENDUM 2026-12-16 — the idea hub is the Architect's, on the core database; a spec IS its phasemap, a checklist (his) ──
# James Brooks, 2026-12-16, verbatim: "architect connects to the core database. notes and ideas tab gets built into the interprise grade idea hub
#   for each project, which maps into the phasemaps and specs. specs and phasemaps are the same thing. each spec mappes its phases. like a checklist."
# Where it maps in Nexus (reuse before build, §8.6; nothing new invented):
#   the Architect ... architect/ (the spec builder and blueprint scanner, 3747). It is where this hub lives: it already turns a design into a spec.
#   the core database  the one core's own database (Emerge/emerge/lang/cie/core, core.spec.eg: registry, relationships, events, history), the same
#                      core every system is built from (the brain map AB1). The Architect connects to it, not to a store of its own.
#   the idea hub ..... one per project (not one global list): the Notes and Ideas tab (docs/2026-10-13-projects-raid-and-gates-phasemap.spec, a
#                      Notes tab per repo; this map's /api/ideas and the void) grown into the enterprise-grade hub, held in the project's core database.
#   maps into specs .. an idea in the hub becomes a phase of that project's spec: the idea hub feeds the spec compiler (raid/pipeline/idearium/
#                      spec-engine), so a note he writes becomes mapped work, not a line that is lost.
# IH_A1 a spec and a phasemap are ONE thing, said two ways (his: "specs and phasemaps are the same thing"). Nexus already treats them so: every
#       docs/*-phasemap.spec holds both the design and its phases; phase-ledger.cjs reads the phases out of it. This addendum makes it a law, not
#       a coincidence: the spec is the design, its phases are the checklist, and the two are never kept apart or written twice (§3.3, phases expand).
# IH_A2 each spec maps its phases as a checklist (his "like a checklist"): each phase is a line with a state (written, expanded, built, closed),
#       its depends_on, and its files. This is phase-ledger.cjs's table already; the hub shows it as his checklist, per project, ticked as phases close.
# IH_A3 the path, end to end: a note in the project's hub -> an idea (an open loop, ideas.eg) -> the Architect maps it into the project's spec as a
#       phase -> the phase is built and closed -> the checklist ticks -> the loop closes (its contract met, §0.3 nothing lost).
# MAPPED 2026-12-16, not built. Open, his: "enterprise grade" — what it must have beyond one hub per project (search, sharing, roles?); whether the
#   core database is one per project or one for Nexus with a project key; which comes first, the Architect on the core database or the per-project hub.
