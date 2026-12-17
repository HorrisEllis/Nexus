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
      status: "ANSWERED (his, 2026-12-05): .eg for everything; the kind inside says what it is (ADDENDUM 2026-12-05, later)"
      text: >-
        His, 2026-12-02: "than we can use them for nodes also. my own node based file extension. than it can be anything. media file, image,
        animated image, video, anything". The readings: .eg for everything (the kind inside says what it is), or a new extension of his for
        nodes. Media kinds join his pinned file-format work (EmergentGraphics ADDENDUM 2026-12-02, pin 1). AD8.
    A_D9_cfr_cie_for_adaptive_files:
      status: "CONFIRMED 2026-12-04 by his words: \"We should build that into cie-eg including the field. Crf-cie-eg\" · \"the relationship between everything is the relational field. where the gates would be between all nodes.\" · \"i want emerge adaptive. thats the point of warp 2 and the contrained relational field\""
      text: >-
        His, 2026-12-02: "cfr-cie.eg. for the dyanamic or adaptive .eg files." The coder's reading: what decides a box's kind on request, and what
        happens between boxes, is CFR-CIE-EG's (the constraint relational field over CIE-EG's gates), named cfr-cie.eg. To confirm.
    A_D10_one_folder_flat:
      status: "DECIDED 2026-12-02; SUPERSEDED in part 2026-12-04 by his choice of the Looking Glass layout (AD14 expanded, 0.60.690): the kinds stay flat at emerge/kinds/, the core sits apart in emerge/kinds/core/"
      was: DECIDED
      text: '"emerge/emerge/kinds/ why? nexus/emerge/kinds/ no nested files." (his, 2026-12-02). The kinds live at emerge/kinds/, flat. Moved.'
    A_D11_gates_per_layer_a_ledger_in_every_exe:
      status: "DECIDED 2026-12-04 (his); the reading of the layers is the coder's, to confirm"
      james: '"thats why the gates would be per layer. each exe would have the event ledger like cie-eg. warp 2s field in cie-eg." (2026-12-04, answering the cost of a gate on every edge); earlier, his EAS_D5: "One primitive per gate. Compounds, each layer."'
      text: >-
        A gate stands at each layer's boundary, not on every call: crossing inside a layer is free, crossing into the next is judged once and
        recorded. The layers, as the coder reads them: file, box, kind, handler, component. Every exe Emerge builds carries CIE-EG's event
        ledger (lang/cie/world.eg), and WARP 2's field (RF1, field.eg) is judged inside CIE-EG's gate, not beside it (A_D9).
      refined_2026_12_04: >-
        His, correcting the coder's reading the same day: "builds gate per box right but wouldn't need to run that way, thats why they would be a
        different eg file. the \"gate\" in this context would be a litteral seperation each component thats why per file." So the gate is the
        file: each component its own .eg file, a literal separation. It is judged when built (its kind, its schema, its edges, by the field),
        once, keyed by its hash as the build cache is (AD1); at run time nothing is checked again, so it costs nothing to run. A changed file
        is judged and built again; the others are not.
      found: "Today a native exe links the ledger only when the program declares a compartment, component, contract, on, emit, send or wire, or runs its tests (lower.eg, uses_world); a plain program has none. Every exe carrying one is the gap this decision opens."
      by_the_axioms: "§11.1–§11.4 causal physics (nothing without its cause, recorded), §0.3 nothing lost, his EAS_D5"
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
      status: "BUILT slice a 2026-12-04 (0.60.693): a file of boxes with none picked opens each top box by its own kind, each judged at its boundary and built on its own (its code its own .eg file in the cache, keyed by its hash); a refused box is said and the rest still open; --id or --as opens one box as before. test-emerge-adaptive 40/40 (ADB-01..03). Not yet: boxes inside boxes opened by their own kinds; a memory region per box; the ledger in every exe (A_D11)."
      was: "OPEN (the pin was lifted 2026-12-02, A_D0; next after AD9)"
      refined_by: A_D11_gates_per_layer_a_ledger_in_every_exe
      depends_on: [AD0_a_file_runs_by_its_kind, A_D5_the_box_syntax]
      files: [emerge/kinds/core/open.eg, emerge/kinds/core/handler.eg, tests/modules/test-emerge-adaptive.test.js]
      files_before: [emerge/emerge/lang/native/front.eg, emerge/kinds/registry.eg]
      does: >-
        A file as a tree of boxes (A_D5): each box declares its kind, is handed to its own handler behind its own gate, and may hold further
        boxes. Each box's pass is its own memory region (regions per gate, Nexus 0.60.673).
      proof: "one file with a program box, a scene box, a node box and a test box: each runs by its kind; a box refused at its gate leaves the others running"
    AD3_more_kinds:
      status: "IN PROGRESS: scene BUILT 2026-12-05 (0.60.703, emerge/kinds/scene.eg); schema and spec not started. (Was \"LATER (pinned: waits on A_D0_lift_the_pin, his)\"; stale, the pin was lifted 2026-12-02.)"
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
      status: "IN PROGRESS 2026-12-05 (0.60.707): the Markdown half built (emerge/kinds/convert/markdown.eg) and applied to EmergentGraphics, his first pick; YAML and JSON halves and Nexus's own documents still LATER"
      unpinned_2026_12_05:
        james: '"okay replace the md files. no md files." · asked which, he picked EmergentGraphics only: "first one. also the .spec for the spec file" (2026-12-05)'
        does: >-
          The Markdown half, in Emerge: each heading starts a section box (the kind his atlas uses), holding the heading and its text
          verbatim; a spec document goes to a .spec (meta, then one literal block per section, |2+, so any YAML reader gives the text back).
          Nothing is written unless it converts back byte for byte. EmergentGraphics' 12 documents converted: SPEC.md to egx.spec, the
          other 11 to .eg, the .md files deleted and every reference renamed. Checked: each read back the same by the converter, and egx.spec
          by a YAML reader too. Not yet: headings nested by level (sections are flat, in order), Nexus's own .md files (they wait on his word,
          one system at a time), and the rules that ask for .md (README, changelogs, addenda) in Nexus.
      expanded_2026_12_05_json_half:
        james: '"no json!! emerge only. no md no json." · "no fucking remake the old json into emerge code. as a adaptive eg file" · "compartments in cos would be miniworlds" · "emerge onl" (2026-12-05, 0.60.721)'
        does: >-
          The JSON half, in Emerge (emerge/kinds/convert/json.eg): a JSON declaration as one compartment box (emerge/kinds/compartment.eg),
          each map a box inside named and kinded by its key, a list of maps a box per item; nothing written unless it reads back equal, value
          for value (tests/convert-json.eg 6/6). 15 declarations remade as compartment.eg beside their JSON. Not yet: COS reading them (its
          reader is JS, his "emerge onl"), the JSON archived once it does, a compartment box opened as its miniworld (lang/cie/world.eg).
          His "no md" taken as the word the changelog rule waited on: 0.60.721's changelog is .eg (markdown.eg); Versionium's reader of .md
          does not list it yet.
      depends_on: [AD2_boxes, A_D5_the_box_syntax]
      files: [emerge/kinds/convert/yaml.eg, emerge/kinds/convert/markdown.eg, emerge/kinds/convert/json.eg, emerge/kinds/compartment.eg, emerge/kinds/tests/convert-json.eg]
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
          (inference/cli/cli.eg), the brick route POST /api/cos/build/brick speaks JSON, and Idearium's 678 gap files were indexed into COS's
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
      status: "BUILT 2026-12-04 (0.60.692): emerge.exe opens a file whose first line of code is box by its kind, through emerge/kinds/core/open.eg built once into the cache (keyed by the opener, the core and the compiler), so the opener and kinds stay editable files; a plain .eg compiles as before; emerge.exe rebuilt to a fixed point (stage 1 = 2 = 3). test-emerge-adaptive 37/37 (ADE-01..04). His 2026-12-04: \"i want emerge adaptive like i said ealier. that way everything downstream uses it.\""
      was: "OPEN (his: \"yes emerge.exe\", 2026-12-02)"
      depends_on: [AD0_a_file_runs_by_its_kind]
      files: [emerge/emerge/lang/native/emerge.eg, emerge/emerge/lang/native/box_text.eg, emerge/kinds/core/open.eg, tests/modules/test-emerge-adaptive.test.js]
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
      status: "BUILT slice a 2026-12-04 (0.60.713): emerge/kinds/core/adapt.eg; the service adapts at its start from its own ledger; tests/adapt.eg 8/8, service 14/14. Not yet: variants by one reading (friction over), the other kinds"
      depends_on: [AD2_boxes, A_D9_cfr_cie_for_adaptive_files]
      files: [emerge/kinds/open.eg, emerge/kinds/kinds.eg, emerge/emerge/lang/cie/observe.eg]
      does: >-
        A box declares how it adapts by the field: under which regime (stable, resonant, turbulent, chaotic) or which reading (friction over,
        coherence under) it takes which of its declared variants. Every act of the box is a CIE-EG ledger entry; the observer (observe.eg,
        CIE7) reads the field from it, and the box's handler is handed the reading, never a guess. Adapting is itself a ledger entry, with its
        why (the reading that caused it).
      proof: "one box under a steady ledger keeps its variant; the same box fed a run of stress entries reads turbulent and takes its declared turbulent variant; the ledger names the reading that did it"
    AD12_windows_service_handshake:
      status: "BUILT slice a 2026-12-04 (0.60.694): service_start, service_stopping, service_wait, service_stopped (rt_win.eg); Windows' side as raw code the generator writes (win_svc_dispatch, win_svc_main, win_svc_ctrl in codegen.eg), touching only the service's own page, never the heap; the program waits on two events on its own thread. Proven from a console: Windows refuses the dispatcher and service_start says false in 0.13 s (test-native-windows-proc NWP-05). emerge.exe rebuilt, stage 2 = 3. PROVEN 2026-12-04 07:36 by Windows itself (his \"Prove it now\"; he ran the test as administrator): EmergeTest installed, START_PENDING then RUNNING (STOPPABLE, ACCEPTS_SHUTDOWN), Stop gave STOP_PENDING then STOPPED with exit code 0, deleted; the Emerge program logged service_start: true, stop asked by Windows after about 2 s, service_stopped: true. The test: data/emerge/svc-test/ (svc-test.eg, result.txt)."
      was: OPEN
      depends_on: [AD9_emerge_exe_opens_by_kind]
      files: [emerge/emerge/lang/native/codegen.eg, emerge/emerge/lang/native/rt_win.eg, emerge/emerge/lang/native/rt_win_text.eg, tests/modules/test-native-windows-proc.test.js]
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

    AD14_kinds_are_disposable:
      status: "BUILT 2026-12-04 (0.60.689): a kind is one file, <kind>.kind.eg (its kind box and its handler as a code box), found by listing the kinds folder; kind.schema.eg is what every kind declares; kind.template.eg starts a new one; kinds.eg holds only the settings; node is the core's own. test-emerge-adaptive 32/32 (ADK-01..02, ADD-01..03)"
      expands: AD10_kinds_are_bundles
      james: '"i want kinds to modular and disposable. thats optimimal for every layer. like the core and the components. just like eravos canvas" · "just the core is the foundation. its the component that holds up the rest. basically eravos has a canvas application that expands when drag tools into it using a dag." · "like i want each component isolated from its core. like kinds in emerge can be added or removed. schemas and templates for adding new ones. like schemas would be the deterministic aspects that everything builds from." · "resusable deterministic schemas, components, primitives in emerge, specs, macros." · "like if we delete a kind i dont want emerge to break or anything. thats what hard coded has to earn its place. like deterministic is thre hardcoded. thats what ther constraint field also is" (2026-12-04)'
      depends_on: [AD10_kinds_are_bundles, A_D2_kinds_are_registered_not_hardcoded]
      files: [emerge/kinds/core/handler.eg, emerge/kinds/core/open.eg, emerge/kinds/core/box.eg, emerge/kinds/core/settings.eg, emerge/kinds/core/template.eg, emerge/kinds/schema.eg, emerge/kinds/program.eg, emerge/kinds/test.eg, emerge/kinds/atlas.eg, emerge/kinds/section.eg, emerge/kinds/systems.eg, emerge/kinds/system.eg, emerge/kinds/ledger.eg, emerge/emerge/lang/native/emerge.eg, tests/modules/test-emerge-adaptive.test.js]
      expanded_0_60_690: >-
        his 2026-12-04, choosing plain .eg like Looking Glass: "i want the second. i worry about overlap though but i like clean and well organized. like if two file names overlap. could they exist without resolution? … im just thinking about downstream." The core moved to emerge/kinds/core/ (settings.eg was kinds.eg, template.eg was kind.template.eg); each kind is emerge/kinds/<kind>.eg; schema.eg was kind.schema.eg. Overlap: a kind's name is its file's name; a file declaring another kind is skipped and said (ADD-04), so no kind is silently replaced. Across folders a box is known by id and uuid. test-emerge-adaptive 33/33. (The 0.60.689 file names above in status and proof are as they were then.)
      does: >-
        The core is the foundation that holds up the rest: box.eg (his format), handler.eg, open.eg, and kind.schema.eg, the deterministic part
        every kind is checked against (hardcoded that earned its place: the schema is data, read by the core). Every kind is a component
        isolated from the core, one file: dropped in, it exists; deleted, it is gone and nothing else breaks: its boxes are kept verbatim, read
        as node, never run, and opening one is refused naming the kind files there are. A kind file that breaks the schema is skipped and said.
        Without the schema nothing is guessed: refused.
      proof: "ADK-01 a kind from the template opens with open.eg unchanged; ADD-01 program.kind.eg deleted: its boxes refused by name, the other kinds open, the file still reads as node; ADD-02 a kind missing does is skipped and said; ADD-03 no schema, refused"
      found_in_emerge: "a use of an absolute Windows path (D:/...) was joined to the source's folder: emerge.eg resolve_path now keeps it (emerge.exe rebuilt to a fixed point)"
      next_his_words: "the same for every layer (his 'thats optimimal for every layer'): Pillar's components and primitives, specs, macros, each a disposable file against its schema; mapped to PIL (Pillar) and DB1, not built here"

    # ── 2026-12-04, his: "Call the drawbridge crf-cie-eg. Upgrade crf-cie-eg in emerge and enforce it. Then they can hook in. Each component
    # builds with the crf-cie-eg. Then emerge.exe uses it. The drawbridge from the system gets integrated into also as one whole adaptive and
    # fluid system". The drawbridge's name is CRF-CIE-EG (his, AXIOMS §16.8: his names only): the constraint relational field (field/field.eg,
    # RF1) joined to CIE-EG's ledger and its observer, so every crossing is proposed, judged by every constraint, written before it applies,
    # and read back as the field. Phases in his order. ──
    AD15_crf_cie_eg_the_gate:
      status: "BUILT 2026-12-04 (0.60.714): emerge/emerge/lang/cie/crf.eg on field/field.eg (propose reused), ledger_file.eg and observe.eg; crf.test.eg 6/6 natively"
      james: '"Call the drawbridge crf-cie-eg. Upgrade crf-cie-eg in emerge and enforce it."'
      depends_on: [AD11_adapts_by_the_field, A_D9_cfr_cie_for_adaptive_files]
      files: [emerge/emerge/lang/cie/crf.eg, emerge/emerge/lang/cie/test/crf.test.eg]
      does: >-
        CRF-CIE-EG in Emerge, one module: a gate holds a state, its constraints and its ledger. A crossing (a transition proposed into it) is
        judged by field.eg's propose over every constraint; the verdict is written to the CIE-EG ledger before anything applies (admitted:
        transition; refused: rejected; cannot tell: gap); the state changes only when admitted. The field is read from the same ledger by
        observe.eg, so the reading and the judging are one record. Constraints may be functions (in code) or data (in a box file: field,
        min, max, one_of, required), so a box declares its own.
      proof: "a crossing every constraint admits is written then applied; a refused one is written as rejected and the state is unchanged; an unknown one is a gap; the ledger verifies; the reading moves with them"
      expanded_2026_12_06_the_encoder: >-
        His, 2026-12-06, verbatim: "im saying crf-cie-eg is a constraint relational field, component registry, interaction contract and event
        gate/ledger." · "its the replacement to utf-16" · "crf-cie-eg its supposed to integrate the contrained relational field (warp 2 and rfr2
        and cfr into the encoder) then it could track the entire process of its lineage. relationships." · "Like imagine this tracks each
        primitive of the structure of each component. Each line or word even. Like it's intelligent. That would give it a ledger for
        debugging." · "I just mean when it compiles. Like it's a lineage of its build." · "Do it. Expand it. And enforce through the compiler.
        Agnostic. Then each compiler passing can be a lesson fed into the model"
        Read against the code (2026-12-06): crf.eg holds the field and the event gate and ledger; the component registry (hooks) sits in
        kinds/drawbridge.eg and the interaction contract in ten interaction-contract.json files. WARP 2 is Emerge (field/warp.eg); CFR and RFR2 are
        Intelligence's JS (intelligence/cfr, intelligence/rfr2: 6,182 lines, no .eg), so integrating them is porting, piece by piece (delta and
        causality first), each port removing JS. Recording every word was weighed and left: the build is recorded per module, and a line's or a
        word's history is worked out on read from the parser, never stored per word (storage, as versionium's 35 GB showed).
    AD15b_the_lineage_of_a_build:
      status: "BUILT 2026-12-06 (0.60.741): emerge/emerge/lang/native/lineage.eg; the native compiler writes <out>.lineage before the program and fails the build if it cannot; lineage.test.eg 5/5 natively; the compiler at its fixed point (stage 2 = 3, e72f33f2…)"
      james: '"I just mean when it compiles. Like it''s a lineage of its build." · "Do it. Expand it. And enforce through the compiler. Agnostic."'
      depends_on: [AD15_crf_cie_eg_the_gate]
      files: [emerge/emerge/lang/native/lineage.eg, emerge/emerge/lang/native/emerge.eg, emerge/emerge/lang/native/test/lineage.test.eg]
      does: >-
        Every compile writes a CIE-EG ledger beside its program (<out>.lineage), hash-chained by ledger.eg and written by ledger_file.eg, so it
        verifies like any ledger: build.begin { compiler, version, target, main }, then one build.module { id, path, hash (its source's sha256),
        uses (the ids it took in) } per module the build pulled in, then build.output { path, hash, bytes }. Agnostic: the three kinds say nothing
        about Emerge's language; another compiler writes the same kinds under its own name. Enforced: written before the program; a ledger that
        cannot be written is a failed build and no program.
      proof: "the chain verifies; the output entry is the program's own hash; a module whose recorded hash is changed afterwards no longer verifies; written beside the program and read back whole; a second build replaces it"
      not_yet: "a constraint judging a module as it crosses into a build (AD17's enforcement, the build as a gate); lineage across systems (an entry naming the entries in other gates it came from)"
    AD15c_each_passing_build_a_lesson:
      status: "MAPPED 2026-12-06, not built"
      james: '"Then each compiler passing can be a lesson fed into the model"'
      depends_on: [AD15b_the_lineage_of_a_build]
      files: [emerge/emerge/lang/native/lineage.eg]
      requires: ["the training ledger the lessons go to (OL10, ollama's), read first so nothing is built twice (§8.6)", "gaps.eg's lesson, read first"]
      does: >-
        A build that passes (its lineage written, its tests passed) becomes one lesson: what was asked, the modules and their hashes from its
        lineage, the tests that passed, and the refusals met on the way, so a model learns from builds that verified, never from ones that did not.
        To read before building: OL10's training ledger and gaps.eg's lesson, which already hold verified attempts.
      proof: "a passing build adds one lesson naming its lineage's head hash; a failing one adds none"
    AD15d_what_holds_emerge_code_together:
      status: "BUILT 2026-12-06 (0.60.748): emerge/emerge/lang/native/relationships.eg; every module crosses the build's field before the program is written, its uses the field's relations, its cause a WARP 2 link; a refusal is the lineage's last entry (build.refused) and the build fails; relationships.test.eg 4/4, lineage.test.eg 7/7 natively; the compiler at its fixed point (stage 2 = 3 = 4, 285bda65…)"
      james: '"wait that is the encoding for the language" · "yes. what holds emerge code together." · "yes then emerge would have lineage, map relatiomships, debug itself, track the timeline, so much more. since it would have an interaction contract each component and primitive would understand how to interact automatically. the relationships would be built in automatically" · "its what replaced ut-16" · "we use cause and effect instead like in warp. or fields as gates." · "am i wrong? then we can use the ledger as  an error log so emerge would know the exact point of failure automatically" (2026-12-06)'
      depends_on: [AD15b_the_lineage_of_a_build]
      files: [emerge/emerge/lang/native/relationships.eg, emerge/emerge/lang/native/lineage.eg, emerge/emerge/lang/native/emerge.eg, emerge/emerge/lang/native/test/relationships.test.eg, emerge/emerge/lang/native/test/lineage.test.eg]
      does: >-
        His two layers, in the compiler. The field: every module is a node that enters the build only by crossing a CRF-CIE-EG field's gate
        (field.eg propose), judged by hard constraints (every use names a module already in; every module carries its source's sha256); what it
        uses are the field's relations (kind "uses"), because uses meet (two modules using a third) and a meeting is a relation, never a cause.
        The cause: each module was loaded because one module's use named it first (emerge.eg keeps the loading stack); that module is its cause,
        the main module's is the build. A tree, linked as WARP 2 links (warp.eg: no cycle, no diamond), parents first. The lineage carries each
        module's cause; a refusal ends the lineage at the module refused (build.refused { id, layer, why }) on the same hash chain, so the
        exact point of failure is kept as a ledger entry, not a log (§7.8), and the build fails with no program. No name of the old event layer.
      proof: "a diamond of uses crosses; causes form a tree under the build; a use of a module not yet in is refused, said; a module without a hash is refused; a refused build's lineage ends at build.refused and still verifies; the compiler builds itself through it (40 modules, 3 caused by the build: main, runtime, prelude)"
      not_yet: "parse and check errors as ledger entries (they stop the compiler before a ledger exists); each primitive's interaction contract read from the field (his 'each component and primitive would understand how to interact automatically'); the field kept and queried after the build (debug, timeline)"
      expanded_2026_12_06_the_event_ledger: >-
        His, 2026-12-06, verbatim, asked what "replacement to utf-16" means: "thats the glue that holds the components together. the compiler
        one. which enforces each eg file uses it. a event.ledger.eg. so each primitive or component that has a behavior needs to map to an
        event. anything component that executes. maps the relationship." Open, the next thread: every module's behaviours (a component's in
        hooks, its handlers) each mapped to an event and its relationship in the build's ledger, enforced by the compiler as the lineage is.
        Per AD20 (his): no event gate or dispatch; each event a cause and its effect, as WARP 2 links. Not built.
    AD15e_the_canvas_draws_a_builds_lineage:
      status: "BUILT 2026-12-06 (0.60.749): emerge/emerge/lang/native/lineage_view.eg draws a build's lineage (no script: HTML and SVG); lineage_view_main.eg is bin/lineage-view.exe; COS serves it at /api/cos/view/eg/lineages and /api/cos/view/eg/view; the canvas's More menu › Open a build's lineage (Emerge) opens it in the node screen; lineage_view.test.eg 4/4 natively; seen live in COS's canvas (the compiler's own 40 modules; a refused test build red at its module)"
      james: '"also i want to the canvas to make this visual" · "canvas first if it lets me use it also. so its more dynamic and fluid but more stable?" · "it has lineage already but yes/ like the open canvas feature. yes make it eg aware" · "like the canvas is to remove as much need for code as possible . make it as simple as possible to code, debug, edit, cause effect chains. track lineage, etc./" (2026-12-06)'
      depends_on: [AD15d_what_holds_emerge_code_together, PC26_lineage_is_the_canvas]
      files: [emerge/emerge/lang/native/lineage_view.eg, emerge/emerge/lang/native/lineage_view_main.eg, emerge/emerge/lang/native/test/lineage_view.test.eg, emerge/emerge/lang/native/bin/lineage-view.exe, cos/ui/run-console-preview/server.js, cos/ui/automation/pages/node-screen.js, cos/ui/automation/pages/menu.js]
      does: >-
        Emerge draws its own builds. lineage_view.eg turns a lineage's entries into one page: every module a box placed by its cause (the build
        at the left, what each module loaded to its right), solid lines its causes, dashed its uses, a refused module red at the end with its
        why. Clicking a box opens its record (path, source hash, cause, uses, used by, caused), every one a link, so the build is walked by
        clicking. COS's canvas (the node screen, like a node's Open) lists every lineage under the compiler's bin and the test builds, newest
        first, and shows the one chosen as Emerge drew it; COS only lists and serves, redrawing when the ledger or the drawing program is newer.
        The one JS change his "yes make it eg aware" allowed: the canvas opens what Emerge draws.
      proof: "LV-01..04 (boxes open records; records link cause and used-by; a refused build red at its module; module text escaped); the canvas's menu opens it live; the compiler's lineage drawn"
      not_yet: "node kinds read from .eg in general (a listener's if-then, a gate's iterate) through the same door; drawing the field inside a module (modules as fields, his); editing from the drawing"
    AD20_the_event_gate_on_the_ledger:
      james: '"what event gate? i didn''t ask for an event gate.," · "it needs to be mine. owned by me. no siso. in nexus. nothing that isn''t mine" · "we use cause and effect instead like in warp. or fields as gates." (2026-12-06)'
      depends_on: [AD15_crf_cie_eg_the_gate]
      files: []
      does: >-
        Nothing. The coder built an event gate (a claim per event type, a dispatch, what nothing claims kept aside) that he did not ask for, in the
        old layer's shape under a new name, beside WARP 2 (emerge/emerge/field/warp.eg), which already is his: a link is a cause and its effect,
        expectations held open until a link fulfils them, a gate a constraint on the field. Kept as the record of the miss (§0.3).
      status: "SUPERSEDED 2026-12-06 (0.60.748) by his words; the module archived at _archive/superseded-2026-12-06/event_gate.eg; the work is EM2_warp_his_own"      james: '"what event gate? i didn't ask for an event gate.," · "it needs to be mine. owned by me. no siso. in nexus. nothing that isn't mine" · "we use cause and effect instead like in warp. or fields as gates." (2026-12-06)'      depends_on: [AD15_crf_cie_eg_the_gate]      files: []      does: >-        Nothing. The coder built an event gate (a claim per event type, a dispatch, what nothing claims kept aside) that he did not ask for, in the        old layer's shape under a new name, beside WARP 2 (emerge/emerge/field/warp.eg), which already is his: a link is a cause and its effect,        expectations held open until a link fulfils them, a gate a constraint on the field. Kept as the record of the miss (§0.3).
    AD16_adapting_crosses_the_gate:
      status: "BUILT 2026-12-04 (0.60.714): adapt.eg crosses the box's gate; its constraints refuse a variant (AD16-01); tests/adapt.eg 9/9, service 14/14"
      depends_on: [AD15_crf_cie_eg_the_gate]
      files: [emerge/kinds/core/adapt.eg, emerge/kinds/tests/adapt.eg]
      does: "A variant AD11 would take is a crossing of the box's CRF-CIE-EG gate: its constraints judge it before it applies; a refused variant leaves the box as it was, said in its ledger."
      proof: "a variant breaking the box's own constraint is refused and written; one that holds is taken"
    AD17_each_component_builds_with_it:
      status: "(a) BUILT 2026-12-04 (0.60.715): the world's ledger on disk as it is written (world.eg ledger_to, ledger_file.eg world_to; world_to.test.eg 4/4; interpreted and native ledgers equal). (b) one judge: OPEN, his call (two contracts). Found 2026-12-04: the compiler already lowers every component onto lang/cie/world.eg (lower.eg), whose _run_handler runs each in hook on a working copy, judges every constraint over the next state, and writes rejected, gap or transition to the hash-chained ledger before it applies; observe() reads the field from it. Open: (a) the world's ledger is in memory, not on disk, so a system's exe has no ledger to adapt from; (b) world.eg and crf.eg judge in two places (one judge, field.eg's, to be reached by both, §8.6); (c) the name: his, CRF-CIE-EG"
      depends_on: [AD15_crf_cie_eg_the_gate]
      files: [emerge/emerge/lang/native/lower.eg, emerge/emerge/lang/cie/contract.eg]
      does: >-
        Enforced: a CIE-EG component (component X { in ... out ... }) is built with its CRF-CIE-EG gate; every in hook is a crossing, judged
        and written before its body runs; there is no way in that skips it (his "Then they can hook in"). To read first: what the native
        runtime already records for compartments (constraint, rejected) and components (contract.eg), so nothing is built twice (§8.6).
      proof: "a component's in hook called with a value its constraint refuses does not run, and the refusal is a ledger entry; the compiler reaches its fixed point"
    AD18_emerge_exe_opens_through_it:
      status: OPEN
      depends_on: [AD17_each_component_builds_with_it, AD16_adapting_crosses_the_gate]
      files: [emerge/kinds/core/open.eg, emerge/kinds/core/handler.eg]
      does: "emerge.exe opening a box is a crossing of that box's gate (its kind, what it adapts to, its constraints), written to its ledger. Waits on the interpreter's append_bytes (new JS: his word) or on open running only natively."
      proof: "a box opened as a kind its constraints refuse is refused by the gate, with the ledger entry"
    AD19_each_systems_drawbridge_into_it:
      status: OPEN
      depends_on: [AD17_each_component_builds_with_it]
      files: [lib/drawbridge-registry.js, "<system>/registry-components.js", "<system>/<system>.eg"]
      does: >-
        Each system's drawbridge (its component registry, JS today in ten systems) integrated into CRF-CIE-EG: its hooks are the gate's
        crossings, one whole adaptive and fluid system (his). One system first as the proof (§3.5), in its own Emerge exe (the service kind,
        CA9 c generalised); the rest one at a time.
      proof: "one system's hooks reached only through its CRF-CIE-EG gate; a refused call is a ledger entry; its field read from that ledger"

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
      CIE-EG field (crf-cie-eg.spec s13: coherence, friction, resonance, entropy; the regimes; sigma; liminal velocity_field). Built as AD11.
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

