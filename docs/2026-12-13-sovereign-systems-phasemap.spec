// docs/2026-12-13-sovereign-systems-phasemap.spec — each system sovereign: COS on RAID, RAID through each system's core, gates become
// relational fields. MAP ONLY: nothing here is built yet. Phases one at a time, each proved before the next (RULE F, his).
// James Brooks, 2026-12-13: "okay. can we work on the architecture? like i want each system soverien" · "look at the recent phases" ·
// "i want cos to connect to raid as an event bus. raid to connect through each systems core. the same one emerge builds. then each projects."
// · "orchastrator needs to be deleted. intelligence isn't a system anymore. loom needs to go. guardian needs to be used as an engine in
// inference. cos is the superviser that connects to raid." · "each event gate becomes a relational field."
// Built on (read 2026-12-13): docs/architecture-spec/architecture-spec.spec ADDENDUM 2026-12-12 (the shape: service, RAID core and bus,
// Cortex above, COS = Nexus and supervisor; the order sovereign → separated → known; the noise baseline 2,013 crossings; 21 open gaps) and
// ADDENDUM 2026-12-10 part 3 ("we stop using gates. we use relational fields"); raid/core/field.eg (RAID's core is WARP 2's field: modules
// hook in by their word, every ask a crossing in its ledger, judged by CRF-CIE-EG); Nexus/CLAUDE.md Sovereignty (2026-12-09, "stop using a
// server and start calling through each systems core"); docs/2026-09-13-track-b-sovereignty-phasemap.spec (§5.9; its MCO16/MCO17 retracted
// because orchestrator.js was the one cross-system authority, which this map deletes).

The shape (his words, the layers):
  COS        the supervisor. It connects to RAID, and only to RAID: RAID is its event bus. It starts, stops and moves systems; it asks nothing
             of a system directly.
  RAID       the event bus and core (raid/core/field.eg). It connects to each system through that system's core, and to nothing else.
  core       <system>/<system>.eg, built by emerge.exe (the same compiler that builds everything): at once the system's runtime (what runs),
             its drawbridge (CRF-CIE-EG) and its hook into RAID's field. No Node entry beside it, no port.
  projects   then each project (Looking Glass, Emergence, Glass-Engine, Emerge, ...) the same way: its core exe, hooked into RAID.
  gates      every event gate becomes a relational field: a relation in RAID's field between the two nodes it stood between.
  removed    orchestrator (deleted), loom (deleted), intelligence (no longer a system), guardian (an engine inside inference).

