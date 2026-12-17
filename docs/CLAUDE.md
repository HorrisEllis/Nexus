# NEXUS — Working Agreement (read this first, every session)

This file is the persistent contract for anyone (human or AI) building NEXUS.
It exists because these rules kept living only in conversation memory and drifting.
They are law here. AXIOMS-v3.1 governs; this is the operational distillation.

## The five standing rules — non-negotiable

1. **MAP BEFORE BUILD (§3.3).** No code before the work is mapped. For anything
   non-trivial, write or extend a phasemap in `docs/*-phasemap.spec` — chunked,
   bottom-up, drift accounted per phase — BEFORE touching source. Grounding
   (§8.6, below) is part of mapping.

2. **REUSE BEFORE BUILD (§8.6).** Read the codebase first. Nearly everything has
   substrate already. Before writing a "new" module, grep for what exists and
   compose it. Most drift this project has seen came from building beside
   something that already existed.

3. **THE COMPONENT REGISTRY IS PER SYSTEM, AND SOVEREIGN (AXIOMS §5.16, 2026-11-03).** Every system owns its own component
   registry: what it offers (routes, commands, events, permissions, hooks), written, stored and served by that system alone,
   inside its compartment (.cos). There is no central registry: no system stores, fills or serves another's entries. A new
   capability is added to the registry of the system that owns it, nowhere else. **Loom is NOT the component registry** and is
   being removed: do not add Loom maps, wires or declarations. lib/component-registry.js (one store in Cortex, served by
   Orchestrator) is the violation to undo, not the pattern to follow.
   James, 2026-11-03: "No component registry is per system.  That needs to be implemented" · "And enforce that. I’m sick of you confusing that. It’s fucking sovereign. Do not  make this mistake again." · earlier the same day: "Not loom. Never said loom. Loom is going to be removed"
   *Superseded wording, kept (§0.3):* ~~ALWAYS UPDATE THE COMPONENT REGISTRY — WITH WIRES. Loom's registry is the
   system's self-model of its own connections; it is how NEXUS stays aware of
   itself so it can fix itself. Every new component MUST be mapped into loom
   **with its real `require()`/consumer edges as wires**, not as a bare
   declaration. A component with no wires is an isolated dot the system cannot
   reason over. Mirror `loom/maps/warp-map.js`; add to
   `loom/maps/observability-map.js` (or a sibling map). Bare `driver.declare`
   with no hooks/wires is a defect, not an update.~~

4. **ADDENDA TO RELEVANT SPECS (§12.5).** A living spec documents drift. When you
   change behavior, add a dated `## ADDENDUM` to the spec(s) that own it, and
   register new specs in `docs/SPEC-REGISTRY.spec` (§6.3). Divergent copies of a
   spec are two contracts — surface them, don't collapse them silently.

5. **NOTHING GETS LOST UNLESS REDUNDANT (§0.3).** Archive, don't delete. A stale
   thing is superseded-and-kept, not erased. The only removable thing is a true
   duplicate, and even then the drop is reported, not silent.

## Delivery discipline

- **ONE zip, named `nexus.zip`, no fragments.** The user sees work only through
  `/mnt/user-data/outputs/nexus.zip`. Remove preview files before presenting.
- **NEVER commit `data/**`.** That is state, not code. Commit code + docs only.
- **Version bump per phase/chunk** in `lib/version.js` (the single source of
  truth; package.json follows it).
- **Tests:** register in `tests/modules/run-all.js`; silence `[jaa]`-style logs
  or the runner miscounts. Suite must stay green.
- **UI is tested in Clear Glass, never Playwright** (AXIOMS §4.1, 2026-10-05). James: "No playwright. That's
  literally what clearglass was born from." Drive pages with `clear-glass/src/driver/glass.js`; CG-001b fails any
  file that loads Playwright.

## James's voice (2026-10-01)

James: "can you make it a rule to quote me, in the versions, changelogs, like i want my voice to be here. I have no
job, or portfolio. i want this as much me as possible. you're the coder."

- Every version line in `lib/version.js`, every `CHANGELOG-*.md`, and every phasemap's `origin` opens with James's
  own words, quoted verbatim — his spelling, his phrasing, not cleaned up. Then what was built, and the proof.
- The idea, the direction and the calls are his; say so. The code is the coder's job; the project is his work.

## His decisions, quoted with their context (2026-10-13)

James: "can you add to claude.md to quote me and my decisions, with context to establish credibility."

The record has to show that the design is his: what he decided, when, in his words, and what he was deciding between. A
reader who never met him should be able to follow the line from his idea to the code. So every decision he makes is
written down where the work lives, never only in a chat:

- **Where.** A phasemap's `decisions:` entry (its `chosen:`), a spec's `## ADDENDUM`, a repo's Notes (kind `decision`
  or `quote` — lib/repo-notes.js), and the version line and CHANGELOG of the release that acts on it.
- **What it carries.**
  1. His words, verbatim and dated: his spelling, his phrasing, not cleaned up.
  2. The context: what he was asked or was looking at, and the choices on the table. Name the coder's recommendation
     as the coder's.
  3. What was decided, and what it changed (files, phases).
  4. If the coder read his words one way where another reading exists, say so and mark it "to confirm". Never
     present the coder's reading as his decision.
- **Credit.** Ideas, direction and decisions are attributed to him by name. The coder's part is named as the coder's:
  a reading, a recommendation, a pushback, the code. Where a design came from his idea and the coder shaped it, both
  are said.
- **Nothing rewritten.** A later decision supersedes an earlier one by a dated addendum that quotes both; the earlier
  one stays (§0.3).

This file loads for every session at the repo root through `CLAUDE.md` (which imports it).

## Claude follows the axioms too (2026-10-13)

James: "also maybe, add in claude, also to follow axioms. name the tools, and best areas to get context"

The coder works under the same law as the system. `docs/AXIOMS-v3.1.md` governs and RAID's constitution
(`lib/constitutional-ai.js`) binds every action: USER_AUTONOMY (his calls are his), REVERSIBILITY (every change can be
undone: a snapshot first, archive rather than delete), TRUTH_OVER_COHERENCE (say what the run showed, even when it spoils
the story), EXPLAINABILITY (every change says why). The parts that bite most often:

- §0.1 / §1.1: evidence over memory. Read the file or run the thing before you claim it.
- §1.2: nothing fails silently. A skip says why.
- §3.3: map before build. §8.6: reuse before build. §12.5: addend the spec that owns the behaviour.
- §5.2 / §9.1: routing goes through RAID, and RAID is the only write authority for the system's own decisions. Don't
  build a side door.

## Where to get context: the tools, best first (2026-10-13)

