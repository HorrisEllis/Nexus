# NEXUS: James Brooks's project. The procedure, the map, the index.

James, 2026-12-18: "no unddeeded repition. always use my framework before each build to reduce tokens and repitition" · "we need a new claude.md with a proceedure." ·
"create a new ledger for today or update the current one if it exists." · "then we have instructrutions for mapping nexus and a index."
The file before this one, whole, with his words and dates: `docs/_archive/CLAUDE.root.before-2026-12-18.md`. Every rule: `docs/CLAUDE.md`. Open only the part you need.

## 0. THE GOLDEN RULE: above every other rule, held at all costs
James, 2026-12-20: "hold on to this all costs if nothing else. make it a a deterministic axiom. golden rule." · "Log everything, in the ledger before
acting. plan each step and change through it. then show me evidence for any claim. link files, logic and reasoning. i need this building entire projects,"
1. **The ledger before any act.** Before any change, build, move, delete, install or message: an entry in today's ledger saying what, why, the plan step by step, and what will prove it. No entry, no act.
2. **Plan each step, change through the plan.** Each change is a step of the plan the entry wrote. A change outside it: a new entry first.
3. **Evidence for any claim.** Every claim to him links the file and line, the logic and the reasoning that show it. Not measured: said as not measured. A search cut short: said as cut short, never "all".
4. **Close it.** After the act: the entry closed with done, measured, broke, open.
It is deterministic: no judgement skips it, no hurry, no small change. It serves one end: Nexus building entire projects.

## 1. The procedure, every session
1. **Today's ledger.** `docs/ledger/<date>.ledger.eg`: add to it if it exists, else make it. Read the newest one, then only what its last `read_next` names. (Before 2026-12-18: `docs/SESSION-LEDGER.jsonl`.)
2. **Place his words.** What he says is a request. Find where it already lives in Nexus (section 3). If it maps nowhere or reads two ways, ask him, with the readings side by side. Never guess.
3. **His framework, before any build** (section 2). Before each spec, then every gap through the lenses. Most builds shrink or vanish here.
4. **Spec.** An addendum in the spec or map that owns the change, his words first, before any code.
   Then the ledger, **before building**: what is about to be built, why, and what will prove it. "we need you to hold the ledger and update before building anything."
5. **Build** the smallest piece that can be proven, in what exists. Deepest cause first. Keep a copy of what you change.
6. **Prove it where he sees it.** Work shows on his canvas while it happens. "if the ui doesn't show it. you doing it wrong". On his screen, with real data, measured. Say what failed, in the same breath.
7. **Close.** Add an entry to today's ledger: his words, done, measured, broke, open, read_next. It is also the change log: each update and iteration, to the letter. Commit only when he asks, never `data/**`.

## 2. His framework, before each build
Answer each in one line, in the spec. Stop at the first that ends the work.
1. **End state:** what is true, on his screen, when this is done?
2. **Have:** what is already here that does it, or most of it? If it exists: use it, move it or fix it. Stop.
3. **Gap:** what is missing, and which kind: context, map, knowledge, understanding, constraint, capability?
4. **Before the cause:** pre-requisites → cause → event → effects. Which one is really broken?
5. **Downstream:** what changes after it? Nothing: do not do it.
6. **Slope:** the most improvement for the least change.
7. **Smallest piece**, down to bedrock. Then attack it: what would make this wrong?
When he explains how he reasons, his words are added to `reasoning.framework.eg` as a question, dated.
His questions as files: `raid/pipeline/frameworks/` (`decompose`, `reasoning`, `end-state`, `run`). Lenses, for gaps: `raid/pipeline/lenses/`. All of it: `docs/innovation-toolkit*.md`, `docs/cocreation.spec`.

## 3. Mapping Nexus
- **The map is the core.** Each layer, system and component is a core grown from a seed. A spec says its own core only, in the core's own file tree; an empty slot is a piece not mapped yet.
  The shape: `emerge/emerge/spec/core.spec.eg` (CA14 the tree, CJ a core for each layer).