# ── ADDENDUM 2026-12-04 (late) — his: every edge is a constraint field; the drawbridge as the map, the bus and the field, in Emerge ──
# James, 2026-12-04: "any edge between where something ends and something new begins is a contraint field. what defines something. each file.
# like the core is the static parts that make up the foundation. the deterministic parts that make up the systems primitives. that is what we
# make the schemas, specs, templates etc for. to maintian consistency and need less code. that also gives the models a map to follow so it
# reduces complexity. same with the component registry in the drawbridge is where the map of the systems relationships live, and the event bus,
# the relationfield. so then the components are mapped and connected, watched and routed in the same place, the drawbridge the eventual
# emerge.exe? but it needs to be editable and adaptive. like if we replace a component or anything the exe will adapt. a constraint field."
# Where it maps: the drawbridge is AXIOMS §5.16 (the component registry = the event bus = the interaction contract = the bridge into the
# compartment); in Emerge it is CIE-EG's world (lang/cie/world.eg: components, hooks, roads checked by the gate, the hash-chained ledger),
# carried inside every program emerge.exe builds. The edge as a constraint field is RF1 (field.eg judge) and A_D9 (cfr-cie, confirmed today);
# "the exe will adapt" is AD9 (built 0.60.692: kinds and opener read as files, rebuilt only where the hash changed) and AD11 (by the field).
# Coder's reading, to confirm: emerge.exe does not become the drawbridge itself; it carries the drawbridge (world.eg) into everything it builds,
# and reads the map (registries, schemas, axioms) as editable files at load, so a replaced component changes data, not the exe.

