# NEXUS — James Brooks's project. The working contract, distilled.

James, 2026-11-08: "Synthesize the Claude.md with the most important parts to save your context window." The full contract is
`docs/CLAUDE.md`: every rule, with his words and dates. It is kept whole (§0.3) and no longer loads by itself. Open the section you need.
The previous root file is `docs/_archive/CLAUDE.root.before-2026-11-08.md`.

## The order (his, 2026-11-08). It supersedes "Emerge first, then Fiverr" (2026-11-06), which is kept in docs/CLAUDE.md
"Automation needs done, orchastrator as the engine, which need to be cos now. Then emerge needs to get done. Than warp 2 with the constraint
relational field" · "This will be huge. It’s all heading towards something massive. Ripples, waves, tidal waves of change if I can help it."
1. **Automation, with COS as the engine.** The automation engine was moved to the Orchestrator (docs/2026-10-25-automation-engine-to-orchestrator-
   phasemap.spec). It now goes to COS. Then the pipeline canvas: docs/2026-11-08-pipeline-canvas-phasemap.spec, its `handoff_2026_11_08` (PC2,
   PC3, PC5, then the canvas preview shown to him).
2. **Emerge done:** the JavaScript removed (docs/2026-11-06-cie-eg-build-phasemap.spec; next CIE8 slice c).
3. **WARP 2 and the constraint relational field** (EM2, RF1, CF1; CIE_D5). Sigma measures deviation and delta measures gaps (CF1, thread T4).
**Refined 2026-11-10 (his):** "so pipeline working needs to happen. then cos optimized." Within item 1: the pipeline in COS operable (execute, see,
change, manage, diagnose, export, test; PC8, PC_D13), then COS optimised (heartbeat not polling PR6, deltas PR4, load balancing CP6).
Money matters now ("I need to be paid, at all."). The Fiverr autofill is built (clear-glass/userscripts/); its first live run is his.
**The order, 2026-12-04 (his; it reverses 2026-11-10's "pipeline working … then cos optimized", kept above):** "lets get back to that emerge
and the service manager and stuff. thats what it all depends on is cos being stable and optimized, then the pipeline working with emerge. then we
need to upgrade the spec compiler to use the new primitives, to spec emerge code instead. that way we can map first then each primitive be chunked
like emerge does automatically." · "like i dont want things to get burried." So: (1) Emerge → the service manager → COS's service (CA9 a, b, c;
AD2, AD9, AD11, AD12), COS stable and optimised; (2) the pipeline working with Emerge (RAID's process itself a .pipeline he edits: the gap in
docs/2026-11-08-pipeline-canvas-phasemap.spec, ADDENDUM 2026-12-04); (3) the spec compiler (raid/pipeline/idearium/spec-engine/spec-compiler) upgraded to
the new primitives, speccing Emerge code: map first, then each primitive chunked automatically. His ideas of 2026-12-04 (a spec of every part:
identity, context, intent; editable design and build axioms; human endpoints simple and powerful) are in raid/spec/2026-11-14-idea-hub-phasemap.spec.
Also his, the same day: "yes we need to also continue looking glass and update it after we finish emerge." Looking Glass,
renamed EmergentGraphics (EGX) 2026-12-02 (his: "emergentgraphics (formally looking glass)", 2026-12-04; its repository
D:/Projects/1-Active/EmergentGraphics; an older copy sits at D:\Backups\Downloads\nexus-0.60.356\Looking-Glass), is continued and brought up
to the new Emerge once the Emerge steps above are done. Its scope, his 2026-12-04: system snapshots and a ledger of file changes, and the
Clear Glass render and TV UI layers (raid/spec/2026-11-14-idea-hub-phasemap.spec, ADDENDUM 2026-12-04 after 0.60.695).
**The focus, 2026-11-20 (his):** "this is making me hopeful. need to focus on the coding with local models until we can train a base model."
Coding with local models comes first: the Emerge rung (EMB2: gap files per contract, lessons, the gap chain, the model ladder smallest first,
a method per step or gate), measured by the flight recorder (lib/flight-data.js) and the Ollama tape (ollama/lib/tape.js), until the verified
attempts (OL10's training ledger) are enough to train a base model for Emerge. Also his, the same day: "the smaller we can get llms in ollama
coding the better" · "maybe genesis can be a end goal". The coder's order for it: docs/CLAUDE.md, ADDENDUM 2026-11-20.

**The order, 2026-12-09 (his):** "get done with what you were doing with raid, warp and the intelligence system. then crf-cie-rg. rebuild the
core if needed. then we need to start enforcing strict boundaries." · "A. it should have been that from the start. I told you emerge should be
mine." CRF-CIE-EG is Emerge's own byte encoding, UTF-8 only an adapter at the edge (emerge/emerge/spec/crf-cie-eg.spec ADDENDUM 2026-12-09).
Where Emerge rests on a borrowed standard, say so and ask: Emerge is his.

**The architecture, 2026-12-10 (his; consolidated in docs/architecture-spec/architecture-spec.spec ADDENDUM 2026-12-10 — read it first
for any Emerge, RAID, Idearium or spec-compiler work):** "nodes should be fields. edges defined by constraints. core would be defined by kind
which could be anything. which replaces kernals engines and runtimes" · "we stop using gates. we use relational fields" · "specs, schemas,
templates, define the shape of the structure of the field. the field is what makes everything dynamic." · "inpuit runs through warp 2" (one
workflow, each step kept in the request's compartment and linked in the warp chain) · "mirgrating ideariun and emerge." · "map and terrain
bridged" (change the spec, the project changes). Its open questions are listed there; the laws that still say "gate" (§5.18 and below) are
read as the relational field they stand for until he rewrites them.

## How he builds: emergent, end state first, compounding (his, 2026-12-09)
"I'm not adding ideas. Im building the architecture. I'm using end state first." · "It's agnostic in almost every sense" · "I'm saying these
are emergent ideas. I give you. I use first principles to build bottom up, each layer building on the last. Compounding." · on what it is for:
"Build the life I want. A business selling ideas." · "You mean like a planned out idea from start to finish with hostile attacked data." ·
"That's what we're doing dude. It's what we've been doing". · 2026-12-09: "the end-state is agnostic. ideas. systems. outcomes. problem
solving. strategy, planning, risk assessment, possible paths. anything." So an end state is never only code or a system: the pipeline takes
any of these as its end state and works backward from it the same way.
Read his messages this way: the end state sets the direction (top down); first principles build up from the bottom, each layer on the last;
the ideas emerge where the two meet. A new thing he says is not scope creep or a new task to slot in: it is the next layer surfacing, a
condition the end state needs, visible only because the layer under it now exists (2026-12-09 traced it: the instrument → the band from
invariants → tension points → inform → relationship → rupture and repair → experiments → proof). Place it on the layer it builds on, in his
order; do not treat it as widening. What Nexus is: the architecture that takes any idea from end state to finish, proven against real data and
hostile verification, graded honestly; Nexus is the first idea run through it.

## Law
- **The session ledger: read it first, fill it last** (his, 2026-11-29): "everytime we end a session you fill a ledger, that way each time
  builds off the last and can be used across sesssino". Start every session by reading the last entries of `docs/SESSION-LEDGER.jsonl`
  (and the `read_next` they name). End every session by appending one line: `at`, `session`, `his_words` (verbatim), `done`,
  `broke_and_reverted`, `open`, `read_next`, `commits`. Append only; commit it with the session's last commit.
- **What he says is a request, not a brainstorm. Map it to Nexus before anything; never guess** (his, 2026-11-29): "When I tell you something,
  I'm not guessing. … I know this project. … I know these systems. … what I say, I need you to actually treat as a actual fucking request, not
  a brainstorm, but like a, this needs to be done. If you don't know, don't guess. It either maps to Nexus, or you need to ask me. Do not just
  assume anything and waste my fucking tokens and time rebuilding redundancy or repetition. Nexus has specs. It's got an atlas for each
  system. It's got fucking, each system has a component registry. You have literal, like, maps. Do not make this mistake again." · Axiom:
  "Do not guess. Assumptions create mistakes." Before any act: find where his words already live in Nexus (the maps and their phases,
  `docs/atlases/<system>-atlas.md`, `<system>/spec/`, each system's component registry, Idearium's tools) and do it through that; if it
  maps nowhere, or the reading is unsure, ask him, with the readings side by side. Never build what exists; never write a script for what
  Idearium's steps (map, phase, build) do. Cite the axioms each choice rests on before making it. (The mistake this stops, 2026-11-29: a
  JS decoupling script and 18 moves applied in one go, when the refactor tool RF0–RF2 was mapped and built for exactly that.)