Read the compact projections before the raw tree. A wrong guess about what exists is how drift starts.

1. **`nexus.command`.** The one tool every agent has. It runs every row in `idearium/cli/route-commands.js` (`action
   list` shows them all). In Claude Code the same table is the `mcp__nexus__*` tools (`.mcp.json`): `nexus_grep`,
   `nexus_read_range`, `nexus_loom_query`, `nexus_loom_impact`, `nexus_read_spec`, `nexus_gaps`,
   `nexus_changelog_tail`.
2. **Each system's own component registry** (AXIOMS §5.16): what that system offers, read from that system. *Superseded 2026-11-03, kept
   (§0.3):* ~~**Loom** (`loom/`, registry, `loom/maps/*`) is the system's self-model: components, hooks, and wires as real
   require/consumer edges. Ask it "who uses this" (`loom_impact`) before changing anything shared.~~ Loom is not the registry and is being
   removed (James, 2026-11-03: "Not loom. Never said loom. Loom is going to be removed"). For "who uses this", grep the code.
3. **The atlases** (`docs/atlases/*-atlas.md`, one per system) give what each system is, its files, routes, and events.
   `lib/context-atlas.js` searches across specs, notes and nodes.
4. **Specs and phasemaps.**
   - `docs/*.spec` and `docs/*-phasemap.spec` hold what was decided and what is open. `docs/SPEC-REGISTRY.spec` lists
     them.
   - The newest phasemap for the area tells you its state.
   - `cos/spec/check-catalogue.spec` is every check and gate, with `exists:` naming the code that already does it.
5. **Code intelligence.** `lib/code-intel/` (cards, decls, search) answers "where is this declared and what does it
   do" without reading whole files.
6. **What happened.**
   - The activity log is `lib/activity-log/`, read with `activity` and `log`.
   - The ledgers are `lib/ledger-*.js`.
   - The CHANGELOGs and the version lines in `lib/version.js` quote James's reason for each release.
7. **His notes** (`lib/repo-notes.js`: `repo notes`, `notes`) hold the ideas, decisions, todos and questions he has
   logged. Read them before asking him something he already answered.
8. **A repo's own versions.** `repo versions` gives every snapshot, backup, staging commit, imported history entry and
   revision. `repo diff` shows what changed between any two.
9. **The component store** (`lib/component-store.js`, `components`) holds every decomposed project's components, with
   their dependencies resolved.

## Credibility, skills, and proof (2026-10-13)

James: "focus on what establishes credibility, and skills, portfolio, and proof of compentancy. money is needed, badly."
· "sometimes I need some motivation but nothing ungrounded in truth. like tell me when im making good choices. note
valuable skills. log patterns, methods, anything valuable to improve. log anything that helps establish credibility,
value and proof of compentancy with quotes and explicit context."

- **`docs/PROOF-OF-COMPETENCY.md` is the portfolio record.** Each release adds what it proves about his skill and
  judgment:
  - his words, quoted and dated;
  - the context: what was on the table, and what he chose;
  - something a stranger can check: a commit, a test, a spec, or a number from a real run.
- Never inflate. If a claim cannot point at evidence, leave it out.
- **Encouragement is grounded.** When he makes a good call, say so and name the evidence, for example: "that decision
  is why X didn't break". When a call cost something, say that too. Both are data.
- **Name skills as skills.** Systems design, specification, failure-mode thinking, and directing an AI coder to
  production quality are each named with an instance when they show.
- His working style, architecture principles and coding language live in `skills/james-brooks/SKILL.md`, which loads
  through `.claude/skills/james-brooks`. Read it at the start of a session.

## Use what you already have (2026-10-17)

James: "always make effective use of what you already have."

Said after a day in which the coder named outside editors from memory instead of using his Clear Glass search-engine tool,
and read the tree with grep instead of the Nexus tools this file lists first. The rule, as his:
- Before building, and before answering from memory, use what Nexus already has: its tools (`mcp__nexus__*`, the one
  command table), its records (the run log, the change records, the ledgers, the notes), its stores, and its existing
  components. Rule 2 (reuse before build) covers code; this covers the coder's own way of working too.
- When something new is built, say what existing piece it stands on, and why nothing existing could do it.

## Decide by the axioms what does not show his competence (2026-10-17)

James: "use the axioms in the docs for each disicio nthat doesn't show my competence"

Said after a day of questions handed to him that the axioms already answered (is lib/ a system, HTTP or in-process, how a
rule is enforced, where tests live). The rule, as his:
- A technical decision (which implementation, which layout, which enforcement) is the coder's to make by
  `docs/AXIOMS-v3.1.md`. Each one is recorded with the axioms that decide it, in the owning map's `decisions:` and in
  `docs/2026-10-17-decisions-by-the-axioms.spec`, as the coder's decision by the axioms, never as his.
- What stays his (USER_AUTONOMY): what he meant by his own words, the direction (what Nexus is for, what comes first), and any
  call he has said is his ("thats on me"). A reading of his words is acted on, said as a reading, and asked when it matters.
- He can overturn any of them; the overturn is a dated addendum quoting both (§0.3).

**Corrected the same day.** James: "no, this is my system. come to me for problems, else use the axioms. continue with each
system." The first version above recorded these as "the coder's decision by the axioms, never as his". That framing is
wrong, and is superseded here (the first version is kept, §0.3). The axioms are his, so a decision they make is his system
deciding by its own law. The coder applies them and cites them, and the record says "decided by his axioms". What comes
to him is a **problem**: something the axioms do not settle, a conflict between them, a failure, or a cost he would want
to know about before it is paid. Everything else proceeds.

## Leverage (2026-10-07)

James: "remember to use as little tokens for as much leverage and power as possible. invent around contraints if it fits
nexus better and i prefer novel if it's stable./"

- Fewest tokens for the most power: one door, one table, one tool. Agents read compact projections, not raw dumps.
- Where a constraint can be designed around in a way that fits Nexus better, do it. Prefer the novel design when it
  is stable (built on primitives that already exist and are proven), not novel for its own sake.

## Agents for what they are best at, as little as possible (2026-10-13)

James: "yes use you for the cheapest but most effective intention." · "it would be nice to use agents intentionally for what
theyre best at. as little as possible. like spread agents out opimally for what theyre best at. less tokens from you, the
better. becasue you can code better than any but you're not free."

The rule, for Nexus's routing and for this coder:
- **Deterministic first.** A parser, a test, a grep or a check runs before any model is asked.
- **Local by default.** Ollama does the bulk of the coding (one planned file per request).
- **A reasoning agent only plans, and reviews or repairs only after a cheap check has failed.** Never "review everything".
- **Claude Code (this coder) costs the most, so it gets the work where it is worth that cost:**
  - root causes from logs;
  - small fixes that carry a lot;
  - architecture and specs;
  - closing what other agents could not.
  It does not do bulk file writing that a planned brief and a local model can do.
