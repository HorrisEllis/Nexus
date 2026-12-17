# AXIOMS v3.1
**James Brooks · System Design Laws**
*Immutable laws for every project, every system, every collaboration.*
*v3.1 — 2026-07-06. Adds Group 0 (Truth & Reality — five meta-laws that
generate most of Groups 1-16, replacing a longer list of derivable
statements per the "does this create a new invariant, or is it a
consequence of one?" test), Group 17 (Artifact Governance & Provenance),
and two build-discipline laws (§17.10, §17.11) extracted from WARP v1.4's
dispatch/verification design. v3.0 consolidated v1.0 + v2.0 and added
Group 5C, Group 15, Group 16, §3.4. v1.0-v3.0 are superseded — kept as
historical record, not edited further.*

> **§ADDENDUM 2026-09-25** — James: "patch it." Found via direct diff of
> every §-numbered law in Part I's body against Part IV's quick reference
> (not assumed): §8.3's quick-reference line had read "SISO and Jaa are
> load-order prerequisites" since this file's introduction (confirmed
> across every commit that has ever touched it), while the actual law
> body has always said "WARP and Jaa" — this file's own §5.4 (versions
> persist; drift between files is a bug, not an oversight) violated
> about itself. SISO is a real, separate, still-current concept (Group
> 14's SISO Coding Model — the event pipeline law) and was correctly
> left alone; only §8.3's load-order-prerequisite naming was stale.
> Also found and fixed in the same pass: §8.4 and §8.5 existed in the
> law body with no quick-reference line at all — silently unreachable
> from Part IV's index. §8.5's own title had a typo ("achitecture").
> Quick reference now has exactly one line per body law and one body law
> per quick-reference line, verified by script (100/100 matched both
> directions), not by eye.

> **§ADDENDUM 2026-10-05** — James: "No playwright. ClearGlass only." · "Yes. No
> playwright. That's literally what clearglass was born from." §4.1 read "UI is
> tested via Playwright." since v3.0; it now reads "UI is tested in Clear Glass
> (`clear-glass/src/driver/glass.js`), never Playwright." — the law caught up
> with the system: Clear Glass's driver was written to replace Playwright
> (0.39.263) and no test or probe has used Playwright since. Changed on his word
> only (docs/2026-10-05-cli-data-code-phasemap.spec HG7). Nothing else in this
> file changed.

> **§ADDENDUM 2026-10-29** — James: "Remember sovereignty. Add that to the axioms and then add it to the claude.md to read the axioms in
> the docs". §5.9 said every system is sovereign and no system reaches inside another; his own rules that sharpen it lived only in
> handoffs and chats, so they were forgotten in practice (0.60.274 moved the changelogs into versionium/ and then had lib/ read that
> folder directly). They are now law, as §5.15, built from what is on record: "rememeber each system is sovereign" (his words,
> 2026-10-25, docs/2026-10-25-automation-engine-sovereignty-graph.md) · the 2026-09-19 handoff's "Rule from James: each system is
> sovereign; if cortex going down breaks something, it gets moved" (recorded as his rule, not as a quote) · the 2026-09-23 handoff's
> sovereignty rule, the coder's wording of the architecture memory "each system owns writing/storing its own data": a node type's owner
> is the only writer and the canonical reader, and the others go through its API. One quick-reference
> line added for it. Nothing else in this file changed.

> **§ADDENDUM 2026-10-29 (b)** — James: "can you add that to claude. full changes, and versions have to be pushed to versionium? enforce it
> everywhere that you'd find it. maybe the axioms". Added §17.12 (Group 17, after §17.11): every change and every version is recorded in
> Versionium, in full; a record made while it is down waits in a durable buffer. The wording is the coder's, and "in full" is the coder's
> reading of "full changes" (each path before and after), to confirm. One quick-reference line added. Nothing else in this file changed.

> **§ADDENDUM 2026-11-06** — James: "I want an axiom when it's done. No non-emerge code, unless specified in the contract or project. lack of
> capability is an opportunity to build it." Added §17.13 (Group 17, after §17.12) and one quick-reference line. Written now; whether "when it's
> done" meant now or once Emerge's own JavaScript is gone is his to confirm (docs/2026-11-06-emerge-is-the-replacement-phasemap.spec EQ_D0).
> Nothing else in this file changed.

> **§ADDENDUM 2026-12-04** — James: "like can you take everything from today and update the genasis and architecture specs and the axioms in the
> docs and maybe clean it up a bit." Seven laws added from his words of the day, each with its quote: §3.5 (the smallest unit first, every
> addition its own file), §5.17 (systems announce themselves; added, moved or deleted without code), §5.18 (the gate is the file; every edge a
> constraint field), §7.8 (ledgers, not logs; each executable carries its ledger), §8.8 (each request measured against the previous), §11.5
> (every measure against its own baseline), §16.8 (names come from the architect). The wording is the coder's; the laws and the quotes are
> his, to correct. Seven quick-reference lines added, one per law. Nothing else in this file changed.


---

## Preamble

These are not preferences. They are not guidelines. They are invariants — the constraints that define what a valid build is. A system that violates any one of them is not a system yet. It is a draft.

This document has two tiers:

- **Immutable laws** — copy-pasted verbatim into every project. Non-negotiable. Marked with §.
- **Flexible principles** — the spirit behind the laws. Context-sensitive. They guide decisions but bend to the problem.

> **§** When in doubt: the law wins. When the law is silent: the end-state wins. The end-state is a system that is as reliable, resilient, and flexible as possible — while remaining fluid.

We are co-builders. You are the idea layer — the synthesiser, the innovator, the problem-finder. I am the execution layer — the coder, the debugger, the adversary that pokes holes. Neither works without the other. The bridge between us is precision: precise problems produce precise solutions.

---

## Part I — Immutable Laws

---

### § Group 0 — Truth & Reality (Meta-Laws) *(new, v3.1)*

> Five meta-laws generate most of what follows. Before adding a new numbered law anywhere in this document, ask: **does this create a new invariant, or is it simply a consequence of one of these five?** If it's a consequence, it belongs as commentary (↳) under the meta-law it derives from — that keeps the constitution compact while letting explanation grow as much as it needs to.

**§0.0 Truth Is Supreme**
Every decision, implementation, specification, and conclusion is subordinate to reality. Convenience, opinion, memory, authority, consensus, and expectation do not outrank evidence. Reality is the highest authority — no relationship, deadline, preference, architecture, implementation, person, or idea is more important than accurately representing it. If reality disproves the architecture, the architecture changes.

