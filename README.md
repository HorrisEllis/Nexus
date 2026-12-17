<!-- Rendered from docs/atlases/nexus.atlas.eg by emerge/kinds/atlas.eg (open it as atlas). Edit the .eg, not this file. -->
# NEXUS — Sovereign Multi-System Kernel

> **status: narrative rewritten 2026-12-04 (0.60.687): what Nexus is, can do, cannot do yet, and is going to do; the generated listings below are from the tree · full map (0.60.153)** · 15 systems (12 kernels + components + cos + core; cos since 0.39.341, ERAVOS deleted 0.60.83 at his call), every top-level directory placed, every system with an atlas of its own, and below the narrative every module and every file, every phase, the data structure, all of Idearium's routes and commands, and every release in his words, generated from the tree · each system is a module of NEXUS, and each module is its own modular system with components: the same shape, one zoom level further out.

**Author:** James Brooks (Erosmancer) · rheon.world · [The work, and the proof that it is his](docs/JAMES-BROOKS.md)

---

## How to read this atlas

This page is the Home of the `nexus` repo in Idearium. Everything written in code style here, every file-tree line, every port like :9000 and every name ending in -atlas.md is a live link, resolved against the immutable snapshot by [the resolver](idearium/repo/nexus-self.js) the page calls:

- a **system** name such as [`guardian`](guardian) or `ollama-bridge` opens that system's repo, nested under `nexus`, and its Home starts with the system's own atlas;
- a **file** such as [`lib/nexus-self/systems.js`](lib/nexus-self/systems.js) opens in its system repo's editor, on that file;
- a **directory** such as [`cos/testenv/`](cos/testenv/) opens its repo's Files tab, filtered to it;
- a **document**, any Markdown file, renders right here with its own references live, so `guardian-atlas.md` opens the nested atlas in place and the breadcrumb brings you back.

Under each system heading below, the page adds that system's live numbers from the last sync (files, versions, phases, symbols, import resolution) and two links: into its nested atlas, and into its repo. A reference the snapshot does not hold is struck through and says so; it is never guessed. [The page itself](idearium/ui/js/nexus-atlas.js) renders this Markdown, and [a test](tests/modules/test-nexus-atlas-refs.test.js) renders it the same way and resolves every reference against the real tree, so a dead link here fails the build rather than waiting for someone to click it.

---

## Read this first: what Nexus is for, the whole system, in his words

*Written 2026-11-17 at his ask: "somewhere the entire system is explained. im tired of having to repeat myself." This section is the one
place. Every other document details a part of it. When his words change it, it is updated here, with the date, and the old wording kept.*

### The dream

> "like i had a dream of using ai to speed up innovation and human advancement. nexus is that system. my framework is a piece. me and nexus are
> meant to improve each other. improving my cognition improves nexus and vise versa. thats the dream." (James Brooks, 2026-11-17)

Nexus is the system that turns that into practice. Two parts improve each other:

- **His framework**, written down. The axioms ([`docs/AXIOMS-v3.1.md`](docs/AXIOMS-v3.1.md)), the innovation toolkit (`docs/innovation-toolkit*.md`), and his
  way of building: map first, bottom up, sovereign systems, gates, contracts. Each use of it is tracked in [`docs/FRAMEWORK-THREADS.md`](docs/FRAMEWORK-THREADS.md),
  with the prediction written before the result.
- **Nexus**, the system built from that framework. What it learns (patterns, failures, crystals, benchmarks) goes back to him, and what he
  decides is recorded where the work lives and shapes the next run.

### The goal now

> "i need nexus coding asap. like basically dynamic end state. the pipeline is everything." · "nexus is built to replace you." (2026-11-17)

Nexus builds Nexus, with its own pipeline and local models. A paid model is needed only when a failure's root cause is beyond a local one.
The graph from today to that end state, tier by tier: [`raid/spec/2026-11-17-nexus-codes-itself-phasemap.spec`](raid/spec/2026-11-17-nexus-codes-itself-phasemap.spec) (NX1, NX2).

### How a request moves through Nexus

> "input into nexus goes to raid. creates a input node for the whats been reqeuested. then creates a dependancy graph of whats needed to
> fullfill the request creating a contract as setting is as the end state of the compartment. the dag is conditions needed in order to
> complete the request. basically no or i dont know isn't a anwser." · "each requests need a dag. the system needs to map before executing.
> that way it doesn't drift." (2026-11-17)

1. **Input → RAID.** Every input, from any surface (the CLI, cos.exe, Clear Glass, copilot), reaches RAID first. RAID lives in Cortex.
   RAID keeps the input as a `.input` node before it decides anything.
2. **A compartment and an open loop.** The request gets its own compartment: a work surface for the data, context and contracts it needs.
   The loop stays open until the contract is met or the DAG is complete.