# ── ADDENDUM 2026-12-04 (late) — his brainstorm, recorded not built: the ledger a kind, the exe light, a store as a lattice of nodes ──
# James, 2026-12-04 (saying yes to AD2): "can also have the ledger be a kind also. like name.ledger.eg. like the exe isn't meant to hold
# everything. use a database to keep it organized and adaptive also. like the component registry. i can't think of any other way besides an
# associative lattice of interconnected nodes. ideas brainstorming right now"
# Where each maps (the coder's reading): the lattice is RF1's relational field (nodes and typed relations, in main's node store lib/nexstore,
# "no new database"); the component registry would be one view of it (AXIOMS §5.16). The exe carries the gate and the ledger; the map lives in
# the store and in the files it reads. A clash to settle with him: a kind named ledger exists already (the atlas's changelog ledger,
# emerge/kinds/ledger.eg), so CIE-EG's event ledger as a kind needs its own name (events?), and "name.ledger.eg" is a double extension where
# he chose plain .eg on 2026-12-04 (AD14 expanded). Not built.

# ── ADDENDUM 2026-12-04 — his: fields, not boxes; miniworlds; counterfactuals (mapped, not built; the reading his to confirm) ─────────────────
# Asked how a box relates to a compartment (a: a box opens as a compartment when run; b: one thing, called compartment; c: a box is a
# compartment at rest), James, 2026-12-04, verbatim: "why not a field? for the boxes? i don't like neat little boxes. field would make them
# dynamic? also miniworlds. also the counterfactual stuff i said earlier". The earlier words, the same day: "also what ifs can be useful in emerge
# for tons of things. also if thens. like counterfactuls. if x then y. or what if x was y. if x is y then: could have it loop or run another
# script or a toast. like expiraments, timing, branching in the pipeline. holy shit that is it. could also be a chain for cause and effect. or
# feedback loop." · and: "like a constaint field is also the smallest representable unit of something." Measured against A_D5 (§8.8): A_D5's
# "boxes, with defined boundaries with ids and uuids" (2026-12-02) is superseded in its word and its stillness, kept (§0.3); ids and uuids stay.
# Where each part already lives (found, not new):
#   - field: emerge/emerge/field/field.eg — field(seed, constraints), propose (a change judged by the constraints, refused or taken), relate,
#     observe, history_of; wave.eg (mid, swing, sigma, delta), causal.eg. His constraint relational field (CF1, RF1).
#   - miniworld: emerge/emerge/lang/cie/world.eg — compartments with state, hard and soft constraints, signals, a hash-chained ledger, at(seq).
#   - counterfactual: Emerge's whatif (world.eg whatif_begin/end/abort: a change previewed in a fork, the real state untouched; lang/say/say.eg
#     "what if" from his 2026-10-31 words); if / then / else from the same words.
# The coder's reading, his to confirm, not built:
#   - the format's word becomes field: `field <name> : <kind> id "…" uuid "…" { … }`; what it holds is its seed, and it may declare constraints;
#   - a field that runs opens as a miniworld (world.eg): its state changes only by proposals its constraints judge, every change a ledger entry,
#     reached through its drawbridge (§5.16) — the link the box never had;
#   - what if x was y: a proposal tried in a fork of the miniworld and compared, the real one untouched (whatif); if x then y: a rule in the field
#     that fires (another script, a toast, a loop); a chain of them is cause and effect (causal.eg), one feeding back on itself a feedback loop.
# James, 2026-12-04, next message, verbatim: "the primitives define the shape of the field". The coder's reading, his to confirm: a field has no
# drawn boundary; its shape is what its primitives make it. Each primitive (one file, §3.5; his names, §16.8: process, ledger, unwind_sequence,
# pulse) brings its own values, constraints and code; the field is their sum. Adding a primitive changes the shape, removing one shrinks it, and
# nothing else is rewritten (AD14: delete the file and the kind is gone). The kind a field declares names the primitives it starts from, not a
# fixed schema.
# James, 2026-12-04, correcting the coder's reading (that a running field opens as a miniworld), verbatim: "miniworlds would be compartments not
# fields. this is my cognition,. i use compartments to mentally simulate outcomes. thats what cos is. fields define the shape of the structure like
# how a person is defined by the line between them and everyone else. its dynamic. warp 2 and cfr and rfr2"
# The coder then wrote "a field lives in WARP 2, CFR and RFR2, not in a compartment". WRONG, his correction, verbatim, 2026-12-04: "no. stop. it
# doesnt live in warp, cfr or rfr 2. not what i said. im saying: box = field compartment is a miniworld.  what if the constaint field was
# adaptive also? then a miniworld can be field. liek a compartment is a miniworld. a field can be anything, like this anything. its first
# principles, its a relation field, ita deterministic and probabalistic. its two sides of inversion and between the boundary, the line of
# seperation is the relational field the tension or friction point. once the system can build itself."
# His, as said (no reading added):
#   - box = field.
#   - a compartment is a miniworld (COS: "i use compartments to mentally simulate outcomes").
#   - a field can be anything; first principles; a relation field; deterministic and probabilistic; two sides of inversion, and between them the
#     boundary: the line of separation is the relational field, the tension or friction point.
#   - his question: what if the constraint field was adaptive too? Then a miniworld can be a field.
#   - "once the system can build itself." (what it attaches to: asked)

