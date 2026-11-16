# 0.60.548: every pipeline a .pipeline executable, enforced

James, 2026-11-15: "the pipelines needs to be explicit in cos ui. the canvas is for the pipelines to be visual". He was asked where (a
Pipelines page in the sidebar, or inside Automation) and in what form (a step table, the node files, or both). His answer was: "just make
every pipeline a .pipeline executable. enforce it." Then, mid-build: "just get them working. what is the status?"

The reading (the coder's, from his words): a pipeline is explicit when it is a .pipeline file on disk and that file runs as it is.
Whatever is not an executable .pipeline is said and refused, and never shown as if it worked. The canvas stays the visual view of the same
files. No new page.

## What changed (PC12 slice e, docs/2026-11-08-pipeline-canvas-phasemap.spec)
- **The verdict, in Emerge.** `cos/pipeline/executable.eg` takes every .pipeline file in Nexus (COS's shipped folder, COS's nodes
  folder with each system's fetched copy, and the engine's own folder). COS's door reads each file, types it and runs it through the
  engine's validator; Emerge has no YAML reader yet (CIE14). The verdict says, for each pipeline, whether it is executable and why not:
  unreadable, not a .pipeline, the validator's problems (ids, step types, depends_on, cycles, gates), or archived. Where COS's copy and
  its source file differ, it says so (drift). One broken file makes the pipeline not executable (his "enforce it").
- **What is no .pipeline yet is said.** PC12's census of 2026-11-13 named seven sequences Nexus runs that are not pipelines: RAID's
  execution sequence, the build loop, chains, the intent flow, the chunk build's agent switching, a repo's replayable procedures and the
  phase build's ladder. They are listed in `cos/pipeline/registry.json` (`pipelineSources.unfiled`) and shown as not executable, until
  each owner serves one (PC12 slices b and c).
- **A .pipeline runs as the file.** `POST /api/cos/pipeline/exec { file }` and `cos pipeline-exec <file.pipeline>` work like this:
  - The verdict comes first. A file that isn't executable is refused (409) with its reasons. An agent is refused (403), and so is a path
    outside Nexus and COS's data.
  - Then the file becomes the engine's copy (imported, or the copy updated from the file, keeping its id) and runs.
- **Enforced at the engine's door.** `POST /api/cos/automation/pipelines/:id/run` is refused (409) with the reasons when that pipeline's
  verdict is not executable.
- **Seen.**
  - `GET /api/cos/pipeline/executable` (`?name=` asks whether one pipeline may run, `?file=` checks one file without running it) and
    `cos pipeline-check` give the census.
  - COS's Automation › Pipelines says "N of M pipelines are executable .pipeline files" and marks each pipeline ✓ or ✕ with its file(s).
  - The open pipeline shows why it isn't executable, and ▶ Run is not offered.
  - Broken files and sequences with no .pipeline yet are listed under "Not executable, not in the engine".

## Proof
- `eg test cos/pipeline/test/executable.test.eg`: 6/6, on its first run.
- `tests/modules/test-cos-pipeline.test.js` CP-21 checks:
  - every .pipeline shipped in the repo is executable (the gate: a broken one fails the test, naming the file);
  - a broken file and an unreadable file are named with their reasons;
  - exec refuses the broken file (409), an agent (403) and a path outside (403);
  - a good file runs as itself, and runs again as changed on disk, with the same id;
  - a run by id is refused (409) when its source file is broken;
  - the console's `pipeline-check` works, and the routes and command rows are declared.
- The suite is 21/22. CP-13 (a framework's macro step, and the words of Clear Glass's error) fails, and it fails the same way on the
  unchanged base (20/21 at 73072a393). It was failing before this change.
- `tests/modules/test-cos-hub.test.js` HB-13 drives the tab in Clear Glass. It is written but has **not run green**: on this PC, Clear
  Glass's Electron host (42.11.6) says ready and then exits 0 as soon as it opens a window. That happens from every shell, with the tool
  sandbox off, and in the main checkout too, so HB-04 and HB-07 to HB-12 fail here the same way. Not caused by this change; not fixed here.

## Not done (said)
- When COS's copy is edited on the canvas and the source file is not, the two now differ. That is shown, not resolved. Exec runs the file,
  so it overwrites the engine's copy; the old copy stays in Versionium. Writing back through the owner's route is PC12 slice d.
- Built in a worktree of `D:\Backups\Downloads\nexus-0.60.356\nexus` (branch `pc12e-executable-pipelines`). It is not merged into the
  branch COS runs.
