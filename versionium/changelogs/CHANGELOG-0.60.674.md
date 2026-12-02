# 0.60.674: adaptive .eg files, in his own format

James Brooks, 2026-12-02: "can we have .eg files adaptive? like emerge reads the file by the kind and executes in relation to. like if its a
program it will run like an exe?" · "like imagine its similar to a yaml file. like its multidimential. each box can be another layer." · "i want
to replace yaml?" · "boxes, with defined boundaries with ids and uuids. to make them machine readable." · "what if adapt to its usage. like if
it was run though emerge but requested something like through cli or through its meta layer, could dynamically change the kind and adapt..."
· "okay. lets get it built. it needs to stay soverein though."

**Added (all Emerge, inside emerge/: sovereign, his A_D6)**
- `emerge/emerge/kinds/box.eg`: his format. `box <name> : <kind> id "…" uuid "…" adapts [...] { … }`; the braces are the boundary; fields
  take explicit values only (a bare `no` is refused, never read as false the way YAML does); boxes hold boxes; a program's body is kept
  verbatim; one canonical form written back (parse, write, parse gives the same boxes). Every refusal names its line.
- `emerge/emerge/kinds/kinds.eg`: the kind registry, itself in his format: program, test, node, and the opener's settings.
- `emerge/emerge/kinds/open.eg`: `open <file> [--as kind] [--id box]`. A program box is compiled by emerge.exe once, named by the hash of
  its code and of the compiler, cached, and run like an exe; a test reports pass or fail; node gives the box's data as JSON. A box adapts to
  a kind on request only when it says it does (`adapts [...]`); node always (reading never runs). Runs interpreted and compiled natively.
- Native Windows: `rt_win.eg` makes folders (mkdir, stat). emerge.exe rebuilt at its fixed point (sha256 c7aaae64…).
- Specs: `emerge/emerge/spec/emerge.adaptive.spec` (AD0, AD1 built; AD2–AD8 mapped) and `emerge/emerge/spec/emerge.git.spec` (pinned).
- `tests/modules/test-emerge-adaptive.test.js`: 23 pass natively and interpreted; 3 interpreted cases skipped on Windows (below).

**Fixed**
- `lib/phase-dag.js`: a decision's status was read from a fixed 12-line window, so a short decision took its neighbour's "DECIDED" (21
  open decisions across docs/ read as decided; 4 phases were ready that wait on them). Each decision is now read by itself.

**Open**
- emerge.exe itself does not dispatch by kind yet; the opener is its own program (open.eg). Next: AD2 boxes as layers with their gates.
- Only trusted files should run (AD4, the coder's proposal for him to confirm): today a program box runs because his own file asks.
- The interpreter's proc_wait reads Linux's /proc, so interpreted on Windows a program box cannot be waited on (it predates this).
- The extension for node files of any kind, media included (A_D8), is his to pick.