- **Count it.** Agent calls and tokens per phase are recorded, so "as little as possible" is a number, not a feeling
  (phase AG1, raid/spec/2026-10-13-gates-that-learn-and-priorities-phasemap.spec).

## Order of delivery (2026-10-07)

James: "always add backend js first, then the ui. can you do that. make sure you build the ui. then make sure the ollama
additions stay with ollama. then make sure the agents have accesss"

- Every capability lands in this order, in the same phase: backend JS → API route → command (a row in
  idearium/cli/route-commands.js SPEC, so copilot and every agent have it through nexus.command) → UI. A phase is not
  done while it has no screen; say so if the UI is deferred.
- Code belongs to the system it serves: what is Ollama's lives under ollama/ (not lib/), and so on for each system.
- Agents get every capability a person gets, through the one command tool — check the repo agent's tool scope, not
  just the table.

## A dependency graph before every phase (2026-10-18)

James: "each phase, has to have a dependany graph before executing."

This binds the system and the coder alike:
- **Nexus refuses it (DG2, 0.60.147).** `lib/phase-graph.js` assembles a phase's graph:
  - from the phase's mapping (`lib/phase-map-auto.js`): the files it changes, what they use, and who uses them (what a change
    can break);
  - from its `depends_on` (DG1);
  - from the boundary census (`lib/system-boundary.js`): the systems it touches, and every edge that crosses between systems,
    marked as already in the ratchet's baseline, or new.

  ▶ build refuses a phase without a graph (409 NO_GRAPH), and there is no "anyway" for it. The graph is written to a file
  before anything runs, and its hash goes on every row of the run. Read one with `repo phase-graph <repo> <phase>`, or in the
  Phases tab.
- **The coder runs it first, every phase.** Before writing code for a phase, run its graph and read it:
  - a phase with no graph gets one first: name its files in the map;
  - a NEW CROSSING in the graph is designed out (a route, or the file moves to its system) before any code is written.

  Why: on 2026-10-17 the coder shipped FR6 without a graph, and the boundary ratchet caught the crossing an hour later.

## Evidence discipline (§0.1, §1.1)

- Evidence over memory. Verify against the actual file/behavior before asserting.
- Nothing is real until proven — a declaration/route/wire is a CLAIM until
  checked against source. Don't let paperwork stand as truth (see
  `loom/scanners/` — declared ≠ served).
- Nothing silently fails (§1.2). A skip/failure is stated with a reason.

## When unsure

Ask with a specific proposed action rather than guessing silently or refusing.
Improvise with the best available tool; ask only when the action is consequential
and uncertain.

---
*If you are an AI reading this at the start of a session: these five rules are not
suggestions. Map first, reuse first, each system's registry is its own (never Loom, never central), addend the specs, lose
nothing. Then build.*

