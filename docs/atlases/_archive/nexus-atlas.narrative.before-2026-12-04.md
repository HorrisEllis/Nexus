# Nexus atlas: the narrative as it stood before 2026-12-04

*Kept whole (§0.3) when the narrative was rewritten at his ask, 2026-12-04: "like everything it is going to do. what it is. what it can do. what it can't do. needs to be fully updated." Written at 0.60.153 (October 2026). The current narrative is in [the atlas](../nexus-atlas.md).*

## What NEXUS is

NEXUS is a personal AI operating system built as one Node.js monorepo. It does not call AI providers through API keys. It drives real provider chats in browser tabs (ChatGPT, Claude, Gemini, Perplexity, DeepSeek) and local models through Ollama, and it wraps that dispatch in everything an operating system would give a program: a registry of what exists, a memory of what happened, version control of every change, a diagnostic layer that watches every system, a sandboxed place to run code, and a design surface where new systems are specified before they are built.

The top zoom level is this repo. One level in are fifteen systems. Twelve are kernels: each is a process with its own port, its own entry file, its own data folder and its own spec, started by [autopilot](lib/nexus/autopilot.js) in dependency order. Two are nested repos with no process: `components`, the store of everything WARP builds, and `cos`, the Compartment OS (its own system since 0.39.341). The fifteenth, `core`, is everything no other system owns: the shared libraries in `lib/`, the event fabric (`lib/warp/`, `lib/siso/`, `lib/nexus/nexus-bus.js`), the command line in `lib/cli/`, the tests, the docs, and the UI shells. Who owns which file is decided in exactly one place, `lib/nexus-self/systems.js`, and everything that splits NEXUS into systems (the snapshot, the per-system repos in Idearium, the apply gate) goes through its ownerOf().

The systems never import each other's internals. They talk over HTTP, over the event bus, and through declared contracts: every system ships a `registry-components.js` listing its routes as components, an `interaction-contract.json` generated from it, and a .spec describing what it is supposed to be. Loom keeps the combined registry of components, hooks and wires, which is how NEXUS stays aware of its own shape. The rules that govern all of it are written down in `docs/AXIOMS-v3.1.md`, distilled for daily work in `docs/CLAUDE.md`, and every session starts by reading `docs/SESSION-PROTOCOL.md`.

This atlas is the narrative map. Each system's own atlas in `docs/atlases/` is the next zoom level. Idearium's machine atlas, an atlas.json per repo written by [the import pipeline](idearium/repo/import-pipeline.js), is the level below that: every file, its language, its symbols. [The aggregator](idearium/architecture-spec/registry/nexus-atlas-aggregate.js) rolls those per-repo files up into the numbers at the top of this page.

---

## The shape: kernels, phases, ports

Autopilot boots NEXUS in four phases. A phase does not start until every kernel in the one before it answers its /health route, or its timeout expires loudly. The order is not arbitrary. It came from boot logs in which all twelve kernels starting in the same instant produced connection-refused storms and one memory spike that took down a renderer, as the comment above the kernel list in [autopilot](lib/nexus/autopilot.js) records.

| phase | system | port | entry | why it is in this phase |
|---|---|---|---|---|
| 1 | `cortex` | :3748 | `cortex/boot.js` | the memory core and the data root every other system writes into; it comes up before its writers |
| 2 | `orchestrator` | :9000 | `orchestrator/orchestrator.js` | registration authority, the unified API and SSE surface, and the UI server |
| 2 | `guardian` | :7820 | `guardian/server.js` | the AI engine; the orchestrator's gap relay dials it |
| 2 | `diagnostic` | :7825 | `diagnostic/nexus-diagnostic.js` | reads every ledger; the gap relay's other dial target |
| 3 | `idearium` | :4800 | `idearium/api/index.js` | ideas, specs and repos, including the `nexus` repo this page lives in |
| 3 | `architect` | :3747 | `architect/service.js` | hook registry, blueprints, the block canvas |
| 3 | `intelligence` | :3753 | `intelligence/server.js` | the cognition layer: CFR, sigma, causal field, RFR2 |
| 3 | `ollama-bridge` | :3749 | `ollama/server.js` | local model dispatch, isolated from guardian |
| 3 | `versionium` | :3754 | `versionium/server.js` | causal version control |
| 3 | `copilot` | :3750 | `copilot/server.js` | intent, context and the tool loop |
| 3 | `loom` | :3752 | `loom/server.js` | the component, hook and wire registry |
| 3 | `clear-glass` | :7704 | `clear-glass/src/main/index.js` | the Electron browser that holds the provider tabs |
| — | `core` | none | none | shared code; it runs inside whichever kernel requires it |

Phase 4 holds the optional `intelligence/consumer.js`. The critical kernels are cortex, orchestrator, guardian and diagnostic: if one of them cannot come up, autopilot says so and NEXUS is not considered booted. The others are optional in the sense that NEXUS runs without them, not that they are unimportant.

---

## File structure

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

## How work moves through NEXUS

The systems are easiest to understand by following the four things NEXUS does all day.

### How a prompt is answered

A prompt starts in a UI: the home shell in `lib/ui/home/index.html`, the TV shell, Idearium's Agent tab in `idearium/ui/js/app.js`, or the command line in `lib/cli/nexus-cli.js`. It reaches `copilot` over HTTP. Copilot decides what the prompt is (its intent router in `copilot/lib/grammar-router.js`), assembles context from memory and from the repo it concerns (`lib/repo-context.js`, `copilot/lib/copilot-context.js`), and chooses a backend: a local model through `ollama-bridge`, or a provider tab through `guardian`. When tools are allowed, copilot runs the tool loop in `copilot/tool-runtime.js` against the registered tools in `lib/agent-tools/`.

