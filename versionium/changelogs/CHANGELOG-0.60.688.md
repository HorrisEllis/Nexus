# 0.60.688 — 2026-12-04 — the atlas is an adaptive .eg file: the README rendered from it, a link for every reference, a ledger of every release
James: "one full atlas. if you seperate it at all it should be per system. and a ledger of changelogs. this need to be a readme for the project.
which is why it has links for each reference to make it easy to browse the repo. also. like look in idearium we have an atlas tool also. then push
and commit. eventually all of nexus could be .eg files since it is adaptive." · "also not a md. needs to be an adaptive .eg file. i mean look at my
quotes, proof. a ton of things this needs to be." · "just do it. fuck the file. this is what the atlas is supposed to be for, maps of navigating nexys"

### Found
- The atlas tool (scripts/generate-atlases.js) copied the Nexus atlas into README.md with its references in code style: no links on GitHub, and
  1.16 MB, past the 512 KiB GitHub shows.
- Emerge on Windows could not start a program named by a relative path with "/" (CreateProcessA).

### Built (AD13, emerge/emerge/spec/emerge.adaptive.spec)
- docs/atlases/nexus.atlas.eg: THE atlas, in his box format. A section box per part (how to read it, his words and intentions, what Nexus is, can
  do, cannot do yet, is going to do, how a request moves, how it knows itself, its law, the file structure, his work and the proof); a systems
  box with one system box each; a ledger box of every changelog.
- emerge/kinds/atlas.kind.eg: opened as atlas, renders README.md (a link for every reference that is a file or folder of the repo; each system
  linked to its atlas, spec and folder; 882 releases newest first, each linked; the generated inventory left to the whole atlas, linked) and
  docs/atlases/nexus-atlas.md (code style for Idearium's page, the inventory carried over). Kinds atlas, section, systems, system, ledger
  registered in emerge/kinds/kinds.eg.
- emerge/emerge/lang/native/rt_win.eg: the program's path given Windows' separator; emerge.exe rebuilt, stage 3 = stage 4.
- Removed: lib/atlas-generate.js syncReadme (JS); scripts/generate-atlases.js says where the README comes from.

### Tested
- test-emerge-adaptive 29/29 (ADA-01..04 the atlas kind; ADK-01..02; ADN-01..12), 3 skipped as before.
- test-readme-atlas 1/1; test-readme-generate RG-02 passes; RG-01 fails on "fifteen systems" (lib/nexus-self/systems.js lists 17 at the last
  commit too): seen, not this release's.

### Open Loops
1. Each system's atlas as its own .eg, the same way (his "per system").
2. His quotes and the proof as boxes of their own (today linked: docs/JAMES-BROOKS.md, PROOF-OF-COMPETENCY.md, FRAMEWORK-THREADS.md).
3. The generated inventory written by Emerge (lib/readme-generate.js is still JS).