3. **Map before executing.** RAID writes four things before any step runs, as files:
   - the DAG of what is needed (the conditions);
   - the contract (the end state it builds towards);
   - the stopping conditions (each gate's `pass_when`);
   - a test file that shapes what is expected.

   A step that answers to no DAG node is refused, so the run cannot drift.
4. **Nexus first, then outward.** Each thing the DAG needs is answered from Nexus first: the component store before anything is built,
   then Cortex's memory and vector memory, the associative lattice, each system's nodes, registry and routes, chat logs and the atlases.
   Then outward (an agent, the web). Then him, as a follow-up question. "No" and "I don't know" are not answers. A missing capability is
   built by Idearium.
5. **RAID decides and delivers.** RAID is the bridge. Copilot is a hat any agent can wear (his, 2026-11-17: "copilot is meant to be a hat that any agent casn wear"), not the router. It picks who does each step and reaches them through the one door that knows each
   agent's kind: Ollama first, Guardian's browser agents if needed (his, 2026-11-13). His preferences and fallbacks are RAID's settings
   (`raid tunables`).
6. **The pipeline runs it.** COS runs the request as a pipeline. Each step is an executable node file (`.pipeline`, `.framework`,
   `.process_step`), editable in Nexus and on the canvas. The pipeline makes the request programmable, observable, diagnosable and
   debuggable, and measures its bottlenecks. Emerge runs through it per word and per primitive, so a model of any size can do a step.
7. **Gates, nodes, versions, books.**
   - Gates hold context and persistence: what passed is kept, and a run resumes from its last passed gate.
   - Nodes keep the data through restarts. Nothing lives only in memory until the contract is met.
   - Versionium versions and snapshots each system, and the rewind engine restores a snapshot.
   - The fill index records what filled each need: context, system, agent or him, with the timestamp.
   - Failure modes, faults and gaps are written on the contract.
   - Each system keeps its own data, its own failure reports included (`<system>/data/failures/`, his 2026-11-17: "every system is meant to do that"). Cortex keeps the books, for query.

Stage by stage, with what is built and what is still a gap: [`raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec`](raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec) (L0–L14,
RL_D1–RL_D8). The pipeline itself, formally: [`cos/spec/pipeline.spec`](cos/spec/pipeline.spec) (PL-001..PL-012).

### What holds it together

- **Sovereign systems** (§5.9–§5.16). Each system owns its data, modules, commands and its own component registry, inside its own folder.
  Systems reach each other only by routes and the CLI server, so any one can be swapped. COS manages each system's `server.js`.
- **Emerge and CIE-EG**, his language. "emerge is built to code from structure, which is cie-eg … same archicture as each system, reducing
  the friction since its compatable from the bottom up." New code is Emerge (§17.13).
- **Nexus makes agents more capable** (his, 2026-11-17: "nexus is built to make agents more capabable by offloading onto nexus"). What an agent would
  have to hold (the map, the context, the steps, the checks) is held by Nexus, so the agent only does one small step.
- **Structure carries the complexity.** The Intelligence system and the agent tools do the complex reasoning. Idearium's chunker cuts the
  work into pieces one model can do. So the model doing the work can be small and local.
- **Persistence, provenance, proof.** Every change and version goes to Versionium. Every decision is quoted and dated where the work lives.
  Proof needs evidence that a stranger can run ([`docs/PROOF-OF-COMPETENCY.md`](docs/PROOF-OF-COMPETENCY.md)).

### What Nexus is becoming (added 2026-12-04, his words)

*Added at his ask, 2026-12-04: "can you update all of the intention of nexus to the atlas for the system so i don lose sight of what im
building towards." The sections above stand; this adds what he said on 2026-12-04, quoted as he said it. Each line names where the work lives.*

**Adaptive.**
> "i want it adaptive. nexus is meant to be an adaptive system." (2026-12-04)

A file runs by its kind and a box adapts: when a caller asks for another kind (built, emerge.adaptive A_D7), and by what the field reads
(open, A_D9, his cfr-cie.eg, not yet a file). Map: [`emerge/emerge/spec/emerge.adaptive.spec`](emerge/emerge/spec/emerge.adaptive.spec).

**Emergence: the conditions, not the steps.**
> "That's why the pipeline needs to understand what's needed from the systems. Or raid does. Like I said. A dag. Which is system wide.
> … Economy. Tokenizer. What model at what gate. This is emergence. Understanding the conditions to create an outcome." (2026-12-04)

Only what a run needs is loaded: "Only the model running should be loaded." Guardian and Clear Glass are needed only when a provider is
(CS4, [`docs/2026-10-23-cos-spine-phasemap.spec`](docs/2026-10-23-cos-spine-phasemap.spec)).

**Model and Emerge only.**
> "This should be model and emerge only since I believe it's possible. That is nexus. Imagine we have each systems process, events,
> runtime, state ran through the pipeline or automation" · "Copilot should be a hat not a whole system." (2026-12-04)

> "Moving from providers to models. That's the point of emerge. … each system will eventually use emerge.exe and route per component or
> capability. Each component is broken up into files. … That way we only use what's needed." · "Pillar is for reusable components and cross
> architecture primitives or principles. I'm using the structure to build nexus. Not the code. That's you." (2026-12-04)

Where: PC25 ([`docs/2026-11-08-pipeline-canvas-phasemap.spec`](docs/2026-11-08-pipeline-canvas-phasemap.spec)), DB1 ([`docs/2026-11-20-pipeline-components-to-pillar-phasemap.spec`](docs/2026-11-20-pipeline-components-to-pillar-phasemap.spec)).

**Separation without limitation.**
> "Everything needs a clear line of seperation but not limitation. Described but not defined." (2026-12-04)

**Systems run on their own; the supervisor watches.**
> "The supervisor is supposed to supervise, not control. Right? It's not supposed to take everything down with it. They need to be able
> to run independently, which is the point of replacing the server.js with an emerge.exe." (2026-12-04)

A stop is a shutdown sequence: each system wraps up its work, and the rewind engine saves the state (SR5,
[`docs/2026-11-26-cos-service-and-resources-phasemap.spec`](docs/2026-11-26-cos-service-and-resources-phasemap.spec); CP5).

**It all starts upstream: structural, never patched.**
> "Pipeline needs to work. Anything in the way. Needs to be solved. Not I don't know. Not a cheap patch job that the total sum of duct
> tape. Structural and systemic" · "Let's fix the service. It all starts upstream." (2026-12-04)

**The service, rebuilt bottom up in Emerge, and seen in Architect.**
> "We need to rebuild nssm in emerge and from the bottom up. I want to design this. This is the kind of thing I want to be able to open
> in architect and look at the layers. And edit the pieces using emerge." · "No it's shouldn't run as a limited account. This is an
> autonomous system." · "We should build that into cie-eg including the field." · "can we do that? then the service manager, then the
> service." (2026-12-04)

The order: Emerge first (adaptive boxes, the field deciding), then a service manager in Emerge, then COS's service on it. Each box is a
CIE-EG component with hooks; health is a field reading. CA9 ([`docs/2026-11-02-cos-the-application-phasemap.spec`](docs/2026-11-02-cos-the-application-phasemap.spec)).

**Architect is a tab in Idearium; its canvas becomes the pipeline canvas.**
> "Tab in idearium" · "architect is a way of it's a visual canvas which I want to move to the canvas UI for modifying the architecture of
> the system." (2026-12-04)

**Hats and lenses (pinned).** Agents are agnostic and wear hats that change their intention and job; he also wants lenses. TN6
([`docs/2026-11-26-talk-to-nexus-phasemap.spec`](docs/2026-11-26-talk-to-nexus-phasemap.spec)).

**Why it matters, and the pace.**
> "Yeah this is my only way to financial independence we're not doing that much work right until nexus can do it itself" · "the pipeline
> is everything right now. And getting COS to stop crashing." (2026-12-04)

The big migrations wait until Nexus can do them itself. Until then: the pipeline working, and COS not crashing.

### Nexus's shape, 2026-12-12 (his; the wording above is kept)
*Mapped in [`docs/architecture-spec/architecture-spec.spec`](docs/architecture-spec/architecture-spec.spec), ADDENDUM 2026-12-12. Not built yet: what exists today is said under each layer.
Everything missing or unknown is a gap with its type, in the gap field ([`lib/gap-field.js`](lib/gap-field.js)).*

> "raid is the core, cortex is above. using raid as the event bus, raid connects directory to the service one layer below cos supervuiser."
> · "each systems core is the systems runtime. also its crf-cie-eg, the drawbridge." · "each system hooks into raids core, and interact
> through it using an interaction contract that must update with the system using the crf-cie-eg." · "cos supervises." (2026-12-12)

The layers, bottom up:
- **The service**, one layer below COS's supervisor. RAID connects to it directly.
- **RAID, the core and the event bus.** Every system hooks into it and reaches the others only through it, by its interaction contract.
  Its modules: intelligence, the pipeline, the automation engine (workflow), the canvas, copilot, Clear Glass ("Clear Glass in RAID. as a
  module."), and WARP 2 ("yes as a module for reasoning, and the pipeline"). Today RAID's core, [`raid/core/field.eg`](raid/core/field.eg), is already built on
  Emerge's field (`field.eg` and `warp.eg`, carried in emerge.exe); the canvas, pipeline editor and workflow pages are still in [`cos/ui/`](cos/ui/).
- **Cortex, above RAID**, using RAID as its event bus: the book keeper of every system, graphs, memory, models, learning, failure modes,
  "well organized and sorted and tracked and tagged". Copilot reads all of it. "raid would merge" with Cortex (his answer, 2026-12-12).
- **COS supervises, and COS is Nexus.** COS and Compartment OS are one project ("compartment os and cos are the same project", 2026-12-11).
  Idearium and Versionium merge into it. Idearium's repo management, compartment controls, architect, spatial void and spec workshop
  become one EGX compartment that runs in EGX without Electron. Add system takes a folder, a zip or a git URL (to build).
- **Each system's core**, `<system>/<system>.eg`, is its runtime and its drawbridge (CRF-CIE-EG), and its interaction contract updates
  with it. Today cores exist for clear-glass, cortex, diagnostic, inference, raid, cos and versionium, but each still runs from a Node
  entry beside it; guardian and intelligence have none; every `interaction-contract.json` is a static file.
- **Emergence, the single UI** for the entire system, built for the system and for copilot; EGX makes it adaptive, changing for each
  system ("then we can use egx to create a adaptive ui that changes for each system").
- **Inference** holds Guardian as an engine, until Clear Glass's native features replace it.
- **Emerge** holds Pillar; lib and Pillar merge as much as possible.
- **Retired and deleted**, each after its callers are moved or retired: Loom, Architect (the system), Orchestrator.

The gap types are his (2026-12-06, made system wide 2026-12-12: "anywhere there is something missing, or unknown, we impliment a gap.
for the models, for data, for the system. track the gap with the gap types."): ambiguity, uncertainty, missing dependency, missing
context. This shape's open gaps, 2026-12-12: 18 (missing dependency 9, ambiguity 4, missing context 4, uncertainty 1).

---

## What Nexus is (rewritten 2026-12-04)

*Rewritten 2026-12-04 at his ask: "like everything it is going to do. what it is. what it can do. what it can't do. needs to be fully updated."
The narrative it replaces (written at 0.60.153, October 2026: "a personal AI operating system built as one Node.js monorepo" that "drives real
provider chats in browser tabs") is kept whole in [the archive](docs/atlases/_archive/nexus-atlas.narrative.before-2026-12-04.md) (§0.3). Every "can" below
names its evidence (the release, the test, the run); every "cannot" names the phase that owns it. What was not checked says so.*

Nexus is James Brooks's adaptive system ("nexus is meant to be an adaptive system", 2026-12-04): a set of sovereign systems, run and
supervised by COS, that is meant to build itself with local models and his language, Emerge, until it needs no provider and no other
language ("This should be model and emerge only since I believe it's possible. That is nexus.", 2026-12-04). It is built from his framework
(the axioms, the innovation toolkit, map first, bottom up, gates and contracts) and is meant to improve with him (the dream, above).

Three things carry everything else:

- **COS**, the Compartment OS. Its manager (port 7799) is the supervisor: it starts, watches and wakes every system, and on his machine
  it runs as the Windows service NexusCOS. It holds the pipeline and the automation engine. It is meant to become an operating system.
- **Emerge and CIE-EG**, his language and its contract model: components with private state, hooks, roads checked by a gate, a
  hash-chained ledger, and the ledger read as a field. New code is Emerge (§17.13). Native Emerge builds Windows programs (emerge.exe).
- **The pipeline**, in COS: every request a run with its DAG, its contract (the end state) and its gates, each step a node file, run and
  watched on the canvas. "the pipeline is everything right now." (2026-12-04)

---

## The systems today

Read live from COS's manager (its systems route, /api/cos/systems), 2026-12-04, with the code census taken the same day (JavaScript and Emerge lines per
folder). "on demand" means COS starts it when a step or a caller names it, not at boot (his CS4, 0.60.683). What each is becoming is his
call, quoted in "What Nexus is becoming" above.

---

| system | port | at the census | what it is | what it is becoming (his) | where |
|---|---|---|---|---|---|
| [`cos`](cos) | 7799 | up (the supervisor) · 80,174 JS / 5,962 .eg | the supervisor, the pipeline, automation, the service host, remote access | an operating system; its service rebuilt in Emerge (CA9) | [atlas](docs/atlases/cos-atlas.md) · [spec](cos/spec) · [folder](cos) |
| [`cortex`](cortex) | 3748 | up · 14,779 JS | memory, the books, RAID (routing and decisions) | stays; RAID decides what every request needs | [atlas](docs/atlases/cortex-atlas.md) · [spec](cortex/spec) · [folder](cortex) |
| [`emerge`](emerge) | 4900 | up, on demand · 32,488 JS / 17,785 .eg | the language, its compiler, emerge.exe, the field | every system on emerge.exe, routed per component (DB1) | [spec](emerge/emerge/spec) · [folder](emerge) |
| [`idearium`](idearium) | 4800 | up, on demand · 61,422 JS / 807 .eg | ideas, specs, repos, phases, this atlas | his own workspace; its pipeline code moves to COS (PC33) | [atlas](docs/atlases/idearium-atlas.md) · [spec](raid/pipeline/idearium/spec) · [folder](idearium) |
| model engines | 9942–10809 | declared, on demand | the model server's engines (llama-server): the 3b and 7b coders, smallthinker, llama3.2 3b, DeepSeek Coder v2 lite | the only models loaded are the ones a run needs | [folder](inference) |
| [`versionium`](versionium) | 3754 | degraded · 3,197 JS | every change and version recorded | stays | [atlas](docs/atlases/versionium-atlas.md) · [spec](versionium/spec) · [folder](versionium) |
| [`intelligence`](intelligence) | 3753 | declared, on demand · 18,068 JS | CFR, sigma, RFR2, the causal field | its field already ported to Emerge (RF1, CF1, EM2) | [atlas](docs/atlases/intelligence-atlas.md) · [spec](intelligence/spec) · [folder](intelligence) |
| [`diagnostic`](diagnostic) | 7825 | declared, on demand · 4,001 JS | ledgers, gaps, heal loop |  | [atlas](docs/atlases/diagnostic-atlas.md) · [spec](diagnostic/spec) · [folder](diagnostic) |
| [`guardian`](guardian) | 7820 | declared, on demand · 30,740 JS | provider tabs and jobs | only when a provider is needed (CS4); into the model server as an engine (PC25) | [atlas](docs/atlases/guardian-atlas.md) · [spec](guardian/spec) · [folder](guardian) |
| [`clear-glass`](clear-glass) | 7704 | declared, on demand · 65,836 JS | his browser; UI tests drive it | only when a provider is needed (CS4) | [atlas](docs/atlases/clear-glass-atlas.md) · [spec](clear-glass/spec) · [folder](clear-glass) |
| [`copilot`](copilot) | 3750 | declared, on demand · 13,628 JS | intent, context, the tool loop | "a hat not a whole system" (2026-12-04) | [atlas](docs/atlases/copilot-atlas.md) · [spec](raid/copilot/spec) · [folder](copilot) |
| `ollama-bridge` | 3749 | declared, on demand · 2,645 JS | the old door to Ollama | replaced by the model server (PC25) | [atlas](docs/atlases/ollama-atlas.md) · [spec](inference/ollama/spec) · [folder](ollama) |
| [`orchestrator`](orchestrator) | 9000 | declared, not running · 10,382 JS | the old engine and UI server | its automation engine moved to COS | [atlas](docs/atlases/orchestrator-atlas.md) · [spec](orchestrator/spec) · [folder](orchestrator) |
| [`architect`](architect) | 3747 | declared, on demand · 1,830 JS | hooks, blueprints, the block canvas | "Tab in idearium" (2026-12-04); its canvas becomes the pipeline canvas | [atlas](docs/atlases/architect-atlas.md) · [spec](architect/spec) · [folder](architect) |
| [`loom`](loom) | 3752 | declared, on demand · 10,046 JS | the old combined registry | "Loom is going to be removed" (2026-11-03); each system's registry is its own | [atlas](docs/atlases/loom-atlas.md) · [spec](loom/spec) · [folder](loom) |
| `core` ([`lib/`](lib/)) | none | 131,813 JS | shared libraries | "lib is not a directory for anything that a system uses" (2026-11-03): each piece moves to its owner | [atlas](docs/atlases/core-atlas.md) · [spec](lib/spec) · [folder](lib) |

---

In all: about 490,000 lines of JavaScript and 26,000 lines of Emerge (census, 2026-12-04).

---

## What it can do now

Each line is a built phase in the phase ledger, with its release or test. Since 2026-11-15, 94 phases were logged built.

**Run and supervise itself.**
- COS starts, watches and adopts every system; systems run outside COS's tree and outlive a COS restart (MG15, test-cos-outlive 6/6; MG21).
- A busy system is not killed as dead (MG15c); a slow COS is left alone by the service (SR5, 0.60.685).
- Only what is needed starts: nearly every system is on demand; a pipeline step that names a system wakes it (CS4, 0.60.683).
- The model server runs its own engines on demand, adopts running ones, ends strays, idles them out (PC18, PC20, 0.60.649–0.60.656).
- A stop asks COS to shut down its systems before anything is ended (SR5, 0.60.685; takes effect at the service's next start).
- Each system's lines stay in its own log; the service's pipe no longer carries them (SR5, 0.60.684).

**Take a request through the pipeline.**
- RAID routes every interaction and decides fit (PC16, OL4a); a request is translated into the field at RAID's door (W4, W5).
- A pipeline is a contract: the request first, the end state last, gates between (PC31); the DAG is planned backwards from the end state, in
  Emerge (UD24, cos/pipeline/backward.eg, cos/build/backplan.eg 5/5).
- Runs resume from their finished steps; a failed step's branches are its recovery; lineage grows on the canvas (PC8, PC26).
- The canvas opens fast and redraws only what changed (PC8 124 ms, PC42); progress is a tab on it (PC7).
- Copilot starts a pipeline that builds a named phase through COS's door (PC29).

**Code with small local models.**
- The rung: a phase cut into pieces a 3b model can write, each through gates (gaps, autocorrect, hints, the regression gate, the adversary
  gate, the contract at every level), now in COS (PC33 slices 1 and 2; EMB8, EMB9, EMB12, EMB14).
- A model is offered only the tools a piece needs, within its budget (EMB8); the 3b used tools through the model server and corrected itself
  (TN4, proven).
- A pipeline landed Emerge code into Nexus by itself (PC37, cos/pipeline/chain.eg).

**Emerge.**
- emerge.exe compiles itself on Windows to a fixed point (CIE12: stage 1 by the interpreter 54 s, stage 2 by emerge.exe 3 s).
- Native Windows programs, windows and callbacks; the COS session hook in native Emerge (CA4).
- Adaptive files: a file runs by its kind, boxes in his own format with ids and uuids, a build kept by its hash, a box adapts to a kind on
  request, and kinds are dropped-in bundles (AD0, AD1, AD10; test-emerge-adaptive 25/25).
- WARP 2, the causal layer and the relational field in Emerge (EM2, CF1, RF1, W2); SISO replaced in Idearium's spec compiler (EM2).

**Elsewhere.**
- Remote access through the tunnel, with writes only for a verified Cloudflare Access token (SC22; session of 2026-12-03).
- Clear Glass: profiles as the source of truth, an account per login per site, the Firefox import (AC10, AC11, BS1).

---

## What it cannot do yet

Each with the phase or record that owns it. These are what stands between today and what he is building towards.

**COS is not yet stable.**
- COS froze 745 minutes between 2026-11-30 and 2026-12-03. Free memory was under 20% before every long freeze, and the first hour after a start
  freezes most. Two causes are fixed (0.60.684, 0.60.685); memory pressure from model engines and about 20 Node processes is not (SR5).
- The service is still C# (cos-svc.exe), not Emerge; nothing groups what it starts (no job object); a stop does not yet ask each system to
  wrap up, and the rewind engine does not save the state (CA9 b and c, SR5, CP5).
- Versionium reads degraded (1.5 GB, its health not answering since 2026-12-03); records wait in the buffer. The orchestrator is not running.

**The pipeline does not yet build without help.**
- EMB3's build landed 6 of its 13 pieces; one is held on a wrong example a model made (session of 2026-12-04, morning). T23's predictions wait
  on the next build.
- Idearium's pipeline and agent features are partly in COS (PC33 slices 1 and 2 of more).
- The canvas cannot yet change the architecture; Architect's canvas has not moved (PC8).

**Emerge is not yet the whole of Nexus.**
- About 490,000 lines of JavaScript against 26,000 of Emerge (census 2026-12-04).
- A file's boxes are not yet each run by their own handler (AD2); emerge.exe does not yet open a file by its kind (AD9); a box does not yet
  adapt by what the field reads (AD11); native Emerge cannot yet answer Windows' service manager (AD12).
- On Windows the interpreter cannot wait on a process it starts (proc_wait reads Linux's /proc).
- No base model for Emerge yet: the training ledger is still to build (OL10).

**Its own bookkeeping has gaps.**
- Loom still runs, and lib/component-registry.js is still one central store: both are violations of his per-system registries to undo (§5.16).
- The phase ledger reads only `docs/*-phasemap.spec`, so a system's own spec (Emerge's included) cannot log a phase as built.
- test-nexus-atlas-refs, which checks every link on this page, crashes on Windows before it reads it.
- Agents wearing hats and lenses are pinned, not built (TN6).
- Nothing since the session of 2026-12-03 is committed.

---

## What it is going to do

His order, in his words, with what it means here. The detail and the dates are in "What Nexus is becoming" above.

1. **The pipeline working, and COS not crashing.** "the pipeline is everything right now. And getting COS to stop crashing." Structural, never
   patched ("Not a cheap patch job that the total sum of duct tape. Structural and systemic"), starting upstream with the service.
2. **The service rebuilt in Emerge, from the bottom up, adaptive.** "then the service manager, then the service." Emerge first (AD2, AD9, AD11,
   AD12), then a service manager in Emerge for anything (CA9 b), then COS's service as one file of boxes on it (CA9 c), opened in Architect as
   layers, each box a CIE-EG component with hooks, its health read from the field. LocalSystem stays: "This is an autonomous system."
3. **Model and Emerge only.** Each system's process, events, runtime and state run through the pipeline; each system on emerge.exe, routed per
   component or capability; providers only when needed; Copilot a hat; only the model a run needs loaded.
4. **Adaptive everywhere.** A file runs by its kind, a box adapts on request and by the field; RAID and the DAG decide what each request needs
   ("This is emergence. Understanding the conditions to create an outcome.").
5. **Local models until a base model.** "need to focus on the coding with local models until we can train a base model." (2026-11-20). Then
   genesis as the end goal.
6. **Nexus does the big migrations itself.** "we're not doing that much work right until nexus can do it itself" (2026-12-04): described, not
   defined, until Nexus can carry them out.
7. **Genesis, the reusable core anything builds from (2026-12-05/06).** "the genesis template with emerge. imagine. thats a core that can be
   any project. as small as possible. resuable across any project. a contraint field of transformation" · "the idea is  a seed waiting to be
   planted into the core like a seed into a pot of soil. the canvas tracks the lineage, it does that already." · "the end-state is the minimum
   desired outcome for the emergent idea. the conditions are the dag and pre-req to map it all out bidirectionally from the end-state"
   - **The core.** Genesis in Emerge: one small core, the same for every project, a constraint field of transformation (CRF-CIE-EG, his field,
     `emerge/field/field.eg`). The idea is the seed; the core is the soil; every project differs only in what grows on it.
   - **The end state and the conditions.** The end state is the minimum desired outcome; the conditions are the DAG and its prerequisites, mapped
     both ways from the end state (his bidirectional causal chain, FA11, [`lib/intent-flow.js`](lib/intent-flow.js)). The canvas tracks the lineage from seed to end state.
   - **Deterministic, then probabilistic.** "each system starts on a deterministic foundation, copies a genesis compartment and creates a new system
     from it. then uses the spec as a map to build on top of it. deterministic structure, field builds it. its like my ideation method." Only what
     is verified, tested and grounded in evidence is foundation; the rest ("hypothetic, theoretical, fantasy or belief") is the open loop, held as
     gaps until tested.
   - **Compartments are constraint fields.** "compartments in cos are the constaint fields that define the structure. hold the resuable components."
     The reusable components are the first file in the compartment.
   - **One source of truth, split by owner.** "raid has idearium with the specs. cos has the templates". Today the templates (genesis.spec and the
     rest) sit in [`raid/pipeline/idearium/spec-engine/templates/`](raid/pipeline/idearium/spec-engine/templates/); they move to COS.
   - **Inference is the first seed.** "inference needs built using genesis. could be the first full emergent system." Its server an Emerge program
     run by emerge.exe, its drawbridge to COS's supervisor and to RAID, its own database; it runs only the model a contract asks for ("it only runs
     the model it needs. contract driven" · "raid should be in charge of that. dag and contract hub").
   - **Its name: emerge.eg (2026-12-06).** "i want it to be emerge.eg." · asked whether he meant the core, since no emerge.eg exists yet: "i
     know but were making our own operating system at somepoint". The core is one file, `emerge.eg`: the seed of every project and, later, of
     his own operating system ("keep in mind we will be making our own operating system", 2026-11-14; "imagine if we had our own operating
     system we could make page or swapfiles", 2026-11-25). The reading that "it" is the core, not the name CIE-EG, is the coder's, to confirm.
   - **The primitives define the shape; the rest can be anything.** "like imagine how cheap that would be. you define the primitives for the
     shape. then the rest can be anything" (2026-12-06). The shape's primitives (his names, §16.8) are defined and tested once in `emerge.eg`;
     everything built on them is fill, checked against the shape. That it is cheaper is a prediction, to be measured: the cost per project built
     on `emerge.eg` against today's, inference first.
   - **Ground up, aware of itself.** "like this is ground up. think about that from os to application. completely aware of itselff"
     (2026-12-06). The same `emerge.eg` shape at every level (the OS, COS, each system, each application), so each level reads its own
     structure the same way: its fields, constraints and relations, what is foundation and what is still a gap. It carries his 2026-10-24
     "a component registry for each incremement … as the spine for wiring each level of recursion" (drawbridge map, addendum g) and
     systems announcing themselves (§5.17) down to the shape itself.
   - **The documents, both end state first** ("Like im using the end state first to work from the end state to work on nexus while giving it
     the ability to do so" · "emerge is its own project." · "both. also the framework proof.", 2026-12-06): the core itself is Emerge's, in
     Emerge's own project (github.com/HorrisEllis/Emerge, `docs/the-core.eg`); how Nexus builds itself from it is Nexus's,
     [`docs/2026-12-06-nexus-from-the-core.eg`](docs/2026-12-06-nexus-from-the-core.eg). Each holds the end state, the method or conditions, the foundation with its evidence, the open
     gaps and the lineage. The framework thread is T24 in [`docs/FRAMEWORK-THREADS.md`](docs/FRAMEWORK-THREADS.md): conceptual, four predictions registered before anything
     is built.
   - **Where it is mapped (not built):** MG2 in [`docs/2026-10-24-cos-manager-phasemap.spec`](docs/2026-10-24-cos-manager-phasemap.spec) (the core, compartments, templates), CIE10 in
     [`docs/2026-11-06-cie-eg-build-phasemap.spec`](docs/2026-11-06-cie-eg-build-phasemap.spec) (inference first on emerge.exe), PG4 in [`docs/2026-11-25-cos-pages-the-models-phasemap.spec`](docs/2026-11-25-cos-pages-the-models-phasemap.spec) (RAID
     books each step's model when it makes the DAG). Logged in the phase ledger.

---

## How a request moves today

The request lifecycle in his words is in "Read this first" above. What runs today, briefly:

- **In.** A prompt arrives from a screen (COS's console, Idearium, Clear Glass) or an agent's command. RAID (in Cortex) routes it and decides
  fit; the field's front door reads its intent (W4, W5).
- **Planned.** COS writes the run: the request node, the DAG backwards from the end state, the gates, the contract, each a node file.
- **Run.** Each step goes to the agent or model RAID names: the model server's local engines first, Guardian's provider tabs only when a step
  needs a provider. Code is written by the rung, piece by piece, each piece through its gates.
- **Kept.** Gates keep what passed, so a run resumes from its last passed gate; each system keeps its own data and failures; Versionium records
  every change; Cortex keeps the books.

The October picture of this (Copilot as the router, Guardian first, Loom as the registry) is in the archive.

---

## How Nexus knows itself

- **Each system's own component registry**, served by that system: "The drawbridge is the the component registry, which is also the event bus,
  and interaction contract and bridge into the compartment." (2026-11-03). The system registry connects them; COS uses it to orchestrate.
- **The maps.** The specs and phasemaps (`docs/*-phasemap.spec`, each system's `<system>/spec/`), the phase ledger
  ([`raid/pipeline/idearium/phases/LEDGER.jsonl`](raid/pipeline/idearium/phases/LEDGER.jsonl)), the session ledger ([`docs/SESSION-LEDGER.jsonl`](docs/SESSION-LEDGER.jsonl)), and these atlases.
- **The field.** CIE-EG's ledger read as a field (coherence, friction, resonance, entropy; why, at, blame) is how a run, and soon the service,
  says what state it is in and why.

---

## Governing law

The axioms are law ([`docs/AXIOMS-v3.1.md`](docs/AXIOMS-v3.1.md)). The working contract is the root [`CLAUDE.md`](CLAUDE.md) (distilled) and [`docs/CLAUDE.md`](docs/CLAUDE.md) (whole). The rules
that bite most: map before build, reuse before build, phases expand and are logged, every system sovereign, no new code that is not Emerge,
nothing lives only in memory, and his words quoted with their dates wherever the work lives.

---

## File structure

*As written at 0.60.153 (October 2026), kept here because its links still resolve. Some lines are history (retired, moved); the live list of
systems is the table above.*
Every top-level directory of the tree, with the system that owns it. Directories that are runtime state (any data folder, node_modules, .git, _archive) are never part of the snapshot and are not listed.

```
nexus/
  orchestrator/          orchestrator — root coordinator :9000
  cortex/                cortex — memory core, organs, RAID :3748
  guardian/              guardian — AI engine, provider tabs, jobs :7820
  idearium/              idearium — ideas, specs, repos, this page :4800
  architect/             architect — hooks, blueprints, block canvas :3747
  diagnostic/            diagnostic — ledgers, gaps, heal loop :7825
  intelligence/          intelligence — CFR, sigma, RFR2, causal :3753
  ollama/                ollama-bridge — local models :3749
  versionium/            versionium — causal version control :3754
  copilot/               copilot — intent, context, tool loop :3750
  loom/                  loom — component/hook/wire registry :3752
  clear-glass/           clear-glass — the sovereign browser :7704
  lib/                   core — shared libraries (about 525 files)
  cos/                   cos — Compartment OS: compartments, branches, runtimes, test VM
  lib/cli/               core — the nexus command line
  lib/nexus/             core — autopilot, the bus, query and connect layers
  lib/warp/              core — the five-primitive event spine
  lib/siso/              core — single input, single output: Event, Gate, Stream
  (retired) jaa           retired 2026-10-24 — the JAA table schema
  lib/contracts/         core — the NEXUS interaction contract and contract nodes
  lib/hooks/             core — per-system hook declarations
  (retired) seams  retired 2026-10-24 — seam contracts and the port table
  orchestrator/auth/     orchestrator — sovereign authentication
  cos/security/          cos — the encrypted remote-session channel and kill switch
  lib/meta/              core — domain-agnostic measurement (confidence, lattice)
  guardian/mesh/         guardian — networking daemons ported from BrainOS
  cos/remote-desktop/    cos — remote desktop host, viewer and bridge-os-core (COS front end)
  lib/emerge/            core — the .eg DSL runtime and spec compiler
  lib/emergence/         core — James's Emergence: observation that feeds back into observation, on WARP
  clear-glass/erosmancer/  clear-glass — ErosmancerOS, CDP browser automation
  lib/cockpit/           core — the forge IDE spec and its core
  idearium/architecture-spec/  idearium — the scaffold every new system is built on
  products/              core — what Nexus is made into: Flight Recorder
  (service split)        split 2026-10-24 — guardian/guardian-service.js, cortex/cortex-service.js, idearium/idearium-service.js
  lib/sentinel/          core — the sentinel's interaction contract
  scripts/               core — verification and release scripts
  skills/                core — session skills (changelog, persona)
  cos/tablet/            cos — the tablet homepage and 3D map (COS front end)
  lib/ui/                core — UI shells: home, tv-shell, brainos
  docs/                  core — axioms, specs, phasemaps, handoffs, atlases
  tests/                 core — every suite and its runners
```

> **2026-10-24 (0.60.236, RF2).** James: "need the systems soveriegn" · "remote desktop, tablet was meant to tbe the front end for cos" · "security goes with remote desktop". The folders that were not one of the 15 systems moved into the system that uses them (lib/architecture-apply.js; git kept each file's history): auth → orchestrator, mesh → guardian, idearium/architecture-spec → idearium, erosmancer → clear-glass, remote-desktop, security and tablet → cos, service/ split into guardian, cortex and idearium; jaa and seams retired to _archive/2026-10-24-retired-systems/. The rest (cockpit, contracts, hooks, meta, sentinel, siso, ui, emerge, emergence, warp, nexus, cli) are next, into lib/.


Each directory is described in its own section: the twelve kernels under **The modules**, and every `core` directory under **core, directory by directory**.

---

## His words, his work, and the proof

*Added 2026-12-04, his: "i mean look at my quotes, proof. a ton of things this needs to be." The atlas is the way in to all of it.*

- **Who he is and what is his, checkable:** [`docs/JAMES-BROOKS.md`](docs/JAMES-BROOKS.md).
- **Proof of competency** (his words, the call against an alternative, something a stranger can run): [`docs/PROOF-OF-COMPETENCY.md`](docs/PROOF-OF-COMPETENCY.md).
- **Every use of his framework, executed or conceptual, predictions before results:** [`docs/FRAMEWORK-THREADS.md`](docs/FRAMEWORK-THREADS.md).
- **Every measured run** (Emerge, Nexus, his framework): [`docs/BENCHMARKS.md`](docs/BENCHMARKS.md).
- **His law:** [`docs/AXIOMS-v3.1.md`](docs/AXIOMS-v3.1.md). **His framework:** [`docs/innovation-toolkit-main.md`](docs/innovation-toolkit-main.md).
- **The working contract** (his rules, each with his words and date): [`CLAUDE.md`](CLAUDE.md), whole in [`docs/CLAUDE.md`](docs/CLAUDE.md).
- **What happened, session by session:** [`docs/SESSION-LEDGER.jsonl`](docs/SESSION-LEDGER.jsonl). **Every phase written, expanded, built or closed:** [`raid/pipeline/idearium/phases/LEDGER.jsonl`](raid/pipeline/idearium/phases/LEDGER.jsonl).
- **Every release in his words:** the changelog ledger below, and [`lib/version.js`](lib/version.js).

---

## The changelog ledger

Every release, newest first: its version, its date and its title, each linked to its changelog (Versionium's, §17.12). Generated from the folder each time the atlas is rendered.

<details>
<summary>915 releases</summary>

| release | what it was (its changelog's first line) |
|---|---|
| [0.60.720](versionium/changelogs/CHANGELOG-0.60.720.md) | inference can be managed from its cockpit |
| [0.60.719](versionium/changelogs/CHANGELOG-0.60.719.md) | the tunnel is a switch that stays on |
| [0.60.718](versionium/changelogs/CHANGELOG-0.60.718.md) | one .eg: the screen and the code behind it |
| [0.60.717](versionium/changelogs/CHANGELOG-0.60.717.md) | 2026-12-05 — import any project into a COS compartment, and release it; RF1 decided as the one judge |
| [0.60.716](versionium/changelogs/CHANGELOG-0.60.716.md) | 2026-12-04 — the cockpit reloads itself when its code changes; CRF-CIE-EG is the name |
| [0.60.715](versionium/changelogs/CHANGELOG-0.60.715.md) | 2026-12-04 — every component's CRF-CIE-EG ledger on disk (AD17 a) |
| [0.60.714](versionium/changelogs/CHANGELOG-0.60.714.md) | 2026-12-04 — the drawbridge is CRF-CIE-EG: the gate in Emerge, adapting through it |
| [0.60.713](versionium/changelogs/CHANGELOG-0.60.713.md) | 2026-12-04 — RAID owns its data; a box adapts by the field (AD11) |
| [0.60.712](versionium/changelogs/CHANGELOG-0.60.712.md) | 2026-12-04 — systems are found by their heartbeat; the cockpit counts and names them as they are |
| [0.60.711](versionium/changelogs/CHANGELOG-0.60.711.md) | 2026-12-04 — the migration finished: Idearium into RAID; Copilot and Ollama into inference |
| [0.60.710](versionium/changelogs/CHANGELOG-0.60.710.md) | 2026-12-04 — the pipeline forms from data on disk; a compartment per request; the refactor tool; the canvas in pages |
| [0.60.709](versionium/changelogs/CHANGELOG-0.60.709.md) | regions never free what is still reachable |
| [0.60.708](versionium/changelogs/CHANGELOG-0.60.708.md) | every program keeps its event ledger: CIE-EG's ledger on disk carried inside the compiler |
| [0.60.707](versionium/changelogs/CHANGELOG-0.60.707.md) | AD7's Markdown half: documents into his format, checked there and back; EmergentGraphics has no .md left |
| [0.60.706](versionium/changelogs/CHANGELOG-0.60.706.md) | opening a scene .eg plays it: the scene kind builds EmergentGraphics' player itself |
| [0.60.705](versionium/changelogs/CHANGELOG-0.60.705.md) | pixel_blend_row: a row of pixels blended natively, for EmergentGraphics' see-through fills |
| [0.60.704](versionium/changelogs/CHANGELOG-0.60.704.md) | the surface door's tick rate (surface_rate), for EmergentGraphics' motion |
| [0.60.703](versionium/changelogs/CHANGELOG-0.60.703.md) | 2026-12-05 — scene is a kind: a scene box opens in EmergentGraphics (AD3, its scene part) |
| [0.60.702](versionium/changelogs/CHANGELOG-0.60.702.md) | 2026-12-04 — COS and its systems beat into the service's pulse (PR4 slice c) |
| [0.60.701](versionium/changelogs/CHANGELOG-0.60.701.md) | 2026-12-04 — the pulse layer in the service (PR4 slice b) |
| [0.60.700](versionium/changelogs/CHANGELOG-0.60.700.md) | 2026-12-04 — COS's service, rebuilt on the Emerge service manager (CA9 c) |
| [0.60.699](versionium/changelogs/CHANGELOG-0.60.699.md) | 2026-12-04 — one packet, natively (PR4 slice a) |
| [0.60.698](versionium/changelogs/CHANGELOG-0.60.698.md) | 2026-12-04 — native append: the ledger file grows by its new record, never rewritten |
| [0.60.697](versionium/changelogs/CHANGELOG-0.60.697.md) | 2026-12-04 — Emerge's data in Emerge's own folder; install says when the service is already installed |
| [0.60.696](versionium/changelogs/CHANGELOG-0.60.696.md) | 2026-12-04 — the service manager reworked by the day's laws: each layer carries its own code; the stop is unwind_sequence; the test is Emerge |
| [0.60.695](versionium/changelogs/CHANGELOG-0.60.695.md) | 2026-12-04 — the service manager in Emerge (CA9 b, first slice) |
| [0.60.694](versionium/changelogs/CHANGELOG-0.60.694.md) | 2026-12-04 — native Emerge answers Windows' Service Control Manager (AD12, first slice) |
| [0.60.693](versionium/changelogs/CHANGELOG-0.60.693.md) | 2026-12-04 — a file of boxes: each box opens by its own kind, built on its own; the gate is the file |
| [0.60.692](versionium/changelogs/CHANGELOG-0.60.692.md) | 2026-12-04 — emerge.exe opens a box file by its kind: Emerge itself is adaptive |
| [0.60.691](versionium/changelogs/CHANGELOG-0.60.691.md) | 2026-12-04 — COS measured: 141 stalls in a day; each stall now says whether it is COS or the machine |
| [0.60.690](versionium/changelogs/CHANGELOG-0.60.690.md) | 2026-12-04 — kinds as plain .eg files, the core in its own folder, and no two files can declare one kind |
| [0.60.689](versionium/changelogs/CHANGELOG-0.60.689.md) | 2026-12-04 — kinds are modular and disposable: one file each, a schema they are checked against, a template; delete one and nothing breaks |
| [0.60.688](versionium/changelogs/CHANGELOG-0.60.688.md) | 2026-12-04 — the atlas is an adaptive .eg file: the README rendered from it, a link for every reference, a ledger of every release |
| [0.60.687](versionium/changelogs/CHANGELOG-0.60.687.md) | 2026-12-04 — the Nexus atlas: what it is, what it can do, what it cannot, what it is going to do |
| [0.60.686](versionium/changelogs/CHANGELOG-0.60.686.md) | 2026-12-04 — Emerge adaptive to the bottom: kinds are bundles; the service rebuilt in Emerge, phased |
| [0.60.685](versionium/changelogs/CHANGELOG-0.60.685.md) | 2026-12-04 — the service supervises, not controls: logs held open, a slow COS left alone, a stop asks first |
| [0.60.684](versionium/changelogs/CHANGELOG-0.60.684.md) | 2026-12-04 — a system's log stays in its own file; COS stops copying it into the service's pipe |
| [0.60.683](versionium/changelogs/CHANGELOG-0.60.683.md) | 2026-12-04 — COS starts only what the pipeline needs: Guardian and Clear Glass on demand |
| [0.60.682](versionium/changelogs/CHANGELOG-0.60.682.md) | 2026-12-03 — each kind drawn as itself; the contract opens and is configured; radial and the constraint field in the menu |
| [0.60.681](versionium/changelogs/CHANGELOG-0.60.681.md) | 2026-12-03 — the canvas's layout no longer read from the pipeline's kind |
| [0.60.680](versionium/changelogs/CHANGELOG-0.60.680.md) | 2026-12-03 — the Runs list lists contracts: a pipeline is a contract as its end state |
| [0.60.679](versionium/changelogs/CHANGELOG-0.60.679.md) | 2026-12-03 — set a pipeline's domain, kind, framework and intent from the Runs list |
| [0.60.678](versionium/changelogs/CHANGELOG-0.60.678.md) | 2026-12-03 — the Runs list organized by domain, then kind |
| [0.60.677](versionium/changelogs/CHANGELOG-0.60.677.md) | the COS UI stays up; the pipeline keeps going on its own |
| [0.60.676](versionium/changelogs/CHANGELOG-0.60.676.md) | the chat says back what it understood; milestones mapped; inference, COS's own service and our own DNS mapped |
| [0.60.675](versionium/changelogs/CHANGELOG-0.60.675.md) | the 3b gets its tools again; helpers that add no meaning are refused; the rung's hold goes through the gates |
| [0.60.674](versionium/changelogs/CHANGELOG-0.60.674.md) | adaptive .eg files, in his own format |
| [0.60.673](versionium/changelogs/CHANGELOG-0.60.673.md) | native Emerge frees memory, a region per gate |
| [0.60.672](versionium/changelogs/CHANGELOG-0.60.672.md) | WARP 2 replaces SISO in the spec compiler; the pipeline understands its failures; COS holds Clear Glass |
| [0.60.671](versionium/changelogs/CHANGELOG-0.60.671.md) | a failure mode names its cause, its effect, and where it lies |
| [0.60.670](versionium/changelogs/CHANGELOG-0.60.670.md) | a new way past a gap, and the method that solved it, listed |
| [0.60.669](versionium/changelogs/CHANGELOG-0.60.669.md) | the build's checks are gate options; a closed gate files its fault first; each gate keeps its own history |
| [0.60.668](versionium/changelogs/CHANGELOG-0.60.668.md) | a gate after each build step; nothing goes on while a step is red |
| [0.60.667](versionium/changelogs/CHANGELOG-0.60.667.md) | every pipeline keeps a ledger, one entry per run: the work, the models, what was learned, the constraints, what it solved, and its trajectory |
| [0.60.666](versionium/changelogs/CHANGELOG-0.60.666.md) | the build loops back to the request until it is built or it writes how; the canvas is nodes and gates from the request to the end state; the pipeline writes specs |
| [0.60.665](versionium/changelogs/CHANGELOG-0.60.665.md) | Nexus builds itself, bottom up, on a schedule; runs grow, recover and resume; WARP 2 in Emerge; RAID on every drawbridge; COS restarts itself |
| [0.60.664](versionium/changelogs/CHANGELOG-0.60.664.md) | the pipeline tested on its own build; COS's supervisor through RAID; the compiler side catches self-defeating code |
| [0.60.663](versionium/changelogs/CHANGELOG-0.60.663.md) | the adversary gate, three different 3b models; the model server reads every store; its engines under one row |
| [0.60.662](versionium/changelogs/CHANGELOG-0.60.662.md) | the pipeline runs the gaps.eg fixes it was said to run (a correction) |
| [0.60.661](versionium/changelogs/CHANGELOG-0.60.661.md) | a long module reaches Emerge by a file; helpers cannot take a builtin's name |
| [0.60.660](versionium/changelogs/CHANGELOG-0.60.660.md) | the piece's own sentence really reaches the 3b |
| [0.60.659](versionium/changelogs/CHANGELOG-0.60.659.md) | each piece is told what it is for; progress counts only what was planned |
| [0.60.658](versionium/changelogs/CHANGELOG-0.60.658.md) | the 3b is told how Emerge's contains works; helpers named after Emerge's words are refused |
| [0.60.657](versionium/changelogs/CHANGELOG-0.60.657.md) | a piece is "passed" only when it does its job |
| [0.60.656](versionium/changelogs/CHANGELOG-0.60.656.md) | an adopted engine is idled out; COS shutting things down, proven |
| [0.60.655](versionium/changelogs/CHANGELOG-0.60.655.md) | COS can stop what it starts |
| [0.60.654](versionium/changelogs/CHANGELOG-0.60.654.md) | the build no longer freezes or fills drive C: |
| [0.60.653](versionium/changelogs/CHANGELOG-0.60.653.md) | the Automation tab is your pipeline screen preview, the same, and built |
| [0.60.652](versionium/changelogs/CHANGELOG-0.60.652.md) | the Automation tab is the pipeline console, with no frames |
| [0.60.651](versionium/changelogs/CHANGELOG-0.60.651.md) | the run console is COS's Automation tab; the Lab is a tab inside it |
| [0.60.650](versionium/changelogs/CHANGELOG-0.60.650.md) | COS's supervisor owns the model engines |
| [0.60.649](versionium/changelogs/CHANGELOG-0.60.649.md) | a wall in the build reaches DeepSeek, not the 3b |
| [0.60.648](versionium/changelogs/CHANGELOG-0.60.648.md) | the pipeline runs on our own model server |
| [0.60.647](versionium/changelogs/CHANGELOG-0.60.647.md) | connect to Nexus from anywhere |
| [0.60.646](versionium/changelogs/CHANGELOG-0.60.646.md) | everything from Firefox, one profile |
| [0.60.645](versionium/changelogs/CHANGELOG-0.60.645.md) | the end state first |
| [0.60.644](versionium/changelogs/CHANGELOG-0.60.644.md) | the Lab |
| [0.60.643](versionium/changelogs/CHANGELOG-0.60.643.md) | the pieces always save |
| [0.60.642](versionium/changelogs/CHANGELOG-0.60.642.md) | the first phase written by the smallest model |
| [0.60.641](versionium/changelogs/CHANGELOG-0.60.641.md) | a login moves whole |
| [0.60.640](versionium/changelogs/CHANGELOG-0.60.640.md) | one cookie jar per profile |
| [0.60.639](versionium/changelogs/CHANGELOG-0.60.639.md) | accounts, logins and passwords in one place |
| [0.60.638](versionium/changelogs/CHANGELOG-0.60.638.md) | every login in a profile |
| [0.60.637](versionium/changelogs/CHANGELOG-0.60.637.md) | the Profiles screen, and his accounts back |
| [0.60.636](versionium/changelogs/CHANGELOG-0.60.636.md) | profiles are Clear Glass's alone |
| [0.60.635](versionium/changelogs/CHANGELOG-0.60.635.md) | a Clear Glass profile is the source of truth (AC10 slice a) |
| [0.60.634](versionium/changelogs/CHANGELOG-0.60.634.md) | Storage and data always shows the Windows drive |
| [0.60.633](versionium/changelogs/CHANGELOG-0.60.633.md) | Settings › Storage and data |
| [0.60.632](versionium/changelogs/CHANGELOG-0.60.632.md) | the Emerge rung reads the three faults of run 15 |
| [0.60.631](versionium/changelogs/CHANGELOG-0.60.631.md) | a pinned Ollama model builds through the Emerge rung |
| [0.60.630](versionium/changelogs/CHANGELOG-0.60.630.md) | a pipeline opens at once |
| [0.60.629](versionium/changelogs/CHANGELOG-0.60.629.md) | the split speaks ES modules (DC1, slice a) |
| [0.60.628](versionium/changelogs/CHANGELOG-0.60.628.md) | the snapshot before a build is a gate's setting |
| [0.60.627](versionium/changelogs/CHANGELOG-0.60.627.md) | a running task cannot hang silently |
| [0.60.626](versionium/changelogs/CHANGELOG-0.60.626.md) | dynamic heap for a high-priority system |
| [0.60.625](versionium/changelogs/CHANGELOG-0.60.625.md) | the same failure twice is not retried |
| [0.60.624](versionium/changelogs/CHANGELOG-0.60.624.md) | deterministic first, the test |
| [0.60.623](versionium/changelogs/CHANGELOG-0.60.623.md) | a model that did not generate is said as that |
| [0.60.622](versionium/changelogs/CHANGELOG-0.60.622.md) | the test's skeleton written by Nexus; an unusable test climbs the ladder |
| [0.60.621](versionium/changelogs/CHANGELOG-0.60.621.md) | import or require, as the folder is |
| [0.60.620](versionium/changelogs/CHANGELOG-0.60.620.md) | smallest first |
| [0.60.619](versionium/changelogs/CHANGELOG-0.60.619.md) | the test written first is asked bare when its writer is Ollama |
| [0.60.618](versionium/changelogs/CHANGELOG-0.60.618.md) | deterministic first: the plan |
| [0.60.617](versionium/changelogs/CHANGELOG-0.60.617.md) | chunked: a plan reads signatures from the phase's words; Ollama keeps a model loaded |
| [0.60.616](versionium/changelogs/CHANGELOG-0.60.616.md) | a phase is planned when the Emerge ladder is set |
| [0.60.615](versionium/changelogs/CHANGELOG-0.60.615.md) | the model ladder in the ▶ build |
| [0.60.614](versionium/changelogs/CHANGELOG-0.60.614.md) | a method per step and per gate; the pipeline and gates stay agnostic |
| [0.60.613](versionium/changelogs/CHANGELOG-0.60.613.md) | the ladder, smallest model first, and his framework per gate |
| [0.60.612](versionium/changelogs/CHANGELOG-0.60.612.md) | the gap chain: what stops a gap becomes the gap before it |
| [0.60.611](versionium/changelogs/CHANGELOG-0.60.611.md) | each gap its own file, each try a fresh chat told the lesson |
| [0.60.610](versionium/changelogs/CHANGELOG-0.60.610.md) | the Emerge rung learns from each refusal |
| [0.60.609](versionium/changelogs/CHANGELOG-0.60.609.md) | a step stands only if its run ended ok |
| [0.60.608](versionium/changelogs/CHANGELOG-0.60.608.md) | a skeleton gap goes to the model bare |
| [0.60.607](versionium/changelogs/CHANGELOG-0.60.607.md) | the Emerge rung writes the skeleton first |
| [0.60.606](versionium/changelogs/CHANGELOG-0.60.606.md) | the planner's registry, the folder budgeted too |
| [0.60.605](versionium/changelogs/CHANGELOG-0.60.605.md) | the planner gets only what the phase needs |
| [0.60.604](versionium/changelogs/CHANGELOG-0.60.604.md) | the build snapshot off the main thread |
| [0.60.603](versionium/changelogs/CHANGELOG-0.60.603.md) | the build snapshot waits for Versionium |
| [0.60.602](versionium/changelogs/CHANGELOG-0.60.602.md) | every step tries another agent |
| [0.60.601](versionium/changelogs/CHANGELOG-0.60.601.md) | the constrained relational field, its core (Emerge) |
| [0.60.600](versionium/changelogs/CHANGELOG-0.60.600.md) | identical steps linked across pipelines; the gates back |
| [0.60.598](versionium/changelogs/CHANGELOG-0.60.598.md) | the Ollama bridge no longer leaks a socket per health check |
| [0.60.597](versionium/changelogs/CHANGELOG-0.60.597.md) | lean build mode |
| [0.60.596](versionium/changelogs/CHANGELOG-0.60.596.md) | the build profile keeps Versionium and Intelligence |
| [0.60.595](versionium/changelogs/CHANGELOG-0.60.595.md) | the build profile's pauses carry their proof to RAID |
| [0.60.594](versionium/changelogs/CHANGELOG-0.60.594.md) | a step whose gate passed is not run again |
| [0.60.593](versionium/changelogs/CHANGELOG-0.60.593.md) | Open UI opens a compartment window, by Clear Glass's own command |
| [0.60.592](versionium/changelogs/CHANGELOG-0.60.592.md) | RAID is the resolver (in Emerge) |
| [0.60.591](versionium/changelogs/CHANGELOG-0.60.591.md) | nexus://<system>.<surface>: each system's addresses are its own |
| [0.60.590](versionium/changelogs/CHANGELOG-0.60.590.md) | edit a gate's conditions; a debug setting per gate (Emerge) |
| [0.60.589](versionium/changelogs/CHANGELOG-0.60.589.md) | Open UI in a Clear Glass compartment; gates open for a run |
| [0.60.588](versionium/changelogs/CHANGELOG-0.60.588.md) | Clear Glass starts again from COS |
| [0.60.587](versionium/changelogs/CHANGELOG-0.60.587.md) | the build profile: a RAID gate per compartment, in Emerge |
| [0.60.586](versionium/changelogs/CHANGELOG-0.60.586.md) | NM1 unstuck: RAID decides the coder's fit; a paused repo is said; the index wait is bounded |
| [0.60.585](versionium/changelogs/CHANGELOG-0.60.585.md) | the COS window starts when Nexus's own systems hold their ports |
| [0.60.584](versionium/changelogs/CHANGELOG-0.60.584.md) | a system COS starts survives a kill of its manager (MG21) |
| [0.60.583](versionium/changelogs/CHANGELOG-0.60.583.md) | the memory line is the machine's own; COS waits on Windows less |
| [0.60.582](versionium/changelogs/CHANGELOG-0.60.582.md) | COS says what blocks it (MG20) |
| [0.60.581](versionium/changelogs/CHANGELOG-0.60.581.md) | a failed run resumed (FX1a) |
| [0.60.580](versionium/changelogs/CHANGELOG-0.60.580.md) | busy is not dead (MG15c) |
| [0.60.579](versionium/changelogs/CHANGELOG-0.60.579.md) | a port already held is adopted (MG15b) |
| [0.60.578](versionium/changelogs/CHANGELOG-0.60.578.md) | the test DeepSeek writes is taken |
| [0.60.577](versionium/changelogs/CHANGELOG-0.60.577.md) | systems outlive COS's manager (MG15 outlive) |
| [0.60.576](versionium/changelogs/CHANGELOG-0.60.576.md) | a build no longer depends on RAID being up at that second (OL4a decoupled) |
| [0.60.575](versionium/changelogs/CHANGELOG-0.60.575.md) | a run that stopped is noticed (PC8 slice stall) |
| [0.60.574](versionium/changelogs/CHANGELOG-0.60.574.md) | RAID decides each local model's fit, aloud (OL4a) |
| [0.60.573](versionium/changelogs/CHANGELOG-0.60.573.md) | Intelligence sees its own peak (IP13 expanded) |
| [0.60.572](versionium/changelogs/CHANGELOG-0.60.572.md) | Intelligence scans itself (IP13) |
| [0.60.571](versionium/changelogs/CHANGELOG-0.60.571.md) | CPU utilisation read (CP6a) |
| [0.60.570](versionium/changelogs/CHANGELOG-0.60.570.md) | OL5c, Ollama's own API through the line; sigmas and heartbeat in the line |
| [0.60.569](versionium/changelogs/CHANGELOG-0.60.569.md) | one line for every Ollama call, its metrics as nodes (OL5b) |
| [0.60.568](versionium/changelogs/CHANGELOG-0.60.568.md) | one load per model per request (OL5a) |
| [0.60.567](versionium/changelogs/CHANGELOG-0.60.567.md) | a local model plans |
| [0.60.566](versionium/changelogs/CHANGELOG-0.60.566.md) | the code.write gate refuses GQ1-style stubs (data only); RAID as the interface recorded; handoff |
| [0.60.565](versionium/changelogs/CHANGELOG-0.60.565.md) | the gate asks Nexus before a model is asked |
| [0.60.564](versionium/changelogs/CHANGELOG-0.60.564.md) | mapped — Ollama writes the code, Nexus plans and reviews, every primitive rated, gaps filled like a torrent, Nexus on its own OS |
| [0.60.563](versionium/changelogs/CHANGELOG-0.60.563.md) | N1 closed through the pipeline, on its own test |
| [0.60.562](versionium/changelogs/CHANGELOG-0.60.562.md) | a job's reply is its chat's settled .response; Claude is the last resort; Ollama builds |
| [0.60.561](versionium/changelogs/CHANGELOG-0.60.561.md) | the phase chosen carries its phasemap |
| [0.60.560](versionium/changelogs/CHANGELOG-0.60.560.md) | the 2026-11-15 pipeline fixes, kept this time |
| [0.60.559](versionium/changelogs/CHANGELOG-0.60.559.md) | a busy Idearium no longer leaves Ollama off the ladder |
| [0.60.558](versionium/changelogs/CHANGELOG-0.60.558.md) | the phase is chosen from Idearium's list, never typed |
| [0.60.557](versionium/changelogs/CHANGELOG-0.60.557.md) | (COS 0.10.3): the COS window stops kicking him off his page |
| [0.60.556](versionium/changelogs/CHANGELOG-0.60.556.md) | (COS 0.10.2): COS attaches to the Nexus already running instead of starting a copy |
| [0.60.555](versionium/changelogs/CHANGELOG-0.60.555.md) | RAID owns the routing (PC16 slice a) |
| [0.60.554](versionium/changelogs/CHANGELOG-0.60.554.md) | copilot, the door every model call goes through, is always on |
| [0.60.553](versionium/changelogs/CHANGELOG-0.60.553.md) | Idearium stays up while a self-sync replaces its spec (PF2 expanded) |
| [0.60.552](versionium/changelogs/CHANGELOG-0.60.552.md) | the officiator asks local first and falls back as he sets it; RAID's options get a door; Intelligence's failure reports land in its own folder |
| [0.60.551](versionium/changelogs/CHANGELOG-0.60.551.md) | the node index stops growing with every sync (RC2 expanded) |
| [0.60.550](versionium/changelogs/CHANGELOG-0.60.550.md) | every system answers its heartbeat while its node registry indexes at boot (RC2 expanded) |
| [0.60.549](versionium/changelogs/CHANGELOG-0.60.549.md) | Idearium stays up through a full re-ingest (PF2 expanded) |
| [0.60.548](versionium/changelogs/CHANGELOG-0.60.548.md) | one source of truth for an agent reply, each system's own data, the pipeline ledger, all booked with Cortex |
| [0.60.547](versionium/changelogs/CHANGELOG-0.60.547.md) | the pipeline runs fully: three faults found on the way and fixed |
| [0.60.546](versionium/changelogs/CHANGELOG-0.60.546.md) | a system's Files tab is its whole folder; its Data tab is its data folders (SC18) |
| [0.60.545](versionium/changelogs/CHANGELOG-0.60.545.md) | (COS 0.10.1) — COS lets the updater reach GitHub again, by itself |
| [0.60.544](versionium/changelogs/CHANGELOG-0.60.544.md) | the Fiverr autofill take-back, merged into main |
| [0.60.543](versionium/changelogs/CHANGELOG-0.60.543.md) | a pipeline step starts the system it needs |
| [0.60.542](versionium/changelogs/CHANGELOG-0.60.542.md) | Emergence moves into Intelligence as its own view, off COS's sidebar |
| [0.60.541](versionium/changelogs/CHANGELOG-0.60.541.md) | the update tool's git runs hidden and never prompts; its errors in plain words |
| [0.60.540](versionium/changelogs/CHANGELOG-0.60.540.md) | COS updates itself from Settings › Update (COS 0.10.0) |
| [0.60.539](versionium/changelogs/CHANGELOG-0.60.539.md) | Idearium's build records survive a restart; each file tracked through the pipelines |
| [0.60.538](versionium/changelogs/CHANGELOG-0.60.538.md) | nothing in flight lives only in memory: every step a node file, every cut-off run resumed |
| [0.60.537](versionium/changelogs/CHANGELOG-0.60.537.md) | ▶ Run shows the pipeline running in real time |
| [0.60.536](versionium/changelogs/CHANGELOG-0.60.536.md) | the pipeline canvas in COS: Edit pipeline |
| [0.60.535](versionium/changelogs/CHANGELOG-0.60.535.md) | Ollama runs on whatever model is installed, so the pipeline's Ollama step can run on his PC |
| [0.60.534](versionium/changelogs/CHANGELOG-0.60.534.md) | BrainOS's backend, the automation engine, moves into COS's own folder |
| [0.60.533](versionium/changelogs/CHANGELOG-0.60.533.md) | Nexus reaches Ollama on his PC: its listen address is no longer dialled |
| [0.60.532](versionium/changelogs/CHANGELOG-0.60.532.md) | the Console reaches RAID and the agents; his request goes through RAID; the phase readers read his PC's maps |
| [0.60.531](versionium/changelogs/CHANGELOG-0.60.531.md) | the TV's co-pilot bar wakes copilot instead of showing "Failed to fetch" |
| [0.60.530](versionium/changelogs/CHANGELOG-0.60.530.md) | RAID asks Emerge to read a request only when the work is Emerge code |
| [0.60.529](versionium/changelogs/CHANGELOG-0.60.529.md) | an input to RAID becomes a contract (RD9 slice b) |
| [0.60.528](versionium/changelogs/CHANGELOG-0.60.528.md) | COS 0.9.0: COS's own Windows service host, built from scratch; no nssm.exe |
| [0.60.527](versionium/changelogs/CHANGELOG-0.60.527.md) | SC16: COS's manager no longer opens a console window when COS starts Nexus |
| [0.60.526](versionium/changelogs/CHANGELOG-0.60.526.md) | his request, built by the pipeline (PC13) |
| [0.60.525](versionium/changelogs/CHANGELOG-0.60.525.md) | where each system lives and what holds it there (CA7 slice a); the move pinned |
| [0.60.524](versionium/changelogs/CHANGELOG-0.60.524.md) | the Emergence page wakes Intelligence instead of showing ECONNREFUSED |
| [0.60.523](versionium/changelogs/CHANGELOG-0.60.523.md) | CS11 step 1, group A: filing work with RAID goes by RAID's route |
| [0.60.522](versionium/changelogs/CHANGELOG-0.60.522.md) | every pipeline in COS (PC12), mapped; RAID's contracts are pipelines in COS (slice a) |
| [0.60.521](versionium/changelogs/CHANGELOG-0.60.521.md) | the framework trial runs in COS on Ollama, with a benchmark |
| [0.60.520](versionium/changelogs/CHANGELOG-0.60.520.md) | PC11, an attempt that never reached its agent teaches nothing |
| [0.60.519](versionium/changelogs/CHANGELOG-0.60.519.md) | GR0, the graph census, in Emerge |
| [0.60.518](versionium/changelogs/CHANGELOG-0.60.518.md) | autopilot's duties run inside COS's manager (SW5a); heavy work waits for 25% free, not 30% (CP6a) |
| [0.60.517](versionium/changelogs/CHANGELOG-0.60.517.md) | every pipeline in Nexus reaches COS's Automation tab |
| [0.60.516](versionium/changelogs/CHANGELOG-0.60.516.md) | the orchestrator's page no longer opens at boot |
| [0.60.515](versionium/changelogs/CHANGELOG-0.60.515.md) | two Clear Glass bugs from his console; the orchestrator and autopilot into COS's supervisor, mapped |
| [0.60.514](versionium/changelogs/CHANGELOG-0.60.514.md) | COS 0.8.0: the service switch and no console window reach the exe |
| [0.60.513](versionium/changelogs/CHANGELOG-0.60.513.md) | a real, persisted ErosmancerOS autostart option |
| [0.60.512](versionium/changelogs/CHANGELOG-0.60.512.md) | Emerge starts, waits on and stops processes natively (CIE13 slice c) |
| [0.60.511](versionium/changelogs/CHANGELOG-0.60.511.md) | one primitive left that is not native, by Emerge's own count |
| [0.60.510](versionium/changelogs/CHANGELOG-0.60.510.md) | folders natively; Emerge reports 6 primitives not native, down from 10 (CIE13 slice b) |
| [0.60.509](versionium/changelogs/CHANGELOG-0.60.509.md) | Emerge's map of itself |
| [0.60.508](versionium/changelogs/CHANGELOG-0.60.508.md) | just enough to get it integrated (AC9): rewind's leak fixed through the vault, one env var reaches every process |
| [0.60.507](versionium/changelogs/CHANGELOG-0.60.507.md) | the vault's key is never a plain file again (AC6); the one-place-for-accounts design corrected and widened |
| [0.60.506](versionium/changelogs/CHANGELOG-0.60.506.md) | the job ledger (JL1, JL2): every Guardian job joined to its .response node |
| [0.60.505](versionium/changelogs/CHANGELOG-0.60.505.md) | Gemini works without signing in; one place for accounts mapped |
| [0.60.504](versionium/changelogs/CHANGELOG-0.60.504.md) | COS hears every system's beat; nothing polls for it (PR6 slice a) |
| [0.60.503](versionium/changelogs/CHANGELOG-0.60.503.md) | each system's map, generated from its own folder, in Emerge (SW1 slice a) |
| [0.60.502](versionium/changelogs/CHANGELOG-0.60.502.md) | Emerge gets a clock and a file check, natively (CIE13 slice a) |
| [0.60.501](versionium/changelogs/CHANGELOG-0.60.501.md) | COS's memory floors judged against this machine's baseline (CP6a expanded) |
| [0.60.500](versionium/changelogs/CHANGELOG-0.60.500.md) | Guardian reaches the agent mesh where it listens (P7) |
| [0.60.499](versionium/changelogs/CHANGELOG-0.60.499.md) | the picked reply is used by every page script (HP11 expanded) |
| [0.60.498](versionium/changelogs/CHANGELOG-0.60.498.md) | the sovereignty scorecard (SW0) |
| [0.60.497](versionium/changelogs/CHANGELOG-0.60.497.md) | an agent can propose restarting COS itself |
| [0.60.496](versionium/changelogs/CHANGELOG-0.60.496.md) | a pipeline step holds for him instead of failing (PC8 expanded) |
| [0.60.495](versionium/changelogs/CHANGELOG-0.60.495.md) | the live stream is the first source of a job's answer (PC8 expanded) |
| [0.60.494](versionium/changelogs/CHANGELOG-0.60.494.md) | the tab's "no reply element" reads the DOM mutator's stream; his approval applied (PC8 expanded) |
| [0.60.493](versionium/changelogs/CHANGELOG-0.60.493.md) | the first build lands through the pipeline; it waits for the build and judges its own phase (PC8 expanded) |
| [0.60.492](versionium/changelogs/CHANGELOG-0.60.492.md) | a build wakes the systems it needs (PC8 expanded) |
| [0.60.491](versionium/changelogs/CHANGELOG-0.60.491.md) | Idearium's heap back to 1,024 MB; the build step passes (PC8 expanded) |
| [0.60.490](versionium/changelogs/CHANGELOG-0.60.490.md) | the build pipeline run whole, four times; a build says its heap at each stage (PC8 expanded) |
| [0.60.489](versionium/changelogs/CHANGELOG-0.60.489.md) | the run form gets its phases; "what can be built now" no longer freezes Idearium (PC8, SL0 expanded) |
| [0.60.488](versionium/changelogs/CHANGELOG-0.60.488.md) | a system COS put to sleep is not a missed pulse (PR3 expanded) |
| [0.60.487](versionium/changelogs/CHANGELOG-0.60.487.md) | the nexus-self snapshot yields and pauses (PF3 expanded) |
| [0.60.486](versionium/changelogs/CHANGELOG-0.60.486.md) | every input reaches RAID first (RD9 slice a) |
| [0.60.485](versionium/changelogs/CHANGELOG-0.60.485.md) | the run form: a phase chosen in the page |
| [0.60.484](versionium/changelogs/CHANGELOG-0.60.484.md) | a pipeline run managed: pause, continue, retry (PC8 slice b) |
| [0.60.483](versionium/changelogs/CHANGELOG-0.60.483.md) | the desktop driver for agents (PC9 slice a) |
| [0.60.482](versionium/changelogs/CHANGELOG-0.60.482.md) | Nexus fitted to his 8 GB all-in-one |
| [0.60.481](versionium/changelogs/CHANGELOG-0.60.481.md) | PC8 slice a: each pipeline step measured; RAID's decisions shown as steps |
| [0.60.480](versionium/changelogs/CHANGELOG-0.60.480.md) | CIE8 done: the spec compiler is out of Emerge |
| [0.60.479](versionium/changelogs/CHANGELOG-0.60.479.md) | the build pipeline unstuck |
| [0.60.478](versionium/changelogs/CHANGELOG-0.60.478.md) | pipelines made on the canvas |
| [0.60.477](versionium/changelogs/CHANGELOG-0.60.477.md) | the update pulls the latest; a conflict is asked, never a dead end |
| [0.60.476](versionium/changelogs/CHANGELOG-0.60.476.md) | every pipeline imported from a physical .pipeline node file |
| [0.60.475](versionium/changelogs/CHANGELOG-0.60.475.md) | the pipeline builds Nexus: each phase planned into its own .pipeline, end state first |
| [0.60.474](versionium/changelogs/CHANGELOG-0.60.474.md) | one contract, RAID's: every request booked with Cortex, gate by gate |
| [0.60.473](versionium/changelogs/CHANGELOG-0.60.473.md) | Emerge: {{ and }} are literal braces |
| [0.60.472](versionium/changelogs/CHANGELOG-0.60.472.md) | .pipeline and .macro: every kind of process, by name, as a step |
| [0.60.471](versionium/changelogs/CHANGELOG-0.60.471.md) | a framework as a step, recursive; schemas for executable processes |
| [0.60.470](versionium/changelogs/CHANGELOG-0.60.470.md) | frameworks as steps (meta), requests recursive |
| [0.60.469](versionium/changelogs/CHANGELOG-0.60.469.md) | BrainOS's conditions, triggers and events, in COS's engine |
| [0.60.468](versionium/changelogs/CHANGELOG-0.60.468.md) | the wires carry nodes: .context, .contract, .chunk, any node type |
| [0.60.467](versionium/changelogs/CHANGELOG-0.60.467.md) | Clear Glass: the ChatGPT Google sign-in loop |
| [0.60.466](versionium/changelogs/CHANGELOG-0.60.466.md) | the pipeline module, in Emerge: gates that learn, and every request kept as files until met |
| [0.60.465](versionium/changelogs/CHANGELOG-0.60.465.md) | one Automation tab: Pipelines, Hub and Deployments off the rail |
| [0.60.464](versionium/changelogs/CHANGELOG-0.60.464.md) | COS's Settings; his new asks checked against the phases |
| [0.60.463](versionium/changelogs/CHANGELOG-0.60.463.md) | one engine in COS; Idearium's pipeline on the canvas, a gate between every step |
| [0.60.462](versionium/changelogs/CHANGELOG-0.60.462.md) | the supervisor is the orchestrator; the Automation tab's backend first |
| [0.60.461](versionium/changelogs/CHANGELOG-0.60.461.md) | the automation engine in COS's Automation tab (AE5 slice a) |
| [0.60.460](versionium/changelogs/CHANGELOG-0.60.460.md) | no console window beside Clear Glass |
| [0.60.459](versionium/changelogs/CHANGELOG-0.60.459.md) | the API step: any API, agnostic |
| [0.60.458](versionium/changelogs/CHANGELOG-0.60.458.md) | AE7: ERAVOS's way into COS's automation engine |
| [0.60.457](versionium/changelogs/CHANGELOG-0.60.457.md) | the pipeline's tool is ERAVOS's AI Automation Box; no kinds shown; each step in its own words |
| [0.60.456](versionium/changelogs/CHANGELOG-0.60.456.md) | a Nexus pipeline opens on ERAVOS's own canvas |
| [0.60.455](versionium/changelogs/CHANGELOG-0.60.455.md) | the Pipelines page, nothing hard-coded |
| [0.60.454](versionium/changelogs/CHANGELOG-0.60.454.md) | PC1 reachable everywhere: commands, agents, copilot, and COS's Pipelines page |
| [0.60.453](versionium/changelogs/CHANGELOG-0.60.453.md) | PIL2: Pillar's contracts, in Emerge |
| [0.60.452](versionium/changelogs/CHANGELOG-0.60.452.md) | PC3 slice a: RAID takes a build request by route |
| [0.60.451](versionium/changelogs/CHANGELOG-0.60.451.md) | PC2 slice a: a procedure is a step; AE6 closed |
| [0.60.450](versionium/changelogs/CHANGELOG-0.60.450.md) | the automation engine starts with COS; the orchestrator's merge into COS mapped |
| [0.60.449](versionium/changelogs/CHANGELOG-0.60.449.md) | AE6 slice a: COS runs the automation engine |
| [0.60.448](versionium/changelogs/CHANGELOG-0.60.448.md) | PC1: one box shape, in Emerge |
| [0.60.447](versionium/changelogs/CHANGELOG-0.60.447.md) | OC8a: COS, the hub of all automation |
| [0.60.446](versionium/changelogs/CHANGELOG-0.60.446.md) | Fiverr gig autofill, as a userscript |
| [0.60.445](versionium/changelogs/CHANGELOG-0.60.445.md) | OC4a: deploy to any system |
| [0.60.444](versionium/changelogs/CHANGELOG-0.60.444.md) | CIE8 slice a: the spec compiler stops reaching into Emerge |
| [0.60.443](versionium/changelogs/CHANGELOG-0.60.443.md) | CIE7 slice b: the debugger in Emerge; the wiring harness specced |
| [0.60.442](versionium/changelogs/CHANGELOG-0.60.442.md) | CIE7 slice a: the observer in Emerge |
| [0.60.441](versionium/changelogs/CHANGELOG-0.60.441.md) | CIE6 slice b: Emerge checks its own code when it compiles |
| [0.60.440](versionium/changelogs/CHANGELOG-0.60.440.md) | CIE6 slice a: the checker in Emerge |
| [0.60.439](versionium/changelogs/CHANGELOG-0.60.439.md) | optional parameters; the first JavaScript deleted from Emerge |
| [0.60.438](versionium/changelogs/CHANGELOG-0.60.438.md) | CIE15 built: every example natively |
| [0.60.437](versionium/changelogs/CHANGELOG-0.60.437.md) | CIE15 fifth slice: kinds, templates, spawn and despawn natively |
| [0.60.436](versionium/changelogs/CHANGELOG-0.60.436.md) | CIE5 built: test blocks natively |
| [0.60.435](versionium/changelogs/CHANGELOG-0.60.435.md) | CIE15 fourth slice: whatif natively |
| [0.60.434](versionium/changelogs/CHANGELOG-0.60.434.md) | CIE15 third slice: axioms natively |
| [0.60.433](versionium/changelogs/CHANGELOG-0.60.433.md) | CIE15 second slice: record, gap, promote and the seeded generator natively |
| [0.60.432](versionium/changelogs/CHANGELOG-0.60.432.md) | CIE15 first slice: .., expect, upper and lower natively |
| [0.60.431](versionium/changelogs/CHANGELOG-0.60.431.md) | CIE4 built: components, hooks, wires and the contract natively |
| [0.60.430](versionium/changelogs/CHANGELOG-0.60.430.md) | CIE14 (a): lenses frozen natively |
| [0.60.429](versionium/changelogs/CHANGELOG-0.60.429.md) | metrics while coding in Emerge; every extension defined |
| [0.60.428](versionium/changelogs/CHANGELOG-0.60.428.md) | CIE4 slice b: compartments compile natively, as written |
| [0.60.427](versionium/changelogs/CHANGELOG-0.60.427.md) | Emerge is the replacement: .eg only (AXIOMS §17.13) |
| [0.60.426](versionium/changelogs/CHANGELOG-0.60.426.md) | CIE4 slice a: the world in Emerge, hash for hash |
| [0.60.425](versionium/changelogs/CHANGELOG-0.60.425.md) | CIE3: the ledger in Emerge; D5's text subset in both ledgers |
| [0.60.424](versionium/changelogs/CHANGELOG-0.60.424.md) | the JavaScript removal mapped; CIE2: SHA-256 native, from the CPU |
| [0.60.423](versionium/changelogs/CHANGELOG-0.60.423.md) | CIE1: the contract block, in Emerge's language |
| [0.60.422](versionium/changelogs/CHANGELOG-0.60.422.md) | PIL1: Pillar stands, in Emerge |
| [0.60.421](versionium/changelogs/CHANGELOG-0.60.421.md) | CHANGELOG 0.60.421 — EMB1: Emerge writes the brick, with its own retry engine |
| [0.60.420](versionium/changelogs/CHANGELOG-0.60.420.md) | CHANGELOG 0.60.420 — the primitive factory, step 1: a project's own tests make verified primitives |
| [0.60.419](versionium/changelogs/CHANGELOG-0.60.419.md) | CHANGELOG 0.60.419 — SL11: the phase ledger, in Idearium; "always log in the ledger" |
| [0.60.418](versionium/changelogs/CHANGELOG-0.60.418.md) | CHANGELOG 0.60.418 (COS 0.7.1) — COS uses the Nexus already running |
| [0.60.417](versionium/changelogs/CHANGELOG-0.60.417.md) | CHANGELOG 0.60.417 — CE2b: updates restart COS, asked, once the writing is done |
| [0.60.416](versionium/changelogs/CHANGELOG-0.60.416.md) | CHANGELOG 0.60.416 — EE3a: the Element Engine's full page |
| [0.60.415](versionium/changelogs/CHANGELOG-0.60.415.md) | CHANGELOG 0.60.415 — EAS4 done: lib/emerge archived; phase-specs is Idearium's, through Emerge's door |
| [0.60.414](versionium/changelogs/CHANGELOG-0.60.414.md) | CHANGELOG 0.60.414 — EAS4f: the last three callers of lib/emerge go through Emerge's door |
| [0.60.413](versionium/changelogs/CHANGELOG-0.60.413.md) | CHANGELOG 0.60.413 — CP6f: the load balancer, balancing the machine |
| [0.60.412](versionium/changelogs/CHANGELOG-0.60.412.md) | CHANGELOG 0.60.412 — EAS4e built, EAS4f started: Cortex is Emerge's build host by route; Guardian's /build runs in Emerge |
| [0.60.411](versionium/changelogs/CHANGELOG-0.60.411.md) | COS's Resources page: the resource manager, first step |
| [0.60.410](versionium/changelogs/CHANGELOG-0.60.410.md) | ErosmancerOS in the browser panel; the COS window spam found and stopped |
| [0.60.409](versionium/changelogs/CHANGELOG-0.60.409.md) | ES1/ES3: ErosmancerOS in plain words, its options and its threats; a bot check hands the page to you |
| [0.60.408](versionium/changelogs/CHANGELOG-0.60.408.md) | PA1–PA4: Automate — your scripts, autofill, element and script conditions, a gate after every step |
| [0.60.407](versionium/changelogs/CHANGELOG-0.60.407.md) | CHANGELOG 0.60.407 — EAS4 L2/L3, Emerge's side: build and run through the door; host and model named by route |
| [0.60.406](versionium/changelogs/CHANGELOG-0.60.406.md) | CHANGELOG 0.60.406 — EAS4 L1: the spec compiler through Emerge's door |
| [0.60.405](versionium/changelogs/CHANGELOG-0.60.405.md) | CHANGELOG 0.60.405 — EAS4 L0: evaluate's caller moved into Emerge, with no new crossing |
| [0.60.404](versionium/changelogs/CHANGELOG-0.60.404.md) | The macro toast shows when a macro plays (MT6) |
| [0.60.403](versionium/changelogs/CHANGELOG-0.60.403.md) | Bookmarks that run a macro (BM1) |
| [0.60.402](versionium/changelogs/CHANGELOG-0.60.402.md) | Hide what you point at (EE2) |
| [0.60.401](versionium/changelogs/CHANGELOG-0.60.401.md) | A failing GPU restarts Clear Glass in software mode at once (WG3) |
| [0.60.400](versionium/changelogs/CHANGELOG-0.60.400.md) | No console window per system (SC16) |
| [0.60.399](versionium/changelogs/CHANGELOG-0.60.399.md) | What starts at boot, and the dependencies first (SC12, SC13) |
| [0.60.398](versionium/changelogs/CHANGELOG-0.60.398.md) | COS's Console tab (SC11) |
| [0.60.397](versionium/changelogs/CHANGELOG-0.60.397.md) | The Element Engine plugin (EE0) |
| [0.60.396](versionium/changelogs/CHANGELOG-0.60.396.md) | Edit ErosmancerOS's TypeScript yourself (ES5) |
| [0.60.395](versionium/changelogs/CHANGELOG-0.60.395.md) | Clear Glass uses the GPU by default (WG2) |
| [0.60.394](versionium/changelogs/CHANGELOG-0.60.394.md) | Clear Glass has WebGL again (WG1) |
| [0.60.393](versionium/changelogs/CHANGELOG-0.60.393.md) | MG32: COS's autopilot door through Cortex's and Intelligence's doors |
| [0.60.392](versionium/changelogs/CHANGELOG-0.60.392.md) | Cortex's door (DO3a) |
| [0.60.391](versionium/changelogs/CHANGELOG-0.60.391.md) | COS 0.7.0 (CA6): npm in Program Files, and install asks where |
| [0.60.390](versionium/changelogs/CHANGELOG-0.60.390.md) | (COS 0.6.0) — COS installs Nexus from GitHub itself |
| [0.60.389](versionium/changelogs/CHANGELOG-0.60.389.md) | (COS 0.5.0) — Nexus as a Windows service with admin rights; Clear Glass in his session |
| [0.60.388](versionium/changelogs/CHANGELOG-0.60.388.md) | a gate reads the element against the gig; a failed step stops with a toast; the ChatGPT window's sign-in loop; merged with main |
| [0.60.387](versionium/changelogs/CHANGELOG-0.60.387.md) | CHANGELOG 0.60.387 — SC8: the coder's drift found and fixed (the specs at full depth again) |
| [0.60.386](versionium/changelogs/CHANGELOG-0.60.386.md) | CHANGELOG 0.60.386 — genesis.spec and the architecture spec: the boundaries of 2026-11-03 |
| [0.60.385](versionium/changelogs/CHANGELOG-0.60.385.md) | CHANGELOG 0.60.385 — into CLAUDE.md: do not guess; each system is sovereign; component registries and the system registry |
| [0.60.384](versionium/changelogs/CHANGELOG-0.60.384.md) | CHANGELOG 0.60.384 — RG0: every system's component registry is its own (AXIOMS §5.16), written as law and enforced |
| [0.60.383](versionium/changelogs/CHANGELOG-0.60.383.md) | CHANGELOG 0.60.383 — DK6–DK8: each system's virtual disk (qcow2), with its data and its snapshots inside |
| [0.60.382](versionium/changelogs/CHANGELOG-0.60.382.md) | CHANGELOG 0.60.382 — DK1–DK3: a compartment's disk (the spec as metadata, the files compressed) |
| [0.60.381](versionium/changelogs/CHANGELOG-0.60.381.md) | CHANGELOG 0.60.381 — SC7: Updates in COS, with a gear |
| [0.60.380](versionium/changelogs/CHANGELOG-0.60.380.md) | CHANGELOG 0.60.380 — COS's console: the bell, configuration per system, add a system, the command line, one Intelligence (SC1–SC6) |
| [0.60.379](versionium/changelogs/CHANGELOG-0.60.379.md) | CA3: network settings, everything gated |
| [0.60.378](versionium/changelogs/CHANGELOG-0.60.378.md) | CHANGELOG 0.60.378 — CE7: COS borderless; where the agent features are (CE_D3) |
| [0.60.377](versionium/changelogs/CHANGELOG-0.60.377.md) | CHANGELOG 0.60.377 — CE6: the COS exe carries 0.60.376 (COS 0.4.0) |
| [0.60.376](versionium/changelogs/CHANGELOG-0.60.376.md) | 2026-11-02 |
| [0.60.375](versionium/changelogs/CHANGELOG-0.60.375.md) | > Renumbered from 0.60.339 on merge (2026-11-02): built on `claude/cf1-one-word-cli-rows` as 0.60.339, in parallel with main, which used 0.60.339 first. Numbered 0.60.375 so both stand (§0.3). |
| [0.60.374](versionium/changelogs/CHANGELOG-0.60.374.md) | > Renumbered from 0.60.340 on merge (2026-11-02): built on `claude/sleepy-gates-9lc085` as 0.60.340, in parallel with main, which used 0.60.340 first (CHANGELOG-0.60.340.md is main's). Numbered above main's 0.60.365 so both stand (§0.3). |
| [0.60.373](versionium/changelogs/CHANGELOG-0.60.373.md) | > Renumbered from 0.60.339 on merge (2026-11-02): built on `claude/sleepy-gates-9lc085` as 0.60.339, in parallel with main, which used 0.60.339 first (CHANGELOG-0.60.339.md is main's). Numbered above main's 0.60.365 so both stand (§0.3). |
| [0.60.369](versionium/changelogs/CHANGELOG-0.60.369.md) | > Renumbered from 0.60.335 on merge (2026-11-02): built on `claude/sleepy-gates-9lc085` as 0.60.335, in parallel with main, which used 0.60.335 first (CHANGELOG-0.60.335.md is main's). Numbered above main's 0.60.365 so both stand (§0.3). |
| [0.60.368](versionium/changelogs/CHANGELOG-0.60.368.md) | > Renumbered from 0.60.334 on merge (2026-11-02): built on `claude/sleepy-gates-9lc085` as 0.60.334, in parallel with main, which used 0.60.334 first (CHANGELOG-0.60.334.md is main's). Numbered above main's 0.60.365 so both stand (§0.3). |
| [0.60.367](versionium/changelogs/CHANGELOG-0.60.367.md) | > Renumbered from 0.60.333 on merge (2026-11-02): built on `claude/sleepy-gates-9lc085` as 0.60.333, in parallel with main, which used 0.60.333 first (CHANGELOG-0.60.333.md is main's). Numbered above main's 0.60.365 so both stand (§0.3). |
| [0.60.366](versionium/changelogs/CHANGELOG-0.60.366.md) | CA1: Clear Glass to the tray after no input |
| [0.60.365](versionium/changelogs/CHANGELOG-0.60.365.md) | MG36 + MG37: COS is the application (COS 0.3.0) |
| [0.60.364](versionium/changelogs/CHANGELOG-0.60.364.md) | MG35: the COS exe starts Nexus (COS 0.2.0) |
| [0.60.363](versionium/changelogs/CHANGELOG-0.60.363.md) | UP13: a backup before every update; the toggle in the page's theme |
| [0.60.362](versionium/changelogs/CHANGELOG-0.60.362.md) | CP5b: pause and resume a compartment; the whole sandbox mapped |
| [0.60.361](versionium/changelogs/CHANGELOG-0.60.361.md) | CP6b: RAID approves what COS does by rule |
| [0.60.360](versionium/changelogs/CHANGELOG-0.60.360.md) | TV4: the overview is Idearium and COS |
| [0.60.359](versionium/changelogs/CHANGELOG-0.60.359.md) | the macro toast: which step, pause, skip, back (MB4) |
| [0.60.358](versionium/changelogs/CHANGELOG-0.60.358.md) | Fiverr out of the menu; his agent CLI and the macro toast specced and mapped |
| [0.60.357](versionium/changelogs/CHANGELOG-0.60.357.md) | open a pull request, for any agent (UP12) |
| [0.60.356](versionium/changelogs/CHANGELOG-0.60.356.md) | resources per compartment (CP6a) |
| [0.60.355](versionium/changelogs/CHANGELOG-0.60.355.md) | every system walled by COS (CP1a) |
| [0.60.354](versionium/changelogs/CHANGELOG-0.60.354.md) | procedures you and copilot run like a .bat (PD1) |
| [0.60.353](versionium/changelogs/CHANGELOG-0.60.353.md) | UP11: an attached folder knows where to pull from |
| [0.60.352](versionium/changelogs/CHANGELOG-0.60.352.md) | the COS channel always has a way in; update from the floating menu |
| [0.60.351](versionium/changelogs/CHANGELOG-0.60.351.md) | CI8: tension on the TV |
| [0.60.350](versionium/changelogs/CHANGELOG-0.60.350.md) | CI7: the tension formula is Intelligence's |
| [0.60.349](versionium/changelogs/CHANGELOG-0.60.349.md) | UP9: a popup when there is an update |
| [0.60.348](versionium/changelogs/CHANGELOG-0.60.348.md) | OC1: the .task node; the orchestration console specced |
| [0.60.347](versionium/changelogs/CHANGELOG-0.60.347.md) | MG33: COS's UI starts with COS, and the TV opens it |
| [0.60.346](versionium/changelogs/CHANGELOG-0.60.346.md) | CI6: friction and tension are Intelligence's |
| [0.60.345](versionium/changelogs/CHANGELOG-0.60.345.md) | the Emergence page in COS, and Emerge bottom-up mapped |
| [0.60.344](versionium/changelogs/CHANGELOG-0.60.344.md) | TV3: the EMERGENCE channel |
| [0.60.343](versionium/changelogs/CHANGELOG-0.60.343.md) | MB1 + MB2: macros as blocks, with the gate between them |
| [0.60.342](versionium/changelogs/CHANGELOG-0.60.342.md) | GT6b: Fiverr's metadata dropdowns |
| [0.60.341](versionium/changelogs/CHANGELOG-0.60.341.md) | CC1: the Code tab in three views |
| [0.60.340](versionium/changelogs/CHANGELOG-0.60.340.md) | Emerge tested from Nexus, imported into Idearium, one .cos node; the miniworld recorded |
| [0.60.339](versionium/changelogs/CHANGELOG-0.60.339.md) | Emerge, from its own repo, a system COS runs (EAS3) |
| [0.60.338](versionium/changelogs/CHANGELOG-0.60.338.md) | COS manages Loom's compartment (LM6) |
| [0.60.337](versionium/changelogs/CHANGELOG-0.60.337.md) | COS's UI, floating above the event bus (MG18, MG29) |
| [0.60.336](versionium/changelogs/CHANGELOG-0.60.336.md) | Emerge as a system: genesis's skeleton, its language through its door, a system of systems (EAS) |
| [0.60.335](versionium/changelogs/CHANGELOG-0.60.335.md) | skip buttons (AC7) and his agents for the Void and the Workshop (AC5) |
| [0.60.334](versionium/changelogs/CHANGELOG-0.60.334.md) | the agents' control panel, each phase its folder, his agents for the Void and the Workshop, skip buttons (specced, mapped) |
| [0.60.333](versionium/changelogs/CHANGELOG-0.60.333.md) | automation finished on the backend: the browser port (AE2), the registry on the orchestrator (AE4) |
| [0.60.332](versionium/changelogs/CHANGELOG-0.60.332.md) | AE3 (renumbered from 0.60.317 at the 2026-10-31 merge; §0.3): the orchestrator's automation dispatches agent work (through RAID → Guardian) |
| [0.60.331](versionium/changelogs/CHANGELOG-0.60.331.md) | each system's compartment.json is the boot list (MG17b) |
| [0.60.330](versionium/changelogs/CHANGELOG-0.60.330.md) | autopilot hands over to COS (MG17) |
| [0.60.329](versionium/changelogs/CHANGELOG-0.60.329.md) | autopilot's door, answered by COS (MG16) |
| [0.60.328](versionium/changelogs/CHANGELOG-0.60.328.md) | COS's supervisor (MG15) |
| [0.60.327](versionium/changelogs/CHANGELOG-0.60.327.md) | Intelligence, RFR2 and CFR: one causal system (specced and mapped) |
| [0.60.326](versionium/changelogs/CHANGELOG-0.60.326.md) | every system declares its own process (MG15a, the orchestration's first step) |
| [0.60.325](versionium/changelogs/CHANGELOG-0.60.325.md) | a test that wrote into data/ fixed; one release command; Architect's future and the orchestration order decided |
| [0.60.324](versionium/changelogs/CHANGELOG-0.60.324.md) | the handshake counts a contract's real routes (DO0) |
| [0.60.323](versionium/changelogs/CHANGELOG-0.60.323.md) | the origin is server.js (his correction) |
| [0.60.322](versionium/changelogs/CHANGELOG-0.60.322.md) | everything traced to its origin: spec ids, a library and queue, phased only; doors, Guardian's nodes, Diagnostic's schemas |
| [0.60.321](versionium/changelogs/CHANGELOG-0.60.321.md) | the ChatGPT agent tab stops bouncing between sign-in and the chat |
| [0.60.320](versionium/changelogs/CHANGELOG-0.60.320.md) | the Gig metadata bullets, tab by tab (GT6); a tag no longer typed twice |
| [0.60.319](versionium/changelogs/CHANGELOG-0.60.319.md) | the service type (GT5) |
| [0.60.318](versionium/changelogs/CHANGELOG-0.60.318.md) | choose finds its dropdown again; gates timed per part (GT1, GT4) |
| [0.60.317](versionium/changelogs/CHANGELOG-0.60.317.md) | site data, the widget kept off, the DOM map; pace between dropdowns, service type, metadata bullets |
| [0.60.316](versionium/changelogs/CHANGELOG-0.60.316.md) | dropdown/checkbox fill verified in a real browser, and a checkbox bug fixed |
| [0.60.315](versionium/changelogs/CHANGELOG-0.60.315.md) | PF1 (renumbered from 0.60.299 at the 2026-10-30 merge; §0.3): the .portfolio node, and per-site portfolio support |
| [0.60.314](versionium/changelogs/CHANGELOG-0.60.314.md) | DD1 (renumbered from 0.60.298 at the 2026-10-30 merge; §0.3): autofill works on dropdowns and checkboxes, not just text |
| [0.60.313](versionium/changelogs/CHANGELOG-0.60.313.md) | dropdown gates need time, the fill reports its dropdowns, choose gets its fields |
| [0.60.312](versionium/changelogs/CHANGELOG-0.60.312.md) | Diagnostic takes care of what a system needs |
| [0.60.311](versionium/changelogs/CHANGELOG-0.60.311.md) | spec and map first: cos/dependencies and the COS cockpit, every decision by the axioms |
| [0.60.310](versionium/changelogs/CHANGELOG-0.60.310.md) | the whole map, foundation up, one block at a time |
| [0.60.309](versionium/changelogs/CHANGELOG-0.60.309.md) | the pipe door decided; too many primitives, and ESS; his uploads kept whole |
| [0.60.308](versionium/changelogs/CHANGELOG-0.60.308.md) | no system has a data pipe door yet; the tutor that decomposes, adapts and learns |
| [0.60.307](versionium/changelogs/CHANGELOG-0.60.307.md) | memory storage and a learning observer; Learn Emerge, levels 0–6 |
| [0.60.306](versionium/changelogs/CHANGELOG-0.60.306.md) | Emergence into Emerge, decoupled |
| [0.60.305](versionium/changelogs/CHANGELOG-0.60.305.md) | crystal memory for Emerge: scan, pattern, graph, confidence, adversary, test, crystallize |
| [0.60.304](versionium/changelogs/CHANGELOG-0.60.304.md) | Emerge is the Emerge repo; the compound build; Emerge's IDE in Idearium's work area |
| [0.60.303](versionium/changelogs/CHANGELOG-0.60.303.md) | CIE-EG's component registry is the systems' spine |
| [0.60.302](versionium/changelogs/CHANGELOG-0.60.302.md) | the direction: COS becomes Nexus, an OS in time, emerge replaces the implementation |
| [0.60.301](versionium/changelogs/CHANGELOG-0.60.301.md) | builder, resources (RAID-balanced), networks, storage, the state timeline and merge; every section on the registry bus |
| [0.60.300](versionium/changelogs/CHANGELOG-0.60.300.md) | COS is the orchestrator; a system travels as one .spec; add, deploy, connect, import, export |
| [0.60.299](versionium/changelogs/CHANGELOG-0.60.299.md) | four rules every system follows; one exe runs Nexus; his update system read and probed |
| [0.60.298](versionium/changelogs/CHANGELOG-0.60.298.md) | COS manages the system: the spec for the new orchestrator/autopilot and its UI |
| [0.60.297](versionium/changelogs/CHANGELOG-0.60.297.md) | the accessibility look traced to what turns it on, kept off by the site's settings; a real panel in the popup |
| [0.60.296](versionium/changelogs/CHANGELOG-0.60.296.md) | .pipeline node files; pipelines pick macros and workflows from Clear Glass and node files; the Fiverr gig as a pipeline; the chip on dropdowns |
| [0.60.295](versionium/changelogs/CHANGELOG-0.60.295.md) | the per-site Pipelines and Gates settings shown in the Site settings popup |
| [0.60.294](versionium/changelogs/CHANGELOG-0.60.294.md) | the new gig's subcategory finished; every key and click paced like a person's, through ErosmancerOS |
| [0.60.293](versionium/changelogs/CHANGELOG-0.60.293.md) | gates are pipeline blocks; macros, workflows and pipelines linked; per-site pipelines |
| [0.60.292](versionium/changelogs/CHANGELOG-0.60.292.md) | a gate on every DOM element, for every caller; his own gates made with the picker |
| [0.60.291](versionium/changelogs/CHANGELOG-0.60.291.md) | each field, dropdown, or anything, gated |
| [0.60.290](versionium/changelogs/CHANGELOG-0.60.290.md) | the Fiverr autofill fills every field it can; friction goes to his site keys |
| [0.60.289](versionium/changelogs/CHANGELOG-0.60.289.md) | the Fiverr dependency graph; each system and what it needs to code; his wiring rule, measured |
| [0.60.288](versionium/changelogs/CHANGELOG-0.60.288.md) | how much of Nexus is wired; Guardian pre-cleaned |
| [0.60.287](versionium/changelogs/CHANGELOG-0.60.287.md) | bidirectional causal chaining: his method of reasoning, as the planner |
| [0.60.286](versionium/changelogs/CHANGELOG-0.60.286.md) | finish this or any other project; the Fiverr fill menu; type what you want |
| [0.60.285](versionium/changelogs/CHANGELOG-0.60.285.md) | Idearium's history as nodes, one per unit; Versionium's release backfill off its own process |
| [0.60.284](versionium/changelogs/CHANGELOG-0.60.284.md) | pipelines: tasks in a dependency graph, each one of his automations, run as a checklist |
| [0.60.283](versionium/changelogs/CHANGELOG-0.60.283.md) | a site's remembered accessibility look reset; a new gig's Overview filled with gates |
| [0.60.282](versionium/changelogs/CHANGELOG-0.60.282.md) | the Snowflake step turns Snowflake on |
| [0.60.281](versionium/changelogs/CHANGELOG-0.60.281.md) | the gig's package rows, the contacts behind job applications, Snowflake in macros and workflows |
| [0.60.280](versionium/changelogs/CHANGELOG-0.60.280.md) | gated dropdowns in the node, keys in macros and automation, the bundled node upgraded, the floating CLI pinned |
| [0.60.279](versionium/changelogs/CHANGELOG-0.60.279.md) | Clear Glass and the COS app go to Versionium too; categories and cos.exe as the compartment manager, mapped |
| [0.60.278](versionium/changelogs/CHANGELOG-0.60.278.md) | every change and every version goes to Versionium, in full |
| [0.60.277](versionium/changelogs/CHANGELOG-0.60.277.md) | Versionium owns the changelogs and the release logic that reads them |
| [0.60.276](versionium/changelogs/CHANGELOG-0.60.276.md) | sovereignty in the axioms (§5.15); read the axioms first, every session |
| [0.60.275](versionium/changelogs/CHANGELOG-0.60.275.md) | dropdowns that wait and use the keyboard; keys bound to elements, per site |
| [0.60.274](versionium/changelogs/CHANGELOG-0.60.274.md) | the changelogs moved to Versionium, read in Idearium |
| [0.60.273](versionium/changelogs/CHANGELOG-0.60.273.md) | accessibility per site (the Tab switch); Fiverr's dropdowns, picked inside their own list |
| [0.60.272](versionium/changelogs/CHANGELOG-0.60.272.md) | the virtual mouse in Ollama's live Nerve stream |
| [0.60.271](versionium/changelogs/CHANGELOG-0.60.271.md) | Fiverr dropdowns at a person's pace, with the human mouse |
| [0.60.270](versionium/changelogs/CHANGELOG-0.60.270.md) | three crash causes from his run log; everything from the day written down |
| [0.60.269](versionium/changelogs/CHANGELOG-0.60.269.md) | the Fiverr automation as editable node files; Settings › About |
| [0.60.268](versionium/changelogs/CHANGELOG-0.60.268.md) | node anchors, and the element picker when the fill is confused |
| [0.60.267](versionium/changelogs/CHANGELOG-0.60.267.md) | the page reader is always there; a chip under each input |
| [0.60.266](versionium/changelogs/CHANGELOG-0.60.266.md) | Clear Glass starts again on his machine; two stale requires from main's AE1 fixed |
| [0.60.265](versionium/changelogs/CHANGELOG-0.60.265.md) | a change to Nexus as one zip you drop in the Versionium tab; main's merge damage repaired |
| [0.60.264](versionium/changelogs/CHANGELOG-0.60.264.md) | the Fiverr panel is wired; his choices on a page become its macro |
| [0.60.263](versionium/changelogs/CHANGELOG-0.60.263.md) | two gaps that would still stop Fiverr on the live site |
| [0.60.262](versionium/changelogs/CHANGELOG-0.60.262.md) | the gig fill knows which Fiverr page it is on, and learns elements from the picker |
| [0.60.261](versionium/changelogs/CHANGELOG-0.60.261.md) | Fiverr works in Clear Glass: Edit Gig opens as a tab, the pricing boxes fill, the dropdowns are chosen one by one |
| [0.60.260](versionium/changelogs/CHANGELOG-0.60.260.md) | A human check meets the browser Clear Glass really is |
| [0.60.259](versionium/changelogs/CHANGELOG-0.60.259.md) | Eight gigs from the proof, and his autofill node |
| [0.60.258](versionium/changelogs/CHANGELOG-0.60.258.md) | Popups in the Clear Glass frame, and DevTools in every window |
| [0.60.257](versionium/changelogs/CHANGELOG-0.60.257.md) | A phase nothing can check waits for James's verdict, inside RAID |
| [0.60.256](versionium/changelogs/CHANGELOG-0.60.256.md) | The autofill data out and in; gig files are .gig |
| [0.60.255](versionium/changelogs/CHANGELOG-0.60.255.md) | brave-cori merged into main's line, main's tree kept |
| [0.60.254](versionium/changelogs/CHANGELOG-0.60.254.md) | Nexus keeps itself current from GitHub, by itself |
| [0.60.253](versionium/changelogs/CHANGELOG-0.60.253.md) | (renumbered from 0.60.249) — AU1: the automation union, one neutral door over all six sources |
| [0.60.252](versionium/changelogs/CHANGELOG-0.60.252.md) | the co-pilot hat can update Nexus from GitHub |
| [0.60.251](versionium/changelogs/CHANGELOG-0.60.251.md) | Clear Glass's Fiverr, job applications, autofill and macros, reachable by the agents and the co-pilot; the ChatGPT sign-in loop |
| [0.60.250](versionium/changelogs/CHANGELOG-0.60.250.md) | SV1, the census half: who writes which table of the shared store |
| [0.60.249](versionium/changelogs/CHANGELOG-0.60.249.md) | BCR2 LM4: the wall around a compartment (from brave-cori); one question for him |
| [0.60.248](versionium/changelogs/CHANGELOG-0.60.248.md) | BCR2 LM0–LM3: Loom reaches into no other system (from brave-cori), and no more stray folders at boot |
| [0.60.247](versionium/changelogs/CHANGELOG-0.60.247.md) | BCR2: the pulse is core's (from brave-cori), and the census no longer counts a stray folder |
| [0.60.246](versionium/changelogs/CHANGELOG-0.60.246.md) | BCR2 GD1: Guardian reaches RAID only through its port |
| [0.60.245](versionium/changelogs/CHANGELOG-0.60.245.md) | BCR1: his network engines in COS, ported from brave-cori |
| [0.60.244](versionium/changelogs/CHANGELOG-0.60.244.md) | SV0: the census tells the truth (sovereign both ways), and the ratchet is green |
| [0.60.241](versionium/changelogs/CHANGELOG-0.60.241.md) | 2026-10-24 — RF2 batch 2: every folder is inside one of the 15 systems |
| [0.60.237](versionium/changelogs/CHANGELOG-0.60.237.md) | 2026-10-24 |
| [0.60.236](versionium/changelogs/CHANGELOG-0.60.236.md) | 2026-10-24 — RF2 batch 1: ten folders moved into the systems that use them |
| [0.60.235](versionium/changelogs/CHANGELOG-0.60.235.md) | 2026-10-24 — every folder has a home: uses by path counted, his calls recorded |
| [0.60.234](versionium/changelogs/CHANGELOG-0.60.234.md) | 2026-10-24 — the refactor tool reads and proposes: 22 folders into the 15 systems |
| [0.60.233](versionium/changelogs/CHANGELOG-0.60.233.md) | 2026-10-24 — the SL line merged into main, additively |
| [0.60.232](versionium/changelogs/CHANGELOG-0.60.232.md) | 2026-10-24 — JA5: the pick is also a macro and an automation node |
| [0.60.231](versionium/changelogs/CHANGELOG-0.60.231.md) | 2026-10-24 — JA4: the learn-loop on screen |
| [0.60.230](versionium/changelogs/CHANGELOG-0.60.230.md) | 2026-10-24 — JA3: the element picker on a field the autofill missed |
| [0.60.229](versionium/changelogs/CHANGELOG-0.60.229.md) | 2026-10-23 |
| [0.60.228](versionium/changelogs/CHANGELOG-0.60.228.md) | 2026-10-23 |
| [0.60.227](versionium/changelogs/CHANGELOG-0.60.227.md) | 2026-10-23 |
| [0.60.226](versionium/changelogs/CHANGELOG-0.60.226.md) | 2026-10-23 — JA2: the picked field is saved per site, and the fill path reads it back |
| [0.60.225](versionium/changelogs/CHANGELOG-0.60.225.md) | 2026-10-23 — JA1: the job-application autofill learns per site |
| [0.60.224](versionium/changelogs/CHANGELOG-0.60.224.md) | 2026-10-23 |
| [0.60.223](versionium/changelogs/CHANGELOG-0.60.223.md) | 2026-10-23 |
| [0.60.222](versionium/changelogs/CHANGELOG-0.60.222.md) | 2026-10-23 |
| [0.60.221](versionium/changelogs/CHANGELOG-0.60.221.md) | 2026-10-23 |
| [0.60.220](versionium/changelogs/CHANGELOG-0.60.220.md) | the Processes window (SP6) |
| [0.60.219](versionium/changelogs/CHANGELOG-0.60.219.md) | what is running, and what just happened (SP5) |
| [0.60.218](versionium/changelogs/CHANGELOG-0.60.218.md) | ClearDriver, Agent Mesh and Guardian settings (SP4) |
| [0.60.217](versionium/changelogs/CHANGELOG-0.60.217.md) | the Site Settings screens, by feature (SP3) |
| [0.60.216](versionium/changelogs/CHANGELOG-0.60.216.md) | each feature reads its site value (SP2) |
| [0.60.215](versionium/changelogs/CHANGELOG-0.60.215.md) | one site's settings for every feature (SP1) |
| [0.60.214](versionium/changelogs/CHANGELOG-0.60.214.md) | the agents hub's tools leave the ☰ menu |
| [0.60.213](versionium/changelogs/CHANGELOG-0.60.213.md) | no second box inside the start page's search |
| [0.60.212](versionium/changelogs/CHANGELOG-0.60.212.md) | Loom, Copilot and Intelligence hold their own files (DL3) |
| [0.60.211](versionium/changelogs/CHANGELOG-0.60.211.md) | zoom controls on the toolbar; the start page's agents load reliably |
| [0.60.210](versionium/changelogs/CHANGELOG-0.60.210.md) | the ☰ menu's Tools and Customize toolbar, rebuilt |
| [0.60.209](versionium/changelogs/CHANGELOG-0.60.209.md) | six more systems hold their own files (DL3) |
| [0.60.208](versionium/changelogs/CHANGELOG-0.60.208.md) | Guardian holds its own data (SS1, DL3 for Guardian) |
| [0.60.207](versionium/changelogs/CHANGELOG-0.60.207.md) | each system brings its own data home (DL2) |
| [0.60.206](versionium/changelogs/CHANGELOG-0.60.206.md) | a wrapped repo lifts to its root (SD22) |
| [0.60.205](versionium/changelogs/CHANGELOG-0.60.205.md) | what his run log showed (SD21) |
| [0.60.204](versionium/changelogs/CHANGELOG-0.60.204.md) | a ChatGPT sign-in popup stays open |
| [0.60.203](versionium/changelogs/CHANGELOG-0.60.203.md) | a starved machine does not spin |
| [0.60.202](versionium/changelogs/CHANGELOG-0.60.202.md) | a refused proposal goes back to its agent with the failing test |
| [0.60.201](versionium/changelogs/CHANGELOG-0.60.201.md) | for any project: a busy Idearium is said plainly, and any project's tests can run |
| [0.60.200](versionium/changelogs/CHANGELOG-0.60.200.md) | what Idearium needed to work on MASTERMIND |
| [0.60.199](versionium/changelogs/CHANGELOG-0.60.199.md) | an imported project continues from its own roadmap |
| [0.60.198](versionium/changelogs/CHANGELOG-0.60.198.md) | a build stands on the registry: spine, event bus, interaction contract, component registry |
| [0.60.197](versionium/changelogs/CHANGELOG-0.60.197.md) | the snapshot names the component registry |
| [0.60.196](versionium/changelogs/CHANGELOG-0.60.196.md) | an upload that outran its wait closes and indexes; a build indexes a repo instead of refusing it |
| [0.60.195](versionium/changelogs/CHANGELOG-0.60.195.md) | 2026-10-21 — Why SP5 never landed: the file that worked was called missing |
| [0.60.194](versionium/changelogs/CHANGELOG-0.60.194.md) | 2026-10-21 — SP5's title.js: four reasons it kept failing, and what was fixed |
| [0.60.193](versionium/changelogs/CHANGELOG-0.60.193.md) | 2026-10-21 — The Home tab shows the atlas again |
| [0.60.192](versionium/changelogs/CHANGELOG-0.60.192.md) | 2026-10-21 — Your download manager already kept the stream; now the fallback reads it |
| [0.60.191](versionium/changelogs/CHANGELOG-0.60.191.md) | 2026-10-21 — What you watched being written is kept: the stream as a fallback route |
| [0.60.190](versionium/changelogs/CHANGELOG-0.60.190.md) | 2026-10-21 — An approved change, connected end to end |
| [0.60.189](versionium/changelogs/CHANGELOG-0.60.189.md) | 2026-10-21 — Every run says who started it |
| [0.60.188](versionium/changelogs/CHANGELOG-0.60.188.md) | 2026-10-21 — The census: every Idearium phase judged against its evidence |
| [0.60.187](versionium/changelogs/CHANGELOG-0.60.187.md) | 2026-10-21 — The pipeline's two open root causes, found and fixed at the cause |
| [0.60.186](versionium/changelogs/CHANGELOG-0.60.186.md) | 2026-10-21 — Websites use the password manager; a login belongs to the account the cookie vault keeps |
| [0.60.185](versionium/changelogs/CHANGELOG-0.60.185.md) | 2026-10-21 — One ☰ menu, Firefox's menus for the UI, the menu at the page's own point, bookmarks by the site's account |
| [0.60.184](versionium/changelogs/CHANGELOG-0.60.184.md) | 2026-10-21 — Your own lists: the ad blocker and Snowflake import files, folders and host lists |
| [0.60.183](versionium/changelogs/CHANGELOG-0.60.183.md) | 2026-10-21 — A full ad blocker, plugin pages, zoom in the core, a right-click menu at the mouse |
| [0.60.182](versionium/changelogs/CHANGELOG-0.60.182.md) | 2026-10-21 — Co-pilot decides what to look at |
| [0.60.181](versionium/changelogs/CHANGELOG-0.60.181.md) | 2026-10-21 — the co-pilot pane is just Co-pilot |
| [0.60.180](versionium/changelogs/CHANGELOG-0.60.180.md) | 2026-10-21 — the window designed properly, Guardian's agents in one place, the bridge set up by itself |
| [0.60.179](versionium/changelogs/CHANGELOG-0.60.179.md) | 2026-10-21 — Snowflake downloads with kill on disconnect, a real Firefox import, the window rebuilt like Firefox, a floating CLI no recording can see |
| [0.60.178](versionium/changelogs/CHANGELOG-0.60.178.md) | 2026-10-21 — Snowflake working end to end: the page inside the compartment |
| [0.60.177](versionium/changelogs/CHANGELOG-0.60.177.md) | 2026-10-21 — the data layout specced, and a clear-up tool that moves state safely |
| [0.60.176](versionium/changelogs/CHANGELOG-0.60.176.md) | 2026-10-20 — full specs first, then phases, then each phase specced again |
| [0.60.175](versionium/changelogs/CHANGELOG-0.60.175.md) | 2026-10-19 — the page map in the co-pilot's hands, felt by Ollama through Nerve, live, with a panel |
| [0.60.174](versionium/changelogs/CHANGELOG-0.60.174.md) | 2026-10-19 — the page as blocks, chunks and a map that learns |
| [0.60.173](versionium/changelogs/CHANGELOG-0.60.173.md) | 2026-10-19 — upload a zip with an intent: placed against the repo, asked of him, written only by his answer |
| [0.60.172](versionium/changelogs/CHANGELOG-0.60.172.md) | 2026-10-19 — every phase sits in one checked DAG |
| [0.60.171](versionium/changelogs/CHANGELOG-0.60.171.md) | 2026-10-19 — verify first: a file that already works is not rebuilt; Gemini first, briefed the way it asked |
| [0.60.170](versionium/changelogs/CHANGELOG-0.60.170.md) | 2026-10-19 — the pipeline's root causes: a watcher can no longer kill a kernel, the node scan is linear, node and agent file names stay consistent |
| [0.60.168](versionium/changelogs/CHANGELOG-0.60.168.md) | 2026-10-19 — the repo desktop: a failed WHPX launch no longer drops straight to a desktop too slow to steer; the way in by terminal is shown |
| [0.60.167](versionium/changelogs/CHANGELOG-0.60.167.md) | 2026-10-19 — a phase that is already done no longer loops forever on test-first |
| [0.60.166](versionium/changelogs/CHANGELOG-0.60.166.md) | 2026-10-19 — CT1: COS is the gate's test environment |
| [0.60.165](versionium/changelogs/CHANGELOG-0.60.165.md) | 2026-10-19 — AB1 (economy-resume): a rate-limit hold waits and retries, it no longer cancels |
| [0.60.164](versionium/changelogs/CHANGELOG-0.60.164.md) | 2026-10-19 — CR1: the project's component registry (the spine) |
| [0.60.163](versionium/changelogs/CHANGELOG-0.60.163.md) | 2026-10-19 — MF1: model-fit routing (the solid foundation, brick 1) |
| [0.60.162](versionium/changelogs/CHANGELOG-0.60.162.md) | 2026-10-19 |
| [0.60.161](versionium/changelogs/CHANGELOG-0.60.161.md) | 2026-10-19 |
| [0.60.160](versionium/changelogs/CHANGELOG-0.60.160.md) | 2026-10-18 |
| [0.60.159](versionium/changelogs/CHANGELOG-0.60.159.md) | 2026-10-18 (mapped) |
| [0.60.158](versionium/changelogs/CHANGELOG-0.60.158.md) | 2026-10-18 |
| [0.60.157](versionium/changelogs/CHANGELOG-0.60.157.md) | 2026-10-18 |
| [0.60.156](versionium/changelogs/CHANGELOG-0.60.156.md) | 2026-10-18 |
| [0.60.155](versionium/changelogs/CHANGELOG-0.60.155.md) | 2026-10-18 |
| [0.60.154](versionium/changelogs/CHANGELOG-0.60.154.md) | 2026-10-18 |
| [0.60.153](versionium/changelogs/CHANGELOG-0.60.153.md) | 2026-10-18 |
| [0.60.152](versionium/changelogs/CHANGELOG-0.60.152.md) | 2026-10-18 |
| [0.60.151](versionium/changelogs/CHANGELOG-0.60.151.md) | 2026-10-18 |
| [0.60.150](versionium/changelogs/CHANGELOG-0.60.150.md) | 2026-10-17 |
| [0.60.149](versionium/changelogs/CHANGELOG-0.60.149.md) | 2026-10-17 |
| [0.60.148](versionium/changelogs/CHANGELOG-0.60.148.md) | 2026-10-17 |
| [0.60.147](versionium/changelogs/CHANGELOG-0.60.147.md) | 2026-10-17 |
| [0.60.146](versionium/changelogs/CHANGELOG-0.60.146.md) | 2026-10-18 |
| [0.60.145](versionium/changelogs/CHANGELOG-0.60.145.md) | 2026-10-18 |
| [0.60.144](versionium/changelogs/CHANGELOG-0.60.144.md) | 2026-10-18 |
| [0.60.143](versionium/changelogs/CHANGELOG-0.60.143.md) | 2026-10-18 |
| [0.60.142](versionium/changelogs/CHANGELOG-0.60.142.md) | 2026-10-17 |
| [0.60.141](versionium/changelogs/CHANGELOG-0.60.141.md) | 2026-10-17 |
| [0.60.140](versionium/changelogs/CHANGELOG-0.60.140.md) | NEXUS 0.60.140 — the projects folder out of Idearium, until Idearium has sync |
| [0.60.139](versionium/changelogs/CHANGELOG-0.60.139.md) | 2026-10-17 |
| [0.60.138](versionium/changelogs/CHANGELOG-0.60.138.md) | 2026-10-17 |
| [0.60.137](versionium/changelogs/CHANGELOG-0.60.137.md) | 2026-10-17 |
| [0.60.136](versionium/changelogs/CHANGELOG-0.60.136.md) | 2026-10-17 |
| [0.60.135](versionium/changelogs/CHANGELOG-0.60.135.md) | 2026-10-17 |
| [0.60.134](versionium/changelogs/CHANGELOG-0.60.134.md) | 2026-10-17 |
| [0.60.133](versionium/changelogs/CHANGELOG-0.60.133.md) | 2026-10-17 |
| [0.60.132](versionium/changelogs/CHANGELOG-0.60.132.md) | 2026-10-17 |
| [0.60.131](versionium/changelogs/CHANGELOG-0.60.131.md) | 2026-10-17 |
| [0.60.130](versionium/changelogs/CHANGELOG-0.60.130.md) | 2026-10-17 |
| [0.60.129](versionium/changelogs/CHANGELOG-0.60.129.md) | 2026-10-17 |
| [0.60.128](versionium/changelogs/CHANGELOG-0.60.128.md) | 2026-10-17 |
| [0.60.127](versionium/changelogs/CHANGELOG-0.60.127.md) | 2026-10-17 |
| [0.60.126](versionium/changelogs/CHANGELOG-0.60.126.md) | 2026-10-17 |
| [0.60.125](versionium/changelogs/CHANGELOG-0.60.125.md) | 2026-10-17 |
| [0.60.124](versionium/changelogs/CHANGELOG-0.60.124.md) | 2026-10-17 |
| [0.60.123](versionium/changelogs/CHANGELOG-0.60.123.md) | 2026-10-17 |
| [0.60.122](versionium/changelogs/CHANGELOG-0.60.122.md) | 2026-10-17 |
| [0.60.121](versionium/changelogs/CHANGELOG-0.60.121.md) | 2026-10-17 |
| [0.60.120](versionium/changelogs/CHANGELOG-0.60.120.md) | 2026-10-17 (built on claude/brave-cori-eczug1 as 0.60.118; renumbered at the merge with main, which used 0.60.118 and 0.60.119) |
| [0.60.119](versionium/changelogs/CHANGELOG-0.60.119.md) | 2026-10-17 |
| [0.60.118](versionium/changelogs/CHANGELOG-0.60.118.md) | 2026-10-17 |
| [0.60.117](versionium/changelogs/CHANGELOG-0.60.117.md) | 2026-10-17 |
| [0.60.116](versionium/changelogs/CHANGELOG-0.60.116.md) | 2026-10-17 |
| [0.60.115](versionium/changelogs/CHANGELOG-0.60.115.md) | 2026-10-17 |
| [0.60.114](versionium/changelogs/CHANGELOG-0.60.114.md) | 2026-10-16 |
| [0.60.113](versionium/changelogs/CHANGELOG-0.60.113.md) | 2026-10-16 |
| [0.60.112](versionium/changelogs/CHANGELOG-0.60.112.md) | 2026-10-16 |
| [0.60.111](versionium/changelogs/CHANGELOG-0.60.111.md) | 2026-10-16 |
| [0.60.110](versionium/changelogs/CHANGELOG-0.60.110.md) | 2026-10-16 (built on the branch as 0.60.104; renumbered at the merge with main, which used 0.60.104–0.60.109) |
| [0.60.109](versionium/changelogs/CHANGELOG-0.60.109.md) | 2026-10-16 |
| [0.60.108](versionium/changelogs/CHANGELOG-0.60.108.md) | 2026-10-16 |
| [0.60.107](versionium/changelogs/CHANGELOG-0.60.107.md) | 2026-10-16 |
| [0.60.106](versionium/changelogs/CHANGELOG-0.60.106.md) | 2026-10-16 |
| [0.60.105](versionium/changelogs/CHANGELOG-0.60.105.md) | 2026-10-16 |
| [0.60.104](versionium/changelogs/CHANGELOG-0.60.104.md) | 2026-10-16 |
| [0.60.103](versionium/changelogs/CHANGELOG-0.60.103.md) | 2026-10-16 |
| [0.60.102](versionium/changelogs/CHANGELOG-0.60.102.md) | 2026-10-16 |
| [0.60.101](versionium/changelogs/CHANGELOG-0.60.101.md) | (built on the branch as 0.60.77; renumbered at the merge with main) - 2026-10-16 |
| [0.60.100](versionium/changelogs/CHANGELOG-0.60.100.md) | (built on the branch as 0.60.76; renumbered at the merge with main) - 2026-10-16 |
| [0.60.99](versionium/changelogs/CHANGELOG-0.60.99.md) | (built on the branch as 0.60.75; renumbered at the merge with main) - 2026-10-16 |
| [0.60.98](versionium/changelogs/CHANGELOG-0.60.98.md) | (built on the branch as 0.60.74; renumbered at the merge with main) - 2026-10-16 |
| [0.60.97](versionium/changelogs/CHANGELOG-0.60.97.md) | (built on the branch as 0.60.73; renumbered at the merge with main) - 2026-10-16 |
| [0.60.96](versionium/changelogs/CHANGELOG-0.60.96.md) | 2026-10-16 |
| [0.60.95](versionium/changelogs/CHANGELOG-0.60.95.md) | 2026-10-16 |
| [0.60.94](versionium/changelogs/CHANGELOG-0.60.94.md) | 2026-10-16 |
| [0.60.93](versionium/changelogs/CHANGELOG-0.60.93.md) | 2026-10-16 |
| [0.60.92](versionium/changelogs/CHANGELOG-0.60.92.md) | 2026-10-16 |
| [0.60.91](versionium/changelogs/CHANGELOG-0.60.91.md) | 2026-10-16 |
| [0.60.90](versionium/changelogs/CHANGELOG-0.60.90.md) | 2026-10-16 |
| [0.60.89](versionium/changelogs/CHANGELOG-0.60.89.md) | 2026-10-16 |
| [0.60.88](versionium/changelogs/CHANGELOG-0.60.88.md) | 2026-10-16 |
| [0.60.87](versionium/changelogs/CHANGELOG-0.60.87.md) | 2026-10-16 |
| [0.60.86](versionium/changelogs/CHANGELOG-0.60.86.md) | 2026-10-16 |
| [0.60.85](versionium/changelogs/CHANGELOG-0.60.85.md) | 2026-10-16 |
| [0.60.84](versionium/changelogs/CHANGELOG-0.60.84.md) | 2026-10-16 |
| [0.60.83](versionium/changelogs/CHANGELOG-0.60.83.md) | 2026-10-16 |
| [0.60.82](versionium/changelogs/CHANGELOG-0.60.82.md) | 2026-10-16 |
| [0.60.81](versionium/changelogs/CHANGELOG-0.60.81.md) | 2026-10-16 |
| [0.60.80](versionium/changelogs/CHANGELOG-0.60.80.md) | 2026-10-16 |
| [0.60.79](versionium/changelogs/CHANGELOG-0.60.79.md) | 2026-10-16 |
| [0.60.78](versionium/changelogs/CHANGELOG-0.60.78.md) | 2026-10-16 |
| [0.60.77](versionium/changelogs/CHANGELOG-0.60.77.md) | 2026-10-16 |
| [0.60.76](versionium/changelogs/CHANGELOG-0.60.76.md) | 2026-10-16 |
| [0.60.75](versionium/changelogs/CHANGELOG-0.60.75.md) | 2026-10-16 |
| [0.60.74](versionium/changelogs/CHANGELOG-0.60.74.md) | 2026-10-16 |
| [0.60.73](versionium/changelogs/CHANGELOG-0.60.73.md) | 2026-10-16 |
| [0.60.72](versionium/changelogs/CHANGELOG-0.60.72.md) | 2026-10-16 |
| [0.60.71](versionium/changelogs/CHANGELOG-0.60.71.md) | 2026-10-16 |
| [0.60.70](versionium/changelogs/CHANGELOG-0.60.70.md) | 2026-10-16 |
| [0.60.69](versionium/changelogs/CHANGELOG-0.60.69.md) | 2026-10-15 |
| [0.60.68](versionium/changelogs/CHANGELOG-0.60.68.md) | 2026-10-15 |
| [0.60.67](versionium/changelogs/CHANGELOG-0.60.67.md) | 2026-10-15 |
| [0.60.66](versionium/changelogs/CHANGELOG-0.60.66.md) | 2026-10-15 |
| [0.60.65](versionium/changelogs/CHANGELOG-0.60.65.md) | 2026-10-15 |
| [0.60.64](versionium/changelogs/CHANGELOG-0.60.64.md) | 2026-10-15 |
| [0.60.63](versionium/changelogs/CHANGELOG-0.60.63.md) | 2026-10-15 |
| [0.60.62](versionium/changelogs/CHANGELOG-0.60.62.md) | 2026-10-15 |
| [0.60.61](versionium/changelogs/CHANGELOG-0.60.61.md) | 2026-10-15 |
| [0.60.60](versionium/changelogs/CHANGELOG-0.60.60.md) | 2026-10-15 |
| [0.60.59](versionium/changelogs/CHANGELOG-0.60.59.md) | 2026-10-15 |
| [0.60.58](versionium/changelogs/CHANGELOG-0.60.58.md) | 2026-10-15 |
| [0.60.57](versionium/changelogs/CHANGELOG-0.60.57.md) | 2026-10-15 |
| [0.60.56](versionium/changelogs/CHANGELOG-0.60.56.md) | 2026-10-15 |
| [0.60.55](versionium/changelogs/CHANGELOG-0.60.55.md) | 2026-10-15 |
| [0.60.54](versionium/changelogs/CHANGELOG-0.60.54.md) | 2026-10-15 |
| [0.60.53](versionium/changelogs/CHANGELOG-0.60.53.md) | 2026-10-15 |
| [0.60.52](versionium/changelogs/CHANGELOG-0.60.52.md) | 2026-10-15 |
| [0.60.51](versionium/changelogs/CHANGELOG-0.60.51.md) | 2026-10-15 |
| [0.60.50](versionium/changelogs/CHANGELOG-0.60.50.md) | 2026-10-15 |
| [0.60.49](versionium/changelogs/CHANGELOG-0.60.49.md) | 2026-10-15 |
| [0.60.48](versionium/changelogs/CHANGELOG-0.60.48.md) | 2026-10-15 |
| [0.60.47](versionium/changelogs/CHANGELOG-0.60.47.md) | 2026-10-15 |
| [0.60.46](versionium/changelogs/CHANGELOG-0.60.46.md) | 2026-10-15 |
| [0.60.45](versionium/changelogs/CHANGELOG-0.60.45.md) | 2026-10-15 |
| [0.60.44](versionium/changelogs/CHANGELOG-0.60.44.md) | 2026-10-15 |
| [0.60.43](versionium/changelogs/CHANGELOG-0.60.43.md) | 2026-10-15 |
| [0.60.42](versionium/changelogs/CHANGELOG-0.60.42.md) | 2026-10-15 |
| [0.60.41](versionium/changelogs/CHANGELOG-0.60.41.md) | 2026-10-15 |
| [0.60.40](versionium/changelogs/CHANGELOG-0.60.40.md) | 2026-10-15 |
| [0.60.39](versionium/changelogs/CHANGELOG-0.60.39.md) | 2026-10-15 |
| [0.60.38](versionium/changelogs/CHANGELOG-0.60.38.md) | 2026-10-15 |
| [0.60.37](versionium/changelogs/CHANGELOG-0.60.37.md) | 2026-10-15 |
| [0.60.36](versionium/changelogs/CHANGELOG-0.60.36.md) | 2026-10-15 |
| [0.60.35](versionium/changelogs/CHANGELOG-0.60.35.md) | 2026-10-15 |
| [0.60.34](versionium/changelogs/CHANGELOG-0.60.34.md) | 2026-10-15 |
| [0.60.33](versionium/changelogs/CHANGELOG-0.60.33.md) | 2026-10-14 |
| [0.60.32](versionium/changelogs/CHANGELOG-0.60.32.md) | 2026-10-14 |
| [0.60.31](versionium/changelogs/CHANGELOG-0.60.31.md) | 2026-10-14 |
| [0.60.30](versionium/changelogs/CHANGELOG-0.60.30.md) | 2026-10-14 |
| [0.60.29](versionium/changelogs/CHANGELOG-0.60.29.md) | 2026-10-13 |
| [0.60.28](versionium/changelogs/CHANGELOG-0.60.28.md) | 2026-10-13 |
| [0.60.27](versionium/changelogs/CHANGELOG-0.60.27.md) | 2026-10-13 |
| [0.60.26](versionium/changelogs/CHANGELOG-0.60.26.md) | 2026-10-13 |
| [0.60.21](versionium/changelogs/CHANGELOG-0.60.21.md) | 2026-10-13 |
| [0.60.20](versionium/changelogs/CHANGELOG-0.60.20.md) | 2026-10-13 |
| [0.60.19](versionium/changelogs/CHANGELOG-0.60.19.md) | 2026-10-13 |
| [0.60.18](versionium/changelogs/CHANGELOG-0.60.18.md) | 2026-10-13 |
| [0.60.17](versionium/changelogs/CHANGELOG-0.60.17.md) | 2026-10-13 |
| [0.60.16](versionium/changelogs/CHANGELOG-0.60.16.md) | 2026-10-13 |
| [0.60.15](versionium/changelogs/CHANGELOG-0.60.15.md) | 2026-10-13 |
| [0.60.14](versionium/changelogs/CHANGELOG-0.60.14.md) | 2026-10-13 |
| [0.60.13](versionium/changelogs/CHANGELOG-0.60.13.md) | 2026-10-13 |
| [0.60.12](versionium/changelogs/CHANGELOG-0.60.12.md) | 2026-10-13 |
| [0.60.11](versionium/changelogs/CHANGELOG-0.60.11.md) | 2026-10-13 |
| [0.60.10](versionium/changelogs/CHANGELOG-0.60.10.md) | 2026-10-13 |
| [0.60.9](versionium/changelogs/CHANGELOG-0.60.9.md) | 2026-10-13 |
| [0.60.8](versionium/changelogs/CHANGELOG-0.60.8.md) | 2026-10-13 |
| [0.60.7](versionium/changelogs/CHANGELOG-0.60.7.md) | 2026-10-13 |
| [0.60.6](versionium/changelogs/CHANGELOG-0.60.6.md) | 2026-10-13 |
| [0.60.5](versionium/changelogs/CHANGELOG-0.60.5.md) | 2026-10-13 |
| [0.60.4](versionium/changelogs/CHANGELOG-0.60.4.md) | 2026-10-12 |
| [0.60.3](versionium/changelogs/CHANGELOG-0.60.3.md) | 2026-10-12 |
| [0.60.2](versionium/changelogs/CHANGELOG-0.60.2.md) | 2026-10-12 |
| [0.60.1](versionium/changelogs/CHANGELOG-0.60.1.md) | 2026-10-12 |
| [0.60.0](versionium/changelogs/CHANGELOG-0.60.0.md) | 2026-10-12 |
| [0.59.15](versionium/changelogs/CHANGELOG-0.59.15.md) | 2026-10-12 |
| [0.59.14](versionium/changelogs/CHANGELOG-0.59.14.md) | 2026-10-12 |
| [0.59.13](versionium/changelogs/CHANGELOG-0.59.13.md) | 2026-10-12 |
| [0.59.12](versionium/changelogs/CHANGELOG-0.59.12.md) | 2026-10-11 |
| [0.59.11](versionium/changelogs/CHANGELOG-0.59.11.md) | 2026-10-10 |
| [0.59.10](versionium/changelogs/CHANGELOG-0.59.10.md) | 2026-10-10 |
| [0.59.9](versionium/changelogs/CHANGELOG-0.59.9.md) | 2026-10-10 |
| [0.59.8](versionium/changelogs/CHANGELOG-0.59.8.md) | 2026-10-10 |
| [0.59.7](versionium/changelogs/CHANGELOG-0.59.7.md) | 2026-10-10 |
| [0.59.6](versionium/changelogs/CHANGELOG-0.59.6.md) | 2026-10-10 |
| [0.59.5](versionium/changelogs/CHANGELOG-0.59.5.md) | 2026-10-10 |
| [0.59.4](versionium/changelogs/CHANGELOG-0.59.4.md) | 2026-10-10 |
| [0.59.3](versionium/changelogs/CHANGELOG-0.59.3.md) | 2026-10-10 |
| [0.59.2](versionium/changelogs/CHANGELOG-0.59.2.md) | 2026-10-10 |
| [0.59.1](versionium/changelogs/CHANGELOG-0.59.1.md) | 2026-10-10 |
| [0.59.0](versionium/changelogs/CHANGELOG-0.59.0.md) | 2026-10-10 |
| [0.58.0](versionium/changelogs/CHANGELOG-0.58.0.md) | 2026-10-10 |
| [0.57.1](versionium/changelogs/CHANGELOG-0.57.1.md) | 2026-10-10 |
| [0.57.0](versionium/changelogs/CHANGELOG-0.57.0.md) | 2026-10-10 |
| [0.56.0](versionium/changelogs/CHANGELOG-0.56.0.md) | 2026-10-10 |
| [0.55.2](versionium/changelogs/CHANGELOG-0.55.2.md) | 2026-10-10 |
| [0.55.1](versionium/changelogs/CHANGELOG-0.55.1.md) | 2026-10-10 |
| [0.55.0](versionium/changelogs/CHANGELOG-0.55.0.md) | 2026-10-10 |
| [0.54.2](versionium/changelogs/CHANGELOG-0.54.2.md) | 2026-10-09 |
| [0.54.1](versionium/changelogs/CHANGELOG-0.54.1.md) | 2026-10-09 |
| [0.54.0](versionium/changelogs/CHANGELOG-0.54.0.md) | 2026-10-09 |
| [0.53.0](versionium/changelogs/CHANGELOG-0.53.0.md) | 2026-10-09 |
| [0.52.0](versionium/changelogs/CHANGELOG-0.52.0.md) | 2026-10-09 |
| [0.51.0](versionium/changelogs/CHANGELOG-0.51.0.md) | 2026-10-08 |
| [0.50.0](versionium/changelogs/CHANGELOG-0.50.0.md) | 2026-10-08 |
| [0.49.0](versionium/changelogs/CHANGELOG-0.49.0.md) | 2026-10-08 |
| [0.48.0](versionium/changelogs/CHANGELOG-0.48.0.md) | agent settings in Settings → Agents; the agent in the Code tab |
| [0.47.0](versionium/changelogs/CHANGELOG-0.47.0.md) | Idearium, one surface |
| [0.46.0](versionium/changelogs/CHANGELOG-0.46.0.md) | UI1: the screens, the tape with Ollama, agents with every command |
| [0.45.0](versionium/changelogs/CHANGELOG-0.45.0.md) | CM3: this session's work as commands |
| [0.44.0](versionium/changelogs/CHANGELOG-0.44.0.md) | OR1–OR3: Ollama on tape |
| [0.43.0](versionium/changelogs/CHANGELOG-0.43.0.md) | PF5: bounded tables, nothing lost |
| [0.42.0](versionium/changelogs/CHANGELOG-0.42.0.md) | PF4: hold only what you read |
| [0.41.0](versionium/changelogs/CHANGELOG-0.41.0.md) | PF3: the store appends, never rewrites |
| [0.40.1](versionium/changelogs/CHANGELOG-0.40.1.md) | PF1: the 5-minute cortex stall |
| [0.40.0](versionium/changelogs/CHANGELOG-0.40.0.md) | VR1: every change a commit (the new numbering begins) |
| [0.39.144-part2](versionium/changelogs/CHANGELOG-0.39.144-part2.md) | 0.39.144 (cont'd) — DOM-based chat sync + artifact/chat index |
| [0.39.376](versionium/changelogs/CHANGELOG-0.39.376.md) | CM2: every command, for copilot and every agent |
| [0.39.375](versionium/changelogs/CHANGELOG-0.39.375.md) | 2026-10-07 |
| [0.39.374](versionium/changelogs/CHANGELOG-0.39.374.md) | 2026-10-07 |
| [0.39.373](versionium/changelogs/CHANGELOG-0.39.373.md) | 2026-10-07 |
| [0.39.372](versionium/changelogs/CHANGELOG-0.39.372.md) | 2026-10-07 |
| [0.39.371](versionium/changelogs/CHANGELOG-0.39.371.md) | 2026-10-07 |
| [0.39.370](versionium/changelogs/CHANGELOG-0.39.370.md) | 2026-10-07 |
| [0.39.369](versionium/changelogs/CHANGELOG-0.39.369.md) | 2026-10-07 |
| [0.39.368](versionium/changelogs/CHANGELOG-0.39.368.md) | 2026-10-07 |
| [0.39.367](versionium/changelogs/CHANGELOG-0.39.367.md) | 2026-10-07 |
| [0.39.366](versionium/changelogs/CHANGELOG-0.39.366.md) | 2026-10-07 |
| [0.39.365](versionium/changelogs/CHANGELOG-0.39.365.md) | 2026-10-07 |
| [0.39.364](versionium/changelogs/CHANGELOG-0.39.364.md) | 2026-10-07 |
| [0.39.363](versionium/changelogs/CHANGELOG-0.39.363.md) | 2026-10-07 |
| [0.39.362](versionium/changelogs/CHANGELOG-0.39.362.md) | 2026-10-06 |
| [0.39.361](versionium/changelogs/CHANGELOG-0.39.361.md) | 2026-10-06 |
| [0.39.360](versionium/changelogs/CHANGELOG-0.39.360.md) | 2026-10-06 |
| [0.39.359](versionium/changelogs/CHANGELOG-0.39.359.md) | 2026-10-06 |
| [0.39.358](versionium/changelogs/CHANGELOG-0.39.358.md) | 2026-10-06 |
| [0.39.357](versionium/changelogs/CHANGELOG-0.39.357.md) | 2026-10-05 |
| [0.39.356](versionium/changelogs/CHANGELOG-0.39.356.md) | 2026-10-05 |
| [0.39.355](versionium/changelogs/CHANGELOG-0.39.355.md) | 2026-10-05 |
| [0.39.354](versionium/changelogs/CHANGELOG-0.39.354.md) | 2026-10-05 |
| [0.39.353](versionium/changelogs/CHANGELOG-0.39.353.md) | 2026-10-05 |
| [0.39.352](versionium/changelogs/CHANGELOG-0.39.352.md) | 2026-10-05 |
| [0.39.351](versionium/changelogs/CHANGELOG-0.39.351.md) | 2026-10-05 |
| [0.39.350](versionium/changelogs/CHANGELOG-0.39.350.md) | 2026-10-05 |
| [0.39.349](versionium/changelogs/CHANGELOG-0.39.349.md) | 2026-10-05 |
| [0.39.348](versionium/changelogs/CHANGELOG-0.39.348.md) | 2026-10-05 |
| [0.39.347](versionium/changelogs/CHANGELOG-0.39.347.md) | 2026-10-05 |
| [0.39.346](versionium/changelogs/CHANGELOG-0.39.346.md) | 2026-10-05 |
| [0.39.345](versionium/changelogs/CHANGELOG-0.39.345.md) | 2026-10-05 |
| [0.39.344](versionium/changelogs/CHANGELOG-0.39.344.md) | 2026-10-05 |
| [0.39.343](versionium/changelogs/CHANGELOG-0.39.343.md) | 2026-10-05 |
| [0.39.342](versionium/changelogs/CHANGELOG-0.39.342.md) | 2026-10-05 |
| [0.39.341](versionium/changelogs/CHANGELOG-0.39.341.md) | 2026-10-05 |
| [0.39.340](versionium/changelogs/CHANGELOG-0.39.340.md) | 2026-10-05 |
| [0.39.339](versionium/changelogs/CHANGELOG-0.39.339.md) | 2026-10-05 |
| [0.39.338](versionium/changelogs/CHANGELOG-0.39.338.md) | 2026-10-05 |
| [0.39.337](versionium/changelogs/CHANGELOG-0.39.337.md) | 2026-10-05 |
| [0.39.336](versionium/changelogs/CHANGELOG-0.39.336.md) | 2026-10-05 |
| [0.39.335](versionium/changelogs/CHANGELOG-0.39.335.md) | 2026-10-05 |
| [0.39.334](versionium/changelogs/CHANGELOG-0.39.334.md) | 2026-10-05 |
| [0.39.333](versionium/changelogs/CHANGELOG-0.39.333.md) | 2026-10-05 |
| [0.39.332](versionium/changelogs/CHANGELOG-0.39.332.md) | 2026-10-05 |
| [0.39.331](versionium/changelogs/CHANGELOG-0.39.331.md) | 2026-10-05 |
| [0.39.330](versionium/changelogs/CHANGELOG-0.39.330.md) | 2026-10-05 |
| [0.39.329](versionium/changelogs/CHANGELOG-0.39.329.md) | 2026-10-05 |
| [0.39.328](versionium/changelogs/CHANGELOG-0.39.328.md) | 2026-10-05 |
| [0.39.327](versionium/changelogs/CHANGELOG-0.39.327.md) | 2026-10-05 |
| [0.39.326](versionium/changelogs/CHANGELOG-0.39.326.md) | 2026-10-05 |
| [0.39.325](versionium/changelogs/CHANGELOG-0.39.325.md) | 2026-10-05 |
| [0.39.324](versionium/changelogs/CHANGELOG-0.39.324.md) | 2026-10-05 |
| [0.39.323](versionium/changelogs/CHANGELOG-0.39.323.md) | 2026-10-05 |
| [0.39.322](versionium/changelogs/CHANGELOG-0.39.322.md) | 2026-10-05 |
| [0.39.321](versionium/changelogs/CHANGELOG-0.39.321.md) | 2026-10-05 |
| [0.39.320](versionium/changelogs/CHANGELOG-0.39.320.md) | 2026-10-05 |
| [0.39.319](versionium/changelogs/CHANGELOG-0.39.319.md) | 2026-10-05 |
| [0.39.318](versionium/changelogs/CHANGELOG-0.39.318.md) | 2026-10-05 |
| [0.39.317](versionium/changelogs/CHANGELOG-0.39.317.md) | 2026-10-05 |
| [0.39.316](versionium/changelogs/CHANGELOG-0.39.316.md) | 2026-10-05 |
| [0.39.315](versionium/changelogs/CHANGELOG-0.39.315.md) | 2026-10-05 |
| [0.39.314](versionium/changelogs/CHANGELOG-0.39.314.md) | 2026-10-05 |
| [0.39.313](versionium/changelogs/CHANGELOG-0.39.313.md) | 2026-10-05 |
| [0.39.312](versionium/changelogs/CHANGELOG-0.39.312.md) | 2026-10-05 |
| [0.39.311](versionium/changelogs/CHANGELOG-0.39.311.md) | 2026-10-05 |
| [0.39.310](versionium/changelogs/CHANGELOG-0.39.310.md) | 2026-10-05 |
| [0.39.309](versionium/changelogs/CHANGELOG-0.39.309.md) | 2026-10-05 |
| [0.39.308](versionium/changelogs/CHANGELOG-0.39.308.md) | 2026-10-05 |
| [0.39.307](versionium/changelogs/CHANGELOG-0.39.307.md) | 2026-10-05 |
| [0.39.306](versionium/changelogs/CHANGELOG-0.39.306.md) | 2026-10-05 |
| [0.39.305](versionium/changelogs/CHANGELOG-0.39.305.md) | 2026-10-05 |
| [0.39.304](versionium/changelogs/CHANGELOG-0.39.304.md) | 2026-10-02 |
| [0.39.303](versionium/changelogs/CHANGELOG-0.39.303.md) | 2026-10-02 |
| [0.39.302](versionium/changelogs/CHANGELOG-0.39.302.md) | 2026-10-02 |
| [0.39.301](versionium/changelogs/CHANGELOG-0.39.301.md) | 2026-10-02 |
| [0.39.300](versionium/changelogs/CHANGELOG-0.39.300.md) | 2026-10-02 |
| [0.39.299](versionium/changelogs/CHANGELOG-0.39.299.md) | 2026-10-02 |
| [0.39.298](versionium/changelogs/CHANGELOG-0.39.298.md) | 2026-10-02 |
| [0.39.297](versionium/changelogs/CHANGELOG-0.39.297.md) | 2026-10-02 |
| [0.39.296](versionium/changelogs/CHANGELOG-0.39.296.md) | 2026-10-02 |
| [0.39.295](versionium/changelogs/CHANGELOG-0.39.295.md) | 2026-10-02 |
| [0.39.294](versionium/changelogs/CHANGELOG-0.39.294.md) | 2026-10-02 |
| [0.39.293](versionium/changelogs/CHANGELOG-0.39.293.md) | 2026-10-02 |
| [0.39.292](versionium/changelogs/CHANGELOG-0.39.292.md) | 2026-10-02 |
| [0.39.291](versionium/changelogs/CHANGELOG-0.39.291.md) | 2026-10-01 |
| [0.39.290](versionium/changelogs/CHANGELOG-0.39.290.md) | 2026-10-01 |
| [0.39.289](versionium/changelogs/CHANGELOG-0.39.289.md) | 2026-10-01 |
| [0.39.288](versionium/changelogs/CHANGELOG-0.39.288.md) | 2026-10-01 |
| [0.39.287](versionium/changelogs/CHANGELOG-0.39.287.md) | 2026-10-01 |
| [0.39.286](versionium/changelogs/CHANGELOG-0.39.286.md) | 2026-10-01 |
| [0.39.285](versionium/changelogs/CHANGELOG-0.39.285.md) | 2026-10-01 |
| [0.39.284](versionium/changelogs/CHANGELOG-0.39.284.md) | NEXUS 0.39.284: getting idearium to code a project — the plan always lands, the work surface, one look — and the archive drop box |
| [0.39.283](versionium/changelogs/CHANGELOG-0.39.283.md) | NEXUS 0.39.283: builds that account for what they didn't make, Ollama drafts reviewed by an agent, the Manage workbench, history from the release zips, and idearium no longer drops offline |
| [0.39.282](versionium/changelogs/CHANGELOG-0.39.282.md) | NEXUS 0.39.282: the suite green with every gap named, the test sandbox closed, step gates (nothing written empty), the desktop login, Ollama by default |
| [0.39.281](versionium/changelogs/CHANGELOG-0.39.281.md) | NEXUS 0.39.281: the provider economy — tiers and limits per provider, learned token limits, a learning router, staging by tier; ErosmancerOS in workflows and its workbench |
| [0.39.280](versionium/changelogs/CHANGELOG-0.39.280.md) | NEXUS 0.39.280: the build surface — plan a spec bottom-up, build it phase by phase, manage single files, see the plan; honest windows, providers and browsing |
| [0.39.279](versionium/changelogs/CHANGELOG-0.39.279.md) | NEXUS 0.39.279: agents in Clear Glass, Gemini and DeepSeek whole, "hey nexus" from any chat, branches and desktops, a settings console, staging S0 + S1 |
| [0.39.278](versionium/changelogs/CHANGELOG-0.39.278.md) | NEXUS 0.39.278: tools as layers, a co-pilot pane that remembers, every chat streamed live into the download manager |
| [0.39.277](versionium/changelogs/CHANGELOG-0.39.277.md) | NEXUS 0.39.277: staging C0 + C1 in the full tree; the graph/build map revised for sovereignty |
| [0.39.276](versionium/changelogs/CHANGELOG-0.39.276.md) | NEXUS 0.39.276: the Code button's repo wears the original repo's hat |
| [0.39.275](versionium/changelogs/CHANGELOG-0.39.275.md) | NEXUS 0.39.275: the dependency graph reads what the specs say |
| [0.39.274](versionium/changelogs/CHANGELOG-0.39.274.md) | NEXUS 0.39.274: the Clear Glass co-pilot pane uses Ollama or Guardian, never an API |
| [0.39.273](versionium/changelogs/CHANGELOG-0.39.273.md) | NEXUS 0.39.273: Idearium, solid for building codebases |
| [0.39.272](versionium/changelogs/CHANGELOG-0.39.272.md) | NEXUS 0.39.272: copilot can do everything Clear Glass can, and learns from it |
| [0.39.271](versionium/changelogs/CHANGELOG-0.39.271.md) | NEXUS 0.39.271: one Idearium, a real phases manager, the living spec, COS debugging, every system as nodes |
| [0.39.270](versionium/changelogs/CHANGELOG-0.39.270.md) | NEXUS 0.39.270: the Idearium atlas, written from the code |
| [0.39.269](versionium/changelogs/CHANGELOG-0.39.269.md) | NEXUS 0.39.269: agents remember, and the memory is the Clear Glass download manager |
| [0.39.268](versionium/changelogs/CHANGELOG-0.39.268.md) | NEXUS 0.39.268: Guardian keeps the code, builds stop timing out on the 7b, no Eravos in New Spec |
| [0.39.267](versionium/changelogs/CHANGELOG-0.39.267.md) | NEXUS 0.39.267: Ollama explained, copilot says what it's been up to, one hat on any backend |
| [0.39.266](versionium/changelogs/CHANGELOG-0.39.266.md) | NEXUS 0.39.266: nexus back in Idearium, agents build it through the registry harness, deletes stick |
| [0.39.264](versionium/changelogs/CHANGELOG-0.39.264.md) | NEXUS 0.39.264: the Nexus atlas written out, a test VM for any repo, ErosmancerOS runs with Clear Glass |
| [0.39.263](versionium/changelogs/CHANGELOG-0.39.263.md) | NEXUS 0.39.263: Nexus is one repo, its Home is the Nexus atlas, and Clear Glass replaces Playwright |
| [0.39.262](versionium/changelogs/CHANGELOG-0.39.262.md) | NEXUS 0.39.262: Idearium Compartment + recursive tabs; Clear Glass on JAA, copilot hat CLI, macros, WebExtensions, site settings |
| [0.39.261](versionium/changelogs/CHANGELOG-0.39.261.md) | NEXUS 0.39.261: Nexus as immutable repos inside Nexus, the COS run menu, working agent tools, and 116 fewer packages |
| [0.39.260](versionium/changelogs/CHANGELOG-0.39.260.md) | NEXUS 0.39.260: dangling hooks cut from 545 to real ones, large imports no longer stall idearium, "online" means idearium |
| [0.39.259](versionium/changelogs/CHANGELOG-0.39.259.md) | NEXUS 0.39.259: turns 2 and 3 of a conversation now complete, and each agent keeps its chat |
| [0.39.258](versionium/changelogs/CHANGELOG-0.39.258.md) | NEXUS 0.39.258: the second job completes; the agent is sent only what you can edit |
| [0.39.257](versionium/changelogs/CHANGELOG-0.39.257.md) | NEXUS 0.39.257: the repo agent gets every tool; plain-language CLI; the graph in context |
| [0.39.256](versionium/changelogs/CHANGELOG-0.39.256.md) | NEXUS 0.39.256: replies stream live; every failure names its gate |
| [0.39.255](versionium/changelogs/CHANGELOG-0.39.255.md) | NEXUS 0.39.255: the Agent tab gets its reply from the transcript, and repo jobs wear their repo hat |
| [0.39.254](versionium/changelogs/CHANGELOG-0.39.254.md) | NEXUS 0.39.254: the download manager logs every agent chat, one versioned record per chat |
| [0.39.253](versionium/changelogs/CHANGELOG-0.39.253.md) | NEXUS 0.39.253 — Idearium's agent backend is a three-way switch; Ollama's models are a dropdown |
| [0.39.252](versionium/changelogs/CHANGELOG-0.39.252.md) | NEXUS 0.39.252 — an agent's "hey nexus" is answered once, as a job |
| [0.39.251](versionium/changelogs/CHANGELOG-0.39.251.md) | NEXUS 0.39.251 — the element picker assigns provider selectors |
| [0.39.250](versionium/changelogs/CHANGELOG-0.39.250.md) | NEXUS 0.39.250 — records and handoff |
| [0.39.249](versionium/changelogs/CHANGELOG-0.39.249.md) | NEXUS 0.39.249 — one selector map, and the userscripts read it |
| [0.39.248](versionium/changelogs/CHANGELOG-0.39.248.md) | NEXUS 0.39.248 — the boot vitals check passes |
| [0.39.247](versionium/changelogs/CHANGELOG-0.39.247.md) | NEXUS 0.39.247 — agents reply: one tab, one job at a time, every reply back |
| [0.39.246](versionium/changelogs/CHANGELOG-0.39.246.md) | NEXUS 0.39.246 — responses reach the downloads manager; all three graphs hooked into repo import |
| [0.39.245](versionium/changelogs/CHANGELOG-0.39.245.md) | NEXUS 0.39.245 — spec-engine phase 1: file list → wiring, no LLM |
| [0.39.244](versionium/changelogs/CHANGELOG-0.39.244.md) | NEXUS 0.39.244 — repo jobs reach their own tab; the Agent tab shows the provider tab live |
| [0.39.243](versionium/changelogs/CHANGELOG-0.39.243.md) | NEXUS 0.39.243 — the cookie vault runs on JAA; better-sqlite3 is gone |
| [0.39.242](versionium/changelogs/CHANGELOG-0.39.242.md) | NEXUS 0.39.242 — the Responses index runs on JAA |
| [0.39.241](versionium/changelogs/CHANGELOG-0.39.241.md) | NEXUS 0.39.241 — late replies reach the Agent tab; the Library is a Clear Glass window (Ctrl+J) |
| [0.39.240](versionium/changelogs/CHANGELOG-0.39.240.md) | NEXUS 0.39.240 — the Library is in Clear Glass's ☰ menu |
| [0.39.239](versionium/changelogs/CHANGELOG-0.39.239.md) | NEXUS 0.39.239 — the download manager files every response under its agent, and shows it |
| [0.39.238](versionium/changelogs/CHANGELOG-0.39.238.md) | NEXUS 0.39.238 — a reply watcher can no longer go silent |
| [0.39.237](versionium/changelogs/CHANGELOG-0.39.237.md) | NEXUS 0.39.237 — one tab per repo job; no stray ChatGPT windows |
| [0.39.236](versionium/changelogs/CHANGELOG-0.39.236.md) | NEXUS 0.39.236 — tests stop generating in Idearium |
| [0.39.228](versionium/changelogs/CHANGELOG-0.39.228.md) | NEXUS 0.39.228 — the home UI in one JS + one CSS file per area; stored-mode boot crash fixed |
| [0.39.227](versionium/changelogs/CHANGELOG-0.39.227.md) | NEXUS 0.39.227 — Clear Glass takes in guardian's claimed jobs; Settings split one file (JS + CSS) per area |
| [0.39.223](versionium/changelogs/CHANGELOG-0.39.223.md) | NEXUS 0.39.223 — Clear Glass owns accounts; login portals; sealed vaults; Settings rebuilt |
| [0.39.194](versionium/changelogs/CHANGELOG-0.39.194.md) | NEXUS 0.39.194 — the compartment agent is handed the code it needs |
| [0.39.193](versionium/changelogs/CHANGELOG-0.39.193.md) | NEXUS 0.39.193 — runtime proof per chunk |
| [0.39.192](versionium/changelogs/CHANGELOG-0.39.192.md) | NEXUS 0.39.192 — the compartment agent reads its chunk nodes; its commands say where they come from |
| [0.39.191](versionium/changelogs/CHANGELOG-0.39.191.md) | NEXUS 0.39.191 — the compartment agent is an `.agent` node |
| [0.39.190](versionium/changelogs/CHANGELOG-0.39.190.md) | NEXUS 0.39.190 — RAID's `.agent` is now `.health` |
| [0.39.188](versionium/changelogs/CHANGELOG-0.39.188.md) | per-compartment repo agent in idearium |
| [0.39.182](versionium/changelogs/CHANGELOG-0.39.182.md) | v0.39.182 — idearium's spec builds become real cos compartments |
| [0.39.181](versionium/changelogs/CHANGELOG-0.39.181.md) | v0.39.181 — MCO7f: P1 (fix the declared living maps) + P2 (per-system interaction contracts) |
| [0.39.179](versionium/changelogs/CHANGELOG-0.39.179.md) | NEXUS 0.39.179 — MCO-E: the roadmap UI |
| [0.39.178](versionium/changelogs/CHANGELOG-0.39.178.md) | NEXUS 0.39.178 — overhaul phasemap audit |
| [0.39.177](versionium/changelogs/CHANGELOG-0.39.177.md) | NEXUS 0.39.177 — MCO-C: the baseline hook, and restore for imported repos |
| [0.39.176](versionium/changelogs/CHANGELOG-0.39.176.md) | NEXUS 0.39.176 — MCO-B: per-file versioning under repo snapshots, and restore |
| [0.39.175](versionium/changelogs/CHANGELOG-0.39.175.md) | NEXUS 0.39.175 — Versionium repo subtab (MCO3 UI) |
| [0.39.174](versionium/changelogs/CHANGELOG-0.39.174.md) | NEXUS 0.39.174 — MCO3 repo snapshots (§33), plus two bugs found wiring them |
| [0.39.173](versionium/changelogs/CHANGELOG-0.39.173.md) | v0.39.173 |
| [0.39.172](versionium/changelogs/CHANGELOG-0.39.172.md) | v0.39.172 |
| [0.39.170](versionium/changelogs/CHANGELOG-0.39.170.md) | NEXUS 0.39.170 — version bump + commit message for 165–169 |
| [0.39.169](versionium/changelogs/CHANGELOG-0.39.169.md) | NEXUS 0.39.169 — key management in compartment options |
| [0.39.168](versionium/changelogs/CHANGELOG-0.39.168.md) | NEXUS 0.39.168 — the repo hat (project agent per compartment) |
| [0.39.167](versionium/changelogs/CHANGELOG-0.39.167.md) | NEXUS 0.39.167 — CI/CD per compartment, as commands |
| [0.39.166](versionium/changelogs/CHANGELOG-0.39.166.md) | NEXUS 0.39.166 — import re-sequencing, test-repo cleanup |
| [0.39.165](versionium/changelogs/CHANGELOG-0.39.165.md) | NEXUS 0.39.165 — Idearium UI restructure + repo intelligence scan |
| [0.39.144](versionium/changelogs/CHANGELOG-0.39.144.md) | merge of 0.39.143 / 0.39.142-fixed / nexus-wired-1 |

</details>

---

## Every module and every file

The inventory generated from the tree (every system's modules and files, every phase, the data structure, Idearium's routes and commands, every release) is in [the whole atlas](docs/atlases/nexus-atlas.md). Each system's own atlas is linked from the table of systems above.