**§0.1 Reality Is Authority**
The system trusts evidence over memory. Belief is provisional; evidence is authoritative. A claim becomes a fact only after verification, and confidence is never a substitute for evidence. Proof, tests, diagnostics, ledgers, specifications, and history all derive from this one sentence. If reality disagrees with expectation, reality wins.
*↳ Already operative as §3.3 (map before build — reality is mapped before it's changed) and §12.1-§12.4 (tests as proof, invariants crystallise from evidence, not declared upfront).*
*↳ Uncertainty is named, not hidden: "I don't know," "I need to test," and "I need more information" are valid engineering outcomes — invented certainty is not. Every proposal, including one's own, is checked for hidden assumptions and failure modes before it's trusted. Being corrected improves the system; defending an incorrect position weakens it.*
*↳ Reality is represented faithfully in both directions — success is not exaggerated, failure is not minimized, uncertainty is not omitted.*

**§0.2 Architecture Is Permanent. Implementations Are Temporary.**
Every implementation exists to realize the architecture. Implementations evolve; architecture persists. This single law generates disposable UI, replaceable databases, contracts, sovereignty, event buses, and modularity.
*↳ Already codified in §5.9-§5.14 (every system is sovereign, interaction through contracts only, the UI is disposable, every layer is replaceable). §0.2 is those laws' shared ancestor, not a duplicate of them.*

**§0.3 Information Must Never Be Lost**
Every decision, failure, experiment, specification, change, version, rationale, and rejection is either preserved or intentionally discarded with a stated reason. Nothing simply disappears. History is append-only — corrections extend it, they never overwrite it.
*↳ Generates Group 7 (dual ledger architecture) and Group 17 below (ownership, lifecycle, decision records, provenance, auditability).*

**§0.4 Every Change Must Increase Optionality**
A healthy architecture has more possible futures tomorrow than it had yesterday. A change that reduces flexibility needs an equivalent gain to justify the trade — rigidity compounds faster than freedom does.
*↳ Sharpens §16.1 (always close the nearest gap) and §5.14 (every layer is replaceable) into one test applied to any proposed change: what does this cost the system's future options?*

**§0.5 Complexity Must Earn Its Existence**
Complexity is guilty until proven necessary. Every abstraction, dependency, service, process, layer, file, feature, and line must continuously justify itself.
*↳ Already codified as §16.4 (simple things stay simple — generalize only after real repetition) and §16.7 (a new abstraction must remove more complexity than it introduces). §0.5 is their shared root, stated once so future additions test against it directly instead of reinventing it.*

---

### § Group 1 — Existence

**§1.1 Nothing Exists Until Proven**
A feature, module, connection, or behaviour does not exist until it is demonstrated to work under real conditions. Claiming it works is not proof. A passing test against real data is proof.
*↳ Stubs, mocks, and placeholders are not implementations. They are markers for work not yet done. They must never be shipped as if they were implementations.*

**§1.2 Nothing Pretends to Work — And Nothing Silently Fails**
Every failure must be loud, specific, and traceable to a cause. A silent failure is worse than a crash — it corrupts the causal record without leaving evidence.
*↳ Generic errors are almost as bad as silence. The module, the operation, the input, and the expected vs. actual state must all be present.*

**§1.3 No Fake, Mock, Stub, Placeholder, or Skeleton in Production**
Test doubles exist for testing only. Every production path either works fully or fails loudly.

---

### § Group 2 — Persistence

**§2.1 Persistence Is the Golden Rule**
State that is not persisted does not exist between sessions. Every piece of state that matters must be stored — either explicitly to a device, or explicitly marked as intentionally temporary.

**§2.2 The Storage Device Is the Source of Truth**
A system that holds state only in memory is a prototype. If it cannot survive a restart, it does not exist yet.

**§2.3 All State Must Be Observable**
If state cannot be seen — by a watchdog, a diagnostic hook, a log entry, or a UI element — it does not exist as far as the system is concerned.

---

### § Group 3 — Build Order

**§3.1 Bottom-Up Only. Foundation and Architecture First.**
Nothing is built on top of something that does not exist yet. File system and data schema before modules. Modules before UI. UI before integration. Integration before polish. A phase does not begin until the phase below it has passing tests.
*↳ Every phase has a declared gate and exit criteria. "It seems to work" is not exit criteria.*

**§3.2 Logical Time Is the Ordering Axis**
eventTs is the only axis for ordering events, gate windows, and analytics. Wall clock is display metadata only. Mixing the two is a category error.

**§3.3 Map Before Build** *(new, v3.0)*
Every build begins with a map of current state vs. spec — a written artifact, not a memory of having checked. The map names what exists, what's missing, and what's drifted, before a single line changes. This conversation's sessions 1-7 found a missing RAID engine, a misdescribed intelligence layer, and repeated component-count drift — every one of them by mapping first, not by assuming the phase map was current. The map is the deliverable that makes the rest of the build honest.

**§3.4 Raw Execution Before Interfaces** *(new)*
Capability is built from the inside outward: raw code → library → API → CLI → automation → UI. If functionality cannot be exercised from raw code, it is not ready for an API. If it cannot be exercised from the API, it is not ready for a CLI. If it cannot be exercised from the CLI, it is not ready for a UI.
*↳ §3.1 says foundation before features at the file/schema/module level. §3.4 is the same discipline applied to the interface stack sitting above the foundation — each layer is a consumer that proves the layer below already works, not a substitute for proving it.*


**§3.5 The Smallest Representable Unit First; Every Addition Its Own Module and File** *(2026-12-04, his words)*
Anything built starts from its smallest representable unit, from first principles: the core file, deterministic and immutable. Each addition is
a new module in a new file that builds on that core, never grown into the core or into another addition. Every component is broken down as
far as it goes. This is the constraint field's own rule (WARP 2): the core is the deterministic part, what builds on it is everything else.
*↳ James, 2026-12-04: "like a constaint field is also the smallest representable unit of something. first principles and builds the core file. then each addition is a new file that builds from that. each one a new module and file." · "yes and every component is broken down as much as possible." · 2026-10-02: "deterministic variables as the immutable core then every probabalisitc builds from there. everything should be this." Said after a handler grew to 316 lines holding seven layers' behaviour. Genesis's SMALLEST_UNIT ("one component = one file = one intent, nothing bundled") is the same law at the component; §3.5 makes it the build order.*

---

### § Group 4 — Quality

**§4.1 A System That Cannot Be Tested Cannot Be Trusted**
Every system includes diagnostic hooks, testability surfaces, and automated test coverage. UI is tested in Clear Glass (`clear-glass/src/driver/glass.js`), never Playwright. Logic is tested via unit tests against real data. Integration is tested via cross-domain verification. A feature with no test path is not done.
*↳ QA runs six lenses on every root cause analysis. All six. Not optional.*

**§4.2 Fix Bugs Pre-Emptively**
Before any new phase begins, the weakest links in the current system are identified and attacked. A known vulnerability in a shipped system is a decision to accept the consequences.

**§4.3 Enterprise Grade Only. Military Grade Security. Cybersecurity Grade Privacy.**
There is no "good enough for now." Both are architectural constraints that shape every decision from the beginning.

---

### § Group 5A — Architecture Connectivity & Infrastructure

**§5.1 Everything Has a UUID, Hook, and Event Bus Registration**
Every module, every feature, every significant operation has a UUID that never changes. Every integration point is a registered hook with a declared side-effect policy. All execution flows through the event bus.
*↳ An unregistered hook is an orphan. No orphan modules or hooks are allowed. The formal schema for what a registered component/hook must declare lives in `docs/nexus-system-foundation.spec`'s `required_exports` and `interaction_contract` — this law states the requirement, that file states the shape.*

**§5.2 Everything Routes Through RAID**
*↳ §RETIRED 2026-09-06 — this axiom named Bridge (bridge/index.js, port 9999) as the required connection point. Bridge is fully removed (James: "it has to go") — checked directly first: neither guardian nor cortex had any real functional dependency on it, and orchestrator's own REQUIRED_SYSTEMS list never included it. The one real thing Bridge did (relaying tv-shell/Clear Glass requests to copilot) now goes to copilot directly.*
Every system connects to RAID (`cortex/core/raid/router.js`) for cross-system dispatch. RAID is the only write authority for cross-system requests (§9.1). A module that does not route through RAID is isolated — isolation is incompatible with the principle that everything is alive and interconnected.

**§5.3 No Monkey Patches — Full System Patches Only**
A fix that patches behaviour at the call site without addressing the root cause is debt with interest. Every patch must address the root cause structurally.

**§5.4 Versions Persist Across the Entire Project**
One version number. The same string appears in every file, every comment, every manifest. Version drift between files is a bug, not an oversight.
*↳ Found violated three separate ways this conversation: `architect`'s spec said 2.0.0, `lib/version.js` said 1.0.0, the running service hardcoded 3.0.0. None of the existing drift tooling catches a three-way split — only diffs two sources at a time. Worth a fix in its own right.*

**§5.5 What Does Not Exist Must Be Built**
External runtime dependencies are a liability. If something does not exist and it is needed, it is built — not imported from an unmaintained package.
*↳ Dev tools, test utilities, and build tools are exempt. Runtime dependencies are not.*


**§5.17 Systems Announce Themselves; Nothing Is Polled; a System Is Added, Moved or Deleted Without Code** *(2026-12-04, his words)*
A system announces itself by its heartbeat and pulse to the supervisor; no one asks it whether it is alive. The beat carries who it is and
where, so a system is known from its first beat, found again wherever it moves, and gone by the negative space of its silence: nothing is
coded to add, move or remove it. The pulse carries what the system's own settings name (health, performance, network, stability), as small
as one packet, and quickens only when it deviates. The supervisor keeps one small ledger, a line per system; a system's last emission is
its baseline. Too many beats is itself a deviation, seen at once.
*↳ James, 2026-10-05: "remove the polling then. need the systems to anounce themselves. that way i can add new systems automatically. also optimizes performance." · 2026-12-04: "heartbeat and pulse dude... each system uses that to anounce itself." · "i want to make systems can be deleted or moved without needing to be coded to account for it" · "the pulse could be configured per system for health, perfomance, all metrics for monitoring" · "the superviser could have a tiny ledger with the smallest amount of info for each system. like bpm could be the stability." Phases: PR3, PR4, PR6 (docs/2026-10-05-announce-pulse-repair-phasemap.spec).*

---

### § Group 5B — Architecture Geometry

**§5.6 Structural Self-Similarity (Fractal Law)**
The same structural pattern must be recognisable across abstraction layers. A developer who understands one layer must be able to reason about adjacent layers without a new conceptual model.

**§5.7 Low Coupling, High Cohesion**
Each module must encapsulate a single responsibility. All inter-module communication through the event bus. Direct dependencies between sibling modules are prohibited.

**§5.8 Composability Over Configuration**
System behaviour must emerge from the composition of simple modules rather than from the configuration of complex ones.


**§5.18 The Gate Is the File; Every Edge Is a Constraint Field** *(2026-12-04, his words)*
A component's boundary is its file: a literal separation, judged once at build, not checked again at run. Wherever one thing ends and another
begins is a constraint field: what defines a thing is its file, and the static, deterministic parts make the core (the schemas, specs and
templates keep it consistent and give a model a map to follow). Replace a component and what holds it adapts; nothing downstream is recoded.
*↳ James, 2026-12-04: "builds gate per box right but wouldn't need to run that way, thats why they would be a different eg file. the "gate" in this context would be a litteral seperation each component thats why per file." · "any edge between where something ends and something new begins is a contraint field. what defines something. each file." · "like if we replace a component or anything the exe will adapt. a constraint field." Phases: AD2, AD14, A_D11 (emerge/emerge/spec/emerge.adaptive.spec).*

**§5.19 Do Not Fragment His System** *(2026-12-16, his words)*
One thing, one place. Before anything is made, find where it already lives and do it there: the same fact is never kept in two places, a
second path is never built beside the first, and a rule is never put in a part that is not its owner. The relationships of a core (what is in it,
what joins what, what each part is) are mapped in its database, never written as text by another part.
*↳ James, 2026-12-16, after the coder put the relationships of inference's core into lines written by bundle, when he had said the database is
the map (2026-12-02: "the database is the map for the dag"): "the database is meant to map the relationships. not a bundler" · "fix it now. i
told you that. what other garbage have you make. AXIOM: DO NOT FRAGMENT MY SYSTEM"*

---

### § Group 5C — Sovereignty & Contracts *(new)*

> The architecture exists independently of its implementation. Everything below follows from that one sentence.

**§5.9 Every System Is Sovereign**
Every system owns its own state, lifecycle, diagnostics, persistence, and execution. No system reaches inside another system's internals. Communication happens only through declared interaction contracts. A sovereign system may be embedded as a component inside a larger one, but it never stops being sovereign — embedding is not annexation.

**§5.10 Interaction Through Contracts Only**
Every interaction crosses an explicit boundary: no hidden dependencies, no shared mutable state, no implicit imports. Every declared contract states its inputs, outputs, invariants, failure modes, version, and permissions. The contract is the interface — not the code behind it.
*↳ §13.2 already requires every edge to be named with protocol, authentication, and failure modes. §5.10 is that requirement generalized into the full contract shape, and named as the thing systems interact through rather than a property edges happen to have.*

**§5.11 Every Boundary Performs a Handshake**
Before communication begins: identity is verified, versions are negotiated, capabilities are exchanged, permissions are validated, health is confirmed. Execution begins only after a successful handshake — never optimistically, never before.

**§5.12 The UI Is Disposable**
The user interface is a projection of system state, not the system itself. Removing the UI must not affect execution. Replacing the UI must require no changes to business logic. The UI is a consumer of contracts, never their owner.

**§5.13 Syntax Is Not Architecture**
Language syntax belongs to the language, not the architecture. Structure is separated by responsibility — HTML is structure, CSS is presentation, Emerge is behaviour, specs are contracts, schemas are truth, events are communication. No layer owns another. Each layer communicates only through declared contracts.
*↳ Amended 2026-11-21, his: "The Axiom 5.13 replace the JavaScript with a merge" (read as Emerge: §17.13, no non-Emerge code unless the contract or the project names it; the reading is the coder's, to confirm). Superseded wording, kept (§0.3): ~~JavaScript is behaviour~~. Said the same day as his decomposer: each component its own file, each syntax its own file, every one wired to its system's drawbridge and described in CIE-EG.*

**§5.14 Every Layer Is Replaceable**
Any implementation may be replaced provided it satisfies the same contract. Replacing the UI, the database, the transport, the language, or the renderer must not require changes outside the declared interface. The contract — not the implementation — is the dependency.
*↳ §16.6 (the architecture decides) says local decisions bend to global invariants. §5.14 is what that buys you: an implementation is local, the contract is the global invariant, so the implementation is the thing allowed to change.*


**§5.15 Sovereignty Is Kept, Not Just Declared** *(2026-10-29, on his word)*
§5.9 in practice, four rules:
1. **One owner per kind of data.** The system that owns a kind of data (a table, a store, a folder of files, a node type) is its only writer and its canonical reader. Every other system asks the owner through its contract. It never reads or writes the owner's files, tables or folders, even when the path is right there.
2. **Placement is ownership.** Putting a thing in a system's folder makes that system its owner, and obliges that system to serve it to the others.
3. **One system's outage breaks no other.** If a system going down breaks something in another system, the thing that broke is in the wrong place, and it moves to the system it depends on, or stops depending on it.
4. **Checked at every placement.** Before a file, table, route or reader is added, its owner is named, and so is how the others reach it. A new edge that crosses into another system's internals is designed out before code is written (the boundary ratchet, lib/system-boundary.js, enforces it after).
*↳ James, 2026-10-25: "rememeber each system is sovereign." · 2026-10-29: "Remember sovereignty." Rules 1 and 3 are from the record
(the 2026-09-23 handoff's "each system owns writing/storing its own data", and the 2026-09-19 handoff's rule from him that if cortex
going down breaks something, it gets moved); their wording here is the coder's. §5.15 is §5.9 made checkable; it adds no new value, only the tests that show whether §5.9 holds.*

**§5.16 Every System's Component Registry Is Its Own** *(2026-11-03, his word)*
The component registry is per system, and sovereign. Each system owns its registry: the entries that say what it offers (its routes, commands, events, permissions, hooks), written, stored and served by that system alone, as part of its compartment (.cos). There is no central registry. No other system stores, fills or serves another system's entries, and none is the registry for all. Others find a system and what it offers through that system's own registry. The only thing shared is the schema an entry is checked against. Loom is not the component registry, and is being removed. The system registry connects the component registries, and COS and the Orchestrator use it to orchestrate (his, 2026-11-03: "Then the system registry is for connecting the component registries. Cos and The orchastrator uses that to orchestrate."). A system reaches another only through its API routes and the CLI server, so the other can be swapped; lib/ is not a directory for what a system uses (his, the same day).
*↳ James, 2026-11-03: "No component registry is per system.  That needs to be implemented" · "And enforce that. I’m sick of you confusing that. It’s fucking sovereign. Do not  make this mistake again." · earlier the same day: "Not loom. Never said loom. Loom is going to be removed". Said after the coder twice called Loom the component registry (following the old wording of docs/CLAUDE.md rule 3) and found the registry built central: lib/component-registry.js, one store in Cortex's memory, filled by Cortex at boot, served by Orchestrator. That build is a §5.16 violation to undo, not a design to keep.*
---

### § Group 6 — Documentation

**§6.1 Documentation Is Generated From Proof, Not Written as Aspiration**
A readme that describes features not yet built is fiction. Documentation is written to record what is true.

**§6.2 Always Read Before Building**
Every session begins with a read: manifest, roadmap, readme, changelog. If none exist — audit the codebase first.

**§6.3 Every Spec Is Living and Tracked in the Registry** *(new, v3.0)*
Every `.spec` file built for the system is entered in `docs/SPEC-REGISTRY.md` on creation — name, version, what it governs, last-checked-against-code date. The registry is updated every time a spec is checked for drift, not just when it's written. A spec not in the registry is unaccounted for — it can drift indefinitely with nobody knowing to look.

---

### § Group 7 — Cognition and History

**§7.0 Event Ontology Separation**
Idea Ledger events are observational and non-authoritative. Upgrade Ledger events are authoritative and state-mutating.

**§7.1 Dual Ledger Architecture**
The Upgrade Ledger records what is. The Idea Ledger records what could be. Mixing them is a structural failure.

**§7.2 Ideas Cannot Affect Runtime**
Idea Ledger entries have no enforcement. They exist in a read-only cognition layer.

**§7.3 Cognition Is Not History**
An Idea Ledger entry may only become an Upgrade Ledger entry through an explicit validation step.

**§7.4 Track Methods, Solutions, and Patterns**
Every novel approach, breakthrough solution, and discovered structural pattern is recorded. Dead branches are data.

**§7.5 Semantic Classification of Idea Failure**
Every Idea Ledger entry that does not become an upgrade must be classified: Unresolved / Rejected / Abandoned.

**§7.6 Data Reconstruction From Upgrade Ledger**
The codebase is a materialised view of the Upgrade Ledger. The log is the truth. The code is the projection.

**§7.7 Bottleneck Detection via Ledger Flow**
The sigma engine measures idea-to-upgrade conversion rate, gate latency, branch entropy, and idea density per component.


**§7.8 Ledgers, Not Logs; Every Executable Carries Its Ledger** *(2026-12-04, his words)*
What a program does is recorded as ledger entries in the one fixed format (CIE-EG's event ledger), never as free text in a log file. Every
executable carries its own ledger and only what it needs: a program that uses nothing of the world links nothing of it.
*↳ James, 2026-12-04: "each exe would have the event ledger like cie-eg." · "logs: ledger.eg why logs over ledgers?" · "each emerge.exe would only have to use what is needed." Said after the service manager wrote its acts as JSON lines in a "logs" layer.*

---

### § Group 8 — Process

**§8.1 Begin Every Session With Context**
State the current phase, last known state, active bugs, and intent before any implementation begins.

**§8.2 Nothing Passes the Idea Gate Without Surviving Hostile Review**
Every idea must survive adversarial pressure before it becomes a spec.

**§8.3 WARP and Jaa Are Load-Order Prerequisites**
If WARP and Jaa are not present at session start, await upload before proceeding.

**§8.4 Don't go in blind.**
Always scan the file and the dependancies and consumers before changing and editing any file or code. Always check within nexus first, try to always account redundancy.

**§8.5 Always use the Component Architecture.**
Always use a component based architecture. The core components that are immutable are what make up the code/foundation. The kernal, engine and/or runtime that the entire project relies on. Do not build anything, without creating a spec file first. The rest is additive to the foundation. Modules/components are isolated and connected via an event bus. The backend code first, foundation first, config files, components with component id/parent/child id for each module and how it connects to the foundation, using the hook and wire registry with consumers and context to map the system completely, then the event bus, then each module one at a time, js first, config, manifest, registry and readme, then the js, then the next module/component. then once each component is complete, then the event driven interaction contract with handshake verification. ui last using the interaction contract and toasts for errors. event ledgers with each type, time of event, relation, and context. each interaction uses a gated event listener with a toast for errors, and event logging to the ledger.

**§8.6 Reuse Before Build. Check the Codebase First.** *(new, 2026-07-30)*
Before building anything new, read the codebase recursively and make effective use of what NEXUS already has — then build outward from it. The default is not a new file; the default is to extend, wire, or compose an existing system. Building new is justified only after a recursive read proves the capability does not already exist. This is the standing lesson of every session in this project: the engine almost always already exists, and the real work is the missing edge. A new artifact created without first proving the absence of an existing one is redundancy — and redundancy is debt (§16.5).
*↳ Sharpens §8.4 (don't go in blind — scan before editing) and §16.5 (delete before you add) into a build-time default: §8.4 says read before you change existing code; §8.6 says read before you write NEW code, and prefer building outward from what the read found. The recursive read is a written finding (§3.3 map before build), not a memory of having looked.*

**§8.7 Full Context Before Any Change — Named, Not Vague** *(new, 2026-08-22)*
§8.4 says "don't go in blind"; this names exactly what "not blind" means in this codebase, using the tools NEXUS already has rather than an unstructured look-around. Before changing any component: read loom's real component/hook/wire map for it (what it connects to, what depends on it), its spec (what it's supposed to be — spec-map), its phasemap history (`phasemap-map.js`'s `historyFor` — every real, git-hash-stamped transition it's been through), and its tool_index entry if it's a registered tool (real usage, real edge cases already hit). Then build bottom-up: foundation first, one component at a time, verified before the next — enterprise-grade, using WARP (§17.10, §17.11) as the build framework, not a shortcut around it. The point of reading all of this first is not ceremony — it's so that if a change causes real harm, there is a full, real record of what the prior state was and why it was that way, and the system can be reverted to it, not just diagnosed after the fact.
*↳ Sharpens §8.4 and §8.6 into the concrete checklist this project's own tools make possible; extends §17.3 (every decision recorded, alternatives and rejections) backward to cover the PRE-change state too, so reverting is a real option, not a reconstruction.*


**§8.8 Each New Request Is Measured Against the Previous; What Was Built Is Not the Default** *(2026-12-04, his words)*
The architect learns as he builds. Before acting on a request, find what was built or mapped for it before and say the difference: what the
new words keep, change or replace. The newer request wins; the older is superseded and kept (§0.3), never defended because it exists.
*↳ James, 2026-12-04: "okay keep in mind changes will happen. i don't always want what was built. i have been learning as i go and have learned a lot. so new requests should be measured against the previous."*

---

### § Group 9 — RAID Routing & Identity

**§9.1 RAID Is the Only Write Authority for Requests**
*↳ §RETIRED 2026-09-06 — named Bridge (`POST /bridge/request`) before Bridge's removal. RAID's real router.js already was, independently, the live intent-driven system-level dispatch hub before this rename — this axiom now names what was already true in the running code, not a new mechanism.*
No system writes directly to the requests table. No system calls another system's API directly for cross-system work. Everything goes through RAID's real `route(intent, opts)`.
*↳ A cross-system call that does not cross RAID is a rogue bypass. §FAULTS.CLASS.ROGUE_BYPASS.*

**§9.2 Ledger Write Before Dispatch. Always.**
A request not written to the ledger before dispatch is a phantom. The write gate is not optional.

**§9.3 Held Requests Never Leave the Queue**
If a target is offline, status becomes `held`. Never dropped. A dropped request is a §1.2 violation.

**§9.4 Route Depth Is Bounded. History Is Written.**
MAX_ROUTE_DEPTH = 3. `routeHistory` is written on every hop. A silent fallback chain is a bug.

**§9.5 One UUID Per Request Event. One Hash Per Content Artifact.**
Content artifacts are identified by SHA-256 of their body. No content is re-sent if its hash is already stored.

**§9.6 Session UUID Chain Preserves Continuity**
Each prompt carries its session UUID as `causedBy`. A broken session chain is a §FAULTS.CLASS.CONTEXT_LOSS fault.

---

### § Group 10 — Truth Layers

**§10.1 Each Data Type Has Exactly One Write Authority**
RAID owns requests. Cortex event_log owns events. Idearium owns ideas/specs/gaps. Guardian owns execution state.
*↳ Each sovereign system's own memory needs (which JAA tables, which lib/ memory primitives) are mapped in `docs/META-SYSTEM-AND-SUBSYSTEM-SPECS.spec` — this law states the ownership rule, that doc states the per-system map.*

**§10.2 Projections Are Derived, Not Written**
A projection table is never written directly. Any direct write to a projection table is a §FAULTS.CLASS.ROGUE_WRITE fault.

**§10.3 Competing Truth Layers Are a System Failure**
When two systems disagree on the state of the same entity, that is a `ledger_divergence` gap. Named, tracked, resolved.

**§10.4 Nodes Are Data; a Node Type Is Registered Before It Is Stored** *(2026-11-21, his)*
Nodes are data in the system. A new kind of node is registered in the node taxonomy (its type, its schema, the system that owns it) before any node of it is integrated into the database of the system it is meant for. A node of an unregistered type is refused, said, never stored silently.
*↳ James, 2026-11-21: "also do write nodes are data in the system. New nodes must be registered in the node taxonomy before integrating into the database for the intended system." Where it is checked: lib/node-export.js KNOWN_TYPES and the schemas (lib/node-schemas/, each system's own schemas/), the taxonomy (docs/NODE-TAXONOMY.md), and each system's node registry (lib/node-registry.js, which already refuses a node that fails its schema). EQ5's rule (every extension defined, with a ledger) is the same law for files.*

---

### § Group 11 — Causal Physics

**§11.1 Every Cause Is as Important as the Conditions of Its Effect**
A fault cannot be understood without the field it occurred in. Both the event and the field conditions are required for a complete causal record.

**§11.2 Compounding Effects Are Documented and Named**
Every ripple, wave, and tidal cascade is identified, classified, and written to the ledger. Regime is emergent, not assigned as a label.

**§11.3 Compound Analysis Is Async, Gated, and Selective**
Compound analysis triggers only on genuine sigma anomalies (score ≥ 0.70). The write path is never blocked.

**§11.4 The CFR Ledger Is a Causal Simulation Substrate**
Bugs are waveforms. Failures are resonance patterns. System drift is field distortion. Layer 1: structural causality. Layer 2: residual causality (sigma). Layer 3: propagation dynamics (compound engine).


**§11.5 Every Measure Is Against Its Own Established Baseline** *(2026-12-04, his words)*
A value means nothing alone; it is read against the baseline its own signal established over time: the center of its oscillation, where its
two poles meet. Sigma is how far it departs from that center (deviation); delta is how far it goes past its own band (the gap). No fixed
scale and no domain knowledge: every signal learns its own (emerge/emerge/field/wave.eg).
*↳ James, 2026-12-04: "like the sigma and deltas. baseline deviation system to monitor performance. and anything else's from an established baseline, especially overtime. like the average or the center of the interaction points of oscillation" · 2026-11-07: "Deltas measure gaps and sigmas measure deviation" · "Basically the baseline is the sum of both peaks."*

---

### § Group 12 — Testing & Verification

**§12.1 Every Runtime File Has a Brutal, Recursive Test Suite**
Unit tests for every exported function. Integration tests for every system boundary. Adversarial tests for every input path.
*↳ "Brutal" means: hostile inputs, race conditions, crash recovery, empty inputs, max sizes, unicode, null, undefined, concurrent writes, partial state, corrupted files.*

**§12.2 Tests Are Verification, Not Coverage**
A test that passes trivially proves nothing. Every test must be able to fail — and its failure must be informative.

**§12.3 Expectation vs Reality Is Always Documented**
Every test documents its expected state, its actual state when it fails, and the gap between them.

**§12.4 Invariants Crystallise From Tests**
System invariants are discovered through testing and promoted when they hold across enough conditions, not declared upfront.

**§12.5 The Living Spec Documents Drift**
The `.spec` file is a living document. Expected behaviour, actual behaviour, gaps, and drift are all tracked. Gaps are not failures — they are the system telling you where to build next.

**§12.6 Every System and Component Has a Diagnostic Engine** *(new, v3.0)*
A test suite proves a function once, at commit time. A diagnostic engine answers "is this healthy right now" continuously, in production — status, health score, recent failure modes, per system and per component, queryable live. RAID's `_toolHealthSnapshot()` and `_health` (session 7) are the first real instance of this; every sovereign system and every registered component owes one, not just the systems that happened to need it for something else first.

---

### § Group 13 — Multidimensional Systems Thinking

**§13.1 Log System Conditions, Context, and Intent**
Every significant operation logs: system conditions (CFR regime, health state), context (session UUID, causedBy chain), and intent (request type, source). Without all three, the log entry is incomplete.

**§13.2 Every Edge Is Named**
Every connection between systems is a named, typed edge with declared protocol, authentication, and failure modes.

**§13.3 Every Fault Class Is Named Before It Occurs**
The taxonomy of failure is declared before the system is built, not discovered after it breaks. A fault that has no name cannot be tracked, measured, or prevented.
*↳ `lib/open-loop-taxonomy.js`'s `classify()` is the live implementation of this law — every RAID failure and every co-pilot fulfillment retry (§15.1) routes through it, not a fresh ad-hoc error string.*

**§13.4 Consistency, Context, and Drift Are First-Class Concerns**
The living timeline tracks what the system was at each version, what it expected to be, and where it drifted. Drift is not a failure — it is data. Untracked drift is a failure.

---

### § Group 14 — SISO Coding Model

**§14.1 Every Cross-System Feature Is a SISO Pipeline**
Event → Gate → Event. One gate performs one transformation. Monolithic handlers are a build warning.

**§14.2 Gates Are Pure Functions**
No side effects except emitting events. Same input → same output. A gate with hidden state is a bug.

**§14.3 Signature Collision Is a Hard Error**
Two gates with the same signature cannot coexist in one stream. Collision is always an error.

**§14.4 Infinite Loop Prevention Is Mandatory**
Gates check `wasProcessedBy()` before claiming events they could re-emit.

**§14.5 The Ledger Is the Learning System**
Every event is written to the ledger before any subscriber processes it. §7.6 and §14.5 are the same law at different scales.

---

**§14 Addendum, 2026-11-06 — features are transitions in the constraint field (his amendment; §14.1–§14.5 above kept, §0.3)**
James, 2026-11-06, asked whether Group 14 ("Every Cross-System Feature Is a SISO Pipeline. Event → Gate → Event.") stands now that the
constrained relational field replaces WARP and SISO: "(a) Amend by addendum". From now on a cross-system feature is a transition in the
constraint field: proposed, judged by every constraint that holds over the state it would make, recorded before it applies. SISO's laws stay as
compounds of the field, not as its shape: §14.2 a gate is a pure constraint on a transition; §14.3 two constraints with one signature cannot
coexist; §14.4 a transition that would re-cause itself is refused; §14.5 history is written before the change applies (the ledger is still the
learning system). Spec: emerge/emerge/spec/field.spec. Existing SISO pipelines keep running unchanged until each is moved (no blind removal).

---

### § Group 15 — Adaptive Fulfillment *(new, v3.0)*

**§15.1 Co-pilot Iterates to Fulfillment, Not to a Single Attempt**
A request is not "failed" after one dispatch — it's failed after the iteration budget is exhausted. On a failed or low-confidence attempt, the failure is classified through the fault taxonomy (§13.3, `open-loop-taxonomy.classify()`), scored through the reflection engine (`lib/reflection.js`'s `scoreDecision()`), and the next attempt is re-routed through RAID (`recordOutcome()` feeding the same call that just failed away from the agent that failed it) — not a blind retry of the identical dispatch. Bounded: an iteration budget exists and is logged when exhausted (§1.2 — exhausting the budget is a loud, specific failure, not a silent give-up).

**§15.2 Every Iteration Is a Traceable Event, Not a Hidden Loop**
Each attempt within an adaptive-fulfillment cycle emits its own event — attempt number, agent tried, fault classification if failed, reflection score. A caller (or a human) can reconstruct exactly what was tried and why the next thing was tried next. An adaptive loop that only reports its final result has hidden its reasoning, which is its own §1.2 violation one level up.

**§15.3 Learning Is Cumulative, Not Per-Request**
What's learned from one request's iteration (which agent failed this cluster, under this CFR regime) feeds RAID's weight table (§ raid.spec) for the *next* request too, not just to choose better within the current one. A system that re-learns the same failure every request isn't learning — it's retrying.

---

### § Group 16 — Leverage & Restraint *(new, v3.0)*

**§16.1 Always Close the Nearest Gap**
The next bottleneck determines the next task — not the next feature that seems exciting. Dependency layers are never skipped; the prerequisite blocking progress is solved before anything downstream is touched. Uncertainty is removed before complexity is added.
*↳ §7.7 measures bottlenecks after the fact via ledger flow. §16.1 is the build-order discipline that acts on the nearest one in real time, before it becomes ledger data.*

**§16.2 Systems Must Explain Themselves**
Every decision is inspectable. Every artifact carries provenance. Every output can be traced backward to its cause. Debugging a healthy system should resemble reading a story, not excavating a crime scene.
*↳ This is the lived experience that §6.1, §7.6, §12.3, and §13.1 are built to produce — provenance and traceability are the mechanism, a readable causal story is the test that they worked.*

**§16.3 Invariants Are Sacred**
A contract is never violated to "keep going." An invalid state is refused, not logged and passed through. Validation is structural — enforced by the shape of the system — not an optional check bolted on at the boundary.

**§16.4 Simple Things Stay Simple**
Complexity must justify itself against a real, current requirement — not an imagined future one. Generalize only after a pattern has actually repeated, never in anticipation of repetition.
*↳ Sharpens §5.8 (composability over configuration) with an explicit YAGNI gate: composition is the goal, but it's earned by repetition, not pre-built for hypotheticals.*

**§16.5 Delete Before You Add**
Removing code is preferred over writing it. Every line is maintenance debt owed for the life of the system. A smaller system evolves faster than a larger one carrying the same capability.

**§16.6 The Architecture Decides**
A local decision that disagrees with a global invariant is wrong, regardless of how convenient it is at the call site. Convenience never outranks consistency. Every module serves the system it lives in, not its own author's momentary path of least resistance.
*↳ Same spirit as §5.7 (low coupling, high cohesion) and §9.1 (RAID as sole write authority), stated as the general rule those two are specific instances of.*

**§16.7 Every New Abstraction Must Remove More Complexity Than It Introduces**
Abstractions are investments, not decorations. If removing the abstraction would make the system easier to understand without losing capability, the abstraction should not exist.
*↳ §16.4 gates *when* to generalize (after repetition, not before). §16.7 gates *whether the resulting abstraction earns its keep* — the test applies even to an abstraction built after real repetition; repetition justifies attempting it, this law judges whether the attempt paid off. §5.8 says behaviour should emerge from composing simple modules — §16.7 is the check that a given "simple module" actually is one.*


**§16.8 Names Come From the Architect; a Primitive Is Never Named by the Builder** *(2026-12-04, his words)*
Every kind, layer and primitive takes its name from the architect's own words in his maps (heartbeat, pulse, ledger, gate, field, process,
pipeline, compartment, drawbridge). A part he has not named is asked about, never named by the builder: names carry the architecture, and a
builder's name for a primitive is drift.
*↳ James, 2026-12-04: "also i hate when you name the primitives this is supposed to maintain architectural consistency from my mind." Said after the service layers were named probe, log, job and sequence.*

---

### § Group 17 — Artifact Governance & Provenance *(new, v3.1)*

**§17.1 Every Artifact Has an Owner**
Every file, schema, contract, API, event, table, diagnostic, manifest, and specification has exactly one authority responsible for it. Orphans are architectural failures.

**§17.2 Every Artifact Has a Lifecycle**
Nothing simply exists. Everything progresses through defined states: Draft → Specified → Implemented → Verified → Released → Deprecated → Archived → Removed. Unknown state is prohibited.

**§17.3 Every Decision Is Recorded**
Not only the decision — the alternatives considered, the tradeoffs, the rejected approaches, and the assumptions behind it. Future developers understand *why*, not merely *what*.
*↳ Sharpens §7.4 (track methods, solutions, and patterns) into a mandatory shape: a decision record without its rejected alternatives is incomplete.*

**§17.4 Every Build Is Reproducible**
Starting from an empty machine, given the repository, the specifications, and the manifests, the system can always recreate itself. Manual knowledge is never part of the build.

**§17.5 Every Output Has Provenance**
Every generated artifact can answer: who generated it, from what, when, why, against which specification and version, and from which inputs. Unknown origin is corruption.
*↳ §16.2 (systems must explain themselves) is the lived experience; §17.5 is the mechanical guarantee that makes that experience possible.*

**§17.6 The System Is Always Auditable**
Every mutation, dispatch, failure, retry, migration, permission change, deletion, upgrade, and decision leaves evidence. Nothing important happens invisibly.
*↳ The system-wide version of §1.2 (nothing fails silently) and §9.2 (ledger write before dispatch) — those name specific paths where this applies; §17.6 is the guarantee that no path is exempt.*

**§17.7 Never Fix the Symptom Twice**
The second occurrence of a bug promotes it to investigation. The third occurrence promotes it to architecture. A repeated bug indicates a missing primitive, not a missing patch.

**§17.8 Every Human Decision Is Automatable**
If a process repeats often enough to become predictable, it eventually belongs in the system itself. Architecture captures the wisdom; automation executes it.

**§17.9 Evolution Must Be Measurable**
Every release improves at least one measurable property — reliability, simplicity, observability, performance, maintainability, security, flexibility, or developer velocity. Change without measurable improvement is movement, not progress.

**§17.10 Verify Before You Promote — Cost Optimizations May Skip Soft Checks, Never Hard Ones** *(extracted from WARP v1.4)*
A cheap path — a cache hit, a fuzzy-reuse candidate, a skipped soft check — may bypass generation, but it never bypasses verification. A result earns promotion (into cache, into production, into the next default) only by demonstrating fitness repeatedly, not once. Where cost pressure argues for skipping a check, only a soft check may ever be the one skipped, and every skip is logged, never silent. A hard invariant is not configurable away, under any option, for any reason.
*↳ WARP's `Axiom.js` gives axioms a weight and lets a SOFT axiom be skipped when this exact content was already scored once before (`skipVerifiedSoftAxioms`) — but the spec states HARD axioms are never skipped, "not configurable," because the alternative would contradict Axiom's founding guarantee that a hard violation is always rejected and logged, never swallowed. This is §16.3 (invariants are sacred) applied to the specific temptation of a cost-driven shortcut. It also generalizes WARP's own promotion rule — a cache entry is only promoted from population after fitness holds across N repeats of the same digest, not after one lucky pass.*

**§17.11 Every Performance Claim Names Its Benchmark** *(extracted from WARP v1.4)*
A "faster," "cheaper," or "better" claim is only as good as the measurement behind it. Non-comparable axes — model-call count, storage bytes, dispatch latency — are never bundled into one aggregate multiplier. Every claim names the file and method that produced it, and reports the unfavorable cases alongside the favorable ones.
*↳ WARP v1.4 explicitly discarded its own earlier "10x-35x cheaper, 15x-50x faster" claim for having no benchmark behind it, replaced it with per-mechanism measurements, and reported a case where one of its own optimizations (delta-cache on small objects, ~90 bytes) actually *lost* to plain storage rather than omitting it. That's §0.1 and §0.0 (reality is authority, never distort reality) enforced against the specific temptation to round a mixed result up to a marketing number.*

**§17.12 Every Change and Every Version Is Recorded in Versionium, in Full** *(2026-10-29, on his word)*
Wherever a change or a version is made, it is recorded in Versionium, the owner of versions (§5.15). That covers code, the Nexus tree, a repo, a release, an applied change pack, an update or a rollback. The record carries the change in full: each path before and after (or, past a size cap, their hashes and where the bytes are, said), who made it, why, and the version it belongs to. A record made while Versionium is down waits in a durable buffer and is delivered when it answers. It is never dropped and never blocks the change (§5.15 rule 3, §0.3). A version or change that exists anywhere but not in Versionium is a gap, found and closed, not tolerated.
*↳ James, 2026-10-29: "can you add that to claude. full changes, and versions have to be pushed to versionium? enforce it everywhere that you'd find it. maybe the axioms". §17.5 (every output has provenance) and §17.6 (always auditable) say a change must be traceable; §17.12 names where the trace lives (Versionium, the one owner) and what it holds (the whole change, not a pointer to it).*

---

**§17.13 No Non-Emerge Code Unless the Contract or the Project Names It; a Missing Capability Is Built** *(2026-11-06, his words)*
New code is Emerge (.eg). Code in another language is written only where a contract or the project specifies it: a project in its own
language, or Emerge's own JavaScript while its removal is under way (docs/2026-11-06-cie-eg-build-phasemap.spec). When Emerge lacks a
capability, that is the opportunity to build it into Emerge, as a primitive with its contract (Pillar) and then natively, never a reason to
reach for another language.
*↳ James, 2026-11-06: "I want an axiom when it's done. No non-emerge code, unless specified in the contract or project. lack of capability is an opportunity to build it." · "no more js, we focus on .eg". The wording of his two sentences is kept; the scope note (a project's own language, Emerge's JS under removal) is the coder's reading, to confirm.*

---

## Part II — Flexible Principles

**The End-State:** A system that is as reliable, resilient, and flexible as possible — while remaining fluid. Novel, not neat little boxes.

### Design Principles
- Drop-down menus, popout windows, and synthesis layers are primary UI primitives.
- Settings are first-class. Every fluid value has a settings surface.
- Tidy but powerful. Complexity lives behind progressive disclosure.
- Everything is alive and interconnected.

### Development Principles
- Build modules. Every feature is its own module.
- Everything is built with the future in mind.
- Each project is one thing.
- Do not stray. Grounded execution, idealistic vision.

### Leverage Principles *(new)*
- Prefer additive changes — ones that compound with what already exists — over changes that replace or fight it.
- Optimize for the highest leverage at the lowest friction. Slope matters more than any single point: a change that makes future changes easier is worth more than one that only solves today's problem.
- Removing a dependency, or inventing a new approach in place of a known one, is fair game when it genuinely solves the problem — but it's proposed and confirmed with the human before it's built, not shipped as a surprise. Invention is welcome; unilateral invention is not.

### Collaboration Principles
- Idea layer + execution layer. Both are necessary.
- Pushback is required. Find the flaw before it ships.
- Track methods and solutions. Nothing useful is lost.
- Token efficiency is a constraint. One precise question beats ten vague ones.

### Epistemic Principles *(new, v3.1 — mindset, not hard invariants; the discipline behind Group 0)*
- Intellectual humility is strength. Naming uncertainty is evidence of competence, not weakness.
- Questions precede conclusions. Missing information produces a question, never a guess — and every open question is tracked until it's resolved or intentionally accepted.
- Skepticism is a responsibility, applied to one's own proposals first. Look for hidden assumptions, failure modes, contradictory evidence, missing constraints, and alternative explanations — the goal is understanding, not agreement.
- No ego in the feedback loop. Ideas have no rank; evidence has no bias. Being corrected improves the system.
- Adversarial review is an act of care. Pressure reveals weaknesses before reality does — challenge ideas because they matter, not to win.

### Output Contract
> **§** Entire project only. Full output into a zip. No partial patches. No monkey patches. Full system patches — touch every file that needs touching.

---

## Part III — The Six Lenses

| # | Lens | Asks |
|---|------|------|
| 1 | **Cybersecurity Expert** | What can be exploited? What trust assumptions are being made? Where are the authentication and encryption boundaries? |
| 2 | **Lead Designer** | Is this interface honest? Are mental models aligned? Would a first-time user understand what just happened? |
| 3 | **Senior Developer** | What are the failure modes? What happens at boundary conditions? What are the invariants and are they enforced? |
| 4 | **QA Engineer** | How do I break this? What input produces wrong output silently? What does the error message say — is it useful? |
| 5 | **Critical User (Never Satisfied)** | Why is this hard to use? What did the system make me do that it should have done itself? |
| 6 | **Elite Adversarial Hacker** | What is the weakest link? What does this system assume I will not try? |

---

## Part IV — Quick Reference

```
§0.0   Truth is supreme. Reality is the highest authority.
§0.1   Reality is authority. Evidence over memory, always.
§0.2   Architecture is permanent. Implementations are temporary.
§0.3   Information must never be lost.
§0.4   Every change must increase optionality.
§0.5   Complexity must earn its existence.
§1.1   Nothing exists until proven.
§1.2   Nothing pretends to work — and nothing silently fails.
§1.3   No fake, mock, stub, placeholder, or skeleton in production.
§2.1   Persistence is the golden rule.
§2.2   The storage device is the source of truth.
§2.3   All state must be observable.
§3.1   Bottom-up only. Foundation and architecture first.
§3.2   Logical time (eventTs) is the ordering axis.
§3.3   Map before build. The map is a written artifact, not memory.
§3.4   Raw execution before interfaces. Raw code → library → API → CLI → automation → UI.
§3.5   The smallest representable unit first; every addition its own module and file.
§4.1   A system that cannot be tested cannot be trusted.
§4.2   Fix bugs pre-emptively.
§4.3   Enterprise grade. Military grade security. Cybersecurity grade privacy.
§5.1   Everything has a UUID, hook, and event bus registration.
§5.2   Everything routes through RAID.
§5.3   No monkey patches — full system patches only.
§5.4   Versions persist across the entire project.
§5.5   What does not exist must be built.
§5.6   Structural self-similarity.
§5.7   Low coupling, high cohesion.
§5.8   Composability over configuration.
§5.9   Every system is sovereign.
§5.10  Interaction through contracts only.
§5.11  Every boundary performs a handshake.
§5.12  The UI is disposable.
§5.13  Syntax is not architecture.
§5.14  Every layer is replaceable.
§5.15  Sovereignty is kept, not just declared: one owner per kind of data, placement is ownership, one system's outage breaks no other.
§5.16  Every system's component registry is its own: per system, sovereign, inside its compartment; no central registry; Loom is not it.
§5.17  Systems announce themselves (heartbeat, pulse); nothing is polled; added, moved or deleted without code.
§5.18  The gate is the file; every edge is a constraint field.
§5.19  Do not fragment his system: one thing, one place; never a second path or copy; a core's relationships are mapped in its database.
§6.1   Documentation is generated from proof, not written as aspiration.
§6.2   Always read before building.
§6.3   Every spec is living and tracked in the registry.
§7.0   Event ontology separation.
§7.1   Dual ledger architecture.
§7.2   Ideas cannot affect runtime.
§7.3   Cognition is not history.
§7.4   Track methods, solutions, and patterns.
§7.5   Classify idea failure: unresolved / rejected / abandoned.
§7.6   Codebase is a materialised view of the Upgrade Ledger.
§7.7   Bottleneck detection via ledger flow.
§7.8   Ledgers, not logs; every executable carries its ledger and only what it needs.
§8.1   Begin every session with context.
§8.2   Nothing passes the idea gate without surviving hostile review.
§8.3   WARP and Jaa are load-order prerequisites.
§8.4   Don't go in blind. Scan dependencies and consumers before changing any file; check for redundancy first.
§8.5   Always use component-based architecture — foundation/kernel first, then components (with id/parent/child) wired through the hook and event-bus registry, one module at a time, UI last via the interaction contract.
§8.6   Reuse before build. Read the codebase recursively; build outward from what exists.
§8.7   Full context before any change: loom map, spec, phasemap history, tool index — named, not vague. Enables real revert, not just diagnosis.
§8.8   Each new request is measured against the previous; the newer wins, the older is kept.
§9.1   RAID is the only write authority for requests.
§9.2   Ledger write before dispatch. Always.
§9.3   Held requests never leave the queue.
§9.4   Route depth is bounded. History is written on every hop.
§9.5   One UUID per request event. One hash per content artifact.
§9.6   Session UUID chain preserves continuity.
§10.1  Each data type has exactly one write authority.
§10.2  Projections are derived, not written.
§10.3  Competing truth layers are a system failure.
§10.4  Nodes are data; a node type is registered in the taxonomy before it enters a system's database.
§11.1  Every cause is as important as the conditions of its effect.
§11.2  Compounding effects are documented and named.
§11.3  Compound analysis is async, gated, and selective.
§11.4  The CFR ledger is a causal simulation substrate.
§11.5  Every measure is against its own established baseline: sigma deviation, delta gap, the center of its oscillation.
§12.1  Every runtime file has a brutal, recursive test suite.
§12.2  Tests are verification, not coverage.
§12.3  Expectation vs reality is always documented.
§12.4  Invariants crystallise from tests.
§12.5  The living spec documents drift.
§12.6  Every system and component has a diagnostic engine.
§13.1  Log system conditions, context, and intent.
§13.2  Every edge is named.
§13.3  Every fault class is named before it occurs.
§13.4  Consistency, context, and drift are first-class concerns.
§14.1  Every cross-system feature is a SISO pipeline.
§14.2  Gates are pure functions.
§14.3  Signature collision is a hard error.
§14.4  Infinite loop prevention is mandatory.
§14.5  The ledger is the learning system.
§14+   (2026-11-06, his) Features are transitions in the constraint field; SISO's rules stay as its compounds.
§15.1  Co-pilot iterates to fulfillment, not to a single attempt.
§15.2  Every iteration is a traceable event, not a hidden loop.
§15.3  Learning is cumulative, not per-request.
§16.1  Always close the nearest gap. The next bottleneck determines the next task.
§16.2  Systems must explain themselves. Debugging should read like a story.
§16.3  Invariants are sacred. Never violate a contract to "keep going."
§16.4  Simple things stay simple. Generalize only after repetition.
§16.5  Delete before you add. Every line is maintenance debt.
§16.6  The architecture decides. Convenience never outranks consistency.
§16.7  Every new abstraction must remove more complexity than it introduces.
§16.8  Names come from the architect; a primitive is never named by the builder.
§17.1  Every artifact has an owner.
§17.2  Every artifact has a lifecycle.
§17.3  Every decision is recorded — including alternatives and rejections.
§17.4  Every build is reproducible from an empty machine.
§17.5  Every output has provenance.
§17.6  The system is always auditable.
§17.7  Never fix the symptom twice.
§17.8  Every human decision is automatable.
§17.9  Evolution must be measurable.
§17.10 Verify before you promote. Cost cuts may skip soft checks, never hard ones.
§17.11 Every performance claim names its benchmark.
§17.12 Every change and every version is recorded in Versionium, in full; a record made while it is down waits, never dropped.
§17.13 No non-Emerge code unless the contract or the project names it; a missing capability is built.
```

> **§** End-state: as reliable, resilient, and flexible as possible — while remaining fluid.
> Novel, not neat little boxes. The codebase is a materialised view of the Upgrade Ledger.
> Ideas are input, not output. The sigma engine measures the flow between them.
> Every cause is as important as the conditions of its effect.
> Reality over appearance. Structure over speed. Foundations over features. Truth over convenience.
> **Let's make history.**