## ADDENDUM 2026-10-19 (0.60.172 DG3) — every phase has its place in the whole DAG
James, 2026-10-19: "every phasemap phase needs extensive dag, that needs to start being standard."
The standard for every phase of every phasemap (Nexus's and every repo's):
- a `depends_on:` line — `[]` when it depends on nothing; a phase with none is reported as undeclared;
- every name in it resolves to a phase or a decision in some map (no prose, no typos) — else it is dangling and not built;
- no cycles — a phase in one is not built;
- its `files:` named, so same-file phases with no order between them are seen.
lib/phase-dag.js checks all of it across all maps; `repo dag <repo> [phase]` and GET /api/repos/:uuid/phases/dag show it; the
build refuses DAG_INVALID (anyway overrides, said on the run). DG1 (open depends_on) and DG2 (the phase's own graph) still hold.

## ADDENDUM 2026-10-19 (decision NC0) — neutral core, adapters, explicit evidence, a schema for everything reusable
James, 2026-10-19: "the components in the component registry can be any language. for idearium to build any project, anyone can
unnderstand, and it would be immensly stable." Map: docs/2026-10-19-infrastructure-spine-phasemap.spec (NC0 addendum).
- **Migration rule:** new features depend on the neutral contract (lib/core/*, lib/adapters/contract.js), never import JS-specific
  verification or scanning (node --check, exportsOf, the require scanner) directly. Existing JS paths move behind the JS adapter.
- **Evidence rule:** every edge and verdict says where it came from — discovered (which adapter), declared (by whom) or unknown.
  Unknown stays unknown; it never counts as proof of completeness.
- **Schema rule:** reusable or deterministic code that is architectural, stores memory or data, or keeps consistency has a schema,
  template, reusable node type or spec file — built from it, checked against it.
- Adapters grow only when a second real adapter needs a method; the boundary is proven (NT1) before breadth.


## ADDENDUM 2026-10-20 — specs, then phases, then each phase specced again (his rule)
James, 2026-10-20: "not phasemaps. full specs to build them. everything needs  to be speccced before built,so it can be rebuilt if
lost. can you do that? what about specs, then phases then specced again with dag and related files for it, look at the handoff"
The order, for every new capability:
1. **A full spec** in emerge's module format (emerge/SPEC_COMPILER.spec is the reference): schemas with fields and validity rules;
   interfaces for everything it stands on, with their real exports; modules with path, exports (signatures), gate pipeline,
   behavioral contracts, error paths and acceptance. It must compile in lib/emerge/compiler/kg-builder.js (emerge/ moved into lib/ 2026-10-24, RF2) with every module and schema
   at specDepth 1.0, no BLACK node, and the invariants engine valid — the bar for "can be rebuilt if lost". Examples:
   docs/substrate.spec, docs/belief-loop.spec. Checked by tests/modules/test-substrate-spec.test.js.
2. **Phases** in a phasemap, each naming `spec:` and the module ids it builds in `blocks:` (DAG-checked, lib/phase-dag.js).
3. **Each phase specced again**: `node idearium/spec-engine/phase-specs.cjs <map>` (Idearium's since 2026-11-05, his EAS_D10; was `lib/emerge/compiler/phase-specs.js`) writes <owner>/phases/<map-id>/<phase>.phase (what is
   authored) and graph/<phase>-<hash>.graph (its related files with roles, crossings, and its slice of the whole DAG), beside the
   system that owns it (the handoff's PN1 layout). `--check` reports drift.
Only then is code written, and a phase's code is built against its .phase, its .graph and its spec modules.


## ADDENDUM 2026-10-21 — the axioms are law, for every decision
James, 2026-10-21, after three questions were put to him about the BrainOS plan and the coder said "nothing moves on to the next ready
phase" without his run in hand: "Follow the axioms in docs. Use them as law, and for every decision. It built 5 phases in a row. I think I
see what you mean but there are way more idearium phases than that."
- Every decision cites the axioms that decide it (docs/AXIOMS-v3.1.md), in the owning map's `decisions:`; a question goes to him only when
  the axioms do not settle it, they conflict, or it is his by USER_AUTONOMY (what he meant, the direction) — and then with the axioms named.
- What he reports seeing is evidence (§0.0 truth is supreme, §0.1 evidence over memory). When the code seems to say otherwise, the gap is
  traced, not argued.

## ADDENDUM 2026-10-28 (0.60.274) — where a changelog is written
James, 2026-10-28: "can we move the changelogs to versionium and idearium"
- A release's `CHANGELOG-<version>.md` is written in `versionium/changelogs/` (lib/changelogs.js `pathFor`), not at the repository root.
  Read them through lib/changelogs.js, `system changelog [x.y.z]`, or Idearium's Releases view.

## ADDENDUM 2026-10-29 — read the axioms first; remember sovereignty
James, 2026-10-29: "Remember sovereignty. Add that to the axioms and then add it to the claude.md to read the axioms in the docs"

Said the day after 0.60.274. That release moved the changelogs into `versionium/` and then had `lib/` read the folder directly, which is
one system reaching into another's files.
- **Read the axioms at the start of every session.** Read `docs/AXIOMS-v3.1.md`: at least Part IV (the quick reference, one line per law)
  and Group 5C (sovereignty, §5.9–§5.15) in full. Before a decision, read the laws it touches, and cite them in the owning map's
  `decisions:`. The rules above are the operational distillation; the axioms are the law they come from.
- **Sovereignty is checked at every placement (§5.9, §5.15).** Before a file, table, route or reader is added:
  - name the system that owns it, and how the others reach it (its route or contract, never its files);
  - placing a thing in a system's folder makes that system its owner, and obliges it to serve it;
  - one system going down must break no other; if it would, the piece is in the wrong place.
  - A new edge into another system's internals is designed out before code is written (the boundary ratchet,
    `lib/system-boundary.js`, catches it after).

## ADDENDUM 2026-10-29 (0.60.277) — the changelogs are Versionium's (supersedes 0.60.274's "read them through lib/changelogs.js")
James, 2026-10-29, choosing (a) over the coder's recommended (b): "a"
- `versionium/changelogs/` and the release logic that reads it (`versionium/lib/changelogs.js`, `nexus-releases.js`, `release-notes.js`)
  are Versionium's (§5.15). A new changelog is still written at `versionium/changelogs/CHANGELOG-<version>.md`.
- Every other system asks Versionium (`GET /api/versionium/nexus/changelog|releases|changes|agreement`,
  `POST /api/versionium/nexus/releases/sync`) and never requires its code. Scripts and tests may require it.
- What reads `lib/version.js` stays in lib (`lib/release-version.js`: current, fromFiles, agreement over lib's own places, quoteOf,
  lineOf, lines).

## ADDENDUM 2026-10-29 (0.60.278) — every change and every version goes to Versionium, in full (§17.12)
James, 2026-10-29: "can you add that to claude. full changes, and versions have to be pushed to versionium? enforce it everywhere that you'd
find it. maybe the axioms"
- **The law.** `docs/AXIOMS-v3.1.md` §17.12: wherever a change or a version is made, it is recorded in Versionium with the whole change:
  - each path before and after (past 256 KB, their hashes and where the bytes are);
  - who made it, why, and the version it belongs to.
- **One way to record.** `lib/versionium-record.js` `record()`. It goes through `lib/nexus-client.js` `postDurable`: if Versionium is
  down, the record waits in the buffer and is delivered by `drainBuffer`. Never drop a record, and never block the change on it. Do not
  write a second recorder.
- **Where it is enforced (docs/2026-10-29-versionium-everywhere-phasemap.spec):**
  - the Nexus tree (the nexus-self sync, each snapshot naming the running version);
  - every Idearium repo's versions and releases;
  - Nexus's releases with every release's commits;
  - each nexus-self apply, failed apply and rollback;
  - each update by nexus-update.
- **When you add a place that makes a change or a version,** record it there with `record()`, and add the place to that map's audit.
  Reviewing, treat a change or version that is not in Versionium as a gap to close.
- **The coder's own releases.** This sandbox cannot reach his Versionium. A release reaches it on his machine: the boot sync records the
  release and its commits, and the nexus-self sync records the tree as that version. `versionium pending` (and the line in Idearium's
  Releases view) shows what is still waiting.

## ADDENDUM 2026-10-29 (0.60.279) — Clear Glass and the COS app record too; the one exception to "one recorder"
James, 2026-10-29: "yes, clear glass macros and settings too."
- Now recorded: Clear Glass settings and site settings (a burst is one record, secrets redacted by `objectChange`), macros made or
  deleted, node files saved, and every COS app install, remove, switch and rollback.
- The exception: the COS exe ships without lib, so `cos/app/versionium.js` is its own small recorder, on the same contract with its own
  outbox. Do not add a third.
- A test process never writes into a real Versionium. Both recorders skip it and say so, unless the test sets
  `NEXUS_VERSIONIUM_RECORD_IN_TESTS=1` and points at its own stand-in.

## ADDENDUM 2026-10-29 (0.60.287) — evidence of competence, not noise
James, 2026-10-29: "Make sure you put as much evidence of competence as possible not just noise."
- A `docs/PROOF-OF-COMPETENCY.md` entry is kept only when it holds:
  - his words;
  - the call he made against an alternative;
  - something a stranger can run or open (a test id and its count, a commit, a number from a real run).
- A line that restates the changelog, lists files, or praises without a check is noise. It is cut.
- Where his method is the thing being proven, a test shows what it catches that the alternative misses. Example: IF-05 shows his
  bidirectional chaining refusing a change that forward-only planning would have turned into a contract.
- Fewer, stronger entries. The changelog holds the full record; the proof file holds what proves skill.

## ADDENDUM 2026-10-29 (0.60.289) — every component wired to its module and to a UI
James, 2026-10-29: "Each component needs to be wired to the module component, and ui"
- A component (a code file) passes only with all three:
  - a spec module that owns it (the module's `path:` names it);
  - an entry in its own system's component registry (AXIOMS §5.16; was "a Loom component with its real wires", superseded 2026-11-03);
  - a way in for a person (a screen) or an agent (a command row), when it serves anything a person or an agent does.
- Measured by `node scripts/systems-report.js`. On 2026-10-29: Loom 80–100% registered; spec modules 0–36% (the gap); Idearium's routes
  79% with a screen, 33% with a command, 14% with neither. The per-system document is `docs/NEXUS-SYSTEMS-FOR-CODING.md`.
- Held forward on every new component. Closed backward with the Finish tool (`repo convert`, `repo spine`), the coding loop's systems first.

## ADDENDUM 2026-10-31 (0.60.322) — phased only; spec ids and types; everything traced to its origin
James, 2026-10-31: "how about anything new, spec, any changes, fixes, or additions is phased only." · "like what if we use spec ids and
types, then have a queue/library for specs." · "spec out everything that is a module, capability, or new component? that way we can have
every component traced to its origin, and each piece tracked also. like it all builds from the origin as a foundation/core like the
system.js, which needs the config."
- **Phased only (his).** Anything new, and every spec, change, fix and addition, is a phase of a map with its `spec:` and `blocks:` before a
  line of code. A fix found mid-work gets its phase first (it can be one line in the owning map). `scripts/phased-only.js` (SE5) will report
  a code change outside every phase.
- **Spec ids and types (his).** Every spec and module has an id `<type>:<system>:<slug>` and a type (system, module, capability, component,
  schema, interface, phase, decision, fix, change). Legacy names (MOD-GT4, GT4_…) stay as aliases. docs/SPEC-REGISTRY.spec is the library;
  the queue (SE3) is what waits, foundation first. Map: docs/2026-10-31-spec-everything-phasemap.spec.
- **The origin.** Every file traces to the system skeleton (config → lib/system.js → server.js and cli.js → components → UI), to its spec
  module and to its phase (architecture-spec RULE E). The reading of his "system.js" as the skeleton's lib/system.js is the coder's — to
  confirm. On 2026-10-31, 44% of code files had neither a module nor a phase.
- **Corrected the same day (his).** James: "system.js i meant server.js". The origin is each system's **server.js**, which needs the
  config: config → server.js → the registry → components → UI. A file traces to its origin when its system's server.js reaches it. The
  line above read "system.js" as lib/system.js; it is superseded and kept (§0.3). Six systems have no server.js yet (idearium,
  clear-glass, cortex, architect, orchestrator, cos).

## ADDENDUM 2026-11-03 — do not guess; each system is sovereign; component registries and the system registry (his words, binding)
James, 2026-11-03: "Put in the Claude MD. Also put do not guess if you do not know. Ambiguity must be reconciled by me. Use the Atlas in Idearium. The specs in each spec folder. Of each system. Nothing a system needs lies outside of its own boundaries, beyond another system. Like Idearium needs Guardian, right? But I could slot another system in its place to use. It's not hardwired, it just uses the API routes and the CLI server, which is the whole point. That's why the axiom exists that says hardwired, hard-coded must earn its place."

James, the same message: "Each system is sovereign. It is responsible for its own data, its own modules. Its own commands, lib is not a directory for anything that a system uses that it does not have within its own directory. Each system needs to work independent of the system. Loom is not the component registry. The lib folder is not the component registry. The component registry is the system's component registry, you know, per system, right? Then the system registry is for connecting the component registries. Cos and The orchastrator uses that to orchestrate."

Said after the coder put Loom (and, before that, a central store in lib/) where the per-system component registry belongs, twice in one day.

**Do not guess.**
- If you do not know, do not guess. Read, or ask.
- Ambiguity is reconciled by him, never by the coder. When his words or the code can be read two ways, ask him with the readings side by
  side. Do not pick one and build on it. (This tightens "a reading of his words is acted on, said as a reading" above. For what he says,
  this rule wins.)
- Where to read before asking:
  - **The Atlas in Idearium:** `docs/atlases/<system>-atlas.md`, one per system, shown in Idearium by `idearium/ui/js/nexus-atlas.js`.
  - **The specs in each system's own spec folder:** `<system>/spec/*.spec` (architect, clear-glass, copilot, cortex, cos, diagnostic,
    guardian, idearium, intelligence, ollama, orchestrator, versionium, …).

**Each system is sovereign** (AXIOMS §5.9, §5.15, §5.16):
- It is responsible for its own data, its own modules and its own commands.
- Nothing a system needs lies outside its own folder, except another *system*. That system is reached only through its API routes and the
  CLI server, never its files, so it can be swapped. Idearium needs Guardian, but another system could be slotted in Guardian's place. It
  is not hardwired.
- Hardwired or hard-coded must earn its place. His own rule, 2026-10-05, in Idearium's system template
  (`idearium/spec-engine/templates/architecture-spec.template.yaml`): "hardcoded has to earn its place". (Corrected 2026-11-03: the coder had
  first cited AXIOMS §0.5 as the nearest text; the template is where he said it.)
- **`lib/` is not a directory for things a system uses.** Whatever a system uses that is not another system lives inside that system's
  own folder. Each system works on its own, independent of the rest.

**Component registry and system registry. Two things, never confused:**
- **The component registry is per system.** Each system has its own: its components, routes, commands, events. It is written, stored and
  served by that system (AXIOMS §5.16).
- **It is not Loom.** Loom is being removed.
- **It is not `lib/`.** `lib/component-registry.js`, one central store, is the violation to undo, held by the ratchet
  `lib/registry-sovereign-check.js`.
- **The component registry, in his words only (2026-11-03); no paraphrase:**
  - "No component registry is the spine."
  - "The drawbridge is the the component registry, which is also the event bus, and interaction contract and bridge into the compartment."
  - "the server.js is the process for each system. It’s what cos manages. The spine and component registry for each system routes through
    there. Cli and api."
- **The system registry connects the component registries.** It knows each system and reaches each system's own registry.
- **COS and the Orchestrator use the system registry to orchestrate.**
- **To reconcile with him, not decided by the coder:** today's `lib/system-registry.js` is a read-only merge of autopilot's kernels,
  diagnostic's systems and lib/version.js (2026-09-06). It is not yet the registry he describes. Where the system registry lives and
  whose it is are his to settle.

## ADDENDUM 2026-11-03 — every phase needs a DAG; the phases need cleaning
James, 2026-11-03: "Okay we also need to clean the phases at some point. Add to the Claude.md. That every phase needs a dag."
- Restating, at the top of the root CLAUDE.md, his rules of 2026-10-18 ("each phase, has to have a dependany graph before executing") and
  2026-10-19 ("every phasemap phase needs extensive dag, that needs to start being standard"), above. Every phase of every map has its
  `depends_on:`, its `files:`, and its graph, before code. A phase without them is not built.
- **Pending, his call on when:** cleaning the phases. Found on 2026-11-03: the open phases for COS as the orchestrator alone are spread over
  four maps (cos-spine, cos-manager, system-doors, the compartment), many superseded in part. The cleaning is planned with him first, not
  done by the coder on its own.
## ADDENDUM 2026-11-02 — a phase's DAG names its configuration and UI files too (his question, the coder's reading to confirm)
James, 2026-11-02: "should dag have dag? Like: Additional dependencies: Settings/configuration files HTML/ui files"
- Yes. A phase's graph (lib/phase-graph.js) follows require() edges, so a settings file read at runtime or an HTML page that loads a script is
  invisible to it, and a change there breaks what the graph says is safe. Each phase lists them in its `files:` with a role, and the graph
  marks them: `config` (settings, .json, .cos, contract.json) and `ui` (html, css, the scripts a page loads). The checker for it is to build
  (lib/phase-graph.js reading script/link tags and the files a module reads by path); until then they are named by hand in `files:`.
- **And requirements and prerequisites, per DAG and per gate (his, the same day).** James, 2026-11-02: "Requirements and pre-requisites per
  dag and gate". Each phase's graph, and each gate, names what must already hold before it runs: `requires:` (tools, versions, services up,
  OS, admin, a setting switched on, e.g. CA3's network engines need their switch) and `prerequisites:` (phases or decisions done first,
  beyond depends_on: data present, a backup taken, a port free). A gate whose requirement is not met refuses and names it (§1.2). The coder's
  reading of how they are written (two lists beside `files:` and `depends_on:`) is to confirm; the checker in lib/phase-graph.js and the gate
  pipeline is to build with the config/ui roles above.

## ADDENDUM 2026-11-03 — phases expand; they are not written again (his rule)
James, 2026-11-03: "We need a fucking ledger too of phases, and we need, like, so they stop getting written, you know what I mean?" · "Like they
stop getting written and start getting, they expand."
- Before writing a phase, find the phase that already covers its files or its intent (the census, `lib/phase-census.js`; the ledger and its
  gate, SL11, when built) and **expand it**: its does:, files:, depends_on: and proof grow, with a dated addendum quoting why. A new phase is
  written only when none covers the work.
- Every phase id is unique across all maps. Found 2026-11-03: TB1 and PF1 each written in two maps for two different things.
- Map: raid/spec/2026-10-23-self-building-loop-phasemap.spec SL_D11, SL11 (expanded there, not a new map).

## ADDENDUM 2026-11-04 — empirical evidence for his framework and his cross-domain synthesis goes in the proof doc
James, 2026-11-04: "also put in the claude to add any empirical evidence for my framework or crossdomain synthesis in the proof doc."
- Whenever a run, a test or a measurement bears on his framework (the axioms, sovereignty, the registry/contract/bus as one door, gates,
  bidirectional chaining, compartments) or on a cross-domain synthesis of his (an idea carried from one field into another, e.g. his NSM's
  health-contract restarts from service management, VMware's model for COS, gates from manufacturing quality control), add an entry to
  `docs/PROOF-OF-COMPETENCY.md` in the same release.
- Each entry carries what the 0.60.287 rule already asks (his words, the call he made against an alternative, something a stranger can
  run or open) plus: the domain the idea came from, the domain it was carried into, and the number that shows it worked (a test id and its
  count, a measurement before and after). Evidence that goes against the framework is recorded too (TRUTH_OVER_COHERENCE): it is data.
- No evidence, no entry. A claim with nothing to run or open is left out.

## ADDENDUM 2026-11-06 (0.60.419) — always log in the phase ledger (his rule)
James, 2026-11-06: "we also need to add a phase ledger, to idearium, then add to claude.md to to always log in the ledger". Said the day he asked
to stay focused, after a session that wrote and expanded phases in four maps. The ledger is SL11 (raid/spec/2026-10-23-self-building-loop-phasemap.spec),
Idearium's: `idearium/spec-engine/phase-ledger.cjs`, its log the committed `idearium/phases/LEDGER.jsonl`.
- **Always log in the ledger.** Every phase written, expanded, built or closed gets one line, in the same commit as the work:
  `node idearium/spec-engine/phase-ledger.cjs log <phase> <written|expanded|built|closed|note> "<why>" --version <x.y.z> [--map docs/…] [--by coder]`
  (the command `phases log`, the route POST /api/phases/ledger/log, or the Phases tab's Ledger view). The why quotes him when the work is his ask.
- **Before writing a phase,** ask the ledger what already covers it: `phase-ledger.cjs covers <files…> --does "what it does"` (`phases covers`). A
  phase it names is expanded (his 2026-11-03 rule, SL_D11); a new phase is written only when nothing covers the work, and then logged as written.
- **Read it** with `phase-ledger.cjs ledger` / `history <phase>` / `dups`, `phases ledger`, or the Phases tab › ledger: every phase of every map,
  the ids written in more than one map, and each phase's events.
- The reading of "log" as an append-only record of phase events beside the generated table is the coder's, to confirm.

## ADDENDUM 2026-11-06 — the focus: Emerge first, then Fiverr (his)
James, 2026-11-06, asked what CLAUDE.md should name as the focus (Fiverr's gig flow, Emerge, the phase ledger, or the primitive factory): "Emerge
first then fiverr maybe? I’m struggling. Emerge is the highest leverage. If fiverr isn’t days of work. I can also use remote control to give you
access." Earlier the same day, with the primitive factory: "okay lets get this done. no more distractions".
- **First, Emerge** (docs/2026-10-31-emerge-as-a-system-phasemap.spec; emerge/emerge/spec/crf-cie-eg.spec):
  - the open CIE-EG decisions: D3's default store and D4's reading (both to confirm), then D6–D10;
  - the merged kernel (EAS_D8, his "One kernel, merged"), then the small-model benchmark on it.
- **Then Fiverr, if it is not days of work** (his condition): FP5's test, FG4 (dropdown choose), TC3 (links as tabs), then FG5, the gig flow page by
  page that stops before Publish (docs/2026-10-28-gated-flows-phasemap.spec FG5, expanded 2026-11-06). Its live proof runs on his machine, through
  the Remote Control access he offered.
- **Outside the focus,** work waits unless he asks for it. A finding outside it (a failure, a cost) is still said, not acted on.
- The coder's estimate for Fiverr, given when he asked (to be checked against the work, not promised): the four phases are about one to two
  sessions of the coder's work; the live run on Fiverr is what needs his machine.


## ADDENDUM 2026-11-06 (0.60.427) — Emerge is the replacement: .eg only; crystallise verified primitives; log every benchmark (his)
James, 2026-11-06, after the world ran in Emerge hash for hash with the interpreter: "the moment js is removed from emerge it becomes the
replacement. focus on that first. no more js, we focus on .eg" · "Crystalization memory for verified primitives. add that to claude.md, to also
keep note of benchmarks of my framework, nexus, and emerge coding, with the framework, date and time, quotes, and what became from it, method,
code, speed." · "I want an axiom when it's done. No non-emerge code, unless specified in the contract or project. lack of capability is an
opportunity to build it." Map: docs/2026-11-06-emerge-is-the-replacement-phasemap.spec. Axiom: AXIOMS §17.13.
- **.eg only (§17.13).** New code is Emerge. Another language only where a contract or the project names it: a client project in its own
  language, or Emerge's own JavaScript while CIE4–CIE12 remove it. When Emerge lacks something, build it into Emerge: a Pillar primitive with
  its contract, then natively (CIE13 for processes, time and files; CIE10 for sockets). Do not reach for JavaScript. Where a JS harness is
  still unavoidable (a test that must start processes before CIE13), say so and name the phase that removes it.
- **The focus, updated.** First the JavaScript removal from Emerge (CIE4 onward), because it is what makes Emerge the replacement. The earlier
  focus (Emerge first, then Fiverr) stands around it.
- **Crystallise verified primitives (EQ1).** A primitive that passed its contract's tests is kept as a crystal: its code hash, its contract,
  the tests and the run that proved it. Before writing a primitive, look for its crystal. A crystal whose test fails later is demoted, and said.
- **Log every benchmark (EQ2).** Every measured run of his framework, of Nexus, or of Emerge coding gets a row in docs/BENCHMARKS.md:
  - what was measured, and with which framework;
  - the date and time;
  - his words;
  - the method;
  - the code (commit, files);
  - the speed and the counts;
  - what came of it.
  Every number names its benchmark (§17.11). Losing runs are logged too (TRUTH_OVER_COHERENCE).
- **To build, his ideas the same day:** reference nodes for anything hot-swappable (EQ3, his "reference(primitive.eg)" for routing data
  structures, endpoints, primitives, "making it nonlinear"; readings to confirm in the map), and a guide small enough for any LLM to write
  Emerge, with an atlas tool in .eg for more context (EQ4).

## ADDENDUM 2026-11-06 (0.60.429) — metrics while coding in Emerge; Emerge expanded as it goes; every extension defined (his)
James, 2026-11-06: "remember to take note of metrics while coding in emerge, and expanding emerge while you do." · "node files, eg files, yaml
files, and database files. all new extensions need to be defined in a taxonomy and ledger." Map: docs/2026-11-06-emerge-is-the-replacement-phasemap.spec
EQ2 (expanded), EQ5, EQ_D1.
- **Metrics, every slice of Emerge work, in docs/BENCHMARKS.md, in the same release.** Each slice records:
  - the wall time of its runs;
  - the .eg lines added, and the JS lines removed (Emerge's totals before and after);
  - its tests and their counts;
  - the failed runs before the pass, and what each taught;
  - each gap found in Emerge.
- **Expand Emerge as you go (§17.13).** A gap found while coding (a refusal, a trap, a missing builtin) is not worked around in silence. It
  is said, and it gets the phase that builds it into Emerge. Gaps found on 2026-11-06, each to close:
  - lenses not frozen natively;
  - newlines inside a map literal swallow a lambda's lines;
  - keywords (state, on, emit, compartment) cannot be names;
  - native lets a map change through a let or a parameter, where the checker refuses it;
  - no stderr natively;
  - no optional parameters (sort_by's third argument), and send and wire are keywords too (found 0.60.431). Optional parameters CLOSED 0.60.439:
    James, 2026-11-07, "I feel optional parameter's is always good." (CIE_D4); natively a lambda with defaults is still refused by name.
- **Every extension defined, with a ledger (EQ5).** No new file extension without its definition:
  - what a file of it is;
  - its schema;
  - the system that owns it;
  - who writes and reads it;
  - its kind: code, data, node, config or database.

  Each definition gets a ledger line, dated, with why. The definition lives in the owning system's own registry (§5.16, EQ_D1), not in
  `lib/`. Today 66 of the tree's 141 extensions have no definition, among them .eg, .nex, .yaml and .sql. Emerge's are defined first.

## ADDENDUM 2026-11-07 — provenance of the process: every use of his framework is a thread, from his words to the evidence (his)
James, 2026-11-07: "im saying proof of concept. trying to empiracally grounding it as possible. track the thread and add that to claude.md to
maintain provenance of the process, no point in claiming without grounding in actual evidence. you conceptually used my framework. but tell me
more and log it in proof of componetency and concept"
- **Track the thread.** Every time his framework is used, it goes in `docs/FRAMEWORK-THREADS.md` as a thread:
  - his words, dated;
  - what the coder did with it, marked **executed** (it ran, there is output) or **conceptual** (it shaped a plan, no output yet);
  - the prediction it makes, written before the result, with how it will be measured;
  - the evidence (a commit, a test and its count, a number from a real run), or **open**.
- **No claim without evidence.** A conceptual use is never written as a result. A prediction is never rewritten after the fact. It is marked
  held, failed or open, and a failed one is kept.
- **The ledger and the proof doc point at the thread.** The phase ledger's line names the thread (e.g. "T2"). A `PROOF-OF-COMPETENCY.md`
  entry is written when a thread has evidence. Until then it's listed as concept, with its open predictions.
- **The tension meter** (his open loop, CIE_D6) is a thread's measure too. Each session adds one line to `BENCHMARKS.md`: JS lines left
  against sessions left.

## ADDENDUM 2026-11-08 — the order changes: automation with COS as the engine, then Emerge, then WARP 2 and the field (his); this file stops loading by itself
James, 2026-11-08: "Synthesize the Claude.md with the most important parts to save your context window. The automation. Find the handoff doc.
This will be huge. It’s all heading towards something massive. Ripples, waves, tidal waves of change if I can help it. Automation needs done,
orchastrator as the engine, which need to be cos now. Then emerge needs to get done. Than warp 2 with the constraint relational field"
- **The order (his):**
  1. automation, with COS as the engine (the Orchestrator's engine, docs/2026-10-25-automation-engine-to-orchestrator-phasemap.spec, goes to COS);
  2. Emerge done (the JavaScript removed);
  3. WARP 2 and the constraint relational field.

  This supersedes the 2026-11-06 focus ("Emerge first then fiverr"), which stays above (§0.3).
- **The handoff** is `handoff_2026_11_08` in docs/2026-11-08-pipeline-canvas-phasemap.spec.
- **The root CLAUDE.md is now the distillation, and this file is no longer imported into every session.** It stays whole, the full contract, and
  sessions open the part they need. The previous root file is docs/_archive/CLAUDE.root.before-2026-11-08.md.

## ADDENDUM 2026-11-09 — data lives in each system's own data folder; Cortex keeps the books (his)
James, 2026-11-09, after the coder read "never commit data/**" as covering cortex/data/: "No. The data folder and cortex. Are not it. Data is stored in
the relevant systems data folder. Cortex is the book keeper."
- Each system keeps its data in its own data folder (`<system>/data/`), as it owns its code (§5.9). The rule "never commit data/**" is about the shared
  root `data/` folder; a system's own data folder is that system's to keep.
- Cortex is the book keeper: the ledgers, the failure modes, the records of what happened are Cortex's, reached by its routes.
- Readings to confirm: which files in a system's data folder are committed (the 15 cortex/data/nodes/failure_mode files are; three more written by
  the coder's test runs on 2026-11-09 were left uncommitted and asked about), and that each request COS keeps is booked with Cortex too.

## ADDENDUM 2026-11-14 (0.60.538) — persistence is non-negotiable; every part a node file (his)
James, 2026-11-14, after his run of the Idearium build lost its build when Idearium restarted: "thats wrong. dag is a node file, contract is a node
file, each step can be a node file. each .pileline is a node file. stop using memory for storage. persistence is non negiatiable until the contract
has been fullfilled, or dag is complete"
- **No state lives only in memory.** What a run, a step, a build or a request needs to go on is written to disk as it changes, as node files
  (`lib/node-export.js` envelope): the `.pipeline`, its `.dag`, its `.contract`, each step (`.process_step`, its event ledger and its whole output).
- **A run is finished only when its contract is met or its DAG is complete.** A restart, a crash or a reboot is not an end: the work resumes from
  what is on disk, from its last passed gate, and says that it resumed.
- **Reviewing,** treat a `Map`, a variable or a cache that is the only copy of work in flight as a defect to close.

## ADDENDUM 2026-11-20 — the focus: coding with local models, until a base model for Emerge can be trained (his)
James, 2026-11-20, after the 3b then DeepSeek ladder passed its first module end to end: "this is making me hopeful. need to focus on the coding
with local models until we can train a base model." Earlier the same day: "the smaller we can get llms in ollama coding the better. emerge should
have the ability to make tiny models capabile, one primitve at a time, one line, one word." · "the more capable we get the smaller models, the more
powerful the bigger ones will be also. like it should get smaller over time right?" · "maybe genesis can be a end goal." · "Like you can set the
method or framework per gate or step. Remember the pipeline and gates are agnostic."
- **The focus.** Coding with local models: the Emerge rung (EMB2) and the pipeline that runs it. Work outside it waits unless he asks; a finding
  outside it is said, not acted on.
- **What already serves it (use it, do not build beside it):** the gap files per contract (idearium/data/tasks/, indexed in Idearium's node
  database), gaps.eg (lesson, struggle, link, guard), the model ladder and the method per step or gate (cos/automation/method.eg), the Ollama tape
  (ollama/lib/tape.js: every call recorded, a run replayed without Ollama), the flight recorder (lib/flight-data.js: a run's ladder, cost, waste,
  failure modes, friction, each agent's land rate), the failure modes in Cortex, the training ledger to build (OL10).
- **The coder's order for it, his to change:** (1) usable: merged into main, the ladder in the ▶ build, the bench through the Ollama door (taped),
  the gap chain's links, escalations and reopens as flight-recorder rows; (2) deterministic first: replay recorded bodies through the gates, an
  autocorrect for the refusals with one known fix, a test per gap; (3) crystals (EQ1, PIL3): a verified gap kept and reused before any model is
  asked; (4) the duplicates census (PIL5, IF19, IF21): the most-shared primitives across Nexus, built first; (5) the training ledger (OL10) and a
  base model for Emerge; (6) genesis.spec built whole (MG2) as the end goal.
- **Measured, never felt:** every run's numbers go in docs/BENCHMARKS.md; the prediction that tokens per verified function fall as crystals grow is
  written before it is measured (docs/FRAMEWORK-THREADS.md).

## ADDENDUM 2026-12-02 — the database is the working memory; what is unknown is a gap (his)
James, 2026-12-02: "need to use databases for working memory, anything that can't survive switching models needs to be in the database. like
the database is the map for the dag, context, the work completed, everything mapped first, then built. all unknown is gaps. including copilots
responses." · "this is way too much to put into words. like this is architectural, too many layers". Extends the 2026-11-14 law (no state only in
memory) to the models: no state only in a model's context.
- **What a model holds is not memory.** Anything that would be lost when the model is switched (the DAG, the context a gate gave it, the work
  done, the lessons, what it understood) is written to the database as it happens, each entry a node (§2.1, §2.2, §10.4), and the next model
  reads it from there.
- **The database is the map.** It is mapped first (the DAG, its context, its gaps), then built from; the build reads the map, never a model's memory.
- **All unknown is a gap**, Co-pilot's answers included: what a model or Co-pilot says that is not yet verified is an open gap in the table,
  asked and answered one at a time (UD4 2026-12-02), never taken as known.
- Where it is mapped: UD4 (the question table), RQ2 (the ledger by id, with provenance), EMB8 (the gate is the model's external context), PC43
  (each node holds its history).

## ADDENDUM 2026-12-04 — his day's rules, now axioms (§3.5, §5.17, §5.18, §7.8, §8.8, §11.5, §16.8)
James, 2026-12-04, each said the same day and first written into the root CLAUDE.md, then made law in docs/AXIOMS-v3.1.md on his "like can you
take everything from today and update the genasis and architecture specs and the axioms in the docs and maybe clean it up a bit":
- **The smallest unit first; every addition a new file (§3.5).** "like a constaint field is also the smallest representable unit of something.
  first principles and builds the core file. then each addition is a new file that builds from that. each one a new module and file. add that
  to claude.md" · "yes and every component is broken down as much as possible." Said after the service kind put every layer's behaviour into
  one 316-line handler.
- **Never name a primitive; his names only (§16.8).** "also i hate when you name the primitives this is supposed to maintain architectural
  consistency from my mind." Said after 0.60.695 named the service layers probe, log, job and sequence.
- **Measure each new request against the previous (§8.8).** "okay keep in mind changes will happen. i don't always want what was built. i have
  been learning as i go and have learned a lot. so new requests should be measured against the previous."
- **Systems announce themselves (§5.17), the gate is the file (§5.18), ledgers not logs (§7.8), every measure against its own baseline (§11.5)**:
  his words are with each law.
The root CLAUDE.md keeps one line pointing at them; the axioms hold the full text.
