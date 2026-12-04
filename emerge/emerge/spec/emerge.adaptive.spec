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
      expanded_2026_12_03_no_json_at_all:
        james: '"shouldn''t be using json. at all. look at emerge.adaptive." (2026-12-03, after "database per system. tables per data type. schemas per table." the same day)'
        does: >-
          JSON joins YAML and Markdown: every JSON file Nexus writes (settings such as cos/data/manager/network.json, the node stores'
          tables <system>/data/node-index/nodes_<type>.json and their ledgers, the build records cos/data/build/*.jsonl, the session and phase
          ledgers) moves to his box format, read and written by emerge/kinds/box.eg, one system at a time, converted there and back and compared.
          A system's database (CIE10 expanded 2026-12-03: a database per system, a table per data type, a schema per table) holds boxes, each
          table's schema a box kind. JSON stays only at an outside edge that requires it (an HTTP client that speaks only JSON), said where it is.
        found_the_same_day: >-
          The coder's own work that day still wrote JSON: COS's drawbridge (cos/cli.eg) answers a line of JSON as every Emerge drawbridge does
          (inference/cli.eg), the brick route POST /api/cos/build/brick speaks JSON, and Idearium's 678 gap files were indexed into COS's
          JSON node tables. Each is a place this phase reaches.
        files: [emerge/kinds/convert/json.eg]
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

    AD10_kinds_are_bundles:
      status: "BUILT 2026-12-04 (0.60.686): handler.eg, program.kind.eg, test.kind.eg; open.eg names no kind but node; test-emerge-adaptive 25/25 (ADK-01 a kind dropped in, ADK-02 no handler refused)"
      expands: AD0_a_file_runs_by_its_kind
      depends_on: [AD0_a_file_runs_by_its_kind, A_D2_kinds_are_registered_not_hardcoded, A_D10_one_folder_flat]
      files: [emerge/kinds/kinds.eg, emerge/kinds/open.eg, emerge/kinds/handler.eg, emerge/kinds/program.kind.eg, emerge/kinds/test.kind.eg, tests/modules/test-emerge-adaptive.test.js]
      does: >-
        Each kind box in the registry names its handler (handler = "emerge/kinds/<kind>.kind.eg", flat, A_D10). open.eg hands the box to that
        handler as a program of its own (built once through the AD1 cache, given the box as node data), and has no kind written into it:
        a new kind is a new box in kinds.eg and its handler file, nothing else. node stays open.eg's own (reading never runs anything).
      proof: "a kind added by dropping in its handler and one registry box opens with open.eg unchanged; program and test pass ADN-01..08 as before"
    AD11_adapts_by_the_field:
      status: OPEN
      depends_on: [AD2_boxes, A_D9_cfr_cie_for_adaptive_files]
      files: [emerge/kinds/open.eg, emerge/kinds/kinds.eg, emerge/emerge/lang/cie/observe.eg]
      does: >-
        A box declares how it adapts by the field: under which regime (stable, resonant, turbulent, chaotic) or which reading (friction over,
        coherence under) it takes which of its declared variants. Every act of the box is a CIE-EG ledger entry; the observer (observe.eg,
        CIE7) reads the field from it, and the box's handler is handed the reading, never a guess. Adapting is itself a ledger entry, with its
        why (the reading that caused it).
      proof: "one box under a steady ledger keeps its variant; the same box fed a run of stress entries reads turbulent and takes its declared turbulent variant; the ledger names the reading that did it"
    AD12_windows_service_handshake:
      status: OPEN
      depends_on: [AD9_emerge_exe_opens_by_kind]
      files: [emerge/emerge/lang/native/codegen.eg, emerge/emerge/lang/native/rt_win.eg]
      does: >-
        Native Emerge answers Windows' Service Control Manager (advapi32: StartServiceCtrlDispatcherA, RegisterServiceCtrlHandlerExA,
        SetServiceStatus). The coder's reading: Windows calls a service's main on a thread of its own, and Emerge's runtime has one; so the
        two entry points are raw code the generator writes (as win_wndproc_thunk is), which report state to Windows and raise an event,
        and nothing of Emerge's heap runs off its own thread. The program waits on that event as it would on a process.
      proof: "an Emerge exe installed as a service starts, reports running, is stopped from the Services app and reports stopped; no second thread touches the runtime"

    AD13_the_atlas_kind:
      status: "BUILT 2026-12-04 (0.60.688): docs/atlases/nexus.atlas.eg, emerge/kinds/atlas.kind.eg; kinds atlas, section, systems, system, ledger registered; test-emerge-adaptive 29/29 (ADA-01..04); README.md 134 KB, 882 releases in its changelog ledger"
      depends_on: [AD10_kinds_are_bundles]
      files: [docs/atlases/nexus.atlas.eg, emerge/kinds/atlas.kind.eg, emerge/kinds/kinds.eg, README.md, docs/atlases/nexus-atlas.md, scripts/generate-atlases.js, lib/atlas-generate.js, emerge/emerge/lang/native/rt_win.eg, tests/modules/test-emerge-adaptive.test.js, tests/modules/test-readme-atlas.test.js, tests/modules/test-readme-generate.test.js]
      does: >-
        The atlas of Nexus is one file in his box format: a section box per part, a systems box with a system box each (port, folder, atlas,
        spec, what it is, what it is becoming), a ledger box drawn from versionium/changelogs. Opened as atlas, its handler renders the README
        (a link for every reference that is a file or folder of the repo, the systems linked to their atlas, spec and folder, every release
        newest first, under the 512 KiB GitHub shows) and docs/atlases/nexus-atlas.md (code style, which Idearium's page resolves, with the
        inventory generated from the tree carried over). The JS copy into README.md (syncReadme) is removed.
      proof: "ADA-01..04: links only to what exists; the systems table; the ledger newest first by version; the Markdown carried over and a second render the same"
      not_yet: "each system's atlas as its own .eg (his 'if you seperate it at all it should be per system'); the generated inventory written by Emerge (lib/readme-generate.js is JS); quotes and proof as boxes of their own, not links"

# ── ADDENDUM 2026-12-04 — adaptive to the bottom: Emerge first, then a service manager, then COS's service (his) ──────────────────────────
# James, 2026-12-04, on rebuilding the Windows service: "We need to rebuild nssm in emerge and from the bottom up. I want to design this. This
# is the kind of thing I want to be able to open in architect and look at the layers. And edit the pieces using emerge." · "We should build
# that into cie-eg including the field. Crf-cie-eg" · "i want it adaptive, like do we need to update emeger" · "can we do that? then the
# service manager, then the service. i want it adaptive. nexus is meant to be an adaptive system."
# Found the same day: AD0's handlers are written into open.eg (a new kind needs open.eg edited: A_D2 half met); AD2 and AD9 are marked
# pinned though A_D0 lifted the pin on 2026-12-02; CA_D9 (cos-the-application map) chose C# because Emerge had no Windows target, and native
# Emerge now builds PE exes, calls any DLL (win_call) and takes one Windows callback (win_wndproc_thunk). The coder's readings are named.
  addendum_2026_12_04:
    A_D9_status: >-
      Taken up by his "including the field" (2026-12-04): what happens between boxes, and how a box adapts while it runs, is read from the
      CIE-EG field (cie-eg.spec s13: coherence, friction, resonance, entropy; the regimes; sigma; liminal velocity_field). Built as AD11.
      The name cfr-cie.eg is his; the file it becomes is to confirm with him when AD11 is built.
    pin_lifted_for: [AD2_boxes, AD9_emerge_exe_opens_by_kind]
    phases_written: [AD10_kinds_are_bundles, AD11_adapts_by_the_field, AD12_windows_service_handshake]
# ── ADDENDUM 2026-12-04 (0.60.688) — AD13: the atlas is an adaptive .eg file; README rendered from it (his) ──────────────────────────────
# James, 2026-12-04: "one full atlas. if you seperate it at all it should be per system. and a ledger of changelogs. this need to be a readme for
# the project. which is why it has links for each reference to make it easy to browse the repo. also. like look in idearium we have an atlas tool
# also. then push and commit. eventually all of nexus could be .eg files since it is adaptive." · "also not a md. needs to be an adaptive .eg file.
# i mean look at my quotes, proof. a ton of things this needs to be." · "just do it. fuck the file. this is what the atlas is supposed to be for,
# maps of navigating nexys"
# Found: the atlas tool is scripts/generate-atlases.js (lib/atlas-generate.js, lib/readme-generate.js): it writes each system atlas's generated
# half and copied the Nexus atlas into README.md (syncReadme, 0.59.12), code style and all, 1.16 MB, past the 512 KiB GitHub shows.
# Gap found in Emerge and closed: on Windows, proc_start could not start a program named by a relative path with "/" (rt_win.eg rt_w_cmdline).
  addendum_2026_12_04_atlas:
    phase: AD13_the_atlas_kind (in phases:, above)
