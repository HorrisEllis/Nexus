# 0.60.710 — 2026-12-04 — the pipeline forms from data on disk; a compartment per request; the refactor tool; the canvas in pages
James, 2026-12-04: "all files, context and etc. collected before the pipeline forms. not api calls unless its using a capabiliy thats not stored
in data." · "exacly. axioms are law. do not deviate from them. then get the pipeline working" · asked where RAID's compartment lives: "Yes per
request/contract. Upload from copilot or conversation" · on the mental models: "A database for a three layer memory for the agent. The gates are a
work area." · "no running a build is not a person act. this is an automous system" · on RAID: "yes raid is the reasoning engine. it all routes
through it. raid uses it for every request. reasoning. automation. scheduling. copilot is above is as the copilot of the orchastrator." · on the
refactor tool: "tool. since thats resuable" · "also it was green. should not have been" · on the canvas: "can you decompose the ui into pages?"

### Added (Emerge)
- `cos/pipeline/phase.eg`: one phase read from its map file (does, proof, files, depends_on, status), and each id found in its map. Data,
  never a route: before, COS asked Idearium's GET /api/phases/one, and with Idearium asleep no pipeline could form.
- `cos/pipeline/gather.eg`: the compartment. The phase, its files and the phases it waits on are copied in read-only, each with its source and
  sha256 (`context/index`). A dependency is met by its map's status or its last ledger event. `for_request`: each request's own folder is its
  compartment (L1, his "per request/contract").
- `idearium/refactor/` (RF1/RF2): the refactor tool in Emerge (path, move, refs, rewrite, walk, plan, apply, unused). The plan file is the gate,
  before-texts and a ledger are kept, a failed test undoes the apply, and its exit code is its verdict. A plan with lines left over is red.

### Changed
- `cos/pipeline/plan.eg`: no context or workarea step. Each gate's slice is put into its own step as the pipeline forms (`W.prepare`), and
  the DAG step says what it waits on.
- `cos/pipeline/cli.eg`: `plan-phase` gathers and refuses to form on an unmet dependency or a gap. `request` gathers the request's compartment.
- `cos/pipeline/index.js` `planPhase`: plans from the map on disk (Emerge), not from Idearium's route.
- `cos/manager/server.js`: an agent may run a build or a request (his "this is an automous system"). Who asked stays on the request.
- `cos/automation/scripts.js`, `steps.js`: the script step runs `.eg` programs, with the Nexus root as the cwd.
- `cos/ui/automation/index.html`: decomposed into 18 pages (`cos/ui/automation/pages/`). The runs page keeps its scroll. The node menu is
  back to its frozen version.

### Verified
- The pipeline module's Emerge tests: 13 files, none failing (runmap updated to the new shape; gather 5/5, a new test for the per-request
  compartment). Refactor: move.test.eg 10/10.
- Live, after the COS reload: CA11 (docs/2026-11-02-cos-the-application-phasemap.spec) formed from disk and ran. Its request's compartment
  held 10 copies, the DAG step passed, and the build step was refused by Idearium (404, "no phase CA11_the_supervisor_in_emerge" in that map,
  though the map on disk has it). Idearium then stopped answering. Open: why Idearium's phase view misses CA11.

### Open
- Uploads from Copilot or the conversation into a request's compartment; the mental models as a database (the agent's three-layer memory).
- A step's Open brings up the node screen with its runs and tries (his "yes", 2026-12-04).
- RAID move 1 (cortex/core/raid → raid/reasoning): its plan and apply are pipelines on the canvas.

### Also in this release (another session's slice, uncommitted at the time; its own row in docs/BENCHMARKS.md)
- CA9 b first piece: the answer watch inside pulse (his "can we rebuilt it in eg? so its adaptive/" · "Inside pulse"). `emerge/kinds/pulse.eg`
  (answered, late, system_of), `emerge/kinds/test.eg` (a test box gets kind code), `emerge/kinds/tests/pulse.eg`: pulse 5/5, service 14/14.
- Everything else uncommitted on 2026-12-04, on his "what ever is uncommited. make a changelog though": the changes to tracked files (325
  modified, 217 deleted), maps edited by other sessions, the spec-compiler-in-emerge map, and the new files outside any data folder (about 550,
  456 of them in _archive/clearup). Not committed: the root data/, intelligence/data/lattice-sweep.json (his rule), and about 85,800 new files
  that are runtime stores in the systems' data folders (ollama/data/blobs, versionium/data/file-blobs, intelligence/data/nodes, COS's runs).

### Moved: RAID, the one system (his, 2026-12-04: "it was mnigrated right. get it all moved. raid. idearium all of it." · "move it now. not the pipeline. you" · "consolidating right? all three?" · "raid is basically the brain right?")
- By the refactor tool (idearium/refactor, plan RAID2 in data/refactor/RAID2): `cortex/core/raid` → `raid/reasoning`, `cos/automation` →
  `raid/automation`, `cos/pipeline` → `raid/pipeline`. 135 files' references rewritten by the tool; 143 lines it left were read by the coder.
  Fixed by hand where the tool cannot see a path: parent paths written as joined segments (`'..', '..', '..'` in contract-intake, contract-template,
  front-door, contract-adapters, contract-gates; `'cortex', 'core', 'raid'`, `'cos', 'pipeline'`, `'cos', 'automation'` in cortex/boot.js,
  cos/build, cos/manager/server.js, a script and a test). RAID's data stays in cortex/data/raid and cortex/data/contracts/v2 for now (routing.js,
  contract-v2-door.js point there), to move to RAID's own folder next.
- Verified after the move: the pipeline's Emerge tests (13 files, none failing), raid/reasoning/test/resolve 2/2, RAID routing 4/4, input 8/8,
  contract door 4/4, router 10/10, approve-tool 9/9, port 4/4, cos-automation-home 3/3.
- Not yet: Idearium (idearium → raid/idearium, planned as RAID3: 377 edits, 3788 lines left, 152 path joins outside it). RAID announces itself
  by its pulse (his: "systems announce themselves"); COS does not find it by its folder. COS needs a reload to load the moved code (it still
  holds the old paths).
- His next, recorded: "i want egx.exe its own compartment so then we can use as a pipeline from emerge to egx. like steps. like idea into copilot
  or idearium, then into specces, then phases, e" (cut off).