# ── ADDENDUM 2026-12-04 (0.60.703) — his: a component is a bundle of its parts, each its own file; parts may fall back ──
# James Brooks, 2026-12-04: "should we have each primitive seperated in the eg file like blocks that make a file. each with a clear line of
# seperation. then they can be reused. or eg could be a bundle of each primitive wired into one component? modular and adaptive components.
# think we could even have alternative or fallback primitives." · then: "it makes it adaptive. continue the primitives bundles. and makes it
# easier to work on edit for the slms and we can do that for looking glass."
# Decided (his): the bundle. Each part its own file (§3.5), a component a bundle that wires them (as AD10's kinds are), alternatives and fallbacks
# declared per part (AD11's variants). Why it helps the small models (his): a part is small enough to edit alone, with its own tests.
# First use: COS's automation engine (cos/automation/bundle.eg, docs/2026-11-02-cos-enterprise-phasemap.spec, CE2b expanded). Looking Glass next.
# ── ADDENDUM 2026-12-04 (late) — AD14 expanded: each primitive separate, each component its own file, by its seam; kinds as bundles (his) ──
# James, 2026-12-04, after the answer watch went into emerge/kinds/pulse.eg (one file, 197 lines): "the best part about our own coding language is
# we will know every line of seperation. remember to keep each primitive seperate in the eg file. then each component its own file. each one
# building upon the last. Each component should be seperated by its seam. remember the field. smallest representable unit. for each component.
# bundles. as broken up as possible"
# Measured against AD14's "whole in one file" (his "i want kinds to modular and disposable", the same day), the newer wins (§8.8) and it
# sharpens §3.5: a kind is a bundle, as broken up as possible; each component its own file, cut at its seam (where one thing ends and the next
# begins: a constraint field, his "any edge … is a contraint field"); the core file first, each next file building on the last; inside a file
# each primitive kept apart. "Delete the kind and nothing else breaks" holds for the bundle. The coder's reading, to confirm: a bundle is the
# kind's folder (emerge/kinds/pulse/), the open question "bundle.eg or the folder as bundle" answered by the folder unless he says otherwise.
# First to split: pulse.eg (its seams listed in the reply of 2026-12-04; their names are his, §16.8).
# James, 2026-12-04, asked to name the nine seams of pulse.eg: "adaptive fields. eg files. eg files defined by kinds, the primitives of each
# component are the edges. like each file is a field thats shape is defined by its primitives". It restates his earlier words of the day ("the
# primitives define the shape of the field", above) for the bundle: each piece is an adaptive field, one .eg file; its kind defines what the
# file is; its primitives are its edges, and they give it its shape. No names given for the nine; how a file is named under this: asked.
# James, 2026-12-04, next: "or the variables define the shape?" Read against his field as built (emerge/emerge/field/field.eg, RF1): a field
# is its seed (the nodes: its variables, its state) and its constraints (each a check every proposed change is judged by, hard or soft, a "?"
# a gap). The coder's reading, his to settle: the constraints (primitives as checks) are the edges, the shape it may take; the variables are
# what is inside and move; the shape it does take is learned from the variables' own history (a band, field/wave.eg: crest, trough, swing),
# as the pulse learns each system's. Both, each a different shape: the allowed one and the lived one.
# James, 2026-12-04, next: "okay so the eg file is a field the kind is the shape, the field the structure? like: a kernal, engine and a runtime.
# can you show me the structure of these? what they do. combining them into kind called a core file which is the file each system builds from.
# like the exe, cli, server end point, ui, like the main component that cab't be removed." The kind core: his name (§16.8). Shown to him from
# the code first; not built.
# James, the same exchange: "good idea?" · "its not built yet" · "im brainstorming." Recorded as his brainstorm, not a decision. Found for it:
# kernel = Pillar, "the one kernel of primitives" (pillar/pillar.eg; EAS_D8 "One kernel, merged"; only contracts.eg and map.eg exist, so not
# built, as he says) with lang/core/primitives.eg; engine = CIE-EG's world (lang/cie/world.eg 807: compartments, constraints, signals, the
# ledger) with the field (field/field.eg: propose, judge); runtime = lang/native/rt.eg (3,189, Linux) and rt_win.eg (970, Windows), built into
# an exe by codegen.eg. His earlier words it meets: 2026-11-03 "the server.js is the process for each system … Cli and api"; 2026-11-13 "The
# core file being either the foundation or the pillars".
# James, 2026-12-04, next: "okay yes core types, which can be more than one but only when needed then. should we build the kernal? then back
# to it". Decided (his): core is a kind (types of core), more than one only when needed. Asked: whether to build the kernel (Pillar) now.
# James, 2026-12-04, naming pulse's nine seams (his words beside each): 1 one beat read: "vitals.eg?" · 2 the last n values: "no idea what
# that means" · 4 a beat measured against its band: "palpatate.eg? make sure that is spelled right?" · 5 beats a minute: "bpm.eg" · 6 the small
# ledger file: "does what? beat.eg" · 9 the hearing: "steth.eg?" · then: "heartbeat ledger? what do you think?". 3, 7 and 8 unnamed. Not
# applied: the coder's notes on clashes and spelling given in the reply (vitals is already the COS boot check's name; a beat.eg exists from
# 0.60.702; his 2026-12-04 choice was "pulse." over heartbeat; palpitate vs palpate).
# James, 2026-12-04, then: "just make the names in relation to the ones i picked or use my grammer map". His grammar map
# (emerge/emerge/lang/his-grammar.yaml) holds Emerge's words (record, gap, kind, …), none for these; so named beside his picks (vitals, bpm,
# steth, palpatate, heartbeat ledger), by the coder on his word, his to change: 1 vitals.eg (one beat read) · 2 rhythm.eg (the last n values)
# · 3 admit.eg (a system's entry, made the first time it is heard or answers) · 4 palpitate.eg (a number past its own band; his spelling
# asked) · 5 bpm.eg · 6 chart.eg (the one-line-per-system file: his "heartbeat ledger"; beat names one packet already, and
# emerge/emerge/lang/native/tests/beat.eg) · 7 flatline.eg (silence, and the beat that brings it back) · 8 reflex.eg (how long it takes to
# answer after starting) · 9 steth.eg (the hearing). Kinds are one flat folder today (A_D10): the bundle folder needs the kinds' registry to
# read it, part of the split.
# ── ADDENDUM 2026-12-05 — scene is a kind (AD3, its scene part, 0.60.703) ─────────────────────────────────────────────────────────────────
# James, 2026-12-05, verbatim: "okay lets continue looking glass. enterprise grade code. looks axioms in docs." · on the rename of scenes to
# fields (EmergentGraphics ADDENDUM-2026-12-04, F1): "eg files are adaptive so we can use scene as a kind right? eg files are fields." · "continue"
# Measured against the earlier reading (§8.8): F1 had been to rename scenes/ to fields/. His newer word replaces it. Every .eg file is a field
# (box = field, ADDENDUM 2026-12-04 above), and a scene is a field of kind scene, so nothing is renamed. The kind is AD3's scene part.
# Built: emerge/kinds/scene.eg. It has body fields and runs true. Its player value is where EGX's player is: the path his launchers use,
# D:/Projects/1-Active/EmergentGraphics/build/egx.exe. The handler hands the file to the player and passes through what was asked of it
# (--build, --shot …). A scene inside another box is refused and named, and stays readable as node. No player is refused, naming the path and
# the file that sets it.
# Axioms: §5.9 / §5.10 (EGX owns drawing; Emerge reaches it through its command line, the player's contract); AD14 (one file, disposable);
# §1.2 (each refusal named); §16.8 (scene, field, player: his words, or the files' own: player is EGX's name, apps/play.eg).
# Tests: test-emerge-adaptive ADI-S1..S4 on Linux, 17/17 (the test now builds handlers for the machine it runs on; it was 10/3 on Linux).
# ADN-S1..S4 are written for his machine.

