'use strict';
/**
 * loom/maps/build-surface-map.js — 0.39.280: docs/2026-09-29-build-surface-phasemap.spec mapped into LOOM, one
 * component per FILE with every REAL edge as a wire. Mirrors loom/maps/chat-ledger-map.js.
 * comp_id: nexus.loom.maps.build-surface
 * UUID: nexus-loom-map-build-surface-v1-0000-2026-0929-001
 *
 * Hand-mapped because several edges are not require()s the source scanner can see:
 *   idearium/ui/js/{file-manage,repo-environment,plan-panel,living-spec}.js → idearium/api/index.js   HTTP /api/repos/:uuid/…
 *   idearium/ui/js/window-chrome.js → clear-glass/src/preload/compartment-window.js   window.nexusWindow (contextBridge)
 *   clear-glass/src/main/compartment-window.js → clear-glass/src/preload/compartment-window.js   loaded by path as preload
 *   guardian/userscript-chat-stream.js → guardian/server.js   HTTP POST :7820/api/provider/login
 *   idearium/api/build-surface.js → idearium/api/index.js   the deps it is handed (repo layer, versionium, JAA, phase build)
 * The require()/import edges of these files are listed too (the scanner skips hand-mapped files, loom/bootstrap.js).
 */
const { idFor } = require('../scanners/source-map');
const I = (rel) => idFor(rel);

