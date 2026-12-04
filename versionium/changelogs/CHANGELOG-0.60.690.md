# 0.60.690 — 2026-12-04 — kinds as plain .eg files, the core in its own folder, and no two files can declare one kind
James: "no. schema.kind.eg <name>.kind.eg of .kind node file. like looking glass uses. like i want the file extensions to be as simple as possible.
but using .eg and we could use a wrapper or have the extention adaptive also" · (choosing the second reading) "i want the second. i worry about
overlap though but i like clean and well organized. like if two file names overlap. could they exist with resolution? like if they had diffent
kinds but exist in the same folder? im just thinking about downstream." · "without resolution i mena"

### The call (his)
Two readings were put side by side: keep a double extension (<kind>.kind.eg), or plain .eg as Looking Glass does it (lg/core/scene.eg: the
folder carries the meaning, the file's first box says what it is). He chose the second.

### Built (AD14 expanded, emerge/emerge/spec/emerge.adaptive.spec)
- emerge/kinds/core/: box.eg, handler.eg, open.eg, settings.eg (was kinds.eg), template.eg (was kind.template.eg). The core is apart from the kinds.
- emerge/kinds/<kind>.eg: atlas, ledger, program, section, system, systems, test; emerge/kinds/schema.eg (was kind.schema.eg), read by the core
  by name and never taken for a kind.
- Overlap, his question: a folder cannot hold two files of one name, so the only overlap left is two files declaring one kind (before this, the
  last one listed silently won). Now a kind's name is its file's name: program.eg declares box program. A file declaring another kind is
  skipped, saying "it declares kind X, but a kind's name is its file's name (X.eg)". Across folders, a box is known by its id and uuid, not its
  file name.
- Every handler's use is "./core/handler.eg"; the build key hashes core/handler.eg and core/box.eg.

### Tested
- test-emerge-adaptive 33/33 (3 skipped as before, the interpreter's proc_wait on Windows). New: ADD-04, hello.eg declaring greet is skipped and
  said; greet.eg still answers. README.md rendered: only its header line (the kind's new path) and the 0.60.689 row differ.
- test-readme-atlas 1/1; test-readme-generate RG-02 passes, RG-01 fails as before ("fifteen systems", 17 today).

### Not changed
- emerge.exe and lang/native/box_text.eg (the box parser carried inside the compiler) are as they were: box.eg moved, its code did not; the
  carried copy's first comment line still names emerge/kinds/box.eg. It is regenerated with the next compiler rebuild.

### Open Loops
1. A wrapper or an adaptive extension (his "we could use a wrapper or have the extention adaptive also"): not built; the first box already says
   the kind.
2. The same for every layer: Pillar's components and primitives, specs, macros.