# ADDENDUM 2026-12-05 (later) — A_D8 answered: .eg for every kind of file, adaptive mid-stream (his)
# James, 2026-12-05: "eg can be database files. node files. music files. image. video. they could potentially adapt mid way through a video or
# song. like adaptive and fluid". This answers A_D8 with its first reading: one extension, .eg, for every kind (a database, a node, music, an
# image, a video), the kind inside the box saying what it is; no second extension. AD8 expands with it: a media box is a field like any other,
# so what it plays can change while it plays (a song or a video whose next part is chosen by the state around it: adaptive and fluid, as
# EmergentGraphics' layouts are). The formats themselves stay his pinned work (EmergentGraphics ADDENDUM-2026-12-02, pin 1); the database
# kind joins AD8 as a kind like the others. Nothing built yet: AD8 waits on AD3's kinds, now unblocked by his answer.


# ADDENDUM 2026-12-05 (0.60.706) — AD3: opening a scene plays it; the player is built from EGX's source
# His words: "dont talk to me again until you give me the demo i asked for with a .eg do not give me one more file that isn't an .eg".
# The scene kind (emerge/kinds/scene.eg) has a source setting, EGX's folder. Opening a scene builds the player there in EGX's own order
# (compose, then apps/play.eg) and keeps it in the kinds cache by the hash of every .eg it is built from and of the compiler (AD1), the same
# rule as the program kind. Without the source, the player setting is used. Axioms: reuse before build (§8.6, the program kind's cache and
# compiled()); systems announce themselves (§5.17, it says when it builds); sovereignty (§5.9, EGX's own compose and player, run, not copied).