// [file, id, requires (ids)] — each edge names why it is real
const FILES = [
  ['clear-glass/src/main/compartment-window.js', I('clear-glass/src/main/compartment-window.js'), [
    I('clear-glass/src/preload/compartment-window.js'),        // PRELOAD path — the compartment window's only preload
    I('clear-glass/src/main/window-frame.js'),                 // require — popupOptions, darkenWindow (listed 0.60.221: it was missing)
    I('clear-glass/src/tabs/open-decision.js'),                // require (0.60.221) — decideOpen: a link meant as a tab opens a tab
    I('clear-glass/renderer/browser.js'),                      // IPC cg:open-tab → _tabs.newTab (0.60.221)
  ]],
  ['clear-glass/src/tabs/open-decision.js', I('clear-glass/src/tabs/open-decision.js'), []],   // 0.60.221 FP1 — pure
  ['clear-glass/src/page/option-match.js', I('clear-glass/src/page/option-match.js'), []],     // 0.60.221 FP2 — pure
  ['clear-glass/renderer/autofill-inline.js', I('clear-glass/renderer/autofill-inline.js'), [   // 0.60.267 AF3 — the chip under each input
    I('clear-glass/renderer/browser.js'),                      // window.cg — the wrapped preload API
    I('clear-glass/src/ipc/bridge.js'),                        // IPC autofill:suggest / autofill:fillOne
    I('clear-glass/src/preload/webview-bridge.js'),            // the page's autofill:rects / autofill:stale (ipc-message)
  ]],
  // §MT1 0.60.335 — the macro recording/playing toast (window.CGMacroToast); browser.js drives it from the record hotkey
  ['clear-glass/renderer/macro-toast.js', I('clear-glass/renderer/macro-toast.js'), [I('clear-glass/renderer/browser.js')]],
  ['clear-glass/src/autofill/suggest.js', I('clear-glass/src/autofill/suggest.js'), []],
  ['clear-glass/src/page/keyboard-mode.js', I('clear-glass/src/page/keyboard-mode.js'), [   // 0.60.273 FG1 — the Tab switch per site
    I('clear-glass/src/page/state-diff.js'),                   // require — snapshotScript, diffState, _part injected into the page
  ]],
  // 0.60.274 — the changelogs' home (versionium/changelogs); it requires nothing of ours. Its consumers (release-version, nexus-releases,
  // phase-census, spec-census, context-atlas, scripts/release-zip, idearium/api's releases.changelog) are plain requires the source scanner maps.
  ['lib/changelog-files.js', I('lib/changelog-files.js'), []],   // 0.60.277 — the scanners' view (VS_D4); lib/changelogs.js moved to versionium/lib (releases-map)
  ['clear-glass/src/shortcuts/site-keys.js', I('clear-glass/src/shortcuts/site-keys.js'), [   // 0.60.275 KB2 — keys bound to elements, per site
    I('clear-glass/src/shortcuts/registry.js'),                // require — normalize, isSafe
  ]],
  ['clear-glass/renderer/site-keys/bind-bar.js', I('clear-glass/renderer/site-keys/bind-bar.js'), [   // 0.60.275 KB3 — "Bind a key" after a pick
    I('clear-glass/renderer/browser.js'),                      // window.cg — mount({ cg }) and offer() after dom:pick-result
    I('clear-glass/src/ipc/bridge.js'),                        // IPC siteKeys:set (through the preload's shortcuts.siteSet)
  ]],
  // 0.60.281 AP2–AP4, SN1 — James, 2026-10-29: "update the gig files. also capturing the contact info for job applications. also snowflake
  // plugin support to macros and automation."
  ['lib/opportunity/contacts.js', I('lib/opportunity/contacts.js'), [I('lib/opportunity/store.js')]],   // require — T.contacts, jaa, ledger
  ['clear-glass/renderer/settings/sections/applications.js', I('clear-glass/renderer/settings/sections/applications.js'), [   // AP4 Settings › Applications
    I('clear-glass/src/ipc/bridge.js'),                        // IPC applications:call (cg.applications.call) → _opportunityCall
  ]],
  ['clear-glass/src/net/step.js', I('clear-glass/src/net/step.js'), []],   // SN1 — pure; the service and transport are handed in (deps)
  // 0.60.286 FA — James: "create all the capability to finish this or any other project in the repo" (docs/project-spine.spec)
  ['lib/adapters/contract.js', I('lib/adapters/contract.js'), [I('lib/adapters/javascript.js'), I('lib/adapters/documents.js'), I('lib/adapters/emerge.js')]],   // lazy requires
  ['lib/adapters/javascript.js', I('lib/adapters/javascript.js'), [I('lib/code-intel/structure.js'), I('lib/code-intel/decls.js'), I('lib/code-intel/text.js')]],
  ['lib/adapters/documents.js', I('lib/adapters/documents.js'), []],
  ['lib/adapters/emerge.js', I('lib/adapters/emerge.js'), [I('lib/code-intel/structure.js')]],
  ['lib/project-spine.js', I('lib/project-spine.js'), [I('lib/adapters/contract.js')]],
  ['lib/project-refactor.js', I('lib/project-refactor.js'), [I('lib/project-spine.js')]],
  ['lib/project-split.js', I('lib/project-split.js'), [I('lib/adapters/contract.js')]],
  ['lib/project-convert.js', I('lib/project-convert.js'), [I('lib/adapters/contract.js'), I('lib/project-spine.js'), I('lib/spec-from-markdown.js'), I('lib/phasemap-parse.js'), I('lib/phase-dag.js')]],
  ['lib/intent-flow.js', I('lib/intent-flow.js'), [I('lib/project-spine.js'), I('lib/code-intel/text.js')]],
  ['raid/pipeline/idearium/ui/js/repo-spine.js', I('raid/pipeline/idearium/ui/js/repo-spine.js'), ['nexus.idearium.api', I('raid/pipeline/idearium/ui/js/repo-intent.js')]],   // a browser script: HTTP
  ['raid/pipeline/idearium/ui/js/repo-intent.js', I('raid/pipeline/idearium/ui/js/repo-intent.js'), ['nexus.idearium.api']],
  // 0.60.286 GM — James: "make a full menu with check boxes, adn drop downs if applicable"
  ['clear-glass/src/autofill/gig-menu.js', I('clear-glass/src/autofill/gig-menu.js'), []],
  ['clear-glass/renderer/gig-menu.js', I('clear-glass/renderer/gig-menu.js'), [I('clear-glass/renderer/gig-panel.js')]],   // window.CgGigPanel, cg.autofill.gigMenu/gigFill over IPC
  // 2026-10-30 GF — James: "fix the autofill to work with all fields, and if you run into friction use the per site keybindings that I proposed"
  ['clear-glass/src/autofill/gig-fields.js', I('clear-glass/src/autofill/gig-fields.js'), []],
  // 2026-10-30 UG — James: "it needs to be universal for all dom elements ... stop thinking so narrow"
  ['clear-glass/src/page/element-gate.js', I('clear-glass/src/page/element-gate.js'), [I('clear-glass/src/page/option-match.js')]],
  ['clear-glass/renderer/site-gates/gate-bar.js', I('clear-glass/renderer/site-gates/gate-bar.js'), []],
  ['clear-glass/renderer/a11y-panel.js', I('clear-glass/renderer/a11y-panel.js'), []],
  ['lib/repo-history-nodes.js', I('lib/repo-history-nodes.js'), [I('lib/node-export.js'), I('lib/test-sandbox.js')]],   // 0.60.285 HN1 — Idearium's history as nodes, one per unit
  ['lib/automation/pipeline.js', I('lib/automation/pipeline.js'), [I('lib/automation/engine.js'), I('lib/automation/steps.js')]],
  ['lib/automation/task-node.js', I('lib/automation/task-node.js'), [I('lib/automation/cron.js'), I('lib/versionium-record.js')]],
  ['orchestrator/cos-ui-door.js', I('orchestrator/cos-ui-door.js'), []],   // 0.60.352 MG34 — the COS channel's door: probes :7797/:7799, starts only what is down (spawns by path, never requires COS)
  ['lib/ui/tv-shell/channels/cos/cos.js', I('lib/ui/tv-shell/channels/cos/cos.js'), []],   // 0.60.352 MG34 — the COS channel page (a browser script; reads the orchestrator by route)
  ['lib/ui/tv-shell/channels/tension/tension.js', I('lib/ui/tv-shell/channels/tension/tension.js'), []],   // 0.60.351 CI8 — the TENSION channel (a browser script; reads the orchestrator by route)
  ['clear-glass/src/main/idle-tray.js', I('clear-glass/src/main/idle-tray.js'), []],   // 0.60.366 CA1 — Clear Glass to the tray after his period with no input (required by src/main/index.js)
  ['intelligence/friction.js', I('intelligence/friction.js'), []],   // 0.60.350 CI7 — the tension formula, Intelligence's (pure; its inputs come by route in routes.js)   // 0.60.284 PL1 — WORKFLOWS_DIR; byType, validateStep
  ['clear-glass/renderer/settings/sections/pipelines.js', I('clear-glass/renderer/settings/sections/pipelines.js'), [I('lib/automation/routes.js')]],   // 0.60.284 PL4 — wire /automation/pipelines*
  ['clear-glass/src/page/state-diff.js', I('clear-glass/src/page/state-diff.js'), []],      // 0.60.221 FP4 — pure; first used 0.60.273
  ['clear-glass/src/about/index.js', I('clear-glass/src/about/index.js'), []],   // 0.60.269 — versions and the update check (fetch, no requires)
  ['clear-glass/renderer/settings/sections/about.js', I('clear-glass/renderer/settings/sections/about.js'), [   // 0.60.269 Settings › About
    I('clear-glass/src/ipc/bridge.js'),                        // IPC about:info / about:check (cg.about)
  ]],   // 0.60.267 AF3 — pure: combine, reporterScript
  ['clear-glass/renderer/gig-panel.js', I('clear-glass/renderer/gig-panel.js'), [   // 0.60.224 — reads window.cg (set by browser.js)
    I('clear-glass/renderer/browser.js'),                      // window.cg — the wrapped preload API
  ]],
  ['clear-glass/src/autofill/gig-pages.js', I('clear-glass/src/autofill/gig-pages.js'), [   // 0.60.222 — which Fiverr page, its parts
    I('clear-glass/src/page/option-match.js'),                 // require — suggestedCategory's match
  ]],
  // the driver's require of option-match.js (choose, 0.60.221) is a plain require: the source scanner maps it, so it is not hand-mapped here
  ['clear-glass/src/preload/compartment-window.js', I('clear-glass/src/preload/compartment-window.js'), []],
  ['clear-glass/src/copilot/verbs.js', I('clear-glass/src/copilot/verbs.js'), []],
  ['guardian/lib/provider-login.js', I('guardian/lib/provider-login.js'), []],
  ['cos/testenv/environment.js', I('cos/testenv/environment.js'), [
    I('cos/testenv/detect.js'),                                 // require('./detect.js') — plan(), describe()
  ]],
  ['raid/pipeline/idearium/repo/file-state.js', I('raid/pipeline/idearium/repo/file-state.js'), []],
  // 0.60.29 PM — every phase mapped to its files and dependencies
  ['lib/phase-files.js', I('lib/phase-files.js'), [
    I('loom/scanners/phasemap-map.js'),                         // require — parsePhasemapText, the one phase parser
  ]],
  ['raid/pipeline/idearium/repo/phase-mapping.js', I('raid/pipeline/idearium/repo/phase-mapping.js'), [
    I('lib/phase-files.js'),                                    // createRequire — candidates, brief, parseAnswer, score, depsFor, applyTo
  ]],
  // 0.60.65 MP1/MP2 — every phase mapped by Nexus with no model: files with evidence, requires, consumers, specs, waits-on
  ['lib/phase-map-auto.js', I('lib/phase-map-auto.js'), [
    I('lib/phase-files.js'),                                    // require — phasesOf, candidates, hubsOf, depsFor
    I('lib/nexus-self/systems.js'),                             // require (specsOfNexus) — ownerOf, get: the specs that own a file
    I('lib/code-intel/chunker.js'),                             // require (exportsOfTree, 0.60.66 MP3) — exportedNames for a build's context
  ]],
  // 0.60.66 SF3 — a .spec in the compiler's format is checked at the code.write gate and collected when it lands
  ['lib/spec-collect.js', I('lib/spec-collect.js'), [
    I('lib/nexus/nexus-bus.js'),                                    // require — emit idearium.spec.collected
  ]],
  // 0.60.94 FN0 — James: "Every thing the agents do. Needs to determine dependancies, spec, phase, then chunk." No model.
  // §FR4a 0.60.118 — the flight recorder on its own (products/flight-recorder)
  ['products/flight-recorder/bin/flight-recorder.js', I('products/flight-recorder/bin/flight-recorder.js'), [
    I('products/flight-recorder/lib/project.js'), I('products/flight-recorder/lib/versions.js'),
    I('lib/run-state.js'), I('lib/repo-activity.js'), I('lib/activity-log/compartment.js'),   // require (lazy) — --why, show
  ]],
  ['products/flight-recorder/lib/project.js', I('products/flight-recorder/lib/project.js'), [
    I('lib/repo-inject.js'), I('lib/code-edit.js'), I('lib/change-record.js'), I('lib/proposal-evidence.js'), I('lib/repo-versions.js'),
    I('guardian/jaa-store.js'),                                   // require — flushAllStores before the command exits
  ]],
  ['products/flight-recorder/lib/versions.js', I('products/flight-recorder/lib/versions.js'), [
    I('versionium/lib/engine.js'), I('versionium/lib/files.js'), I('versionium/lib/store.js'),   // in-process versions
  ]],
  // §FR3 0.60.117 — undo any change, keeping later edits
  ['versionium/lib/merge3.js', I('versionium/lib/merge3.js'), [
    I('versionium/lib/text-diff.js'),                         // require — MAX_LCS_CELLS, the same size limit
  ]],
  // §DG2 0.60.147 — James, 2026-10-18: "each phase, has to have a dependany graph before executing."
  ['lib/phase-graph.js', I('lib/phase-graph.js'), [
    I('lib/system-boundary.js'),                              // require (lazy) — systems() and readBaseline(): the census's own rule
  ]],
  ['raid/pipeline/idearium/ui/js/phase-graph-view.js', I('raid/pipeline/idearium/ui/js/phase-graph-view.js'), [I('raid/pipeline/idearium/api/index.js')]],   // HTTP GET /api/repos/:uuid/phases/graph
  // §0.60.162 — James, 2026-10-19: "yes it should all be persistent." The pipeline's units as node-export types (.phase .graph .gate)
  ['lib/pipeline-nodes.js', I('lib/pipeline-nodes.js'), [
    I('lib/node-export.js'),                                  // require — wrap/validate/toYaml the envelope, and KNOWN_TYPES
  ]],
  // §CR1 0.60.164 — James: "the component registry is vital for each project becuase its the spine that makes components dumb."
  ['lib/project-registry.js', I('lib/project-registry.js'), [
    I('lib/component-store.js'),                              // require — put(): store each built file with its resolved require edges
  ]],
  // §CT1 0.60.166 — James: "then we need cos to work for test env." The gate's test runs in COS's process sandbox.
  ['cos/testenv/run-target.js', I('cos/testenv/run-target.js'), [
    I('cos/testenv/index.js'),                               // require — TE.run (process backend) → SandboxRunner: clean env, timeout, output cap
  ]],
  // §FMR0/FMR2/FMR3 0.60.146 — every failure reaches the .failure_mode record; its report; causality measured
  // (docs/2026-10-17-failure-mode-report-phasemap.spec)
  ['cortex/self-heal/failure-intake.js', I('cortex/self-heal/failure-intake.js'), [
    I('cortex/memory/jaa-db.js'),                             // require — failure_modes: the one insert, dedup by signature
    I('cortex/self-heal/failure-mode-forensics.js'),          // require (lazy) — enrichFailureMode on a new row
  ]],
  ['cortex/self-heal/failure-report.js', I('cortex/self-heal/failure-report.js'), [
    I('cortex/memory/fix-map.js'),                            // require (lazy) — lookupFix: fixes on record for the signature
  ]],
  ['lib/failure-post.js', I('lib/failure-post.js'), [
    I('lib/nexus-client.js'),                                 // require (lazy) — postDurable('cortex', '/api/failure-modes'): by route
  ]],
  ['diagnostic/lib/causality.js', I('diagnostic/lib/causality.js'), []],   // fs/path only: reads every system's ledger files
  ['raid/pipeline/idearium/ui/js/debug-failures.js', I('raid/pipeline/idearium/ui/js/debug-failures.js'), [I('raid/pipeline/idearium/api/index.js')]],   // HTTP GET /api/repos/:uuid/failure-modes(/:id)
  // §FR6 0.60.144 — each run read whole: ladder, cost, faults, wasted, friction, tension, verdict (raid/spec/2026-10-16-repo-carve-phasemap.spec)
  ['lib/flight-data.js', I('lib/flight-data.js'), [
    I('lib/run-watch.js'),                                    // require — runsOf / isFinal: the run and whether it ended
    I('lib/phase-cost.js'),                                   // require — costOf / isCall / tokensOf: calls and tokens
    I('lib/phase-faults.js'),                                 // require — modeOf: each failed attempt's failure mode
  ]],
  // §FR1 0.60.114 — one record per change an agent makes (raid/spec/2026-10-16-repo-carve-phasemap.spec)
  ['lib/change-record.js', I('lib/change-record.js'), [
    I('versionium/lib/text-diff.js'),                         // require — the lines added and removed
    I('lib/run-state.js'),                                    // require (lazy) — runIdFor: a task's session → its run
  ]],
  // §CV1 0.60.112 — a part of Nexus branched into its own Idearium repo (raid/spec/2026-10-16-repo-carve-phasemap.spec)
  ['lib/repo-carve.js', I('lib/repo-carve.js'), []],   // fs/path only: it reads Nexus's files; Idearium's repo.ingest makes the repo
  ['lib/work-funnel.js', I('lib/work-funnel.js'), [
    I('lib/phase-map-auto.js'),                                 // require — mapPhase / mapPhases / envFromTree (deps, owning specs, phases)
    I('lib/phase-files.js'),                                    // require — phasesOf (the repo's phases, with status)
    I('lib/phase-plan.js'),                                     // require — derivePlan (the chunks, no model)
    I('lib/context-prereqs.js'),                                // require — intentOf (who enters the funnel)
  ]],
  // 0.60.74 COSA10 — James: "i figure cos could be helpfui for managing my projects so im not so overwhelmed." Pure: its readers
  // (notes counts, roadmap, last activity) are passed in by idearium/api projects.overview
  ['raid/pipeline/idearium/lib/projects.cjs', I('raid/pipeline/idearium/lib/projects.cjs'), []],
  // 0.60.73 WB1/WB2 — James chose option 1: WARP around the agent the ladder and RAID already chose (cache, axiom gate, retain)
  ['lib/warp-rung.js', I('lib/warp-rung.js'), [
    I('lib/seam/adapters/warp-cascade.js'),                     // require — createWarpDispatch (unifiedDispatch, one provider, one attempt)
    I('lib/warp/plugins/crystallizer-flatfile.js'),                 // require — the exact cache (data/warp/rung-crystals.json)
    I('lib/warp/dispatch/population.js'),                           // require — retention and promotion after 3 passing results
  ]],
  // 0.60.28 PF1 — ready before run: Guardian's facts per agent, and the build's pure check over its ladder
  ['guardian/lib/provider-ready.js', I('guardian/lib/provider-ready.js'), []],
  ['lib/run-ready.js', I('lib/run-ready.js'), []],
  // 0.60.27 AG1a — agent calls and tokens per phase, counted over the run rows
  ['lib/phase-cost.js', I('lib/phase-cost.js'), [
    I('lib/run-watch.js'),                                      // require('./run-watch.js') — runsOf groups the rows by run
  ]],
  ['raid/pipeline/idearium/repo/deviation.js', I('raid/pipeline/idearium/repo/deviation.js'), []],
  ['raid/pipeline/idearium/repo/spec-plan.js', I('raid/pipeline/idearium/repo/spec-plan.js'), [
    I('loom/scanners/phasemap-map.js'),                         // parsePhasemapText — the one phasemap parser
  ]],
  ['raid/pipeline/idearium/repo/build-plan.js', I('raid/pipeline/idearium/repo/build-plan.js'), [
    I('lib/run-watch.js'), I('lib/phase-plan.js'),              // §0.60.123 PP1/PP2 createRequire — runsOf/isFinal (an open run), depsOf (what a piece uses)
  ]],
  // §0.60.153 — the README's generated half (every system, module and file; every phase; the data; Idearium; every release)
  ['lib/readme-generate.js', I('lib/readme-generate.js'), [I('lib/atlas-generate.js'), I('lib/nexus-self/systems.js'), I('lib/context-atlas.js'), I('lib/node-export.js')]],   // §0.60.156 the phases are handed in, no longer required from loom (SB-06)
  [I('scripts/generate-atlases.js'), I('lib/readme-generate.js'), '0.60.153 generate() before syncReadme: the atlas, then README.md'],
  [I('scripts/generate-atlases.js'), I('loom/scanners/phasemap-map.js'), '0.60.156 loadAll() handed to generate({ phasemaps })'],
  // §0.60.156 GM5 — context as a SISO stream: every source in the table asked at once, the residue named
  ['lib/context-sources.js', I('lib/context-sources.js'), [I('lib/context-atlas.js'), I('lib/component-store.js'), I('lib/gate-context.js'), I('lib/vector-memory.js'), I('lib/nexus-client.js')]],   // the rows' asks; intelligence and cortex by route
  ['lib/context-stream.js', I('lib/context-stream.js'), [I('lib/context-sources.js'), I('lib/siso/index.js'), I('lib/context-atlas.js')]],   // rows · Event/Gate/Stream/StreamLog (import()) · qtokens
  // §0.60.238 CG1 — James: "before an agent does anything. if confidence is lower than 75%, context must be obtained. build worksurface, compile list of dependancies, find the context, ask user last." The pre-dispatch gate; lazily composes repo-agent.contextFor (worksurface + find context) and context-atlas (the stores' graphs). Map: docs/2026-10-24-agent-orchestration-phasemap.spec.
  ['lib/agent-confidence-gate.js', I('lib/agent-confidence-gate.js'), [I('lib/repo-agent.js'), I('lib/context-atlas.js')]],
  [I('lib/repo-agent.js'), I('lib/agent-confidence-gate.js'), '§0.60.239 CG2 — _dispatch runs the gate after context is gathered, before the send; the decision on the record (ctxInfo.gate)'],
  // §0.60.242 GD1 (BCR2) — lib/raid-port.js: the one door to RAID (RAID reached, never loaded). Ported from the brave-cori line.
  ['lib/raid-port.js', I('lib/raid-port.js'), [I('lib/nexus-self/systems.js')]],   // Cortex's port by systems.js when not in-process
  [I('guardian/server.js'), I('lib/raid-port.js'), '§GD1 — /build and SEAM-forge gates ask RAID through the port (fixes the undefined-raid ReferenceError in /build)'],
  [I('guardian/api-dispatch.js'), I('lib/raid-port.js'), '§GD1 — outcome() feedback to RAID through the port, with the agent'],
  [I('guardian/lib/dispatcher.js'), I('lib/raid-port.js'), '§GD1 — browser-job approval through the port, fails closed'],
  // §0.60.248 BX2 — idearium/lib/flow-sources.js: BrainOS's FlowGraph gathered server-side. Composes phase-dag + run-state + the repo's
  // phases view + Clear Glass's mesh (:7704), each best-effort. Consumed by idearium/api (GET …/flow, /api/flow/mesh).
  ['raid/pipeline/idearium/lib/flow-sources.js', I('raid/pipeline/idearium/lib/flow-sources.js'), [I('lib/phase-dag.js'), I('lib/run-state.js'), I('raid/pipeline/idearium/repo/phases.js')]],
  [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/lib/flow-sources.js'), '§BX2 — repo.flow / flow.mesh handlers call flowFor()/mesh() (dynamic import, ESM)'],
  // §0.60.249 AU1 — lib/automation-registry.js: one neutral door over the six automation sources (copilot, ollama, lib, clear-glass,
  // idearium, brainos). Pure + DI (no static cross-system require); the transport to Clear Glass's engine (:7704) is a runtime port,
  // the declared convention, not a static crossing. Consumed by idearium/api (GET /api/automation, POST /api/automation/run).
  ['lib/automation-registry.js', I('lib/automation-registry.js'), [I('lib/node-schemas/schema.macro')]],   // lib's own contribution: the automation node TYPES it reads in-process
  [I('raid/pipeline/idearium/api/index.js'), I('lib/automation-registry.js'), '§AU1 — automation.list / automation.run handlers call list()/run(); clear-glass engine reached by runtime port :7704'],
  // §0.60.256 AE1 — the automation engine is CORE (lib/automation/): used by ≥2 systems (Clear Glass's browser automation AND the
  // orchestrator's platform orchestration), so it is the kernel's. Each system runs its OWN instance from core — sovereign, each
  // on its own, no system→system crossing. The engine is DI (receives hooks, reaches no system). nodes.js is core too.
  ['lib/automation/engine.js', I('lib/automation/engine.js'), [I('lib/automation/cron.js'), I('lib/automation/template.js'), I('lib/automation/steps.js'), I('lib/automation/dom.js')]],
  ['lib/automation-nodes.js', I('lib/automation-nodes.js'), [I('lib/node-export.js')]],   // core node-file utility + the one source of NODES_DIR
  [I('lib/automation/routes.js'), I('lib/automation-nodes.js'), '§AE1 — the door lists/imports .macro/.workflow node files through the core utility'],
  [I('clear-glass/src/mesh/agent-mesh.js'), I('lib/automation/engine.js'), '§AE1 — Clear Glass runs its OWN engine instance from core for browser automation (local, standalone); its namespace is brainos'],
  ['orchestrator/automation/index.js', I('orchestrator/automation/index.js'), [I('lib/automation/engine.js'), I('lib/automation/routes.js'), I('lib/raid-port.js')]],   // the orchestrator's OWN instance; §AE3 agent steps RAID-decide then dispatch to Guardian by port
  [I('orchestrator/orchestrator.js'), I('orchestrator/automation/index.js'), '§AE1/AE3 — the :9000 server mounts the orchestrator engine door (/automation/*)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/context-stream.js'), '0.60.156 makeAttempt: the stream note per gate; POST /api/context/find, /api/repos/:uuid/context/find'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/context-sources.js'), '0.60.156 GET /api/context/sources'],
  // §0.60.157 GM4 — the node lattice: every data node of every system, edges typed; read by route, never the files
  ['lib/node-edges.js', I('lib/node-edges.js'), [I('lib/node-export.js')]],   // importFromFile — each node read from its file
  ['intelligence/lattice/node-lattice.js', I('intelligence/lattice/node-lattice.js'), [I('lib/nexus-client.js')]],   // Idearium's GET /api/system/nodes(/:system?edges=1)
  [I('orchestrator/orchestrator.js'), I('orchestrator/cos-ui-door.js'), '0.60.352 MG34 GET /api/cos-ui/status, POST /api/cos-ui/start'],
  [I('lib/nexus-update.js'), I('lib/nexus-client.js'), '0.60.363 UP13 applyBacked asks Idearium POST /api/nexus-self/backup before every update (the store is Idearium\'s)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/nexus-self/store.js'), '0.60.363 UP13 _updateBackup: the whole tree snapshotted in Idearium\'s process'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/versionium-record.js'), '0.60.363 UP13 the backup recorded in Versionium (kind nexus.backup)'],
  [I('lib/ui/tv-shell/index.html'), I('orchestrator/orchestrator.js'), '0.60.360 TV4 the overview COS tile: GET /api/cos-ui/status (TV_D1)'],
  [I('lib/ui/tv-shell/channels/cos/cos.js'), I('orchestrator/orchestrator.js'), '0.60.352 MG34 GET /api/cos-ui/status, POST /api/cos-ui/start (TV_D1)'],
  [I('lib/ui/tv-shell/menu.js'), I('orchestrator/orchestrator.js'), '0.60.352 UP10 ⇪ UPDATE: GET /api/update/check, POST /api/update/apply (TV_D1)'],
  [I('orchestrator/orchestrator.js'), I('raid/pipeline/idearium/api/index.js'), '0.60.352 UP10 /api/update/{check,apply} → Idearium GET /api/update, POST /api/update/apply, by route (the one place the tree changes)'],
  [I('lib/ui/tv-shell/channels/tension/tension.js'), I('orchestrator/orchestrator.js'), '0.60.351 CI8 GET /api/tension-field/tension (TV_D1: the TV asks only :9000)'],
  [I('orchestrator/orchestrator.js'), I('intelligence/routes.js'), '0.60.351 CI8 /api/tension-field/{tension,friction} → Intelligence GET /api/intelligence/{tension,friction}, by route'],
  [I('intelligence/routes.js'), I('intelligence/friction.js'), '0.60.350 CI7 GET /api/intelligence/tension → tensionOf(Diagnostic /friction, Cortex /api/gaps/tension)'],
  [I('intelligence/routes.js'), I('lib/nexus-client.js'), '0.60.346 CI6 / 0.60.350 CI7 Diagnostic GET /friction and Cortex GET /api/gaps/tension, by route'],
  [I('loom/server.js'), I('intelligence/routes.js'), '0.60.346 CI6 Loom /api/friction and /api/tension ask GET /api/intelligence/{friction,tension} (Diagnostic the said fallback)'],
  [I('cortex/boot.js'), I('cortex/self-heal/fault-taxonomy.js'), '0.60.350 CI7 GET /api/gaps/tension → tensionBySystem(open gaps)'],
  [I('intelligence/routes.js'), I('intelligence/lattice/node-lattice.js'), '0.60.157 POST /api/intelligence/lattice/neighbours · GET /api/intelligence/lattice/nodes'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/node-edges.js'), '0.60.157 GET /api/system/nodes/:system?edges=1'],
  // §0.60.157 QA1 — four more catalogue checks run (the gating census, layer 1)
  ['lib/checks/ck-231-half-states.js', I('lib/checks/ck-231-half-states.js'), [I('lib/run-watch.js')]],   // stalled/runsOf — one definition of ended
  ['lib/checks/ck-237-verifiable.js', I('lib/checks/ck-237-verifiable.js'), [I('lib/node-export.js')]],
  ['lib/checks/ck-239-two-ends.js', I('lib/checks/ck-239-two-ends.js'), []],
  ['lib/checks/ck-252-primitive.js', I('lib/checks/ck-252-primitive.js'), []],
  [I('lib/check-catalogue.js'), I('lib/checks/ck-231-half-states.js'), '0.60.157 RUNNERS CK-231'],
  [I('lib/check-catalogue.js'), I('lib/checks/ck-237-verifiable.js'), '0.60.157 RUNNERS CK-237'],
  [I('lib/check-catalogue.js'), I('lib/checks/ck-239-two-ends.js'), '0.60.157 RUNNERS CK-239'],
  [I('lib/check-catalogue.js'), I('lib/checks/ck-252-primitive.js'), '0.60.157 RUNNERS CK-252'],
  // §0.60.145 TL2a — a gate's context, and its kept reply reused instead of asking again
  ['lib/gate-context.js', I('lib/gate-context.js'), [I('lib/work-journal.js'), I('lib/run-state.js'), I('lib/repo-agent.js')]],   // gates/get/reusable/mark · load/runIdFor · findLate/adoptLate
  // §0.60.143 TL1b — the agent's reply and thinking on disk as they stream
  ['lib/work-journal.js', I('lib/work-journal.js'), [I('lib/node-export.js')]],   // §0.60.146 the contract ledger: legacy .response folders read (node-export); a linked reply's text from Clear Glass's route, below
  // §0.60.141 TF2 — the phase's test is written first and shapes the plan
  ['lib/test-first.js', I('lib/test-first.js'), [I('lib/proposal-evidence.js')]],   // validate: shadow + runOne
  // §0.60.125 DG1 — a phase is not built while what it depends on is open
  ['lib/phase-deps-gate.js', I('lib/phase-deps-gate.js'), []],   // require('js-yaml') only
  // §0.60.124 SW1 — the import pipeline in its own thread (the self-sync no longer holds idearium)
  ['raid/pipeline/idearium/repo/import-pipeline-worker.js', I('raid/pipeline/idearium/repo/import-pipeline-worker.js'), [I('raid/pipeline/idearium/repo/import-pipeline.js')]],   // import { runImportPipeline }
  // §0.60.123 MP — a failure mode that happened becomes a prevention; heavy work asks before it starts
  ['lib/prevention.js', I('lib/prevention.js'), [I('lib/resource-monitor.js'), I('lib/test-sandbox.js')]],   // heavyAllowedHere → shared monitor; fileOf → sandbox.ensure
  ['inference/ollama/lib/idle-unload.js', I('inference/ollama/lib/idle-unload.js'), [I('inference/ollama/lib/model-inventory.js'), I('lib/prevention.js')]],
  ['raid/pipeline/idearium/api/build-surface.js', I('raid/pipeline/idearium/api/build-surface.js'), [
    I('raid/pipeline/idearium/repo/file-state.js'), I('raid/pipeline/idearium/repo/deviation.js'), I('raid/pipeline/idearium/repo/spec-plan.js'), I('raid/pipeline/idearium/repo/build-plan.js'),
    I('raid/pipeline/idearium/repo/snapshot-files.js'), I('raid/pipeline/idearium/repo/snapshot.js'), I('raid/pipeline/idearium/repo/phases.js'),   // import()
    I('cos/testenv/environment.js'), I('cos/testenv/index.js'), I('cos/testenv/setup-job.js'), I('lib/repo-agent.js'),   // deps.require
  ]],
  ['raid/pipeline/idearium/ui/js/file-manage.js', I('raid/pipeline/idearium/ui/js/file-manage.js'), [I('raid/pipeline/idearium/api/index.js')]],        // HTTP files/state, manage, code/search
  ['raid/pipeline/idearium/ui/js/repo-environment.js', I('raid/pipeline/idearium/ui/js/repo-environment.js'), [I('raid/pipeline/idearium/api/index.js')]], // HTTP environment[/setup]
  ['raid/pipeline/idearium/ui/js/plan-panel.js', I('raid/pipeline/idearium/ui/js/plan-panel.js'), [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/ui/js/work-surface.js')]],   // + §CT5 wsLoad/wsPaint, wsOpenInCode          // HTTP plan, phases/runs, spec/plan
  ['raid/pipeline/idearium/ui/js/window-chrome.js', I('raid/pipeline/idearium/ui/js/window-chrome.js'), [I('clear-glass/src/preload/compartment-window.js')]],   // window.nexusWindow
  // §0.39.349 CT3 — the Code tab as the work surface: HTTP code/*, worksurface, files/state, agent/route, agent/prompt;
  // file-manage.js's file states (loadFileStates, fileStateMark, pendingOnlyFiles); work-surface.js's cards (_wsCard, WSURF)
  // §0.49.0 RS3/RS9 — the spec as blocks (lib/spec-document.js) and the thread (idearium/repo/thread.js, a pure
  // projection handed the document reader and the parser by idearium/api)
  ['lib/spec-document.js', I('lib/spec-document.js'), []],
  ['raid/pipeline/idearium/repo/thread.js', I('raid/pipeline/idearium/repo/thread.js'), []],
  // §0.52.0 HP2 — runs left in flight by a process that is gone are said interrupted (pure; idearium/api runs it at boot)
  ['raid/pipeline/idearium/repo/run-reconcile.js', I('raid/pipeline/idearium/repo/run-reconcile.js'), []],
  // §0.50.0 RS10 — the Phases tab on the thread: HTTP phases, thread, plan; plan-panel.js (_gateBar, _ledgerHtml, openPlanPanel); work-surface.js (wsOpenInCode)
  ['raid/pipeline/idearium/ui/js/phases.js', I('raid/pipeline/idearium/ui/js/phases.js'), [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/ui/js/plan-panel.js'), I('raid/pipeline/idearium/ui/js/work-surface.js')]],
  ['raid/pipeline/idearium/ui/js/projects.js', I('raid/pipeline/idearium/ui/js/projects.js'), [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/ui/js/app.js')]],   // §0.60.74 COSA10 HTTP my-projects; enterRepoDetail/selectApiRepo, escapeHtml, api
  // §0.39.350 CT4 — Settings → Models: HTTP ollama/check, ollama/check/ask; idearium/api runs lib/ollama-check.js
  ['lib/ollama-check.js', I('lib/ollama-check.js'), []],
  ['raid/pipeline/idearium/ui/js/ollama-check.js', I('raid/pipeline/idearium/ui/js/ollama-check.js'), [I('raid/pipeline/idearium/api/index.js')]],
  // §0.56.0 SD1 — versions and rewind on the repo's box: HTTP snapshots, desktop, desktop/checkpoints, desktop/:op;
  // app.js previewRepoRestore (the real restore preview); repo-tasks.js rtRewind
  ['raid/pipeline/idearium/ui/js/repo-card-time.js', I('raid/pipeline/idearium/ui/js/repo-card-time.js'), [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/ui/js/app.js'), I('raid/pipeline/idearium/ui/js/repo-tasks.js')]],
  // §0.57.0 OP0–OP3 — one options shape for every system: lib/options.js (pure: fs only), guardian its first system
  // (guardian/options.js, read by dispatcher, ask, ncp-handler, job-retry, dispatch-ladder, wake-loop; served at /api/options)
  ['lib/options.js', I('lib/options.js'), []],
  ['guardian/options.js', I('guardian/options.js'), [I('lib/options.js')]],
  // §0.58.0 IA0–IA4 — who may act on Idearium: idearium/lib/access.cjs (keys, sessions, the gate; fs + crypto + data-dir),
  // the fetch guard every Idearium page loads first, the sign-in page, Clear Glass's sign-in from its password vault
  ['raid/pipeline/idearium/lib/access.cjs', I('raid/pipeline/idearium/lib/access.cjs'), [I('raid/pipeline/idearium/lib/data-dir.cjs')]],
  // §0.59.0 FN1–FN3 — the interaction field as commands, Nexus Nerve seeing it: Clear Glass's per-window attention record
  // (pure; fed from the bus by main/index.js, served at /cli/attention by ipc/agent-routes.js)
  ['clear-glass/src/page/attention.js', I('clear-glass/src/page/attention.js'), []],
  // §0.60.174 PM1–PM4 — the page map: blocks (semantic-tree's walk in content mode) → index + chunks → a synthesized map → intent
  // → targets; page-memory counts visits and outcomes per site so the map learns (docs/2026-10-19-upload-intent-and-page-map-phasemap.spec)
  ['clear-glass/src/page/blocks.js', I('clear-glass/src/page/blocks.js'), [I('clear-glass/src/page/semantic-tree.js')]],
  ['clear-glass/src/page/page-map.js', I('clear-glass/src/page/page-map.js'), []],
  ['clear-glass/src/page/page-memory.js', I('clear-glass/src/page/page-memory.js'), []],
  ['clear-glass/src/page/page-session.js', I('clear-glass/src/page/page-session.js'), [I('clear-glass/src/page/blocks.js'), I('clear-glass/src/page/page-map.js')]],   // §0.60.175 PM5–PM7 per window: map/find/chunks/scrape/outcome; live re-map; 'page.map' with the feel
  ['clear-glass/renderer/page-map-panel.js', I('clear-glass/renderer/page-map-panel.js'), []],   // §0.60.175 PM8 the panel beside the page (window.cg.driver.exec)
  // §0.59.3 the Fiverr panel in the browser: cg.autofill.gig / gigFill / gigToIdearium (preload → ipc/bridge.js → src/autofill/gig.js; Idearium through lib/nexus-client)
  // §0.59.4 a Guardian listener runs the Nexus commands it hears, through the one command tool
  // §0.59.5 a watched chat page talks to Nexus: main/index.js attaches it to every web-contents; it runs through lib/listener-commands.js
  ['clear-glass/src/page/nexus-chat.js', I('clear-glass/src/page/nexus-chat.js'), [I('lib/listener-commands.js'), I('raid/pipeline/idearium/cli/route-commands.js')]],
  ['lib/listener-commands.js', I('lib/listener-commands.js'), [I('lib/agent-tools/tools/nexus/command.js')]],
  // §0.59.11 TN4 talk to Nexus in plain words: the pane (bridge) and /api/prompt (server) → nexus-ask → the rows' ASK words → the command tool
  // §0.59.12 the agent's own nexus> tools: log, file, grep read here (route-commands.js `local` rows); glass open → Clear Glass /cli/open → openOrFocus
  ['lib/nexus-read.js', I('lib/nexus-read.js'), []],
  ['inference/copilot/lib/nexus-ask.js', I('inference/copilot/lib/nexus-ask.js'), [I('raid/pipeline/idearium/cli/route-commands.js'), I('lib/agent-tools/tools/nexus/command.js')]],
  ['clear-glass/renderer/gig-panel.js', I('clear-glass/renderer/gig-panel.js'), [I('clear-glass/src/preload/index.js')]],
  ['raid/pipeline/idearium/ui/js/access-guard.js', I('raid/pipeline/idearium/ui/js/access-guard.js'), [I('raid/pipeline/idearium/api/index.js')]],   // a 401 naming /login.html
  ['raid/pipeline/idearium/ui/login.html', I('raid/pipeline/idearium/ui/login.html'), [I('raid/pipeline/idearium/api/index.js')]],                   // HTTP access/me, access/login
  ['clear-glass/src/accounts/idearium-login.js', I('clear-glass/src/accounts/idearium-login.js'), [I('clear-glass/src/passwords/vault.js'), I('raid/pipeline/idearium/api/index.js')]],   // vault.get(origin); HTTP POST access/login
  ['raid/pipeline/idearium/ui/js/code-surface.js', I('raid/pipeline/idearium/ui/js/code-surface.js'), [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/ui/js/file-manage.js'), I('raid/pipeline/idearium/ui/js/work-surface.js'), I('raid/pipeline/idearium/ui/js/plan-panel.js')]],   // §CT5 openPlanPanel, _gateBar
  ['raid/pipeline/idearium/ui/js/code-tab-panels.js', I('raid/pipeline/idearium/ui/js/code-tab-panels.js'), [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/ui/js/code-surface.js'), I('raid/pipeline/idearium/ui/js/file-manage.js'), I('raid/pipeline/idearium/ui/js/repo-tasks.js'), I('raid/pipeline/idearium/ui/js/repo-drawer-views.js')]],   // §0.60.82 CE6 · CE7 · CE9: …/file, …/code/assist, …/runs, …/agent/history; openManagePanel; rtView mounted in the Code tab
  // 0.60.244 SV0 — the phasemap parser is core's: moved verbatim out of loom's scanner (2 crossings designed out, none baselined)
  ['lib/phasemap-parse.js', I('lib/phasemap-parse.js'), [I('lib/nexus-self/systems.js')]],   // require — NS: the 15 and their terms
];

// Consumers the scanner sees as files but not these edges: [consumer id, dependency id, where].
const CONSUMERS = [
  [I('lib/repo-inject.js'), I('versionium/lib/merge3.js'), '§FR3 0.60.117 revert({ merge }): undo a change keeping later edits (lazy require in _revertMerged)'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('raid/pipeline/idearium/api/index.js'), '§FR3 0.60.117 the repo.undo row → POST /api/repos/:uuid/injects/:id/revert'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/phase-graph.js'), '§DG2 0.60.147 _phaseBuild refuses NO_GRAPH and writes the graph before the build; repo.phases.graph: GET /api/repos/:uuid/phases/graph'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/pipeline-nodes.js'), '§0.60.162 _phaseBuild writes the graph and its phase as .graph/.phase nodes at the DG2 point (require, §1.2 non-fatal)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/project-registry.js'), '§CR1 0.60.164 on contract-complete, wireBuilt stores every built file in the project component store with resolved edges (the spine)'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('raid/pipeline/idearium/api/index.js'), '§DG2 0.60.147 the repo.phase-graph row → GET /api/repos/:uuid/phases/graph'],
  [I('raid/pipeline/idearium/ui/js/phases.js'), I('raid/pipeline/idearium/ui/js/phase-graph-view.js'), '§DG2 0.60.147 the detail pane → pgSlot(p): the dependency graph section'],
  [I('raid/pipeline/idearium/ui/js/plan-panel.js'), I('raid/pipeline/idearium/api/index.js'), '§DG2 0.60.147 phaseBuildPost: NO_GRAPH held with its remedy, never offered "anyway"'],
  [I('cortex/self-heal/index.js'), I('cortex/self-heal/failure-intake.js'), '§FMR2 0.60.146 _enterFailureMode writes through write(): one insert into failure_modes'],
  [I('cortex/boot.js'), I('cortex/self-heal/failure-intake.js'), '§FMR2 0.60.146 POST /api/failure-modes record(); GET list(); GET /:id get()'],
  [I('cortex/boot.js'), I('cortex/self-heal/failure-report.js'), '§FMR3 0.60.146 GET /api/failure-modes/:id/report — report(), lines()'],
  [I('cortex/boot.js'), I('lib/nerve/index.js'), '§FMR2 0.60.146 the view stamped on a new failure: getSnapshot() windows (view, never evidence)'],
  [I('lib/cos-run.js'), I('lib/failure-post.js'), '§FMR2 0.60.146 a failed COS run → post(fromCosRun()) with its compact debug report'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/failure-post.js'), '§FMR2 0.60.146 appendRow: a phase run ending unlanded → post(fromPhaseRun(row, flight))'],
  [I('lib/failure-post.js'), I('cortex/boot.js'), '§FMR2 0.60.146 HTTP POST /api/failure-modes (lib/nexus-client.js postDurable; buffered when cortex is down)'],
  [I('raid/pipeline/idearium/api/index.js'), I('cortex/boot.js'), '§FMR3 0.60.146 repo.failures / repo.failure.get → HTTP GET cortex /api/failure-modes(/:id/report)'],
  [I('raid/pipeline/idearium/ui/js/app.js'), I('raid/pipeline/idearium/ui/js/debug-failures.js'), '§FMR3 0.60.146 renderRepoDebug → dfMount(el, repo): the failure modes section'],
  [I('diagnostic/nexus-diagnostic.js'), I('diagnostic/lib/causality.js'), '§FMR0 0.60.146 GET /causality — measure(), compare() with the high-water mark'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('cortex/boot.js'), '§FMR3 0.60.146 failure.list / failure.show → HTTP cortex /api/failure-modes(/:id/report)'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('diagnostic/nexus-diagnostic.js'), '§FMR0 0.60.146 system.causality → HTTP diagnostic GET /causality'],
  [I('raid/pipeline/idearium/api/index.js'), I('intelligence/routes.js'), '§0.60.146 repo.flight: CFR delta by route — POST /api/intelligence/cfr/delta through lib/nexus-client.js (the drawbridge, not a require)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/flight-data.js'), '§FR6 0.60.144 repo.flight / repo.flight.get: GET /api/repos/:uuid/flight(/:runId) — the phase-run rows read as flights'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('raid/pipeline/idearium/api/index.js'), '§FR6 0.60.144 the repo.flight row → GET /api/repos/:uuid/flight(/:runId)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/change-record.js'), '§FR1 0.60.114 repo.changes / repo.change.get: GET /api/repos/:uuid/changes(/:id) — the inject joined with activity, runs, versions'],
  [I('lib/repo-inject.js'), I('lib/repo-activity.js'), '§FR1 0.60.114 propose() keeps the task it was written in (current())'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('raid/pipeline/idearium/api/index.js'), '§FR1 0.60.114 the repo.record row → GET /api/repos/:uuid/changes(/:id)'],
  [I('raid/pipeline/idearium/ui/js/code-tab-panels.js'), I('raid/pipeline/idearium/api/index.js'), '§FR1 0.60.114 the Code tab changes panel — HTTP GET /api/repos/:uuid/changes(/:id)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/repo-carve.js'), '§CV1 0.60.112 repo.carve: POST /api/repos/carve — plan, build, then repo.ingest with Nexus as parent'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/repo-notes.js'), '§CV1 0.60.112 repo.carve writes his words (quote) and the carve (decision) as notes on the new repo'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/release-version.js'), '§CV1 0.60.112 repo.carve records the Nexus version and commit it was carved at'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('raid/pipeline/idearium/api/index.js'), '§CV1 0.60.112 the repo.carve row → POST /api/repos/carve'],
  [I('raid/pipeline/idearium/ui/js/projects.js'), I('raid/pipeline/idearium/api/index.js'), '§CV1 0.60.112 My projects → Branch from Nexus — HTTP POST /api/repos/carve (Preview, Create)'],
  [I('raid/pipeline/idearium/ui/js/code-tab-panels.js'), I('raid/pipeline/idearium/api/index.js'), '§FN4 0.60.95 cxWorkLoad — HTTP POST /api/repos/:uuid/funnel: the Code tab work panel'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/work-funnel.js'), '§FN1 0.60.95 repo.code.assist runs _funnelFor before the agent edits the picked lines'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/work-funnel.js'), '§FN0 0.60.94 repo.funnel: POST /api/repos/:uuid/funnel — the four answers for a request'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('raid/pipeline/idearium/api/index.js'), '§FN0 0.60.94 the repo.funnel row → POST /api/repos/:uuid/funnel'],
  [I('raid/reasoning/officiator.js'), I('raid/reasoning/index.js'), '§RT1 0.60.78 decideForContract candidates walked; recordOutcome on an answer (never on a silence)'],
  [I('cortex/boot.js'), I('raid/reasoning/officiator.js'), '§RT1 0.60.78 GET /api/raid/officiator (parked) · POST /api/raid/officiator/unpark'],
  [I('raid/pipeline/idearium/api/index.js'), I('cortex/boot.js'), '§RT1 0.60.78 HTTP raid.held / raid.held.unpark → cortex /api/raid/officiator'],
  [I('raid/pipeline/idearium/ui/js/projects.js'), I('raid/pipeline/idearium/api/index.js'), '§RT1 0.60.78 HTTP GET /api/raid/held, POST /api/raid/held/unpark — the RAID intake line in My projects'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/phase-plan.js'), '§GW24 0.60.76 PP.contextNote — the dependencies\' code ranked and cut to the budget'],
  [I('raid/pipeline/idearium/api/index.js'), I('raid/reasoning/contract-gates.js'), '§GW24 0.60.76 Boundaries.budget — the first agent\'s learned size sets the brick\'s context budget'],
  [I('raid/pipeline/idearium/api/index.js'), I('raid/reasoning/contract-trace.js'), '§GW3 0.60.75 repo.phases.contract ?trace=1 — trace(), lines()'],
  [I('raid/pipeline/idearium/api/index.js'), I('raid/reasoning/contract-intake.js'), '§GW3 0.60.75 ?trace=1 — listQueue(): RAID\'s row for the run'],
  [I('raid/pipeline/idearium/ui/js/plan-panel.js'), I('raid/pipeline/idearium/api/index.js'), '§GW3 0.60.75 ppTrace — HTTP GET /phases/contract?trace=1'],
  [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/lib/projects.cjs'), '§COSA10 0.60.74 projects.overview: GET /api/my-projects'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/repo-notes.js'), '§COSA10 0.60.74 projects.overview notesOf → counts()'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/activity-log/compartment.js'), '§COSA10 0.60.74 projects.overview activityOf → list(u, {limit:1})'],
  [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/repo/roadmap.js'), '§COSA10 0.60.74 projects.overview phasesOf → buildRoadmap'],
  [I('raid/pipeline/idearium/ui/js/projects.js'), I('raid/pipeline/idearium/api/index.js'), '§COSA10 0.60.74 HTTP GET /api/my-projects — the My projects button'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('raid/pipeline/idearium/api/index.js'), '§COSA10 0.60.74 the projects row → GET /api/my-projects'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/warp-rung.js'), '§WB1 0.60.73 WR.wrap: phase build (gate), planner (cache), proof repair (gate), draft review (gate)'],
  [I('raid/reasoning/officiator.js'), I('lib/warp-rung.js'), '§WB2 0.60.73 _synthesizeCore: cache mode, a reply that does not parse as a contract fails the hard axiom'],
  [I('raid/reasoning/contract-intake.js'), I('lib/warp-rung.js'), '§WB2 0.60.73 _realAgentExecutor: cache mode, a retry is fresh'],
  [I('lib/build-paths.js'), I('lib/warp-rung.js'), '§WB1 0.60.73 the census counts a call inside WR.wrap as WARP (read as text, not required)'],
  [I('clear-glass/src/copilot/bridge.js'), I('lib/claude-code-backend.js'), '§0.59.14 _callClaudeCode → ask(): Claude Code as a co-pilot backend'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('lib/nexus-read.js'), '§0.59.12 the log / file / grep rows (local)'],
  [I('clear-glass/src/ipc/bridge.js'), I('clear-glass/src/main/index.js'), '§0.59.12 /cli/open → openOrFocus()'],
  [I('scripts/generate-atlases.js'), I('lib/atlas-generate.js'), '§0.59.12 syncReadme(): README.md ← docs/atlases/nexus-atlas.md'],
  [I('clear-glass/src/copilot/bridge.js'), I('inference/copilot/lib/nexus-ask.js'), '§0.59.11 TN3 send(): plain words that mean a Nexus command, before the model'],
  [I('inference/copilot/server.js'), I('inference/copilot/lib/nexus-ask.js'), '§0.59.11 TN3 /api/prompt: after nexus-awareness, for every other channel'],
  [I('lib/agent-tools/tools/nexus/command.js'), I('raid/pipeline/idearium/cli/route-commands.js'), '§0.59.11 TN1 renderText — the row\'s printer as plain text'],
  [I('guardian/lib/dispatcher.js'), I('guardian/options.js'), '§OP1 jobs.pickup_ms, completion_idle_ms, empty_reply_grace_ms, resume_grace_ms'],
  [I('guardian/ask.js'), I('guardian/options.js'), '§OP1 jobs.no_tab_ms, economy_wait_ms, ask.default_timeout_ms'],
  [I('guardian/lib/ncp-handler.js'), I('guardian/options.js'), '§OP1 jobs.empty_reply_grace_ms, max_response_chars'],
  [I('guardian/lib/job-retry.js'), I('guardian/options.js'), '§OP1 retry.max_attempts, first_wait_ms, busy_first_wait_ms'],
  [I('guardian/server.js'), I('guardian/options.js'), '§OP1 GET/POST /api/options'],
  [I('raid/pipeline/idearium/api/index.js'), I('guardian/server.js'), '§OP2 HTTP /api/systems/:system/options → the system\'s /api/options'],
  [I('clear-glass/src/page/page-session.js'), I('clear-glass/src/page/blocks.js'), '§0.60.175 PM5 map() reads pageScript() in the window and normalize()s it'],
  [I('clear-glass/src/page/page-session.js'), I('clear-glass/src/page/page-map.js'), '§0.60.175 PM5 chunk / synthesize / find / search / toMarkdown / toJSON'],
  [I('clear-glass/src/driver/index.js'), I('clear-glass/src/page/page-session.js'), '§0.60.175 PM5 pageMap/pageFind/pageChunks/pageScrape/pageOutcome; pageMutated → poke (PM7)'],
  [I('clear-glass/src/driver/index.js'), I('clear-glass/src/page/page-memory.js'), '§0.60.175 PM5 shared() — the per-site memory the session learns into'],
  [I('clear-glass/src/main/index.js'), I('clear-glass/src/driver/index.js'), '§0.60.175 PM7 bus dom.mutations → driver.pageMutated(agentId) (the observer dom/archaeology.js injects)'],
  [I('lib/nerve-ollama-bridge.js'), I('lib/nerve/index.js'), '§0.60.175 PM6 getSnapshot() windows[].focus.page → the feel pushed to Ollama\'s standing context'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('clear-glass/src/ipc/agent-routes.js'), '§0.60.175 PM5 HTTP POST /cli/driver (pageMap, pageFind, pageChunks, pageScrape, pageOutcome) — `idearium page …`'],
  [I('clear-glass/src/page/blocks.js'), I('clear-glass/src/page/semantic-tree.js'), '§0.60.174 PM1 pageScript() is semantic-tree.pageScript({ content: true }) — one address rule for blocks and the tree'],
  [I('clear-glass/src/main/index.js'), I('clear-glass/src/page/attention.js'), '§FN2 bus.on(\'*\') → attention.note(type, data)'],
  [I('clear-glass/src/ipc/agent-routes.js'), I('clear-glass/src/page/attention.js'), '§FN2 GET /cli/attention → shared().windows()'],
  [I('lib/nerve/index.js'), I('clear-glass/src/ipc/agent-routes.js'), '§FN2 HTTP GET :7702/cli/attention → each window\'s focus in the snapshot'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('clear-glass/src/ipc/agent-routes.js'), '§FN1 HTTP POST :7702/cli/driver (field, fieldOff, at, spotlight, pointer) · GET /cli/attention'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('cortex/boot.js'), '§FN2 HTTP GET /nerve/snapshot (`idearium nerve`)'],
  [I('lib/ui/tv-shell/nerve/nerve.js'), I('guardian/server.js'), '§FN3 HTTP /api/guardian/nerve/snapshot windows[].focus → the HUD and the browser node ring'],
  [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/lib/access.cjs'), '§IA0 decide() before every route (ROUTE_CAP); §IA1 /api/access/* — login, keys, revoke'],
  [I('clear-glass/src/main/index.js'), I('clear-glass/src/accounts/idearium-login.js'), '§IA4 signIn({vault: passwordVault, cookies: session.defaultSession.cookies}) at start'],
  [I('raid/pipeline/idearium/ui/settings.html'), I('raid/pipeline/idearium/api/index.js'), '§IA3 Settings → Access: HTTP access/me, access/keys, config access.*'],
  [I('clear-glass/src/main/index.js'), I('clear-glass/src/main/compartment-window.js'), 'web-contents-created → attach(); registerIpc(ipcMain, BrowserWindow)'],
  [I('clear-glass/src/copilot/bridge.js'), I('clear-glass/src/copilot/verbs.js'), '_parseCommands, send() browseIntent'],
  [I('guardian/server.js'), I('guardian/lib/provider-login.js'), 'POST/GET /api/provider/login'],
  [I('guardian/lib/dispatcher.js'), I('guardian/lib/provider-login.js'), 'queue reason for a provider behind a login wall'],
  [I('guardian/userscript-chat-stream.js'), I('guardian/server.js'), 'watchLogin → HTTP POST :7820/api/provider/login'],
  [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/api/build-surface.js'), '11 build-surface routes, _deviationAfter'],
  [I('raid/pipeline/idearium/ui/js/living-spec.js'), I('raid/pipeline/idearium/api/index.js'), 'HTTP spec/plan, spec/build, deviation'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/ollama-check.js'), '§CT4 ollama.check, ollama.check.ask (_require)'],
  [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/repo/thread.js'), '§RS9 repo.thread (await import)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/spec-document.js'), '§RS9 repo.thread — the document reader handed to thread()'],
  [I('raid/pipeline/idearium/repo/spec-plan.js'), I('lib/spec-document.js'), '§RS9 derivePlan / planPrompt cut by the blocks; BOOKKEEPING'],
  [I('raid/pipeline/idearium/ui/js/app.js'), I('raid/pipeline/idearium/ui/js/code-surface.js'), '§CT5 the SSE handler → codeSurfaceOnEvent; renderRepoCode for the Code subtab'],
  [I('raid/pipeline/idearium/ui/js/code-surface.js'), I('raid/pipeline/idearium/ui/js/code-tab-panels.js'), '§0.60.81 CE6 tree filter/add/delete, edit mode, Manage; CE7 _cxLinesHtml; CE9 cxPanelsHtml / cxAfterPaint'],
  [I('raid/pipeline/idearium/ui/js/app.js'), I('raid/pipeline/idearium/ui/js/code-surface.js'), '§0.60.81 CE6 setRepoSubtab(files) → code; openApiRepoFile → csOpen (the Files tab merged)'],
  [I('raid/pipeline/idearium/ui/js/file-manage.js'), I('raid/pipeline/idearium/ui/js/code-surface.js'), '§0.60.81 CE6/CV1 Manage reads the Code tab\'s file and lines (CS); its rail is the file timeline (…/history, …/file/versions, …/versions/diff, …/versions/restore-file)'],
  [I('raid/pipeline/idearium/ui/js/repo-drawer-views.js'), I('raid/pipeline/idearium/ui/js/repo-tasks.js'), '§0.60.81 CE9 _rtEl: the views draw into the Code tab mount when it is on screen'],
  [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/repo/run-reconcile.js'), '§HP2 _reconcileRuns at boot (interruptedRows)'],
  // 0.60.26 — what lean mode holds is stopped on purpose: the callers read it before retrying or loading a model
  [I('orchestrator/orchestrator.js'), I('lib/lean-mode.js'), '0.60.26 gap-relay isHeld: no reconnect to a held diagnostic'],
  [I('cortex/boot.js'), I('lib/lean-mode.js'), '0.60.26 _intelligenceHeld: no relay to a held intelligence'],
  [I('inference/copilot/adversarial.js'), I('lib/lean-mode.js'), '0.60.26 run(): the probe is held while lean is on'],
  [I('guardian/lib/dispatcher.js'), I('inference/ollama/lib/model-inventory.js'), '0.60.26 deepseek → Ollama only with an installed model'],
  [I('guardian/lib/dispatcher.js'), I('guardian/lib/provider-routing.js'), '0.60.26 deepseekLocal(names, want)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/phase-cost.js'), '0.60.27 AG1a GET /phases/cost (_require)'],
  [I('raid/pipeline/idearium/repo/build-plan.js'), I('lib/phase-cost.js'), '0.60.27 AG1a each Plan step carries its cost (createRequire)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/economy/tokens.js'), '0.60.27 AG1a _tokEst: tokens estimated on each call row'],
  [I('guardian/server.js'), I('guardian/lib/provider-ready.js'), '0.60.28 PF1 GET /api/providers/ready (readiness)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/run-ready.js'), '0.60.28 PF1 _phaseBuild: apply(rungs, ready, { planner })'],
  [I('lib/agent-providers.js'), I('guardian/server.js'), '0.60.28 PF1 guardianReady(): HTTP GET :7820/api/providers/ready'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/phase-plan.js'), '0.60.28 PF2 derivePlan when no planner is ready or it failed'],
  [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/repo/phase-mapping.js'), '0.60.29 PM POST/GET /phases/map (await import) — runMapping'],
  [I('raid/pipeline/idearium/ui/js/phases.js'), I('raid/pipeline/idearium/api/index.js'), '0.60.29 PM HTTP POST/GET /api/repos/:uuid/phases/map — the Phases tab button'],
  // §0.60.123 MP — who records a prevention, and who asks heavyAllowed before heavy work
  [I('lib/resource-monitor.js'), I('lib/prevention.js'), '0.60.123 MP a critical transition records memory_pressure (lazy require)'],
  [I('cortex/self-heal/escalation.js'), I('lib/prevention.js'), '0.60.123 MP justEnteredFailureMode → record(faultClass)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/prevention.js'), '0.60.123 MP _guardedSync heavyAllowedHere; GET /system/lean prevention; POST /system/prevention/clear'],
  [I('clear-glass/src/main/index.js'), I('lib/prevention.js'), '0.60.123 MP Eros and the NCP prewarm held under prevention'],
  [I('raid/reasoning/officiator.js'), I('lib/prevention.js'), '0.60.123 MP the tick asks heavyAllowedHere'],
  [I('lib/nexus/autopilot.js'), I('lib/prevention.js'), '0.60.123 MP the loom refresh waits for heavyAllowed'],   // until 0.60.330; since MG17 core-duties' (cos-testenv-map)
  // SD20 0.60.203 — a starved machine does not spin (docs/2026-10-10-idearium-solid-phasemap.spec)
  [I('raid/reasoning/worker.js'), I('lib/prevention.js'), 'SD20 0.60.203 the drain waits on heavyAllowedHere(raid-worker)'],
  [I('raid/reasoning/officiator.js'), I('raid/reasoning/contract-intake.js'), 'SD20 0.60.203 listQueue: sameGoal (no second contract for one goal) and failStreak (its own failing contracts hold synthesis)'],
  [I('raid/reasoning/officiator.js'), I('lib/intake.js'), 'SD20 0.60.203 markOfficiated(dropId, { duplicateOf })'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/pipeline-routing.js'), 'SD20 0.60.203 _phaseBuild pinnedLadder: Settings pins Ollama → the pin, then the chain\'s agents'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/repo-inject.js'), 'SD20 0.60.203 _phaseBuild expectPhase(target, { phase, files }) — released when the run ends'],
  [I('lib/code-edit.js'), I('lib/repo-inject.js'), 'SD20 0.60.203 commit: RI.outOfPhase holds an agent\'s off-phase file as a proposal'],
  // SD21 0.60.205 — what his run log showed
  [I('inference/copilot/adversarial.js'), I('lib/nexus-client.js'), 'SD21 0.60.205 L1 _probeModelFits: GET ollama /api/models (active, sizes, loaded)'],
  [I('inference/copilot/adversarial.js'), I('lib/resource-monitor.js'), 'SD21 0.60.205 L1 fitsModel before the probe loads its model'],
  [I('guardian/server.js'), I('guardian/lib/provider-login.js'), 'SD21 0.60.205 L2 _releaseBehindWall: releasableBehindWall(job) — a build job leaves a sign-in wall'],
  // SD22 0.60.206 — a wrapped repo lifts to its root
  [I('raid/pipeline/idearium/api/index.js'), I('raid/pipeline/idearium/repo/lift-root.js'), 'SD22 0.60.206 GET/POST /api/repos/:uuid/lift-root → liftRoot(layer, uuid, { apply })'],
  [I('raid/pipeline/idearium/repo/lift-root.js'), I('raid/pipeline/idearium/repo/index.js'), 'SD22 0.60.206 layer.moveFile (root copies to .nexus/archive/lift-root first) + one refresh'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('raid/pipeline/idearium/api/index.js'), 'SD22 0.60.206 repo lift-root <repo> [--apply]'],
  [I('raid/pipeline/idearium/ui/js/phases.js'), I('raid/pipeline/idearium/api/index.js'), 'SD22 0.60.206 _phLiftOffer / phLiftRoot: the offer above the phases'],
  [I('raid/pipeline/idearium/ui/js/repo-environment.js'), I('raid/pipeline/idearium/api/index.js'), 'SD22 0.60.206 envLiftRoot beside the missing-files line'],
  [I('inference/ollama/server.js'), I('inference/ollama/lib/idle-unload.js'), '0.60.123 MP startIdleUnload after listen (keep_alive:0 on idle)'],
  [I('raid/pipeline/idearium/repo/import-pipeline.js'), I('raid/pipeline/idearium/repo/import-pipeline-worker.js'), '0.60.124 SW1 runImportPipelineOffThread — new Worker(new URL(./import-pipeline-worker.js))'],
  [I('raid/pipeline/idearium/repo/nexus-self.js'), I('raid/pipeline/idearium/repo/import-pipeline.js'), '0.60.124 SW1 _syncSystem + parent: await runImportPipelineOffThread'],
  [I('lib/work-journal.js'), I('clear-glass/src/ipc/bridge.js'), '0.60.146 read(): GET :7701/cli/downloads/ledgers/:chatKey — a linked reply\'s text from Clear Glass\'s chat ledger, through its route (the drawbridge), never its code'],
  [I('guardian/server.js'), I('guardian/lib/ncp-handler.js'), '0.60.146 /events _FEED_KEYS: thinking, thinkingLen, chatId, turn pass through (the thinking had been dropped since 0.60.142)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/gate-context.js'), '0.60.145 TL2a makeAttempt: note(context) in the message; reuse() before dispatch (judged by the run log); handled() after; GET agent/feed?gate= context'],
  [I('lib/gate-context.js'), I('clear-glass/src/downloads/artifact-chat-index.js'), '0.60.145 TL2a through repo-agent findLate/adoptLate: the reply read from Clear Glass\'s Responses index'],
  [I('lib/repo-agent.js'), I('lib/repo-activity.js'), '0.60.144 TL1c RAct.run({ brick }): the task carries its contract gate'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/repo-activity.js'), '0.60.144 TL1c feed() returns the task a frame belongs to (by its job first); its brick goes to the journal'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/work-journal.js'), '0.60.143 TL1b _journal: guardian onFeed + POST agent/stream record each frame; GET agent/feed list/get'],
  [I('raid/pipeline/idearium/ui/js/app.js'), I('raid/pipeline/idearium/api/index.js'), '0.60.143 TL1b _agentFeedRestore: GET /api/repos/:uuid/agent/feed (the newest job, its timeline)'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('raid/pipeline/idearium/api/index.js'), '0.60.143 TL1b repo feed → GET /api/repos/:uuid/agent/feed'],
  [I('raid/pipeline/idearium/ui/js/code-surface.js'), I('raid/pipeline/idearium/ui/js/work-surface.js'), '0.60.142 LV2 Code › changes and the open file: _wsFormingHtml, wsFormingFileHtml (live, from the feed)'],
  [I('raid/pipeline/idearium/ui/js/code-surface.js'), I('raid/pipeline/idearium/ui/js/app.js'), '0.60.142 LV2 agentLiveHtml in Code › changes: the agent writing and thinking'],
  [I('raid/pipeline/idearium/ui/js/code-dock.js'), I('raid/pipeline/idearium/ui/js/plan-panel.js'), '0.60.142 LV3 the Plan docked as the column\'s first panel (#plan-panel moved in; PLANP.popout, planDockToggle)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/test-first.js'), '0.60.141 TF2 runPlanned: brief → validate → shape before the contract; note() on every code brief'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/repo-inject.js'), '0.60.141 TF2 the test written first lands as a proposal (source.role test-writer)'],
  [I('raid/pipeline/idearium/ui/settings.html'), I('raid/pipeline/idearium/api/index.js'), '0.60.141 TF2 POST /api/config routing.test_first (require | prefer | off)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/phase-deps-gate.js'), '0.60.125 DG1 _phaseBuild: openDeps → 409 DEPS_OPEN unless anyway'],
  [I('raid/pipeline/idearium/ui/js/phases.js'), I('raid/pipeline/idearium/ui/js/plan-panel.js'), '0.60.125 DG1 phaseBuildPost — the one door for every ▶ build'],
  [I('guardian/server.js'), I('guardian/lib/provider-login.js'), '0.60.124 SW2 flushQueuedJobs asks holdsJobs(provider); a reported sign-in flushes'],
  [I('lib/phase-dag.js'), I('lib/phasemap-parse.js'), '0.60.244 SV0 _parse and parsePhasemap: the parser is core\'s (was loom/scanners/phasemap-map.js, an upward crossing)'],
  [I('raid/pipeline/idearium/repo/roadmap-import.js'), I('lib/phasemap-parse.js'), '0.60.244 SV0 an imported roadmap parsed by core\'s parser (was loom\'s, a crossing into loom)'],
  [I('loom/scanners/phasemap-map.js'), I('lib/phasemap-parse.js'), '0.60.244 SV0 loom re-exports parsePhasemapText, isPhasemapFile, NS, SYSTEMS from core'],
  [I('raid/pipeline/idearium/api/index.js'), I('cos/testenv/index.js'), '0.60.244 SV0 runTarget handed to verify-first (VF.check runTarget:) through the door idearium already crosses'],
  [I('cos/testenv/index.js'), I('cos/testenv/run-target.js'), '0.60.244 SV0 the runTarget getter (lazy: run-target.js requires index.js)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/system-boundary.js'), '0.60.250 SV1 GET /api/system/tables → tables(): the shared store\'s writers and readers per table'],
  [I('raid/pipeline/idearium/ui/settings.html'), I('raid/pipeline/idearium/api/index.js'), '0.60.250 SV1 the Sovereignty card: GET /api/system/tables?system=<it>'],
  [I('lib/opportunity/index.js'), I('lib/opportunity/contacts.js'), '0.60.281 AP2 capture()/prepare() → captureFor(opp, page): the job page\'s contacts'],
  [I('inference/copilot/routes/opportunity.js'), I('lib/opportunity/contacts.js'), '0.60.281 AP3 GET|POST /api/opportunity/contacts, PUT /:id, POST /:id/archive (through O.contacts)'],
  [I('lib/agent-tools/tools/opportunity/opportunity.js'), I('lib/opportunity/contacts.js'), '0.60.281 AP3 contacts / contact_add / contact_edit / contact_archive'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('inference/copilot/routes/opportunity.js'), '0.60.281 AP3 opp.contacts / opp.contact rows → copilot /api/opportunity/contacts (nexus-client)'],
  [I('clear-glass/src/ipc/bridge.js'), I('inference/copilot/routes/opportunity.js'), '0.60.281 AP4 _opportunityCall: HTTP :3750 /api/opportunity/(status|list|contacts…), an allowlist (§5.15)'],
  [I('clear-glass/src/ipc/bridge.js'), I('clear-glass/src/net/step.js'), '0.60.281 SN1 this.netStep → netStep(service, host, ensureBridge, fetchVia, pluginOn) handed to driver.netStep'],
  [I('clear-glass/src/driver/index.js'), I('clear-glass/src/net/step.js'), '0.60.281 SN1 _net(): the driver action net calls the netStep the bridge handed in'],
  [I('lib/automation/engine.js'), I('clear-glass/src/driver/index.js'), '0.60.281 SN1 browser step "network" → _drive(..., \'net\', { do, site, timeoutMs })'],
  [I('lib/agent-tools/tools/browser/browser-action.js'), I('clear-glass/src/driver/index.js'), '0.60.281 SN1 network → driver.exec { action: \'net\' } (macro steps), through Guardian'],
  [I('clear-glass/src/ipc/bridge.js'), I('clear-glass/src/driver/index.js'), '0.60.281 AP1 _gigFeatures: choose / readChoice / checkAt / rowLabels per package row'],
  [I('clear-glass/src/ipc/bridge.js'), I('clear-glass/src/page/keyboard-mode.js'), '2026-10-30 AC2 _a11yTrace / _a11yKeepOff: traceScript, keepOffScript — the look traced to what turns it on, kept off by the site setting accessibility.keepOff'],
  [I('clear-glass/src/main/index.js'), I('clear-glass/src/page/keyboard-mode.js'), '2026-10-30 AC2 _siteOnLoad: keepOffScript(readers.keepOff(url)) at every load of the site'],
  [I('clear-glass/renderer/browser.js'), I('clear-glass/renderer/a11y-panel.js'), '2026-10-30 AC2 _a11yPanel: the Site settings popup\'s accessibility panel (window.CGA11yPanel)'],
  [I('clear-glass/src/ipc/bridge.js'), I('clear-glass/src/page/keyboard-mode.js'), '0.60.283 _a11y: sweepScript — what holds a site\'s accessibility look on; reset backs up, removes, sets Off, reloads'],
  [I('clear-glass/renderer/browser.js'), I('clear-glass/src/ipc/bridge.js'), '0.60.283 the Site settings popup\'s Reset (cg.siteProfile.a11yReset → IPC site:a11yReset)'],
  [I('lib/automation/routes.js'), I('lib/automation/pipeline.js'), '0.60.284 PL2 /automation/pipelines* and /automation/pipeline-runs* (A.pipelines, lazy)'],
  [I('lib/automation/pipeline.js'), I('lib/automation/engine.js'), '0.60.284 PL1 each task → engine.runStep(step, { vars, scope: { tasks } })'],
  [I('lib/automation/task-node.js'), I('lib/automation/cron.js'), '0.60.348 OC1 validateTask: schedule.cron → cron.parse (its why on a bad field)'],
  [I('lib/automation/task-node.js'), I('lib/versionium-record.js'), '0.60.348 OC1 saveTask / archiveTask → record({ kind: orchestration.task.* }) (§17.12)'],
  [I('lib/repo-procedures.js'), I('lib/automation/pipeline.js'), '0.60.354 PD1 a check step → gateOpen(contains|equals|matches|notEmpty, an earlier step’s output) (lazy)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/repo-procedures.js'), '0.60.354 PD1 /api/procedures, /:id, /:id/run → library, fromLibrary, runSteps (idearium/procedures)'],
  [I('raid/pipeline/idearium/api/index.js'), I('lib/agent-tools/tools/nexus/command.js'), '0.60.354 PD1 a library procedure’s nexus.command step → command.execute (no yes) | runAsPerson (after his yes)'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('raid/pipeline/idearium/api/index.js'), '0.60.354 PD1 procedure list | show | run rows → /api/procedures*'],
  [I('raid/pipeline/idearium/cli/route-commands.js'), I('lib/automation/routes.js'), '0.60.284 PL3 pipeline.* rows → Clear Glass :7704 /automation/pipelines*'],
  [I('clear-glass/src/ipc/bridge.js'), I('clear-glass/src/autofill/gig-pages.js'), '0.60.283 _gigTags: tagInputScript / tagShownScript (each tag gated)'],
  [I('lib/repo-agent.js'), I('lib/repo-history-nodes.js'), '0.60.285 HN2 _log → record(row, { text, message, toolCalls, model }): every exchange as nodes (lazy require)'],
  ['nexus.idearium.api', I('lib/repo-history-nodes.js'), '0.60.285 HN3 repo.history-nodes / repo.history-nodes.backfill — GET /api/repos/:uuid/history-nodes, POST …/backfill'],
  ['nexus.idearium.api', I('lib/project-spine.js'), '0.60.286 FA6 repo.spine / spine.write / finish — the registry as the spine (lazy _require)'],
  ['nexus.idearium.api', I('lib/project-refactor.js'), '0.60.286 FA6 repo.refactor — move/rename by component id'],
  ['nexus.idearium.api', I('lib/project-split.js'), '0.60.286 FA6 repo.split-candidates / repo.split — one component, one file'],
  ['nexus.idearium.api', I('lib/project-convert.js'), '0.60.286 FA6 repo.convert — md → spec, a spec build plan → phasemap'],
  ['nexus.idearium.api', I('lib/intent-flow.js'), '0.60.286 FA9 repo.intent — intent → context → DAG → gaps → contract'],
  [I('clear-glass/src/ipc/bridge.js'), I('clear-glass/src/autofill/gig-menu.js'), '0.60.286 GM2 _gigMenu / _gigFill(edits) — lazy require'],
  [I('clear-glass/src/ipc/bridge.js'), I('clear-glass/src/autofill/gig-fields.js'), '0.60.290 GF3 _gigText / _gigList / _gigSiteKey — lazy require'],
  [I('clear-glass/src/ipc/bridge.js'), I('clear-glass/src/shortcuts/site-keys.js'), '0.60.290 GF4 friction → his keys for the part (forPart) — lazy require'],
  [I('clear-glass/src/driver/index.js'), I('clear-glass/src/page/element-gate.js'), '0.60.293 PL6 the gate action (reads only) that pipelines, workflows and macros wait on — lazy require'],
  // 2026-10-30 PL6–PL11 — James: "make sure macros, automations, and pipelines are interconnected. i build bottom up, and interconnected, and compound leverage"
  [I('lib/automation/engine.js'), I('lib/automation/pipeline.js'), '0.60.293 PL9 step "Run a pipeline": a workflow runs a pipeline, a pipeline task runs another — lazy require'],
  [I('lib/automation/pipeline.js'), I('lib/automation/engine.js'), '0.60.293 PL7 a task\'s element gate runs through the engine\'s gate step (engine.runStep)'],
  [I('clear-glass/src/main/index.js'), I('lib/automation/pipeline.js'), '0.60.293 PL10 a site\'s pipelines run when a page of it opens — lazy require'],
  [I('lib/agent-tools/tools/clear-glass/macro.js'), I('lib/agent-tools/tools/clear-glass/gate-eval.js'), '0.60.293 PL8 a macro step\'s element gate (use, shows, checked …) read through the driver\'s gate action'],
  // 2026-10-30 PN1–PN4, AF6 — .pipeline node files; the chip on dropdowns
  [I('lib/automation-nodes.js'), I('lib/automation/pipeline.js'), '0.60.296 PN1 pipelineNode / importPipeline — the .pipeline node with what it runs bundled'],
  [I('lib/automation/pipeline.js'), I('lib/node-export.js'), '0.60.296 PN2 each pipeline kept as a .pipeline node file'],
  [I('lib/automation/routes.js'), I('lib/automation-nodes.js'), '0.60.296 PN2 /automation/pipelines/:id/node(/save), .pipeline import'],
  [I('clear-glass/src/ipc/bridge.js'), I('clear-glass/src/autofill/suggest.js'), '0.60.296 AF6 dropdownScript: the chip on dropdowns; fillOne chooses'],
  [I('clear-glass/src/options/store.js'), I('clear-glass/src/page/element-gate.js'), '0.60.292 UG4 his site gates validated — lazy require'],
  [I('clear-glass/src/ipc/bridge.js'), I('clear-glass/src/page/element-gate.js'), '0.60.292 UG1 the gig fill\'s settle is element-gate\'s; /cli/site-gates — lazy require'],
  [I('clear-glass/renderer/browser.js'), I('clear-glass/renderer/site-gates/gate-bar.js'), '0.60.292 UG5 Gate this element after a pick (window.CGGateBar)'],
];

function mapBuildSurface(driver) {
  const results = { components: [], hooks: [], wires: [], failures: [] };
  for (const [file, id] of FILES) {
    const r = driver.declare('component', { id, namespace: id.split('.').slice(0, 2).join('.'), name: file, version: '1.0.0', uuid: `nexus-loom-map-${id}-v1-0000-2026-0929-002` });
    (r.ok ? results.components : results.failures).push({ id, r });
  }
  const own = new Set(FILES.map(f => f[1]));
  for (const [, id, req] of FILES) {
    const e = driver.declare('hook', { id: `${id}.export`, component_id: id, name: 'export', type: 'direct', direction: 'out', uuid: `nexus-loom-map-${id}-export-v1-0000-2026-0929-002` });
    (e.ok ? results.hooks : results.failures).push({ id: `${id}.export`, r: e });
    if (req.length) {
      const r = driver.declare('hook', { id: `${id}.import`, component_id: id, name: 'import', type: 'direct', direction: 'in', uuid: `nexus-loom-map-${id}-import-v1-0000-2026-0929-002` });
      (r.ok ? results.hooks : results.failures).push({ id: `${id}.import`, r });
    }
  }
  // §0.39.281 — a consumer whose edge is not a require() (the dispatcher's deps, a UI script over HTTP) has no import
  // hook from the scan, so its wire had no end (4 of this map's wires failed on 0.39.280, reported there as 25 wires).
  // Declare it; one that already exists is refused as a duplicate — that is fine.
  for (const consumer of new Set(CONSUMERS.map(c => c[0]))) {
    if (own.has(consumer)) continue;
    const r = driver.declare('hook', { id: `${consumer}.import`, component_id: consumer, name: 'import', type: 'direct', direction: 'in', uuid: `nexus-loom-map-${consumer}-import-v1-0000-2026-0929-002` });
    if (r.ok) results.hooks.push({ id: `${consumer}.import`, r });
    else if (!(r.failures || []).every(f => f.axiomId === 'loom.unique-id')) results.failures.push({ id: `${consumer}.import`, r });
  }
  let n = 0;
  for (const [consumer, dep] of CONSUMERS) {
    n++;
    const r = driver.declare('wire', { id: `build-surface.wire.${n}.${dep}--${consumer}`, from_hook_id: `${dep}.export`, to_hook_id: `${consumer}.import`, uuid: `nexus-loom-map-build-surface-wire-${n}-v1-0000-2026-0929-001`, external: true });
    (r.ok ? results.wires : results.failures).push({ from: dep, to: consumer, r });
  }
  // §0.39.349 CT3 — a UI script another UI script uses (work-surface.js under code-surface.js) has no export hook from
  // the scan; declare it, as the consumers' import hooks are above. One that already exists is refused as a duplicate.
  for (const dep of new Set(FILES.flatMap(f => f[2]))) {
    if (own.has(dep)) continue;
    const r = driver.declare('hook', { id: `${dep}.export`, component_id: dep, name: 'export', type: 'direct', direction: 'out', uuid: `nexus-loom-map-${dep}-export-v1-0000-2026-1005-349` });
    if (r.ok) results.hooks.push({ id: `${dep}.export`, r });
    else if (!(r.failures || []).every(f => f.axiomId === 'loom.unique-id')) results.failures.push({ id: `${dep}.export`, r });
  }
  for (const [, id, req] of FILES) {
    for (const dep of req) {
      n++;
      const r = driver.declare('wire', { id: `build-surface.wire.${n}.${dep}--${id}`, from_hook_id: `${dep}.export`, to_hook_id: `${id}.import`, uuid: `nexus-loom-map-build-surface-wire-${n}-v1-0000-2026-0929-001`, external: !own.has(dep) });
      (r.ok ? results.wires : results.failures).push({ from: dep, to: id, r });
    }
  }
  return results;
}

module.exports = { mapBuildSurface, FILES, CONSUMERS };