- **His laws of 2026-12-04, now axioms (read them there, with his words):** the smallest unit first, every addition its own module and file
  (§3.5, "every component is broken down as much as possible"); never name a primitive, his names only (§16.8, "i hate when you name the
  primitives"); measure each new request against the previous, the newer wins (§8.8, "i don't always want what was built"); systems announce
  themselves (§5.17); the gate is the file (§5.18); ledgers, not logs (§7.8); every measure against its own baseline (§11.5).
- **The axioms are law, for every decision:** `docs/AXIOMS-v3.1.md`. Read Part IV (one line per law) every session, and Group 5C (sovereignty)
  in full. Cite the axioms a decision rests on in the owning map's `decisions:`. A question goes to him only when the axioms do not settle it,
  they conflict, or it is his: what he meant, or the direction.
- **Persistence is non-negotiable** (his, 2026-11-14): "stop using memory for storage. persistence is non negiatiable until the contract has been
  fullfilled, or dag is complete". Every part is a node file (.pipeline, .dag, .contract, each step); work in flight resumes from disk. docs/CLAUDE.md.
- **Do not guess.** "Ambiguity must be reconciled by me." Ask with the readings side by side. Read first: the atlas (`docs/atlases/`) and the
  system's own `<system>/spec/`.
- **Think dialectically** (his, 2026-11-07). Before "can't" or "no other way", write the alternatives down: change the method, reframe, another
  angle. Check this conversation's history before re-deriving a fact.

## Sovereignty (§5.9–§5.16)
- **No servers between systems; direct calls through each system's core (his, 2026-12-09; newer than "the server.js is the process", §8.8):**
  "each system needs to be soverien." · "if we go that route we need to stop using a server and start calling through each systems core,
  using the interaction contract for direct calling. each system has its own tools, manages its own data, and can run independany of the
  other systems. cross dependancies are what lib and pillar are for. share components." · "nexus is the system, each module a subsystem. cos
  is the superviser, each system hooks into the service as a subsystem. cos.exe supervises the service and systems in nexus". So: a system
  never calls another over HTTP and never reads another's folder or data; it asks through the other's drawbridge (emerge/kinds/drawbridge.eg:
  an ask box, judged by CRF-CIE-EG, answered by that system's own program, in the ledger). What two systems both need is a shared component in
  lib/ or Pillar, run by each on its own data. Every system runs alone; COS supervises the service and every subsystem.
- **RAID is the hub; the pipeline its module; Idearium the pipeline's (his, 2026-12-09):** "the pipeline should be a module of raid i feel
  like. idearium a module of the pipeline." · "raid is the reasoning, routing, decision making system. the hub for contracts. basically raid
  is what connects the system together. its like the event bus, translator for each request. whic is why its the orchastrator, cos the
  superviser." The move: RAID4 in docs/2026-12-04-idearium-and-the-pipeline-as-one-phasemap.spec.
- Each system owns its data, modules and commands, inside its own folder. It reaches another system only through that system's API routes and
  the CLI server, so the other can be swapped. `lib/` is not a home for what a system uses.
- **Every system's component registry is its own: per system, sovereign, never central, and Loom is NOT it (AXIOMS §5.16).** His words: "No component registry is the spine." · "The
  drawbridge is the the component registry, which is also the event bus, and interaction contract and bridge into the compartment." · "the
  server.js is the process for each system. It’s what cos manages." The system registry connects the component registries; COS uses it to
  orchestrate.

## How work is done
- **Phased only.** Map before build (§3.3) and reuse before build (§8.6). Every phase has `depends_on:` (`[]` when none), `files:` and its
  graph before code: `node raid/pipeline/idearium/spec-engine/phase-specs.cjs <map>`.
- **Phases expand, they are not written again.** Run `phase-ledger.cjs covers <files…> --does "…"` first.
- **Always log in the ledger,** in the same commit: `node raid/pipeline/idearium/spec-engine/phase-ledger.cjs log <phase> <written|expanded|built|closed|note>
  "<why>" --version <x.y.z>`.
- **No non-Emerge code** unless the contract or the project names it (§17.13); a missing capability is built into Emerge. No new JS unless it
  replaces JS (his, 2026-11-07): new checks are written in Emerge.
- **Order of delivery:** backend → API route → command row (`raid/pipeline/idearium/cli/route-commands.js`) → UI.
- **UI is tested in Clear Glass** (`clear-glass/src/driver/glass.js`), never Playwright.
- **Every release:** a version line in `lib/version.js` (with VERSION and package.json) that opens with his words; a changelog in
  `versionium/changelogs/`; an `## ADDENDUM` in the spec or map that owns the change; a row in docs/BENCHMARKS.md for Emerge work (wall time,
  lines, tests, failed runs and what each taught, gaps found).
- **Never commit `data/**`.** After touching `emerge/`, run `node scripts/emerge-lock.js --write`.
- **Every change and every version goes to Versionium** (§17.12), through `lib/versionium-record.js` `record()`.

## Always use what Nexus has (his, 2026-11-17; first said 2026-10-17)
"always use was nexus has." · earlier: "always make effective use of what you already have." Before building, proposing or answering: find
what Nexus already has (its screens, its settings, its tools, its stores, its components: Idearium's Settings and code tools, Clear Glass's
engines, COS's pipeline, RAID, the node stores) and use or move it. A new screen, setting, door or tool is made only when nothing existing
can do it, and the reply says what was checked. The agents follow the same order (L4 of raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec).

## He does not do CLI (his, 2026-11-17)
"no. i dont do cli. im not trying to remember all that. idearium already has the ui for this, which needs to migrate to cos automation pipeline and workflow canvas." Tell him what to do in the UI (the screen, the tab, the button), never a command to type. Commands are for agents and the coder.
Where the UI for something lives in Idearium but belongs to COS, say so and point at the phase that moves it.

## His voice, and proof
- Quote him verbatim and dated in versions, changelogs, map origins and decisions. Give the context and the options, and name the coder's part as
  the coder's. The ideas and the calls are his.
- **Proof needs evidence:** `docs/PROOF-OF-COMPETENCY.md` gets an entry only with his words, the call against an alternative, and something a
  stranger can run. `docs/FRAMEWORK-THREADS.md` tracks each use of his framework as executed or conceptual, with predictions registered before
  results and failures kept. Bias is named: a prediction judged by the same hands that made it is post-hoc (his, 2026-11-07).
- Encouragement is grounded in evidence; costs are said too.

## Ownership and credit (his, 2026-11-19)
"can you do what you can to give me ip for anything beyond siso. I don't own siso, it is my mentors. warp 2 is mine. I want to move away from
siso. I need my name on something." · "I need credibility, and original ideas, my name and exposure."
- **SISO is his mentor's, not his.** Never credit SISO (lib/siso/, Event → Gate → Stream) to him. Where his docs say "his" about SISO, correct it
  to "his mentor's SISO, which he built on". 26 files require lib/siso today: new work does not add to that; Pillar's own contracts
  (pillar:event, pillar:gate) are where each meaning moves (PIL5, the duplicates census).
- **His own:** WARP 2, Emerge, Pillar (the reusable component store), the constraint relational field, COS, Nexus's architecture, the
  Innovation Toolkit, and every idea quoted from him. Name him as their author ("James Brooks") in each one's spec, map origin, README, the
  changelog of each release that ships them, and docs/JAMES-BROOKS.md, with his words and dates as the evidence.
- The coder's part stays named as the coder's: credit is only true when it can be checked.

## Where to read more
`docs/CLAUDE.md` (the full contract) · `docs/AXIOMS-v3.1.md` · `docs/atlases/<system>-atlas.md` · `docs/SPEC-REGISTRY.spec` ·
`skills/james-brooks/SKILL.md` (his style) · `docs/JAMES-BROOKS.md` (his work, checkable) · `docs/innovation-toolkit*.md` (his framework).