# ADDENDUM 2026-12-04 (later) — every system an adaptive exe from Emerge, its drawbridge on CIE-EG, adapting by CRF-CIE-EG (his)
# James, 2026-12-04: "i want each system to have an adaptive exe from emerge with the drawbridge, hooked into the cie-e, maybe upgrade to
# crf-cie-eg" (said on AXIOMS §5.16: each system's component registry is its event bus and the way into its compartment).
# Mapped, not new (reuse before build, §8.6): the service kind (emerge/kinds/service.eg, CA9 b) already keeps any program running with its
# layers as boxes (process, ledger, unwind_sequence, pulse); CA_D11 makes a service one .eg of boxes, each a CIE-EG component with in and out
# hooks, hooking in a road the gate checks; A_D9 (CONFIRMED) names CRF-CIE-EG as what decides a box's variant and what happens between boxes;
# AD11 (OPEN) is that adapting; AD6 (pinned) is the kind as what COS loads; CIE10 is the door in Emerge, genesis REGISTRY_IS_THE_DRAWBRIDGE.
# The expansion, the coder's reading: CA9 c generalised from COS to every system. Each system gets its own <system>/<system>.eg service box
# (sovereign, §5.9) built to its own exe by emerge.exe; its layers are the service kind's plus one more, drawbridge: the system's component
# registry as a CIE-EG door (its hooks are the only way in, §5.16), every act a CIE-EG ledger entry. It adapts by AD11 over CRF-CIE-EG (the
# field read from its own ledger, against its own baseline, §11.5) and announces itself by its pulse (§5.17), so COS adds it with no code.
# Order (his, 2026-12-04: Emerge, then the service manager, then the service): AD11 first (its depends_on, AD2 and A_D9, are met); then the
# drawbridge layer kind; then one system as the proof (the smallest unit first, §3.5); then the rest, one at a time. Nothing built yet.