Guardian turns the request into a job (`guardian/lib/jobs.js`) and hands it to its dispatcher (`guardian/lib/dispatcher.js`), which finds or opens the tab the job belongs to through the dispatch pool (`guardian/lib/dispatch-pool.js`). The tab lives in `clear-glass`, the Electron browser, and a provider userscript such as `guardian/userscript-chatgpt.js` types the prompt, watches the reply, streams it back in chunks, and pushes the settled transcript. Guardian's gate trail (`guardian/lib/gate-trail.js`) records every step a job passes, so a failure names the gate it stopped at. The reply is written through the response sink (`guardian/lib/response-sink.js`), versioned as a transcript (`guardian/lib/chat-transcripts.js`), and remembered by `cortex`.

### How a repo is built and changed

An idea becomes a spec in `idearium`, and a spec becomes a repo with its own compartment in `cos/`. The import pipeline in `idearium/repo/import-pipeline.js` parses a repo's files, writes the per-repo atlas, chunks and verifies it, and builds the code graph (`idearium/repo/graph.js`) and spec graph (`idearium/repo/spec-graph.js`). NEXUS is itself one of these repos: `idearium/repo/nexus-self.js` snapshots the live tree into content-addressed blobs (`lib/nexus-self/store.js`), splits it into one repo per system, and lets an edit happen only on a COS branch (`lib/nexus-self/branch.js`) that is run and tested before the apply gate (`lib/nexus-self/apply.js`) lets it back into the live files.

A phase of a repo is built in two jobs. A reasoning agent plans it (`lib/phase-plan.js`): it reads the code, this atlas, the spec and the loom map first, maps every file to the component registry (the spec's own, then the repo's code), names each file's exports, imports and steps, and writes the phase's proof conditions from the intent; a plan for the wrong system, or with a file mapped to nothing, goes back. Then each planned file is one small request to the coder ladder, Ollama first (`lib/pipeline-routing.js` planMode, coderRungs), its exports checked when it comes back, and the conditions prove the phase. What each planner and coder did is read back into the next plan (`lib/plan-learning.js`). A repo plays, pauses and rewinds like a VM (`lib/repo-run-state.js`): paused, no agent call, phase attempt or spec chunk of it starts until it is played.

Running happens through the COS run menu in `lib/cos-run.js`: run the entry, boot it and probe its health, run the tests, check syntax, resolve dependencies. The strongest option is a real virtual machine (`cos/testenv/index.js`): an ephemeral Linux guest on a throwaway overlay of a base image, the repo handed in as a read-only tar disk (`cos/testenv/tar.js`), dependencies installed online, the network then cut over QMP and the cut proven from inside the guest before any test runs. `cos/testenv/detect.js` decides what "test this repo" means for any repo, and `cos/testenv/provision.js` makes the base image; on Windows, `cos/testenv/setup-vm.bat` does the whole setup.

### How NEXUS heals

`diagnostic` reads every system's ledger on a timer and computes sigma, friction and drift per system (`diagnostic/nexus-diagnostic.js`). A deviation becomes a gap. The heal loop (`diagnostic/lib/heal-loop.js`) classifies the gap, has `architect` propose a blueprint for the fix, sends the patch work to `guardian`, snapshots before and after in `versionium`, and either closes the gap or escalates it. Loom's wiring checks feed the same path: `diagnostic/lib/wire-integrity.js` decides which dangling hooks are real gaps and which are simply files nothing requires.

### How NEXUS knows itself

`loom` holds the registry. At bootstrap (`loom/bootstrap.js`) it scans the whole tree for real require and import edges (`loom/scanners/source-map.js`), runs the hand maps in `loom/maps/` for edges a scanner cannot see (HTTP calls, spawned processes, postMessage), maps capabilities and specs (`loom/scanners/capability-map.js`, `loom/scanners/spec-map.js`), and reports anything declared but served by nothing. The phasemap scanner (`loom/scanners/phasemap-map.js`) reads every phasemap spec (`docs/*-phasemap.spec`) and stamps each transition with the Versionium commit that holds the spec's bytes. `intelligence` measures the result, and this atlas is the part of that self-knowledge written for a person.

---

## Governing law

The axioms are immutable law in `docs/AXIOMS-v3.1.md`; earlier versions stay beside it (`docs/AXIOMS-v3.0.md`, `docs/AXIOMS-v2.0.md`, `docs/AXIOMS-v1.0.md`) because nothing is lost. `docs/CLAUDE.md` distills five standing rules every change follows: map before build, in a `docs/*-phasemap.spec`; reuse before build; update loom's registry with real wires; add a dated addendum to every spec a change touches, and register new specs in `docs/SPEC-REGISTRY.spec`; and archive instead of delete. Evidence discipline sits over all of it: a route, a wire or a claim is not real until it is checked against the source, and nothing fails silently.

Two axioms shape the code most visibly. Sovereignty (§5.9, §5.10) is why systems talk only through contracts: `lib/contracts/nexus-interaction-contract.js` is the single table of every endpoint, port, event name and CLI command, and each system's `interaction-contract.json` is derived from its own `registry-components.js`. SISO (§14) is why cross-system features are pipelines of pure gates over immutable events: the pattern lives in `lib/siso/`, its hardened successor with digests and axioms in `lib/warp/`, and its persistence in the JAA tables defined by the JAA table schema (jaa/, retired 2026-10-24, kept in the archive).

The process rules are as concrete. `docs/SESSION-PROTOCOL.md` exists because sessions once worked on isolated zip snapshots and silently forked; it is why the delivered zip always carries the .git folder. `lib/version.js` is the single source of every version number, with a dated entry per release; `package.json` follows it. Tests register in `tests/modules/run-all.js` and must never write to the tree, which `lib/test-sandbox.js` enforces by giving every suite a throwaway data root.

---