Phases (the coder's order, his to change):
  SV0  the noise, measured in Emerge: a counter (an .eg tool) that lists every crossing from one system's folder into another, by pair,
       and every gate. Its first run must give the 2,013 of 2026-12-12 (or say why not). Every later phase is checked against it (§11.5).
  SV1  COS on RAID: COS's supervisor asks systems only through RAID's field (hook_in, ask, the ledger), never a port, a require or a
       process call into another system. Today COS starts each system from its Node entry and speaks to it over its port.
  SV2  one system through its core, end to end: its <system>.eg built by emerge.exe is what COS starts (through RAID) and what RAID asks;
       its Node entry deleted. First: versionium (30 crossings out; versionium.exe already answers `exe ask <hook> <ask>`, no ports,
       2026-12-09). Then each system, fewest crossings first.
  SV3  the removals, each only after its callers are moved or retired (git keeps the history):
       a orchestrator: 47 test files, lib (16), scripts, cortex/self-heal, loom/maps, raid/reasoning, raid/copilot, lib/ui/brainos;
          orchestrator/cos-ui-door.js serves COS UI (moves to COS or RAID first).
       b loom: its scanners' findings go into the gap field with their types; lib/agent-tools, lib/loom-map.js, lib/atlas-generate.js,
          lib/nexus-self/systems.js and 52 test files call it.
       c intelligence: no longer a system; its parts become RAID modules (2026-12-12: "intelligence becomes a module of raid").
       d guardian: an engine inside inference (2026-12-12: "until we replace it with the clearglasss native features"); no core of its own.
  SV4  gates into relational fields: each event gate, one at a time, becomes the relation it stood for in RAID's field; deterministic from
       the constraints first (2026-12-10). Found 2026-12-13 by name: lib/seam/gates.js, lib/gate-walker.js, lib/gate-context.js,
       lib/step-gate.js, lib/phase-deps-gate.js, lib/sigma-gate.js, lib/agent-confidence-gate.js, lib/economy/gate.js, lib/warp/core/Gate.js,
       lib/siso/Gate.js (and copies in cos/siso, emerge/emerge/siso), cos/host/gates/* (7), clear-glass/src/gates, clear-glass/seam/
       watchdog-gates.js, raid/reasoning/context-gate.js, guardian/lib/gate-trail.js, intelligence/rfr2/version-gate.
  SV5  each project the same way: its core exe hooked into RAID; COS supervises it through RAID, wherever its folder is.

Open (his):
  1. "event gate": every gate above, or only the ones events pass through (seam, the gate walker, cos/host/gates)?
  2. "then each projects": the projects outside Nexus (Looking Glass, Emergence, ...) hooked into RAID too, as SV5 reads it?
  3. intelligence's parts: all into RAID as modules, or some into Cortex (its memory side)?
  4. Where to begin: SV0 (the counter) first, or SV2 (versionium end to end) first?

// ── 2026-12-13 (b) — start with what is between the systems; intelligence a module of RAID (his) ──
// James Brooks, 2026-12-13: "just start with inbetween each system. look at the phases for making intelligence a module for raid."
// Open 1 ANSWERED: the gates between the systems first (not every gate inside one).

The between, measured 2026-12-13 (lib/system-boundary.js census, requires only; an .eg `use` is not counted, a route call is not):
  184 system to system, 255 lib up into a system, 790 systems into lib. The system-to-system pairs, most first: raid→cortex 19,
  cortex→raid 13, raid→emerge 11, orchestrator→cortex 10, raid→intelligence 10, raid→cos 9, clear-glass→cos 8, cos→emerge 8,
  guardian→intelligence 8, intelligence→cortex 7, orchestrator→raid 7, raid→loom 7, clear-glass→emerge 6, cos→raid 6, intelligence→emerge 5,
  versionium→cortex 5, then 26 pairs of 4 or fewer. (On 2026-11-13 the same census gave 150 system to system.)
  Each of these becomes, in turn, a relation in RAID's field: the asking system asks RAID by the other's hook (field.eg hook_in, the
  crossing in the ledger), never a require into its folder. Into emerge: Emerge is the language every system is written in, not a system
  to ask (open 5).

The phases for intelligence as a module of RAID, found (none is a phase of its own yet):
  - raid/core/systems.eg (2026-12-09, his: "i feel like the intelligence system should be a module of raid") already lists "intelligence"
    among RAID's modules, so make_cores gives it no core; its folder is still intelligence/ at the top (648 files).
  - architecture-spec ADDENDUM 2026-12-12: "intelligence becomes a module of raid"; today: "intelligence isn't a system anymore".
  - intelligence/phases/ (its own 30-odd maps, 2026-08 to 2026-11, e.g. 2026-11-05-sovereignty SV5, 2026-11-26-raid-queue-and-signal-field
    RQ3-RQ7) and intelligence/spec/2026-11-05-intelligence-data-pipeline-phasemap.spec: they build inside intelligence; none moves it.
  - Not in systems.eg: inference (named a system 2026-12-12, guardian its engine). Filed here as missing (open 6).
  What reaches into intelligence/ by require, 2026-12-13: 70 files (tests 32, lib 17, raid 8, guardian 6, orchestrator 4, versionium 1,
  diagnostic 1, architect 1); 350 files name the path at all (specs, docs, data). Out of it: cortex 7, emerge 5.

  IM1 intelligence moves under RAID: intelligence/ → raid/intelligence/, one move, every require and path to it changed with it (the 70,
      then the 350 names); raid→intelligence (10) stops being a crossing. Proof: the census's raid→intelligence pair gone, its tests passing.
  IM2 the systems that reached into it ask RAID instead: guardian (8, and guardian goes into inference as its engine), diagnostic (4),
      versionium (3); orchestrator (4) and architect (2) are not moved, they go with SV3.
  IM3 what intelligence reached for: cortex (7) through RAID's field (cortex hooked in), not a require.
  IM4 its hooks join RAID's core: raid.eg's word names intelligence's hooks; its interaction-contract.json and registry-components.js fold
      into RAID's (one contract, one registry).

Open (his), added:
  5. Requires into emerge/ (the language): allowed like lib, or asked through RAID too?
  6. inference is not in raid/core/systems.eg: add it as a system (with guardian its engine)?