# ADDENDUM 2026-12-04 (0.60.713) — AD11 slice a built: a box adapts by the field
# James, 2026-12-04: "yes that makes this completely adaptive and fluid. simple to build". emerge/kinds/core/adapt.eg: a box declares
# variants = { <regime>: { field: value, <layer kind>: { field: value } } }; the field is read from its ledger by CIE-EG's own observer
# (lang/cie/observe.eg with lang/core/primitives.eg's tunables; nothing of its own); the variant for the regime read is laid over a copy of the
# box, a key naming a layer reaching into that layer's fields; adapting is a ledger entry ("adapted") naming the reading. The service kind
# adapts at its start from its own ledger (emerge/data/services/<name>/<name>.ledger), so restart spacing can follow the field.
# Found and fixed on the way: lang/cie/ledger_file.eg began a new ledger at seq 0, but CIE-EG 4.2 starts at 1 and verify() refuses 0, so every
# ledger the ledger kind wrote failed its own verification. The head of an empty ledger is now seq 0 (first entry 1); embedded again
# (ledger_file_text.eg), the compiler rebuilt to its fixed point (stages 1, 2, 3 byte-identical), Linux binary too. Ledgers already on disk
# that start at 0 stay unverifiable (test and stand-in data only). SV-04 now counts from 1.
# Not in handler.eg: open.eg also loads it and runs in the interpreter, which has no append_bytes (the 0.60.698 gap: new JS needs his word);
# so a kind adapts by using adapt.eg itself. Field names variants and ledger_file are the coder's, his to rename (§16.8).
# Axioms: the smallest unit first, its own file (§3.5); reuse before build (§8.6, the observer and primitives, not new numbers); every measure
# against its own baseline (§11.5, the box's own ledger); ledgers, not logs (§7.8).

# ADDENDUM 2026-12-04 (0.60.715) — AD17 a: every component's CRF-CIE-EG ledger on disk
# James, 2026-12-04: "Commit then countinue" (after "Each component builds with the crf-cie-eg. Then emerge.exe uses it."). world.eg (the
# judge every component is compiled onto) hands each entry, as it writes it, to a sink when one is set (ledger_to); it holds no file code of
# its own, so it still runs interpreted, and its entries and hashes are unchanged (the counter and components world programs print the same
# interpreted and native; one pump program's ledger head is the same hash both ways). ledger_file.eg's world_to(path) sets the sink to append
# to a file: a program's exe keeps its components' crossings (transition, rejected, gap) on disk, and observe() and adapt.eg read the field from
# it. A file already there is refused: a world begins at genesis, each run its own. Both modules embedded again; emerge.exe at its fixed point.
# No new builtin: the checker's builtins are generated from lang/runtime.js (JS), so world_to is a module function, not a keyword.
# Fixed on the way (shipped broken in 0.60.714): open.eg's build key read crf.eg beside the kinds folder; a copy of the kinds elsewhere (the
# adaptive tests) has none, and 6 kinds stopped opening. The key now reads only what is there.
# AD17 b, one judge, is his call. world.eg's judge is CIE-EG's (hard, soft with cost, boundary, a null read is a gap; equal to lang/runtime.js,
# hash for hash); field.eg's is RF1's (hard, and "?why" a gap; no cost). Readings: (1) CIE-EG's judge is the one, and field.eg's propose
# calls it (RF1 gains soft and cost); (2) field.eg's is the one, and world.eg calls it (the runtime parity, lang/runtime.js, must move with it:
# JS); (3) keep both, crf.eg for boxes and data constraints, world.eg for code, with one shared check of a data constraint.

# ADDENDUM 2026-12-04 — AD17 b decided: RF1 is the one judge; SISO to leave Nexus after it (his)
# Asked whether his constraint relational field (field/field.eg, RF1, WARP 2) becomes the one judge inside every component, gaining soft
# constraints and cost: James, 2026-12-04: "That changes RF1, your WARP 2 work, so it's your call." (quoting the question) · "then we can
# eventually start removing siso from nexus". Read as his yes: reading (1) of ADDENDUM 0.60.715. RF1's propose gains soft constraints with
# a cost and a null read as a gap; world.eg judges every component's crossing through it, its ledger hash for hash with lang/runtime.js.
# After it, SISO (lib/siso/, his mentor's Event → Gate → Stream, which he built on; 26 files require it) is replaced by CRF-CIE-EG one
# caller at a time (PIL5's census) — his "eventually": not started.

# ADDENDUM 2026-12-05 (0.60.718) — AD3: a scene .eg carries its own code; the component kind
# James, 2026-12-05: "think of having the same .eg for everything, could have a ui file showing graphics while being the backend file runnning
# in the same eg… dead simple ui editing" · "do it". A scene file's first box is its scene; after it stand only component boxes (EGX's code,
# answering EGX's hooks; its act hook gives a button's action to that code). kinds/component.eg: body text, runs false, read by what holds it.
# open (AD2) no longer opens a box of a kind that does not run on its own: what holds it reads it. The scene kind passes the scene to EGX's
# compose and keys the player by its code (AD1): one player per distinct code. EGX: L-084, scenes/counter.eg, tests/own_code.eg.

# ADDENDUM 2026-12-05 (0.60.731) — AD2 / A_D5: the word is field (his)
# James, 2026-12-05: "so emerge files are fields" · "we should right? constaint field. that way they aren't bound by shape. look at emerge. they
# should be fields. like the primitives make up the shape of the structure, define the shape like it does a person. the contraints are what
# define the boundaries of whats possible. like humanity and the moon landing pushed humanity past it's contraints. pushing humanity forward.
# this is what nexus is for. pushing humanity forward." His "box = field" (ADDENDUM 2026-12-04, above) is now the format's word: kinds/core/
# box.eg opens `field <name> : <kind> id "…" uuid "…"` and writes it; `box` still opens (every file before reads); `field = value` stays a
# value. handler.eg and the native front's is_box_file know the word. emerge.exe at its fixed point (3d90eff3…). kinds/tests/field-word.eg 8/8.
# Not done here, and not read into his words: a field declaring its own constraints (the 2026-12-04 reading, "what it holds is its seed, and it
# may declare constraints"), still his to confirm. EGX's scenes, components and hooks are written with field (EGX L-090).

# ADDENDUM 2026-12-05 (0.60.732) — AD14: two kinds, relational and constraint (his)
# James, 2026-12-05, on EGX's layers: "The scenes should be fields also. Like what if each layer was a field also." · "Imposing field kinds?
# Relational fields and constraint fields?" · asked whether an element is owned by a layer or related to it, his choice: "Relations, not
# owners" · asked both kinds or relational only: "It's meant to be fluid and adaptive while remaining simple to use." (read as both, kept
# simple: the coder's reading). A review he passed on (ChatGPT) asked that kinds stay extensible and say what a field is for, not its shape;
# AD14 already makes them so (one file each, a template, delete the file and the kind is gone).
# kinds/relational.eg: from, to (an id or a list), as; owns nothing; the file form of his relational field's relate (field/field.eg).
# kinds/constraint.eg: on, value; required, min, max, one_of, none_of; hard by default, hard false negotiable; CRF-CIE-EG's constraint's checks
# (lang/cie/crf.eg), written as a field beside what it bounds instead of a value inside it (adapt.eg's constraints = [...] still reads).
# Both runs false, read by what holds them. First holder: EGX's scenes (EGX L-093, L-094). Not yet: Emerge's own judge (crf.eg) reading
# constraint fields, and field.eg's relate reading relational fields; the names are his to change (§16.8).
# James, 2026-12-05, after 0.60.732: "Simple not meaning low leverage or lacking power." As built, a relational field changes nothing on screen and a
# constraint field only refuses or says, and only EGX reads them. What his words ask (readings, order his; EGX PHASEMAP Phase 3): a relation that
# acts (fires a change field.eg's propose judges and records: his "if button is true, then change kind"); a negotiable constraint that adapts
# (draws a crossing value back to its boundary, recorded); both kinds held by every Emerge file (crf.eg, adapt.eg, field.eg's relate).

