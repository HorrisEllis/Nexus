spec:

  # emerge.adaptive.spec — adaptive .eg files: a file runs by its kind; a file is a tree of boxes, each its own kind and layer. Pinned.
  # James, 2026-12-02: "can we have .eg files adaptive? like emerge reads the file by the kind and executes in relation to. like if its a
  # program it will run like an exe? is that possible, maybe on our operating system." · "like imagine its similar to a yaml file. like its
  # multidimential. each box can be another layer." · "Yes, spec it pinned"
  # Mapped first (his rule): Idearium's funnel (nexus/emerge, intent spec, 2026-12-02) found no spec that owns this and stopped at "the spec
  # comes first". What Nexus already has, which this builds on: the node envelope (lib/node-export.js: envelope, uuid, type, id, intent, …;
  # say.spec reads <name>.node files), node files named by their type (.phase, .capability, .pipeline, .system), emerge.exe compiling a .eg
  # into an .exe (CIE12), EmergentGraphics' kind bundles (a kind is a bundle of nodes, registered at run time), COS's archetypes and
  # compartments, and the Ed25519 node certificates of emerge.git.spec (G_D3).
  # The idea and the calls are his. The readings, the order and the security rules are the coder's, named as such.

  meta:
    name:        emerge.adaptive
    version:     0.0.1
    author:      james-brooks
    created_at:  2026-12-02T00:00:00Z
    status:      pinned (spec only; his "spec it pinned")
    language_stack: [emerge]
    purpose: >
      A .eg file says what kind it is, and Emerge acts on that kind: a program runs like an exe, a scene opens as a window, a schema checks
      data, a spec compiles into phases, a node loads, a test runs and reports. A file is a tree of boxes, like YAML: each box declares its
      own kind and is its own layer, run by its own handler behind its own gate, and a box can hold further boxes. One file can carry a
      program, its UI, its data, its tests and its contract together.

  decisions:
    A_D1_the_kind_is_declared:
      status: DECIDED
      text: >-
        Every file and every box declares its kind; nothing is guessed from its contents (his law: "Do not guess. Assumptions create
        mistakes."). A box with no kind is refused with the reason, never run as a guess.
    A_D2_kinds_are_registered_not_hardcoded:
      status: DECIDED
      text: >-
        The kinds are a registry, the way EmergentGraphics' are (his: "no hardcoded kinds unless they earn there place"): each kind is a bundle
        (its schema, its handler, its tests) in a kinds folder, dropped in and registered. program, scene, schema, spec, node and test are
        the first kinds, not built-in special cases.
    A_D3_run_like_an_exe_through_the_cache:
      status: "PROPOSED (the coder's reading; his to confirm)"
      text: >-
        "Run like an exe" is compile once, keyed by the hash of the file and the compiler, and reuse the build until either changes: the static
        cache he asked for in EmergentGraphics ("all static aspects cache"), applied to programs. The first run compiles; later runs start at
        once.
    A_D4_only_trusted_files_run:
      status: "PROPOSED (the coder's reading; his to confirm)"
      text: >-
        The coder's rule, kept beside his idea: running a file on open is how malware spreads (double-clicked .js files are the classic case).
        A file runs directly only when signed by a key he trusts (his node certificates, Ed25519, emerge.git.spec G_D3). Anything else opens in
        its own COS compartment, where it is read and shown, never run.
    A_D5_the_box_syntax:
      status: >-
        DECIDED 2026-12-02 by James: "boxes, with defined boundaries with ids and uuids. to make them machine readable." His own format (d),
        replacing YAML, in this shape: `box <name> : <kind> id "<id>" uuid "<uuid>" adapts [<kind>, …] { … }`. The braces are the box's
        boundary; every box carries its id and uuid; inside, fields are `<name> = <value>` with explicit values (strings quoted, true and
        false the only booleans, numbers, null, lists), or further boxes. A kind whose body is text (program, test) keeps its body verbatim.
        The readings below were the options he answered.
      text: >-
        Readings for him to pick from, side by side: (a) indentation, like YAML, a box being a key with its kind (`ui: scene`); (b) Emerge's own
        braces, a box being `box ui : scene { … }`; (c) the node envelope, a box being a node with its type, nested under payload. (a) reads as
        he described it ("similar to a yaml file"); (b) keeps one grammar for code and boxes; (c) matches the node files Nexus already has.
        (d), added 2026-12-02 on his "i want to replace yaml?" then "yes": his own format, replacing YAML. Explicit, with no type guessing
        (YAML reads `no` as false and `1.10` as 1.1), each box declaring its kind, read and written by Emerge. Found in this session: YAML
        anchors broke on Windows line endings, and the phase graph misread 22 of his decisions by reading a fixed window of YAML text; an
        explicit box with a declared kind and a clear end has neither problem. Its migration is AD7.
    A_D6_sovereign:
      status: DECIDED
      text: '"it needs to stay soverein though." (his, 2026-12-02). Emerge owns this: its code, its kinds and its settings live in emerge/, written in Emerge and in his format; nothing outside Emerge is used.'
    A_D7_adapts_to_its_usage:
      status: >-
        DECIDED 2026-12-02 by James: "what if adapt to its usage. like if it was run though emerge but requested something like through cli or
        through its meta layer, could dynamically change the kind and adapt..."
      text: >-
        Kept with A_D1 (nothing guessed): a box names the kinds it can adapt to (`adapts [node, test]`), and the caller (the CLI, the meta layer)
        names the kind it wants (`--as node`). The box is handed to that kind's handler. Asked for a kind it does not adapt to, it is refused with
        the kinds it does. The coder's addition: every box can be read as node, its data, because reading never runs anything.
    A_D8_any_media:
      status: "OPEN (his): the extension for node files of any kind"
      text: >-
        His, 2026-12-02: "than we can use them for nodes also. my own node based file extension. than it can be anything. media file, image,
        animated image, video, anything". The readings: .eg for everything (the kind inside says what it is), or a new extension of his for
        nodes. Media kinds join his pinned file-format work (EmergentGraphics ADDENDUM 2026-12-02, pin 1). AD8.
    A_D9_cfr_cie_for_adaptive_files:
      status: "OPEN (his to confirm the reading)"
      text: >-
        His, 2026-12-02: "cfr-cie.eg. for the dyanamic or adaptive .eg files." The coder's reading: what decides a box's kind on request, and what
        happens between boxes, is CFR-CIE-EG's (the constraint relational field over CIE-EG's gates), named cfr-cie.eg. To confirm.
    A_D10_one_folder_flat:
      status: DECIDED
      text: '"emerge/emerge/kinds/ why? nexus/emerge/kinds/ no nested files." (his, 2026-12-02). The kinds live at emerge/kinds/, flat. Moved.'
    A_D0_lift_the_pin:
      status: "DECIDED 2026-12-02 by James: \"okay. lets get it built.\""
      text: Until he lifts the pin, no phase here is built. AD0 and AD4, the first ones, wait on this decision, so the build queue holds all.

  phases:
    AD0_a_file_runs_by_its_kind:
      status: >-
        BUILT 2026-12-02 (0.60.674): emerge/kinds/box.eg (his format: boundaries, ids, uuids, explicit values, boxes in boxes),
        kinds/kinds.eg (the registry, itself in his format), kinds/open.eg (open <file> [--as kind] [--id box]); program, test and node; a
        box adapts on request (A_D7). Interpreted and native (open.eg compiled by emerge.exe); tests/modules/test-emerge-adaptive.test.js.
        Not yet: emerge.exe itself dispatching by kind (today the opener is its own program, open.eg).
      depends_on: [A_D0_lift_the_pin]
      files: [emerge/kinds/box.eg, emerge/kinds/kinds.eg, emerge/kinds/open.eg]
      does: >-
        `emerge file.eg` reads the file's declared kind and hands it to that kind's handler from the registry (A_D1, A_D2). The first kinds:
        program (compile and run), node (load and show), test (run and report). A file with no kind, or a kind not registered, is refused
        with the reason.
      proof: "a program file runs; a node file loads; a test file reports; a file with no kind is refused, naming the line where its kind belongs"
    AD1_the_build_cache:
      status: >-
        BUILT 2026-12-02 (0.60.674), inside open.eg: a program box is compiled once, its build named by the hash of its code and of the
        compiler, kept in the cache the registry's settings name (data/emerge/kinds-cache), reused until either changes. Native Windows
        gained the two calls it needed (rt_win.eg: mkdir, stat).
      depends_on: [AD0_a_file_runs_by_its_kind]
      files: [emerge/kinds/open.eg, emerge/emerge/lang/native/rt_win.eg]
      does: A program's build kept by the hash of the file and the compiler, reused until either changes (A_D3).
      proof: "the second run of an unchanged program starts without compiling; one changed byte compiles again"
    AD2_boxes:
      status: "LATER (pinned: waits on A_D0_lift_the_pin, his)"
      depends_on: [AD0_a_file_runs_by_its_kind, A_D5_the_box_syntax]
      files: [emerge/emerge/lang/native/front.eg, emerge/kinds/registry.eg]
      does: >-
        A file as a tree of boxes (A_D5): each box declares its kind, is handed to its own handler behind its own gate, and may hold further
        boxes. Each box's pass is its own memory region (regions per gate, Nexus 0.60.673).
      proof: "one file with a program box, a scene box, a node box and a test box: each runs by its kind; a box refused at its gate leaves the others running"
    AD3_more_kinds:
      status: "LATER (pinned: waits on A_D0_lift_the_pin, his)"
      depends_on: [AD2_boxes]
      files: [emerge/kinds/scene/handler.eg, emerge/kinds/schema/handler.eg, emerge/kinds/spec/handler.eg]
      does: >-
        scene (opened by EmergentGraphics), schema (checks data), spec (compiled into phases), each a kind bundle registered like the first
        ones, none special-cased.
      proof: "a scene box opens a window; a schema box refuses data that breaks it; a spec box yields its phases"
    AD4_only_trusted_files_run:
      status: "LATER (pinned: waits on A_D0_lift_the_pin, his)"
      depends_on: [A_D0_lift_the_pin]
      files: [emerge/kinds/trust.eg]
      does: >-
        A_D4: a file runs only when signed by a trusted key; anything else opens in its own COS compartment, read and shown, never run. Needs
        the Ed25519 and certificate pieces of emerge.git.spec (GIT3, GIT4) when that pin is lifted.
      proof: "a signed program runs; the same program unsigned, or with one byte changed, opens read-only in a compartment"
    AD5_double_click_on_windows:
      status: "LATER (pinned: waits on A_D0_lift_the_pin, his)"
      depends_on: [AD0_a_file_runs_by_its_kind, AD4_only_trusted_files_run]
      files: [emerge/kinds/associate.eg]
      does: >-
        .eg opened by emerge.exe for his user only (HKCU, no admin), so a double-click runs a file by its kind. A change to his machine's
        settings: made only on his yes, and undone by the same tool.
      proof: "a double-clicked signed program runs; a double-clicked unsigned one opens read-only; the association is removed cleanly"
    AD6_the_kind_is_what_cos_loads:
      status: "LATER (pinned: waits on A_D0_lift_the_pin, his)"
      depends_on: [AD5_double_click_on_windows]
      files: [cos/spec/cos.spec]
      does: >-
        On COS as an operating system (his "maybe on our operating system"): the kind is what the system itself loads and runs, each kind in
        the compartment its archetype gives, with no file association. Mapped here; specced in COS's own spec when COS becomes the OS.
      proof: "a file opened on COS runs in the compartment its kind names"
    AD7_yaml_and_markdown_into_his_format:
      status: "LATER (pinned: waits on A_D0_lift_the_pin, his)"
      depends_on: [AD2_boxes, A_D5_the_box_syntax]
      files: [emerge/kinds/convert/yaml.eg, emerge/kinds/convert/markdown.eg]
      james: '"i want to replace yaml?" · "yes, and we can add conveting .md files to that list." (2026-12-02)'
      does: >-
        If he picks (d): YAML and Markdown converted into his format and back, in Emerge, so old and new files sit side by side. New files are
        written in his format; old .spec maps and .md documents move one system at a time, each checked by converting there and back and
        comparing. Markdown's headings become boxes and its sections their contents. Builds on what Idearium already does: `repo convert`
        (a project's Markdown into specs, sections kept) is the JavaScript version of the Markdown half.
      proof: "a system's .spec maps and .md documents converted, converted back, and identical in meaning; Nexus's phase graph reads the converted maps with the same phases and statuses"
    AD8_any_media_as_a_node:
      status: "LATER (waits on A_D8_any_media, his)"
      depends_on: [AD3_more_kinds, A_D8_any_media]
      files: [emerge/kinds/media/handler.eg]
      james: '"my own node based file extension. than it can be anything. media file, image, animated image, video, anything" (2026-12-02)'
      does: >-
        A node file whose box holds media: an image, an animated image, a video, with its kind and its id and uuid like any box. Read as node, it
        gives its data; opened as its media kind, it is shown (EmergentGraphics). The formats themselves are his pinned file-format work.
      proof: "an image box opens as an image and reads as a node with its size and its uuid"
    AD9_emerge_exe_opens_by_kind:
      status: "OPEN (his: \"yes emerge.exe\", 2026-12-02)"
      depends_on: [AD0_a_file_runs_by_its_kind]
      files: [emerge/emerge/lang/native/emerge.eg, emerge/kinds/open.eg]
      does: "emerge.exe itself opens a box file by its kind (emerge file.eg [--as kind]); one program, not a separate opener."
      proof: "emerge.exe app.eg runs the program box; emerge.exe app.eg --as node gives its data; a plain .eg with no box compiles as before"