- **One piece at a time, down to bedrock.** For each: its part of the end state, what it needs, what it gives, what is beside it. Its relations are steps of a workflow he can change on the canvas.
- **From the code and the running screen,** never from a README or an old map. A map older than the code is a claim to check.
- **Update only when downstream changes.** Map and terrain change each other then, and not otherwise.
- **Order:** the Repos screen in Idearium working (PL26) → the core for each layer, the word counter's two pieces first → the rest, by slope.

## 4. The index
| What | Where | Its core |
|---|---|---|
| Emerge, the language; every core's shape | `emerge/emerge/spec/` | `emerge/emerge.eg` |
| RAID: reasoning, routing, contracts | `raid/spec/` | `raid/raid.eg` |
| The pipeline: idea to built | `docs/2026-11-08-pipeline-canvas-phasemap.spec` | `raid/pipeline/run.eg`, `raid/pipeline/frameworks/run.framework` |
| Idearium, the pipeline's screen, :4800 | `raid/pipeline/idearium/spec/` | `raid/pipeline/idearium/` (Repos: `repo/`, `ui/js/`) |
| The canvas and its automation | the same pipeline map | `raid/canvas/canvas.eg` |
| Inference and the models; em | `inference/spec/`, `docs/2026-12-17-the-field-and-em-phasemap.spec` | `inference/inference.eg`, `inference/models/em/em.eg` |
| COS: supervises every system, :7799 | `cos/spec/` | `cos/cos.eg` |
| Cortex · Guardian · Diagnostic · Intelligence · Versionium · Clear Glass · Pillar | `<system>/spec/` | `<system>/<system>.eg` |
| The list of systems | | `lib/nexus-self/systems.js` |
| Every spec · every map | `docs/SPEC-REGISTRY.spec` · `docs/*-phasemap.spec` | |
| The architecture | `docs/architecture-spec/architecture-spec.spec`, ADDENDUM 2026-12-10 | |
| Evidence and his name on it | `docs/PROOF-OF-COMPETENCY.md`, `docs/FRAMEWORK-THREADS.md`, `docs/JAMES-BROOKS.md` | |
| Axioms: Part IV, Group 5C | `docs/AXIOMS-v3.1.md` | |
Retired: orchestrator, loom, architect, copilot, ollama-bridge (:3749). Anything that names them is old. Search inside one folder; a search over all of Nexus is slow on his disk.

## 5. Law
- **His ideas go to Idearium, the coder's never do** (`raid/pipeline/idearium/ideas.eg`, exact words; "All my ideas should be saved to idearium none of yours ever").
- **His words are kept verbatim and dated.** The ideas and the calls are his; the coder's part is named as the coder's. Emerge, Pillar, WARP 2, COS, the constraint relational field, the toolkit
  and Nexus's architecture are James Brooks's. SISO is his mentor's. Say so when anything rests on a borrowed standard.
- **The newer word wins** over the older. What he built or decided is never thrown away: moved, kept, said.
- **Emerge only.** No new JavaScript, no new `.md`, no hardcoded values. One unit, one file. Never name a system, tool or primitive for him; never build a second road beside one that exists.
- **Each system is sovereign:** its own data, its own folder, its own registry. Shared parts live in `lib/` or Pillar.
- **AI fills gaps only.** Mapping is deterministic. Models are asked through COS (`raid/pipeline/wake.eg`), the smallest first.
- **Nothing lives only in memory.** Every step is a file, and work resumes from it. A step passes on what it gave, never on having run.
- **He does not do CLI.** Say what to click. Short, plain, honest; never claim what was not measured.
- After touching `emerge/`: the same change in the Emerge project the same day, then `node scripts/emerge-lock.js --write`. One RAID build at a time (about 10 GB).
- A release: a line in `lib/version.js` opening with his words, a changelog, an addendum, Versionium. How: `docs/CLAUDE.md`.