# ── ADDENDUM 2026-12-06 (0.60.733) — a long-running kind ends every turn at its gate's mark ──
# James, 2026-12-06: "now back to inference so you can get cilot working". Found on the way: COS's service (the service kind's handler,
# emerge/data/services/COS.exe) held 39 GB, then 29.6 GB eight hours after a restart. The native heap is one bump region freed only at a gate's
# region_end (rt.eg); service.eg keep (process.step every 200 ms, then pulse.step) and process.run looped with no pass. The rule, now kept by
# both: a kind that runs for long takes its gate's mark once, before its loop, and ends every turn at it, handing on only the loop's state.
# Kinds tests service, pulse, adapt, field-word pass. Not yet measured before and after; COS.exe not yet rebuilt or the service restarted.
# ADDENDUM 2026-12-05 (0.60.721) — the drawbridge layer kind: a system's way in, as boxes, on CRF-CIE-EG
# James, 2026-12-05: "no json. emerge.exe that contains both emerges crf-cie-eg and the systems drawbridge version ingrated into one." The second
# step of ADDENDUM 2026-12-04 (later). kinds/drawbridge.eg is a layer of a system's service box, and its hooks are boxes (kinds/hook.eg: does,
# needs, answers). An ask is a box file (the gate is the file, §5.18). It crosses CRF-CIE-EG (lang/cie/crf.eg: the hook declared, the ask
# carrying what the hook needs), and the verdict is in the ledger before anything runs (§7.8). Admitted, the system's own program answers with
# a box. The service kind gains --do hooks and --do ask, so emerge.exe <system>.eg is the service and the drawbridge as one.
# proc_start_io was Windows-only; it is now in rt.eg for Linux too, so the layer is tested on both. Compiler fixed point: stage 2 = stage 3.
# The proof system is EmergentGraphics (its repository: egx.eg, apps/hooks.eg, bin/egx-hooks.exe): scenes, check, shot and field were
# answered as boxes through the gate, a missing need and an unknown hook were refused there, and the ledger verifies and reads resonant.
# Open, next: COS reads <system>.eg (AD6). Its drawbridge route asks through emerge.exe --do ask, where today it runs <sys>/cli.eg in the
# interpreter and parses JSON. Then the rest of the systems, one at a time. Tests: kinds/tests/drawbridge.eg 9/9; adapt 9/9; pulse 5/5;
# crf.test 6/6; selfhost 16/16; native 116/117. The one failure, check_env_text drifted from lang/runtime.js, was already there: neither
# file was touched.
# Axioms: reuse before build (§8.6: crf.eg, box.eg, the ledger kind); the smallest unit first, each its own file (§3.5: drawbridge.eg,
# hook.eg); the gate is the file (§5.18); ledgers, not logs (§7.8); sovereignty (§5.9, §5.16: EGX's box and its hooks are in its own folder).

# ── ADDENDUM 2026-12-09 (0.60.820) — two kinds: condition and task (AD14; his) ──
# James, 2026-12-09: "build the .condition and .task nodes. tasks can be a lot. look at the phases, the spec" emerge/kinds/condition.eg (fields; not run) and emerge/kinds/task.eg (fields; opening it runs its run, exit 0
# done, nothing to run refused). Each one file; delete it and the kind is gone. Read by RAID (raid/pipeline/tasks.eg; L9).

# ADDENDUM 2026-12-09 — no JSON file at all (his; AD7's JSON half widened from declarations to everything)
# James, 2026-12-09, verbatim: "i want systems to anounce themselves to the cos ui as a new system. maybe the use cos api route? / no json file. at all"
# 2026-12-05 was "no json!! emerge only. no md no json." for declarations; this is every file. Counted (the coder's, 2026-12-09): 961 .json files
# tracked: 473 in _archive, 273 under a data/ folder (tracked against the rule "never commit data"), 38 Node's own (package.json, lockfiles,
# tool configs), the rest declarations and settings (cos 46, raid 22, lib 19, emerge 17, guardian 16, clear-glass 12, …). 77 .eg files read or
# write JSON (parse_json, to_json; raid/pipeline 23, emerge 10); Emerge's checker carries its builtins as JSON (native/check_env_text.eg), and
# window.eg reads window-screen.json.
#   AD7b_no_json_at_all:
#     depends_on: [AD7_yaml_and_markdown_into_his_format]
#     files: [emerge/kinds/convert/json.eg, emerge/emerge/lang/native/, emerge/emerge/lang/cie/, raid/, cos/]
#     does: in this order, each step proven before the next: (1) Emerge itself reads and writes no JSON (its checker's builtins, window's screen,
#       lang/cie: .eg boxes); (2) every .eg program that reads or writes JSON reads and writes .eg boxes instead (77 files); (3) every
#       declaration and setting converted by convert/json.eg, read back equal, the JSON removed (each system's own, one at a time); (4) the
#       data/ JSON untracked (it was never to be committed); (5) Node's own JSON (package.json and the rest) goes when Node goes (his "i want
#       node gone"); (6) _archive's 473 last, his call whether they convert or stay archived as they are. No new JSON is written from today.

# ── ADDENDUM 2026-12-10 — a core is defined by its kind; a kind replaces a kernel, an engine, a runtime (his; recorded, not built) ──
# James, 2026-12-10, verbatim: "core would be defined by kind which could be anything. which replaces kernals engines and runtimes" · "nodes
# should be fields. edges defined by constraints." · "emerge should be enforcing crf-cie-eg." · "the core is only what everything else depends
# on." The day consolidated: docs/architecture-spec/architecture-spec.spec ADDENDUM 2026-12-10 (consolidated), parts 1 and 2.
# The coder's reading, to confirm: AD9 and AD14 already make a kind one plain file (emerge/kinds/<kind>.eg) that emerge.exe opens a box file
# by. This widens it: a system's core is whatever kind it declares, and that kind is what other systems would call its kernel, engine or
# runtime; there is no separate kernel, engine or runtime. Each Nexus kernel, engine and runtime (lib/ the kernel, IM0d; the automation
# engine; the JS runtimes Node runs) is re-expressed as a kind, one at a time, as the JavaScript goes. A core holds only its load-bearing
# primitives; a kind's file is its core's shape, the field fills it. Emerge enforces CRF-CIE-EG at its edge: what is not, is refused, not
# converted (where first: to confirm). Not mapped as a phase yet.

# ── ADDENDUM 2026-12-16 — the process kind runs a core file: the core connects to the service (his) ──
# James Brooks, 2026-12-16: "connected to the compartment which connects to cos ui and the superviser. then the core connects to the service" ·
#   "it needs to be the main core" · "It all builds from the core." · earlier the same day: "stop using exes. its cos.eg" · "cos.exe is the only
#   exe in emerge that needs to run". Mapped as step (1) of docs/2026-11-02-cos-the-application-phasemap.spec (2026-12-16): "Emerge's process
#   kind runs a .eg named as its exe through COS.exe's cache".
# Built in emerge/kinds/process.eg (AD14), nothing beside it: a process whose exe is a .eg is compiled by kinds/core/handler.eg compiled() into
#   the cache COS.exe already keeps (key_of: the file's text and the compiler), then started as before; each start reads it again, so a changed
#   core file is built again on its next start. A process whose exe is a program runs as before. No exe is kept by any system.
# Limit, named: key_of hashes only the file named, not the modules it uses (the map's own note), so a change in a component alone is not yet
#   rebuilt; the core's lineage (tree/lineage.eg) is what will close it.
