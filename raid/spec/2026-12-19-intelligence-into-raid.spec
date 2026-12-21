// raid/spec/2026-12-19-intelligence-into-raid.spec — Intelligence moved inside RAID as a module (raid/intelligence), reasoned with his Innovation
// Toolkit, its gaps read through his lenses (raid/pipeline/lenses). Spec first; nothing moved before this was written.
// James Brooks, 2026-12-19: "or what about moving intelligence as a raid module. never runs" · "diagnostic system maybe?" · "move intelligence into
// raid. use my framework and gaps into lense".
//
// MEASURED BEFORE (2026-12-19)
//   intelligence/: 322 code files, 653 tracked, 14,394 untracked data files (intelligence/data), its own intelligence.database, port 3753 in
//   cos/nexus.config.json. Its own service never starts. What runs is its fan-in listener (intelligence/lattice/fanin-listener.js), loaded by
//   lib/ledger-fanin/boot.js, started by COS's manager (cos/manager/duties.js): it wrote intelligence/data/lattice-sweep.json at 16:07 today;
//   intelligence/data/baseline-events.ndjson is 160 MB and was written at 16:13. Diagnostic loads the same baseline code but was not running.
//   Paths in: 77 lines in about 36 files outside it (lib, inference, guardian, diagnostic, cortex) name its folder; the rest of its 241
//   mentions are its name as a system (routes, ports, labels), which do not change. Paths out: 128 lines in it reach outside or across it.
//   The way a system moves inside another already exists: lib/system-registry.js MOVED (idearium -> raid/pipeline/idearium).
//
// HIS FRAMEWORK
//   priming (end state): Intelligence is a module of RAID (raid/intelligence), a core nested in RAID's (CA14: every layer nested, the database the
//     map); everything that used it works as before; its data is in its own folder there, and nothing writes the old place again.
//     invariants: its name as a system stays (port 3753, routes /api/intelligence, labels); nothing of its data is lost; COS keeps running.
//   gap: no line in Nexus knows raid/intelligence; 77 lines in, 128 out, and the registry, point at intelligence/.
//   constraints to bedrock: a relative path means a place only from where its file sits (../lib from intelligence/ is Nexus's lib; from
//     intelligence/causal/ it is intelligence's own lib), so no path is swapped as text: each is worked out against the old tree, the target
//     moved if it was inside intelligence, and written again from the file's new place. Windows will not move a folder with a file open in it.
//   reframe (an unrelated system): a house move with mail forwarding: the post office's forwarding is MOVED in the registry; but forwarding
//     is not enough for letters addressed by hand, so every hand-written address (each relative path) is written again; nothing is left
//     "forwarded" for ever.
//   leverage: the registry's MOVED entry plus one rewrite that resolves every path from where it sits; one move, one check.
//   hostile: COS's fan-in writes lattice-sweep.json; if any path still names intelligence/, it makes a fresh intelligence/data in the old
//     place and nobody notices. So the proof is that after the move the old folder does not come back, and the new sweep file moves on.
//
// THE GAPS THROUGH THE LENSES
//   negative-space (what is absent): no owner says Intelligence is RAID's; no system says it runs Intelligence, yet COS does (its listener).
//   shadow-space (what casts reach): one line (lib/ledger-fanin/boot.js) carries the only thing of Intelligence that runs; 36 files name it.
//   inverse-thinking: instead of moving Intelligence to its users, RAID holds it and its users ask RAID's place: the registry answers where.
//   interstitial-space (between): the 160 MB baseline-events.ndjson sits between Intelligence and the baseline code in lib; it keeps growing
//     and nothing reads it back: a region of its own, not part of this move's proof (named, left).
//   tension: "never runs" against "written today": the service is dead, its listener is alive inside COS.
//   first-principles: a folder move is correct when every path resolves to the same file it did before; that is checked by machine.
//   fractal-analysis: the same shape as idearium -> raid/pipeline/idearium and copilot -> inference/brain: a move is a registry entry and
//     rewritten paths, each time.
//   if-then: if a file is held open (the listener's sweep file), the move waits for COS's fan-in to stop: his say, it is his service.
//   gap found in the lenses themselves: lens.eg asks models on :3749, a door that is gone (models go through COS's hook on :7799); the
//     readings above were made by the coder with the lenses' own questions, not by the 3b. lens.eg's door is its own fix.
//
// THE MOVE (IR)
//   IR1 the registry: MOVED gains intelligence: 'raid/intelligence'.
//   IR2 every relative path in Nexus's code (require, use, import, path.join(__dirname, '..', ...)) that resolved into intelligence/ or out of it
//     is resolved against the old tree and written from the new place; a path that resolves to the same file needs no change and gets none.
//     docs/his-words/record.json (his words, a record) and *.retired-* files are not rewritten.
//   IR3 git mv intelligence raid/intelligence (its tracked files keep their history); its untracked data moves with it.
//   IR5 COS: its supervisor reads a declaration only from Nexus's top-level folders (cos/manager/supervisor.js readDeclarations), so
//     raid/intelligence/compartment.eg would not be read and COS would forget Intelligence (onDemand, woken by the manager's patterns page).
//     The road that exists: RAID's compartment.eg already carries Idearium's process for the same reason. It gains a box processes-1, the same
//     process (COS's reader makes a numbered box a list, runtime.processes), with its paths at raid/intelligence; Intelligence's own
//     compartment.eg and .json say raid/intelligence/ where they said intelligence/. Lens tension, named: two declarations say one process,
//     as Idearium's do; COS reading a system's nested modules would end both, and is its own change.
//   IR4 proof: every rewritten path resolves to a file that exists; node loads lib/ledger-fanin/boot.js and the listener from the new place;
//     COS's fan-in writes raid/intelligence/data/lattice-sweep.json and intelligence/ does not come back.
// PREDICTION: every path resolves; the only thing that can stop the move is a file held open by COS's running fan-in.
