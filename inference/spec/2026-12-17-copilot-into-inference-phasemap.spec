// inference/spec/2026-12-17-copilot-into-inference-phasemap.spec — copilot decomposed: each of its features one component of inference.
// James Brooks, 2026-12-17, after copilot died on every ask for weeks (its heap capped at 320 MB, 313 MB used at boot; raised to 1024 MB through
// COS's caps route the same day): "it does that everytime i ask it something" · "has for weeks. it was moved. i want it decomposed and migrated
// a somponents for inference, features". Earlier: "copilot should migrate into inference without a port" · "copilot.eg module" · "it should
// integrate automatically" · "a core is a bundle of its components, each component a bundle of its primitives, pritimves a bundle of its
// funcations." · "no js at all" · "never name a primitive" (AXIOMS §16.8) · "DO NOT FRAGMENT MY SYSTEM" (§5.19).
//
// What is there (measured 2026-12-17): inference/copilot is a core (copilot.eg) with working/ (chat, cli, plan, prompt, request, tool) and 46
// JavaScript files, 13,793 lines, serving 37 routes on :3750 (server.js 3,062 lines). No file has its Emerge conversion yet (0 .js.eg).
//
// The rule for every phase:
//   - the component is a folder of inference named as the copilot file it comes from (his names; no new name): inference/<feature>/<feature>.eg,
//     its primitives the files beside it (a folder's files are one component: emerge/lang/native/emerge.eg parts.whole);
//   - converted from its JavaScript by emerge/emerge/lang/cie/from_js.eg, then made to pass its own test; a primitive the converter cannot
//     carry is said, and closed in Emerge (§17.13), never kept as JavaScript;
//   - reached only through inference's drawbridge hooks (its in hooks; COS's hook route; RAID approves), never a port;
//   - the JavaScript file is removed only when the component passes and every caller asks the hook (moves and removals by the refactor tool);
//   - one phase at a time, each logged; inference.eg keeps it in the core (off apart).
//
// Phases, the ask path first (what breaks his asks today), then what copilot knows, then what it watches:
//   CD1  lifeline            lifeline.js, lib/lifeline-contracts.js, lib/reword.js — asking a model; already asks inference's ask/job hooks
//        depends_on: [CF1]   (2026-12-17); becomes the ask itself, no second path to a model
//   CD2  tool-runtime        tool-runtime.js, lib/workset.js, lib/capabilities.js, registry-components.js — the tool loop
//        depends_on: [CD1]
//   CD3  intents             intents.js, lib/intent-learning.js, lib/grammar-router.js, lib/autonomy-router.js — what is asked for
//        depends_on: [CD1]
//   CD4  self-model          lib/self-model.js, lib/nexus-awareness.js, lib/copilot-context.js, lib/descriptor-projector.js, system-status.js,
//        depends_on: [CD3]   capability-extend.js — what copilot knows of itself and of Nexus
//   CD5  person-model        lib/person-model/index.js, lib/person-model/lattice.js, lib/user-model.js, routes/person-model.js — what it
//        depends_on: [CD3]   knows of him (the brain holds it: inference/brain)
//   CD6  intuition           intuition.js, adversarial.js, analysis.js, axiom-manager.js, adaptive-fulfillment.js — judging an answer
//        depends_on: [CD1]
//   CD7  diagnostics         diagnostics.js, diagnostic-sweep.js, recursive-diagnose.js, repair-on-prompt.js, movement-map.js, optimizer.js,
//        depends_on: [CD2]   lib/expectation-watcher.js — what it watches and repairs
//   CD8  module-builder      module-builder.js, assist-loop.js — building
//        depends_on: [CD2]
//   CD9  activity-recall     lib/activity-recall.js, lib/nexus-ask.js, routes/opportunity.js — what it has done, asked in plain words
//        depends_on: [CD3]
//   CD10 chat                chat/server.js, cli.js — talking to it; joins working/chat.eg and working/cli.eg (already Emerge)
//        depends_on: [CD1, CD3]
//   CD11 server              server.js, config.js, lib/inject-config.js, schemas/index.js, event-taxonomy.js, stream-digest.js — what is
//        depends_on: [CD1, CD2, CD3, CD4, CD5, CD6, CD7, CD8, CD9, CD10]   left of the :3750 server after CD1–CD10: its routes become hooks,
//                            its settings inference's, and the process copilot ends (his: "without a port")
//
// DECIDED 2026-12-17 (asked whether CD5, what copilot knows of him, joins inference/brain or stands as its own component), James Brooks:
// "In the brain". CD5's person-model, user-model and their routes become components of inference/brain, not a folder of their own; the brain
// holds what is known of him (his earlier: "the brain is what holds this. he needs to use it always.").
//
// ADDENDUM 2026-12-17 — decomposed as he said, all of it at once (James Brooks: "or you decompose it like i said..." · "copilot. decompose
// it"; his rule: "a core is a bundle of its components, each component a bundle of its primitives, pritimves a bundle of its funcations").
// Each phase's folder is the component; each copilot file in it is one primitive, its own name kept (index.js takes its folder's name);
// its functions are the file's. Every file converted by emerge/emerge/lang/cie/from_js.eg; what the converter refused is marked REFUSED in
// the file and listed in inference/copilot-decomposed.txt, each closed in its phase. The JavaScript stays and runs until its primitive passes.
// The new folders are apart in inference.eg until their phase passes (a folder in the core is built into it).
//   inference/lifeline/        lifeline, lifeline-contracts, reword
//   inference/tool-runtime/    tool-runtime, workset, capabilities, registry-components
//   inference/intents/         intents, intent-learning, grammar-router, autonomy-router
//   inference/self-model/      self-model, nexus-awareness, copilot-context, descriptor-projector, system-status, capability-extend
//   inference/brain/person-model/  person-model (person-model/index.js), lattice, user-model, routes (routes/person-model.js)
//   inference/intuition/       intuition, adversarial, analysis, axiom-manager, adaptive-fulfillment
//   inference/diagnostics/     diagnostics, diagnostic-sweep, recursive-diagnose, repair-on-prompt, movement-map, optimizer, expectation-watcher
//   inference/module-builder/  module-builder, assist-loop
//   inference/activity-recall/ activity-recall, nexus-ask, opportunity
//   inference/chat/            server (chat/server.js), cli
//   inference/copilot/server/  server, config, inject-config, schemas (schemas/index.js), event-taxonomy, stream-digest (apart in copilot.eg)
//
// ADDENDUM 2026-12-17 — every ask of copilot goes to inference, not only the chat's (James Brooks: "each repo is supposed to have repo agent" ·
// "they all used to have one"). Found: 240 of 240 repos have their agent, and none could answer: the tool loop (server.js), the analysis and the
// council of RAID still posted to :3749, which is deleted. The way lifeline asks (inference's drawbridge, its ask and job hooks) is now one pair
// of functions, lifeline.askInference and lifeline.jobOfInference, and all of copilot uses it. A refusal is said in inference's own words.
//
// ADDENDUM 2026-12-17 — copilot retired (James Brooks: "break down copilot. retire it"). In this order, each step leaving everything else working:
//   CR1  inference no longer holds copilot's core: "copilot" is apart in inference.eg. Found: two programs (inference's, and cos.exe run beside it,
//        which holds inference and so copilot) each wrote the entry copilot.20, and inference could not start again (6 tries, COS's circuit open).
//   CR2  what others ask of :3750 is moved to who does that job, each caller with it: asking a model, a repo agent's prompt, its route, its tools.
//   CR3  the code others load from inference/copilot/ moves to its component's folder (CD1-CD11), each caller's path with it.
//   CR4  COS stops starting copilot; then inference/copilot/ is archived, never deleted.
//   CR5  his, 2026-12-17: "the data goes to the brain". Everything copilot kept (the chats, each request's working memory, what the tools were told, the
//        working sets, its logs) is in inference/brain/data, and whatever still writes as "copilot" writes there (lib/system-registry.js says where).
//   BUILT 2026-12-17: CR1-CR5. Each file went to the component CD1-CD11 named for it; its server, port and process are archived in
//        _archive/retired-2026-12-17/copilot. Asked through inference/tool-runtime (serve, ask): in the asker's own thread, so no tool holds a page.
