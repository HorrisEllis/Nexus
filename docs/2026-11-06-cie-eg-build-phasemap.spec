# docs/2026-11-06-cie-eg-build-phasemap.spec — building CIE-EG's modules (emerge/emerge/spec/crf-cie-eg.spec), one phase per module.
# The decisions are James's (crf-cie-eg.spec section 12, D1–D10, all decided 2026-11-06); the cut into phases and the order are the coder's.
# Spec: emerge/emerge/spec/crf-cie-eg.spec. Each module's own build: entry there says what is built; a phase here says when and with what proof.

origin: >-
  James, 2026-11-06, the focus: "Emerge first then fiverr maybe? I’m struggling. Emerge is the highest leverage." · on the contract (D7):
  "New contract block" · offered the contract block as the next step: "Next".

status: "CIE1 BUILT 0.60.423. CIE2 BUILT 0.60.424. CIE3 BUILT 0.60.425 (the format; writing moves to CIE4). CIE4–CIE12 MAPPED 2026-11-06 (his CIE_D1: \"Start the JS removal now\")."

decisions:
  CIE_D1_remove_the_javascript_now:
    status: "DECIDED 2026-11-06 (his)"
    james: '"Remove the last of the JavaScript" · "When is it good enough to call it a full coding language" · asked what comes next, chose: "Start the JS removal now"'
    context: >-
      Measured before he chose: 23,525 lines of JavaScript in 119 files under emerge/emerge (lang 8,338 with its tests; compiler 6,197; tests
      5,335; top level 2,645 with server.js; lib, observe, core, siso 2,333), against 8,420 lines of .eg. The native compiler already rebuilds
      itself without Node on Linux (selfhost 16/16), but components, roads, the gate, the ledger and the contract run only on the JavaScript
      interpreter, the tools are JavaScript, and there is no Windows build. Offered: start now; Pillar's schema and PIL2 first; the
      interpreter only; map it first. The coder's answer to his question, said to him: by the usual bar (a compiler written in itself that
      builds itself) Emerge is a language now; by CIE-EG 0's own bar it is one when emerge.exe rebuilds itself on Windows with no JavaScript.
    chosen: "the removal starts now, in CIE-EG's order (native system, native tools, Windows); Pillar's schema and PIL2 wait (MOD-STORE stays in this map)"
  CIE_D2_the_door_in_emerge:
    status: "DECIDED 2026-11-06 (his)"
    james: '"Door in Emerge too" (asked what happens to server.js, the door COS runs and Nexus reaches on :4900, when the JavaScript goes)'
    context: "Offered: the door in .eg, served by emerge.exe; keep a thin JS adapter outside the language (CIE-005); decide later."
    chosen: "server.js is rewritten in Emerge and emerge.exe serves the door; COS runs emerge.exe in place of node server.js (CIE10, CIE11)"
    open: >-
      To bring to him when CIE10 is reached (not settled by the axioms): on Windows a socket needs ws2_32.dll, and CIE-EG 0 allows only
      kernel32 and the OS crypto library ("Nothing else is borrowed"). On Linux sockets are plain syscalls and the conflict does not arise.
    open_answered_2026_11_30: >-
      Answered by his E4 ruling (CIE12 decided_2026_11_30_E4_his): "so yes allow others i guess. though i would rather invent my own than use
      other dlls, but compatability is important. so yes." The ws2_32 option was laid out to him before it ("ws2_32: the network, CIE_D2").
      So CIE10's Windows door may use ws2_32 under the runtime's door. Asked of him the same day: "can we make the pipeline replace the rest of
      the js from emerge."
  CIE_D3_sha256_from_the_cpu:
    status: "DECIDED 2026-11-06 by his spec and axioms (CIE-004, 10.2, §0.1, §1.2)"
    context: >-
      CIE-004 (his, decided): "No invented cryptography: SHA-256 and AES-256-GCM from the OS or CPU." Checked in the container on 2026-11-06:
      the kernel refuses AF_ALG (errno 97, the Linux OS crypto interface), the CPU has sha_ni. The CPU's SHA-256 instructions are the same on
      Linux and Windows (no import, no allowlist question) and can be proved here (§0.1). A CPU without them is refused with a gap that names
      it (§1.2), never a software fallback (CIE-004); the OS library (Windows bcrypt, Linux AF_ALG) is added with the Windows target as the
      second source.
    cost_to_say: "Intel desktop CPUs before Ice Lake / Rocket Lake (e.g. 8th–10th generation Core) have no SHA-NI; on those the native ledger refuses until the OS source is added (CIE12)."
    chosen: "SHA-NI first (CIE2), the OS library second (CIE12)"

  CIE_D4_optional_parameters:
    status: "DECIDED 2026-11-07 (his)"
    james: '"I feel optional parameter's is always good."'
    context: >-
      sort_by(xs, f, "desc") was the one builtin with an optional argument, and Emerge had no optional parameters, so sort_by could not move from
      the interpreter's JavaScript into the Emerge prelude. Offered: (1) optional parameters in the language, the coder's recommendation; (2) a
      second name for the descending sort. He chose (1), and said it as a rule: optional parameters are always good.
    chosen: >-
      fn f(a, b = default): a missing argument takes its default, evaluated at call time after the parameters before it; a required parameter
      cannot follow an optional one. In the parser, checker, interpreter and emitter (JavaScript, until CIE11) and natively (front.eg,
      native/defaults.eg: an entry per shorter arity). sort_by moves into lang/core/prelude.eg as fn sort_by(xs, f, dir = "asc"); the interpreter's
      JavaScript sort_by and its comparer are deleted; lang/cie/sort.eg, the native stopgap, is archived as a duplicate.
  CIE_D5_after_emerge_warp2_then_the_field:
    status: "DECIDED 2026-11-07 (his)"
    james: '"once emerge is done then warp 2 and the relational constraint field."'
    chosen: >-
      The order after the JavaScript removal (CIE4–CIE13, CIE11 last): WARP 2 (EM2_warp_his_own) and the relational constraint field (RF1_relational_field,
      CF1_cfr_improved_with_rfr2, specced in warp/spec/warp-2.spec), then the field's view (CP11_the_diagnostic_map, expanded the same day).
      And Emerge debugs its own code when compiling: the checker runs inside the native compiler (CIE6 slice b); the JavaScript harness that judges
      check.eg today is temporary, until Emerge can do it (CIE9).
  CIE_D6_the_open_loop_20_sessions:
    status: "PROPOSED 2026-11-07 (his idea; three calls his, below)"
    james: '"what if we constrain it to 20 sessions, and then you use the framework to try to find a way around the contraint. like creating a open loop, until it's done. like tension building as creative fuel."'
    the_framework_pass: >-
      The coder applied his Innovation Toolkit (docs/innovation-toolkit.framework) to the constraint, three of its steps:
      (1) Section 4, constraints and deconstruct: Emerge's JavaScript measured by kind instead of as one number (22,865 lines on 2026-11-07):
          the interpreter core 4,295 (runtime, interpreter, emitter, parser, lexer, checker, components, ledger, contract, index, errors), the spec
          compiler 6,197 (compiler/), the tests 5,618, the door and the tools the rest. Deconstructed, the job is four different jobs, not one.
      (2) Section 3, find the gap: the interpreter core does not need porting — native already replaces it (every example and 211 checker programs
          equal), so it is retired at CIE11, not rewritten; the spec compiler may not belong in the language at all (spec tooling Idearium uses).
      (3) Section 6, map the leverage: the loop that ported the checker this session (harvest a corpus, the JS version's answers as the end state,
          write the .eg, judge by diff) needs no coder in the middle. It is an expectation test with a perfect oracle, and Idearium already has the
          machinery (the Emerge rung EMB1: write .eg, compiler-check, retry with the exact failure, judge by the expectation test). So the coder sets up
          each module's judge, and agents do the porting in a loop.
      Effect, an estimate to be checked against the work: the JS removal from about 15 sessions to about 8–10, leaving 10–12 of the 20 for WARP 2
      and the field. The coder's first estimates of the buckets were wrong (said ~5,500 and ~7,000; measured 4,295 and 5,618), corrected here.
    the_open_loop: >-
      A tension meter logged every session in docs/BENCHMARKS.md: JavaScript lines left against sessions left. When tension rises above the plan,
      the next session opens with a framework pass to find another way around, not more of the same.
    his_calls: >-
      (1) whether the 20 sessions cover the JS removal only, or through WARP 2 and the field; (2) whether the spec compiler (compiler/) moves out of
      Emerge to Idearium (sovereignty: its owner is the system that uses it); (3) whether the porting uses his Guardian agents (his machine, Remote
      Control) and/or sibling Claude Code sessions here (faster, spends his usage).
  CIE_D7_the_spec_compiler_moves_to_idearium:
    status: "DECIDED 2026-11-07 (his)"
    james: '"yeah move it, until we have something to slot in the gap it will leave. then we could even invent something ground up, thats another point of emerge. build towards a world a bit more me."'
    context: >-
      Asked, with the coder's recommendation: does the spec compiler (emerge/emerge/compiler/, 6,197 lines of JavaScript, spec tooling Idearium
      uses) move out of Emerge to Idearium, its user, by sovereignty, or get ported into Emerge as .eg (CIE8 as first mapped)?
    chosen: >-
      It moves to Idearium for now, as a relocation of existing code, not new code. Later, the gap it leaves in Emerge is filled by something
      invented ground up in Emerge, his: "build towards a world a bit more me".
    supersedes_in_part: >-
      EAS_D10 (his, 2026-11-05), "kg-builder stays Emerge's", kept (§0.3). That half is superseded by his words above; phase-specs being
      Idearium's still holds.
    the_coders_part: >-
      The cut into slices and the crossings named in CIE8. A JavaScript count that drops by moving code is said as a move, not as JavaScript
      removed from the system (TRUTH_OVER_COHERENCE).
    still_open: "the other three calls put to him the same day: who does the porting, what the 20 sessions cover (CIE_D6), CIE14 (b)"

phases:

  CIE1_the_contract_block:
    status: BUILT 0.60.423
    # James, 2026-11-06 (CIE-EG D7): "New contract block". 2026-11-06, after PIL1 was merged: "Next" (the coder had offered the contract block as
    # the next step in the focus, before Pillar's contracts, PIL2, which are written in it).
    depends_on: [EAS4_callers_through_the_door]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-CONTRACT]
    files: [emerge/emerge/lang/parser.js, emerge/emerge/lang/contract.js, emerge/emerge/lang/index.js, emerge/emerge/lang/runtime.js, emerge/emerge/lang/interpreter.js, emerge/emerge/lang/checker.js, emerge/emerge/lang/emitter.js, emerge/emerge/lang/cie/contract.eg, emerge/emerge/lang/test/contract.test.js, emerge/emerge/spec/crf-cie-eg.spec, emerge/emerge.cos]
    requires: [node]
    prerequisites: ["CIE-EG D7 decided (2026-11-06)", "Emerge's lock retaken after the change (scripts/emerge-lock.js --write)"]
    does: >-
      The contract block in the language (CIE-EG 6.1): contract <name> { version, text { }, gate { block_at max_steps checkpoint_every }, road A.h -> B.h }.
      Validated at parse (a road end not an identifier, an unknown setting, a second contract: refused). Defaults are the primitives' own values. Its
      contract_hash (SHA-256 over the canonical form, ECF) goes into the genesis entry and every checkpoint; its gate settings replace the
      primitives' for that run (max_steps the storm limit, checkpoint_every, block_at for observe); each road runs as a wire (a wire is a road).
      The same parse and hash written again in Emerge (lang/cie/contract.eg: parse_contract, contract_hash, roads_from), checked against the
      scaffold byte for byte. Not in this phase: emerge.exe's own parser (native front.eg) learning the block, with MOD-NATIVE-LANG; the gate's
      use of block_at to close a road (MOD-GATE).
    proof: "contract.test.js: the block parses and runs its roads; each refusal; the hash is in genesis and every checkpoint; changing the contract changes the hash; contract.eg gives the same hash as the scaffold; lang suites unchanged"

  CIE2_native_sha256:
    status: BUILT 0.60.424
    depends_on: [CIE_D1_remove_the_javascript_now, CIE_D3_sha256_from_the_cpu]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-SYSTEM]
    files: [emerge/emerge/lang/native/x64.eg, emerge/emerge/lang/native/codegen.eg, emerge/emerge/lang/native/rt.eg, emerge/emerge/lang/native/rt_text.eg, emerge/emerge/lang/test/native.test.js, emerge/emerge/lang/native/bin/emerge]
    requires: [node, "an x86-64 CPU with SHA-NI (CPUID leaf 7, EBX bit 29)"]
    prerequisites: ["selfhost green before and after (stage 1 == stage 2)"]
    does: "sha256(text or bytes) natively: CPUID check, padding in .eg, one SHA-NI compression per 64-byte block (an intrinsic); a CPU without it is refused by name"
    proof: "known-answer vectors (FIPS 180-4: empty, abc, the 448-bit and 896-bit messages, a million a's) equal to the interpreter's sha256; selfhost byte-identical"

  CIE3_native_ledger:
    status: BUILT 0.60.425
    depends_on: [CIE2_native_sha256]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-SYSTEM]
    files: [emerge/emerge/lang/cie/ledger.eg, emerge/emerge/lang/ledger.js, emerge/emerge/lang/test/ledger.test.js, emerge/emerge/lang/test/native.test.js, emerge/emerge/spec/crf-cie-eg.spec]   # expanded 2026-11-06 from rt.eg/codegen.eg: the format is an Emerge module, not the raw runtime
    requires: [node]
    prerequisites: []
    does: "ECF, the entry hash (domain tag, prev, seq, kind, body), genesis, checkpoints with the Merkle root, natively: the same bytes as lang/ledger.js"
    proof: "a program's ledger from emerge equals the interpreter's hash for hash (differential); ledger.test's known answers natively"
    # ── BUILT 0.60.425, its scope said: the ledger's format in Emerge (lang/cie/ledger.eg), the same bytes as lang/ledger.js interpreted and
    # native, and D5's text subset in both (decided by the axioms after his "no idea what that means"). A native program does not write its
    # own ledger yet: that needs the world natively (components, the gate), so it moves into CIE4, expanded the same day.

  CIE4_native_components:
    status: BUILT 0.60.431
    depends_on: [CIE3_native_ledger, CIE1_the_contract_block]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-SYSTEM]
    # files: world.eg and its fixtures added 2026-11-06 (slice a); lower.eg, the embedded world and the rebuilt compiler (slice b)
    files: [emerge/emerge/lang/cie/world.eg, emerge/emerge/lang/test/world/counter.eg, emerge/emerge/lang/test/world/counter.world.eg, emerge/emerge/lang/native/front.eg, emerge/emerge/lang/native/lower.eg, emerge/emerge/lang/native/emerge.eg, emerge/emerge/lang/native/world_text.eg, emerge/emerge/lang/native/ledger_text.eg, emerge/emerge/lang/native/bin/emerge, emerge/emerge/lang/test/world/counter_ledger.eg, emerge/emerge/lang/native/codegen.eg, emerge/emerge/lang/native/rt.eg, emerge/emerge/lang/test/native.test.js]
    requires: [node]
    prerequisites: []
    does: "compartments, constraints, signals, components, hooks, wires, the contract block and the gate (FIFO, storm limit) natively"
    proof: "the components examples and contract.test's programs give the same output and ledger natively as interpreted"
    # ── EXPANDED 2026-11-06 (from CIE3): the native world writes its ledger with lang/cie/ledger.eg (genesis with the contract hash, every
    # entry, checkpoints), and the proof becomes "a native run's ledger equals the interpreter's, hash for hash".

  CIE15_the_rest_of_the_language:
    status: BUILT 0.60.438
    depends_on: [CIE4_native_components]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-SYSTEM]
    files: [emerge/emerge/lang/native/front.eg, emerge/emerge/lang/native/lower.eg, emerge/emerge/lang/native/codegen.eg, emerge/emerge/lang/native/rt.eg, emerge/emerge/lang/cie/world.eg, emerge/emerge/lang/test/native.test.js]
    requires: [node]
    prerequisites: []
    does: >-
      Every example natively, equal to the interpreter: the .. range operator (hello), expect (idearium, modules), record and gap (tests), axiom
      (axioms), kind, template and spawn (primitives), whatif (whatif). Each refused by name today; each built into the native compiler or the
      world, never skipped. The census of 2026-11-06 (0.60.431) is the starting line: 2 of 8 examples equal.
    proof: "every examples/*.eg natively equals eg run, line for line (native.test 'every example')"
  CIE5_native_test:
    status: BUILT 0.60.436
    depends_on: [CIE4_native_components]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-SYSTEM]
    files: [emerge/emerge/lang/native/front.eg, emerge/emerge/lang/native/codegen.eg, emerge/emerge/lang/native/emerge.eg, emerge/emerge/lang/test/native.test.js]
    requires: [node]
    prerequisites: []
    does: "test blocks and expect natively; emerge test replaces eg test"
    proof: "every .eg test in the repository passes under emerge test with the same counts as eg test"

  CIE6_native_check:
    status: BUILT   # 2026-11-07: slice a 0.60.440 (check.eg), slice b 0.60.441 (the compiler runs it)
    depends_on: [CIE5_native_test]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-TOOLS]
    files: [emerge/emerge/lang/native/check.eg, emerge/emerge/lang/native/emerge.eg, emerge/emerge/lang/checker.js]
    requires: [node]
    prerequisites: []
    does: "the checker in .eg (lang/checker.js, 563 lines): emerge check"
    proof: "lang.test's check cases give the same diagnostics from emerge check as from eg check"

  CIE7_native_observe:
    status: BUILT   # 2026-11-07: slice a 0.60.442 (the observer), slice b 0.60.443 (the debugger); observe/cli.js (eg debug on a file) waits on CIE13
    depends_on: [CIE3_native_ledger]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-TOOLS]
    files: [emerge/emerge/observe/index.js, emerge/emerge/observe/gaps.js, emerge/emerge/observe/debug.js, emerge/emerge/lang/native/observe.eg]
    requires: [node]
    prerequisites: []
    does: "observe and debug (observe/*.js, 728 lines) in .eg"
    proof: "observe.test and debug.test answers equal from the .eg"

  CIE8_spec_compiler_in_emerge:
    status: BUILT 0.60.480   # 2026-11-07: moved, not ported (his CIE_D7); slices a 0.60.444, b, c, d 0.60.480
    depends_on: [CIE6_native_check, CIE_D7_the_spec_compiler_moves_to_idearium]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-TOOLS]
    files: [emerge/emerge/compiler/kg-builder.js, emerge/emerge/compiler/pipeline.js, emerge/emerge/compiler/tier-contract.js, emerge/emerge/compiler/target.js, emerge/emerge/compiler/*.eg]
    requires: [node]
    prerequisites: ["a YAML reader in .eg (the specs are YAML)"]
    does: "the spec compiler (compiler/*.js, 6,197 lines) ported to .eg: emerge build-spec, emerge check-spec"
    proof: "check-spec gives the same report from the .eg on every registered spec (test-substrate-spec's list)"
    # ── EXPANDED 2026-11-07 (his CIE_D7): not ported, MOVED to Idearium, until Emerge has its own ground-up replacement ──
    # James: "yeah move it, until we have something to slot in the gap it will leave." Census the same day: compiler/ 6,197 lines in 15 files.
    moved_by_his_d7:
      to: "idearium/spec-engine/compiler/ (beside phase-specs.cjs, already Idearium's)"
      crossings_to_design_out_first:
        - "compiler → Emerge's language (emit-emerge.js, t2-gate.js require ../lang): through Emerge's command line (lang-check, as Idearium's emerge-rung already does)"
        - "compiler → ../siso (kg-builder, pipeline, gap-field, invariants, reply engines: Event, Gate, Stream, StreamLog): a copy in Idearium's folder, named as a duplicate for PIL5's census, until Pillar's contracts replace both"
        - "compiler ↔ chunk/ (kg-builder needs buildChunk; chunk/index.js needs compiler/host): a cycle. Emerge must not come to depend on Idearium (CIE-005), so chunk's use of host is cut first"
        - "Emerge's own users: lib/compiler.js (the door's /compiler/* routes), events-compiler.js, registry-components.js, verify.js, build-spec.js and seven test files move with it, or answer by name that it moved (§1.2)"
      callers_to_repoint: [idearium/compiler-bridge.js, idearium/spec-engine/phase-specs.cjs, idearium/api/index.js, guardian/server.js, copilot/module-builder.js, lib/build-pipeline.js, lib/spec-collect.js, cortex/boot.js]
      slices:
        a: "the crossings designed out inside Emerge first (chunk's cycle; ../lang through the CLI), no move yet; Emerge's suites unchanged"
        b: "the compiler copied to Idearium with its tests; Idearium serves POST /api/idearium/compiler/compile|build|run|check, the CLI rows and a command; outputs equal Emerge's on every registered spec"
        c: "the callers repointed one at a time, each caller's suite unchanged"
        d: "Emerge's copy archived (_archive, §0.3), its door's /compiler/* answering where it moved; the tension meter counts it as moved, not removed"
      proof: "every registered spec compiles to the same files through Idearium as through Emerge before the move (test-substrate-spec, kg/tier/target/build-spec suites moved); Emerge's suites green without compiler/"
    files_added_2026_11_07: [idearium/spec-engine/compiler/, emerge/emerge/lib/compiler.js, emerge/emerge/chunk/index.js, emerge/emerge/events-compiler.js, emerge/emerge/registry-components.js, emerge/emerge/verify.js, emerge/emerge/build-spec.js, idearium/compiler-bridge.js, idearium/api/index.js, guardian/server.js, copilot/module-builder.js, lib/build-pipeline.js, lib/spec-collect.js, cortex/boot.js]
    # ── 2026-11-07, slice a BUILT 0.60.444, his "as long as its removed from emerge." ──
    # Done: the compiler no longer requires Emerge's language (emit-emerge.js, t2-gate.js). It asks Emerge's command line through
    # compiler/emerge-check.js, with the same messages word for word. Corrected: the chunk/ "cycle" named above was a comment only
    # (chunk/index.js never requires compiler/), so chunk/ is simply part of the compiler's family and moves with it. Left for slice b: ../siso,
    # ../version, and Emerge's own users (lib/compiler.js, verify.js, build-spec.js, events-compiler.js, the tests).
    # Cost, said: each check now boots Emerge and starts lang-check. build-spec.test went from 0.7 s to 27 s, target.test from 0.1 s to 7 s
    # (74 checks at about 95 ms). Slice b removes most of it: Emerge's running door over HTTP (no boot per check), and the builtin probes
    # batched into one program (the checker reports every error with its line).
    slice_a_built: "0.60.444"

    # ── 2026-11-10, slices b, c and d BUILT 0.60.480. His words: "do it" (2026-11-07) · "Continue. I meant. merge other branches" (2026-11-10).
    # b: the family copied to idearium/spec-engine/spec-compiler. Its own package.json is CommonJS inside Idearium's ES modules, and its version
    #    starts at Emerge's at the move. Proven equal: kg-builder output on all 47 registered specs, crf-cie-eg.spec's T0/T1 compile 28 of 28 files.
    # c: Idearium serves POST /api/spec-compiler/compile|build|run|check. compiler-bridge, phase-specs and the emerge.compile action run it
    #    in-process; guardian, copilot's module-builder, lib/build-pipeline and lib/spec-collect go through Idearium's door. The first pass was
    #    lost uncommitted in a container restart and redone the same way.
    # d: Emerge's copy archived with git mv (_archive/2026-11-07-emerge-spec-compiler-moved, 9,827 lines of JS). Emerge's door keeps its
    #    /compiler/* nodes, answering 410 with the new route (lib/compiler.js, 12 lines). package.json scripts, event-taxonomy and the
    #    registry entry are updated. Nexus's references are repointed: system-check (Emerge's entry is now server.js), diagnose, the substrate,
    #    direct-compile, system-check and audit tests.
    # Emerge's JavaScript: 23,026 → 13,213, by the move. That is code moved, not removed: Idearium carries it until his ground-up replacement.
  CIE9_tests_in_emerge:
    status: OPEN
    depends_on: [CIE5_native_test, CIE8_spec_compiler_in_emerge]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-TOOLS]
    files: [emerge/emerge/lang/test/*.js, emerge/emerge/test/*.js, emerge/emerge/tests/*.js]
    requires: [node]
    prerequisites: []
    does: "the test harnesses (5,335 lines of JavaScript) rewritten as .eg tests run by emerge test"
    proof: "the same cases, the same counts; a planted fault fails each"

  CIE10_the_door_in_emerge:
    expanded_2026_12_06_inference_door_built: >-
      James Brooks, 2026-12-06: "full emerge." inference's process is now emerge.exe's: inference/_archive/door.eg built to door.exe (no node.exe for it),
      listening on 127.0.0.1:3749 with the native net_* builtins, beating to COS, its jobs on disk as .eg boxes. Measured on his PC: 10.3 MB, flat
      over 600 requests. The first system served by emerge.exe; what it does and what is not yet: PC25 expanded_2026_12_06_the_door_in_emerge.
    status: OPEN   # slice a BUILT 0.60.674 (door.eg: health, status, nodes, routes matched; commands still JS answer 501 naming their file)
    expanded_2026_12_02_slice_a: >-
      James Brooks, 2026-12-02: "Replace node with emerge". Slice a (the coder's): native net_listen, net_accept, net_read (WS2_32, 127.0.0.1) and list_dir on Windows (FindFirstFileA, found missing by this slice) in rt_win.eg; emerge.exe at fixed point ba586d3a. emerge/emerge/door.eg serves GET /health, /status, /nodes/:type, /nodes/:type/:id from the node files and matches all 16 routes; a route whose command is still JavaScript answers 501 naming it and its file (lib/lang.js, lib/compiler.js, lib/handoff.js, lib/modules.js). Run beside the live door on :4911: /health, /nodes/route/<id> equal; /status, /nodes/route, /nodes/command, /nodes/component equal as sets (order: names, not load order); 18 MB flat over 200 requests against node's 73 MB. Not yet: the commands (slices b…), /contract, the handoff drain, the heartbeat bus; COS running door.exe on :4900 is his call when the commands are in.
    depends_on: [CIE_D2_the_door_in_emerge, CIE5_native_test, CIE8_spec_compiler_in_emerge, PC18b_inference_answers_through_its_drawbridge, CS12_every_system_on_its_drawbridge, MG2_genesis_compartments_through_the_registry, PG4_place_and_admit]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-TOOLS]
    files: [emerge/emerge/server.js, emerge/emerge/door.eg, emerge/emerge/lang/native/rt.eg, emerge/compartment.json, inference/drawbridge/drawbridge.eg, inference/server/server.eg, inference/inference.cos, raid/idearium/spec-engine/templates/genesis.spec]
    requires: [node, "sockets: Linux syscalls; Windows: CIE_D2's open question first"]
    prerequisites: ["his answer to CIE_D2.open before the Windows door"]
    does: "the door on :4900 (POST /compiler/*, /lang/*, the CLI) served by emerge.exe; COS runs emerge.exe in place of node server.js"
    proof: "lang-door and test-emerge-in-nexus green against the .eg door; Nexus's callers unchanged"

    expanded_2026_12_03_why_emerge_exe_for_every_system:
      james: >-
        "emerge.exe to replace each node.exe instance. each server.js. emerge.exe using a database for storage. drawbridge for the door way in.
        interaction contract. event bus. database for the event ledgers, file modifications nd history, node tables, indexes, all of the backed
        management on a database. access ledger." · "also database per system. tables per data type. schemas per table." · (on the coder's
        "This saves only Node's own baseline, roughly 30–50 MB per process") "thats well over 500 mb...." · "emerge would be completely built
        for nexus, so no redunancy, and architectural consistency so less frictino" (2026-12-03)
      context: >-
        Asked what costs the RAM. Measured that day: 17 node processes held ~3.3 GB (Versionium 1.5 GB and its health not answering, the
        orchestrator 457 MB, Cortex 310 MB, Idearium 244 MB); a 3b model's engine 2.3 GB; Electron and COS's windows ~1.5 GB. The coder ranked
        the database first (tables queried, not loaded whole into memory: each system's node store today is <system>/data/node-index, one JSON
        table per node type, read into memory) and undersold the runtime; his correction stands: 17 baselines are 500–850 MB, and an Emerge
        built only for Nexus carries no runtime it does not use.
      does: >-
        The reason this phase exists, in his words: every system's server.js an Emerge program served by emerge.exe, its door the drawbridge
        (the interaction contract and the event bus as one), its storage a database of its own (a table per data type, a schema per table:
        the event ledgers, file changes and history, node tables, indexes, the access ledger). Measured before and after on one system first
        (the coder's proposal: Versionium) so the saving is a number, not a claim.
      to_confirm_his: >-
        "mental models for anything that doesn't need ram. use it like a swap file, then use the context window for the most important" —
        asked the same day whether that is RAID's mental-models compartment (L1) or a new paging tier; open.

    expanded_2026_12_05_inference_first_built_from_genesis:
      james: >-
        "yes, inference needs built using genesis. could be the first full emergent system. we talked about the phases for the drawbridge and
        the emerge.exe replacing the server.js. can you find those?" · "Yes, write it" · the same day, before it: "it only runs the model it
        needs. contract driven" · "yeah raid should be in charge of that. dag and contract hub" (2026-12-05)
      context: >-
        Found that day: inference has its engine (llama-server b12716, CUDA 12.4) and five models on disk, declared to COS's supervisor
        (inference/inference.cos, on demand), but nothing called them: Co-pilot still asked the uninstalled Ollama, and the one engine the
        coder started outside any run died on memory (COS's own service process holding 39 GB RAM, 0.1 GB commit left). COS › Data by system
        that day (his screenshot): versionium 37.3 GB, inference 23.3 GB (the model files), 64.2 GB in all. Measured against "Measured ...
        on one system first (the coder's proposal: Versionium)" above (§8.8, the newer wins; the earlier kept, §0.3).
      does: >-
        The first system served this way is inference, built from genesis (raid/idearium/spec-engine/templates/genesis.spec, MG2's archetype):
        the first fully emergent system. Its server is an Emerge program run by emerge.exe (no node process for it); its door is its
        drawbridge (its registry, event bus and interaction contract as one, CS12), bridged by emerge.exe on two edges: to COS's supervisor
        (start, stop, health, its engines as its declared processes) and to RAID (asks in, contracts, the DAG's model bookings of PG4);
        its storage is its own database (tables per data type, a schema per table: models, engines, settings, the ask ledger, each step's
        expected and real use). Its asks are PC18b's (inference answers through its drawbridge), its callers come through RAID (PC18c), its
        settings on its own page (PC18d). Versionium follows once inference is measured.
      depends_on_added: [PC18b_inference_answers_through_its_drawbridge, CS12_every_system_on_its_drawbridge, MG2_genesis_compartments_through_the_registry, PG4_place_and_admit]
      files_added: [inference/drawbridge/drawbridge.eg, inference/server/server.eg, inference/inference.cos, raid/idearium/spec-engine/templates/genesis.spec]
      proof: >-
        On his PC: inference's process is emerge.exe (no node.exe for it), its memory before (today's inference processes) and after, as
        numbers; one ask from a DAG step, booked by RAID, answered by the 3b through inference's drawbridge, the engine started for that step
        and stopped after; inference's data read through its routes only (MG2's census).
  CIE11_retire_the_interpreter:
    status: OPEN
    depends_on: [CIE6_native_check, CIE7_native_observe, CIE9_tests_in_emerge, CIE10_the_door_in_emerge]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-TOOLS]
    files: [emerge/emerge/lang/*.js, emerge/emerge/lib/*.js, emerge/emerge/core/*.js, emerge/emerge/siso/*.js, emerge/emerge/*.js, _archive/emerge-js]
    requires: [node]
    prerequisites: ["nothing in Nexus requires emerge/emerge JavaScript (the census)"]
    does: "the JavaScript is archived, not deleted (§0.3): emerge/ holds .eg only; the stage-0 scaffold kept in the archive"
    proof: "git ls-files 'emerge/emerge/*.js' outside the archive is empty; every suite green"

  CIE13_native_system_primitives:
    status: OPEN   # slice a BUILT 0.60.502 (now_ms, sleep_ms, path_exists); slice b BUILT 0.60.510 (is_dir, make_dir, list_dir, move_path, remove_path natively); slice c BUILT 0.60.512 (proc_run, proc_start, proc_wait, proc_wait_ms, proc_signal); left: watching a folder, timers, stderr, Windows, Pillar's contracts
    depends_on: [CIE_D1_remove_the_javascript_now, PIL2_contracts, CIE5_native_test]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    files: [emerge/emerge/lang/native/rt.eg, emerge/emerge/lang/native/codegen.eg, emerge/emerge/lang/native/sys_process.eg, emerge/emerge/lang/native/sys_clock.eg,
            emerge/emerge/lang/native/sys_file.eg, emerge/emerge/lang/test/native-sys.test.js, emerge/emerge/spec/crf-cie-eg.spec]
    requires: [node, "Linux syscalls (fork/execve/wait4/kill, clock_gettime, nanosleep/timerfd, getdents64/stat/inotify); Windows in CIE12 through kernel32 (CreateProcess, QueryPerformanceCounter, CreateWaitableTimer, FindFirstFile)"]
    prerequisites: ["Pillar's Process, Clock and File contracts (PIL2, expanded 2026-11-06)"]
    does: >-
      His "code primitives to replace javascript. using pillar": Process, Clock and File as builtins of emerge.exe, from the kernel directly
      (no libc, as the native compiler already is), each conforming to its Pillar contract. With CIE10's Port, they are what COS's manager
      needs to be written in Emerge: serve its routes, supervise each system's process, schedule and time the gates.
    proof: "a native program spawns a child, reads its exit code, kills one that hangs; times a 50 ms timer; lists and watches a folder; each case from its Pillar contract"
  CIE14_the_gaps_found_while_coding:
    status: OPEN
    expanded_2026_11_08_pc: >-
      Found mapping the pipeline canvas (docs/2026-11-08-pipeline-canvas-phasemap.spec PC_D4; James, 2026-11-08: "using emerge as the language"):
      Emerge has read_file and parse_json but no YAML reader, and every node file (.pipeline, .procedure, .task, .gate) is YAML in the shared
      envelope; and no folder listing (CIE13's sys_file). Gap: parse_yaml (and the envelope's reader) as an Emerge builtin; until then PC1's tests feed
      JSON and a JS harness converts the tree's YAML, named as temporary.
    depends_on: [CIE_D1_remove_the_javascript_now, CIE4_native_components]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-SYSTEM]
    files: [emerge/emerge/lang/native/front.eg, emerge/emerge/lang/native/codegen.eg, emerge/emerge/lang/native/rt.eg, emerge/emerge/lang/native/lower.eg, emerge/emerge/lang/parser.js, emerge/emerge/lang/test/native.test.js]
    requires: [node]
    prerequisites: ["for (b): his call, a language change both parsers carry"]
    does: >-
      His "expanding emerge while you do" (2026-11-06): the gaps found while writing world.eg and lower.eg, each built into Emerge, none worked
      around in silence. (a) Lenses frozen natively, so writing Counter.state raises the interpreter's read-only error (examples/counter.eg's one
      differing line). (b) Newlines inside a map literal end statements in a lambda written there; today the lambda's lines run together. Both
      parsers change, so it is his to say. (c) Native refuses a change through a let or a parameter, as the checker does. (d) stderr natively, for
      the unrouted notice and errors written by programs. Keywords as names (state, on, emit, compartment) are the grammar's, not a gap: named,
      not changed, unless he asks.
    proof: "examples/counter.eg native equals the interpreter line for line; a lambda in a map literal runs each line; native refuses a let write as the checker does"
  CIE12_windows:
    status: OPEN
    depends_on: []
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE-WINDOWS]
    files: [emerge/emerge/lang/native/pe.eg, emerge/emerge/lang/native/rt.eg, emerge/emerge/lang/native/codegen.eg, emerge/emerge/lang/native/rt_win.eg, emerge/emerge/lang/native/rt_win_text.eg, emerge/emerge/lang/native/emerge.eg]
    expanded_2026_11_30_emerge_exe_now: >-
      James, 2026-11-30: "want to get emerge.exe built." · asked whether to build CIE12 before CIE10 and CIE11 (the map's order), his answer:
      "Yes, CIE12 now". So depends_on was [CIE11_retire_the_interpreter] and is [] by his call: Windows output needs none of CIE10/CIE11 (the
      interpreter is only stage 0, as on Linux). The design is his Progress-2026-11-30b draft (emerge-windows/PLAN.md, rt_win.eg: rt.eg's sys6
      answered by win_sys6 over KERNEL32; a win_call intrinsic; --target windows). The coder's changes to it, for his 16 GB machine: the heap is
      reserved and committed 16 MiB at a time where it is first touched (a vectored exception handler, as Linux's MAP_NORESERVE), not up to 8 GB
      at start; the stack is committed by the .exe header (64 MiB), not probed. Slices: (a) BUILT 2026-11-30: --target windows, hello.exe,
      Looking Glass tests/core.eg 93 checks and render_bmp.eg's two frames equal to their goldens, Linux output byte for byte unchanged;
      (b) BUILT 2026-11-30: emerge.exe compiles itself: stage 1 (the interpreter, 54 s) == stage 2 (emerge.exe, 3 s) == stage 3 (1 s),
      654acffd…; committed as native/bin/emerge.exe, and the Linux native/bin/emerge regenerated by emerge.exe equals the interpreter's
      stage 0 (d1b15a44…), so no Node is needed on Windows to rebuild either; (c) every suite under emerge.exe (native.test and selfhost.test
      run Linux binaries: they need a Windows runner); (d) SHA-256 from the OS as the second source
      (CIE_D3): the OS's is bcrypt.dll, not KERNEL32, so it waits on E4 (his: kernel32 only, or more DLLs).
    decided_2026_11_30_E4: >-
      Asked: should emerge.exe stay KERNEL32-only, or also use user32/gdi32/bcrypt? His answer, 2026-11-30: "this is os agnostic" · "100% emerge".
      CORRECTED the same day, his: "im saying by allowing other dlls" — the reading below was the coder's and wrong; E4 is NOT decided. He asked
      for the leverage of allowing other DLLs (what each would do), with Emerge OS-agnostic and 100% Emerge. The wrong reading, kept:
      no OS library does Emerge's work. The OS is only the door (KERNEL32 on Windows, the
      kernel on Linux: read, write, files, memory, time, exit); everything above it, hashing included, is Emerge. So slice (d) is dropped:
      SHA-256's second source is not the OS's bcrypt; Emerge's own SHA-256 (CIE2: the CPU's SHA instructions, and its plain Emerge code) stays
      the only one, and no DLL beyond KERNEL32 is imported by emerge.exe. Open, asked of him: whether "os agnostic" also means rt.eg should
      stop speaking Linux's system-call numbers (today win_sys6 translates them) and call one neutral door that each OS answers.
    decided_2026_11_30_E4_his: >-
      DECIDED, his, 2026-11-30, after the leverage of each DLL was laid out (user32 + gdi32: windows and drawing; ws2_32: the network, CIE_D2;
      bcrypt: a second SHA-256, CIE_D3): "yes this is to replace electron. so yes allow others i guess. though i would rather invent my own than
      use other dlls, but compatability is important. so yes. This is the framework for making emerge applications."
      So: emerge.exe and the programs it builds may import Windows DLLs beyond KERNEL32, for compatibility; each sits only under the runtime's
      door, the Emerge above it unchanged. His direction kept beside it: he would rather invent his own than use other DLLs, so a DLL is the
      compatible door of today, not the design. What this is for, his words: replacing Electron; the framework for making Emerge applications
      (Looking Glass, docs/looking-glass/roadmap-phasemap.spec). Which DLL each phase uses is named in that phase when it is built; nothing is
      built by this decision alone.
    requires: ["Windows x86-64 (his machine, through Remote Control)"]
    prerequisites: []
    does: "kernel32 imports and the PE import table; SHA-256 from the OS library as the second source (CIE_D3); emerge.exe rebuilds itself on Windows byte for byte"
    proof: "on his machine: emerge.exe stage 1 == stage 2; every suite green under emerge.exe"

  # ── Emerge's own specs (ES), 2026-12-04: the ground-up replacement his CIE_D7 waited for. A branch off today's main line (his: "this is why i
  # wanted branching in the pipeline for that kind of thing. like when we diverge towards something else."); his order puts it third. ──
  ES1_the_spec_shape:
    status: MAPPED 2026-12-04
    james: '"like the system has a full spec of everything. identity(kind and file name) context (history and relationship if applicable) intent(what its functions, capabilites, and purpose serve.) like the gap field primitives. as clean and ledgable as possible." · "need to map everything needed for any type of system while remaining agnostic." (2026-12-04)'
    depends_on: []
    files: [emerge/kinds/spec.eg, emerge/kinds/schema.eg, pillar/contracts/contracts.eg]
    does: >-
      A spec is a .eg box file of kind spec: identity (its kind and file name), context (its history and its relations), intent (its functions,
      capabilities and purpose), in the shape of Pillar's primitive contracts (id, meaning, gives, fails, from, version; pillar:gap the model).
      Agnostic: one shape for a primitive, a component, a module or a system. New parts are specced in it from now on; an old .spec is converted
      when next touched, there and back, compared (AD3's rule).
    proof: "a component, a module and a system each specced as one box file, read back as node data, and refused when identity, context or intent is missing"
  ES2_the_deterministic_tiers_in_emerge:
    status: MAPPED 2026-12-04
    depends_on: [ES1_the_spec_shape]
    files: [emerge/kinds/spec.eg, idearium/spec-engine/spec-compiler/compiler/emit-emerge.js, idearium/spec-engine/spec-compiler/compiler/pipeline.js]
    does: >-
      The compiler's T0 and T1 (the files and the scaffold, zero tokens) rewritten in Emerge as the spec kind's handler, reading ES1 specs, the
      build host asked first, checked by Emerge's own checker (lang/cie/check.eg), not the JavaScript one. Kept because they earned it (CC-001 to
      CC-005 of SPEC_COMPILER.spec).
    proof: "for every spec converted both ways, the Emerge tiers write the same files as the JavaScript ones"
  ES3_the_gap_field_and_invariants_as_primitives:
    status: MAPPED 2026-12-04
    depends_on: [ES1_the_spec_shape]
    files: [idearium/spec-engine/spec-compiler/compiler/gap-field-engine.js, idearium/spec-engine/spec-compiler/compiler/invariants-engine.js, emerge/emerge/field/field.eg, pillar/contracts/contracts.eg]
    does: >-
      The gap field (four axes per node) and the invariants (hard checks after every build) rebuilt in Emerge on Pillar's primitives (pillar:gap,
      pillar:constraint) and judged by the field (RF1 field.eg), so a spec's gaps and violations are field readings, not a separate engine.
    proof: "the fixtures of gap-field.test.js and invariants.test.js give the same gaps and violations from the Emerge version"
  ES4_a_chunk_per_primitive:
    status: MAPPED 2026-12-04
    james: '"that way we can map first then each primitive be chunked like emerge does automatically." (2026-12-04)'
    depends_on: [ES2_the_deterministic_tiers_in_emerge, ES3_the_gap_field_and_invariants_as_primitives]
    files: [idearium/spec-engine/spec-compiler/chunk/index.js, idearium/spec-engine/spec-compiler/compiler/tier-contract.js]
    does: >-
      T2 and T3: each primitive of a mapped spec becomes one chunk with only what it needs (CC-004) and its token budget (CC-003), handed to the
      local model ladder smallest first (EMB2), compiled and tested before it lands; a failed chunk is split smaller before it escalates (his
      2026-11-19 rule).
    proof: "a mapped component is built chunk by chunk by a local model, each chunk compiled and tested, with the ledger of every attempt"
  ES5_one_workshop_shape:
    status: MAPPED 2026-12-04
    depends_on: [ES1_the_spec_shape]
    expands: [WK1_the_workshop_is_blocks_from_the_templates, BC3_templates_to_start_from, BC7_the_workshop_moves_into_cos]
    files: [idearium/lib/workshop.js, idearium/ui/workshop.html]
    does: >-
      The workshop makes and edits ES1 specs and their templates (kind templates, editable, saved, removed) and nothing else, so the workshop
      and the quick spec stop making two shapes (found 2026-10-05). Where it lives follows BC7 (into COS).
    proof: "a spec made in the workshop and one made by the quick spec are the same shape, both opened by the spec kind"
  ES6_the_javascript_retired:
    status: MAPPED 2026-12-04
    depends_on: [ES2_the_deterministic_tiers_in_emerge, ES3_the_gap_field_and_invariants_as_primitives, ES4_a_chunk_per_primitive]
    files: [idearium/spec-engine/spec-compiler/]
    does: "When ES2 to ES4 match the JavaScript on every registered spec, the JavaScript spec compiler (~10,000 lines) is archived with git mv (§0.3)."
    proof: "the registered specs compile the same with the JavaScript gone"

  RB1_a_program_carries_only_what_it_reaches:
    status: BUILT 0.60.889
    depends_on: []
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE]
    files: [emerge/emerge/lang/native/codegen.eg, emerge/emerge/lang/native/bin/emerge, emerge/emerge/lang/native/bin/emerge.exe, docs/BENCHMARKS.md]
    origin: >-
      James Brooks, 2026-12-11, after the domain tests showed every program carries the whole runtime (a hello world 193 KB): "Okay so runtime
      should be broken down" · "Changing the paradigm. Reinventing computer science". His law §3.5: every component broken down as much as possible.
    does: >-
      After code generation, before the ELF or PE is written: the program's code and data are cut into units (each function, lambda, module
      start, thunk; each data piece at its label), every reference between them (rel32, abs64) is an edge, and only what is reachable from
      _start is kept. The runtime (rt.eg), the prelude and every embedded module stop riding along whole: a program carries what it reaches.
      Nothing about meaning changes: the same program, the same output, fewer bytes.
    proof: "hello world and the compiler itself smaller (bytes before and after); the compiler rebuilds itself to a new fixed point (stage 2 == stage 3, Linux and Windows); every suite as before (spec 16, field 55, EGX 872, Emergence 179); the riff's samples hash unchanged"
  RB2_the_runtime_in_pieces:
    status: MAPPED 2026-12-11 (expanded the same day, his words below)
    depends_on: [RB1_a_program_carries_only_what_it_reaches]
    spec: emerge/emerge/spec/crf-cie-eg.spec
    blocks: [MOD-NATIVE]
    files: [emerge/emerge/lang/native/rt.eg, emerge/emerge/lang/native/rt_win.eg, emerge/emerge/lang/native/rt_text.eg, emerge/emerge/lang/native/rt_win_text.eg, emerge/emerge/lang/native/emerge.eg, emerge/emerge/lang/native/codegen.eg, emerge/kinds/core/]
    origin: >-
      James Brooks, 2026-12-11, after RB1: "A core defines the primitives bundle. Could be anything. Kernal engine runtime" · before it, 2026-12-10
      (docs/architecture-spec/architecture-spec.spec ADDENDUM 2026-12-10, parts 2 and 4): "core would be defined by kind which could be
      anything. which replaces kernals engines and runtimes" · "the core is the primitives that define the shape of the structure of the field
      ... each core is a bundle of its components, then each component is a bundle of its primitives, the a bundle of each function".
    does: >-
      Expanded from "rt.eg split into files" (§8.8: the newer request wins; the first wording is kept in the ledger). The runtime stops being a
      fixed, privileged module the compiler always loads. A core, by its kind, declares the bundle of primitives it is made of, as data; the
      compiler links the bundle the core declares, and RB1 keeps only what the program reaches inside it. Today's runtime becomes one core of
      kind runtime (rt.eg's parts, each its own file by what it does, §3.5); the Windows half (rt_win.eg, appended today by a hardcoded
      `if target == "windows"`) becomes the Windows core's bundle; a kernel (no operating system under it), an engine (EGX's), or a platform not
      yet built (WebAssembly, ARM64) is another core of another kind, declaring its own bundle. Nothing about a program changes when its core's
      bundle is split: the same program, byte-identical output.
      Readings to confirm with him (not decided by the coder): (a) whose core declares the bundle, the platform's (Linux, Windows, bare metal),
      the program's own (<project>.eg), or both nested (the program's core inside the platform's); (b) whether the declaration is a box in the
      core file (`field primitives : bundle ...`), read as data like spec.kind.eg's shape.
    proof: "the same programs byte-identical before and after (hello, the compiler's fixed point, EGX goldens, the riff's hash); the Windows bundle chosen by the core's declaration, not by the compiler's if; each primitive file's bytes listed"
    status_slice_a: "BUILT 2026-12-13 (0.60.901): each platform's core declares its runtime bundle as data (emerge/emerge/lang/native/platforms.eg); the compiler joins the parts the target's bundle names, the hardcoded if target == windows gone; programs byte-identical before and after on both targets (emg33-cli, terrain, narrow tests); compiler fixed point 3e87c7ed"
    status_slice_a_corrected: "2026-12-13 (0.60.902), his: \"Nothing should be hard coded.\" The bundles table in platforms.eg was itself a hardcode; each platform's core is now its own box file (emerge/kinds/core/platforms/linux.eg, windows.eg), read when a program is built; a missing core, or a part the compiler does not carry, is refused by name. Programs byte-identical again on both targets; fixed point 09e9b3ce. Found, not yet fixed: codegen.eg's own target list (\"no target plan9 (linux, windows)\"), the next hardcode."
    status_slice_a2: "BUILT 2026-12-13 (0.60.903), his: \"Let's get that and everything that the core need implimented to the core.\" Every decision the compiler made by the target's name comes from the platform core file: bundle, system, suffix, backslashes, doors; codegen holds no target list. 5 programs x 2 targets byte-identical; fixed point bd680c78. Still in code, said: the command line's default target (linux) and the systems the code generator can write for (linux, kernel32: what it is able to emit, not a list of platforms)."
    expanded_2026_12_13: >-
      His words that drive the slices after a: "Everything I said today is for emerge. Each layer as a constrain field, each relational field
      is the interaction point between points. Each component is a bundle of its previous layer. Each component is a field, structured by the
      bundle of then previous but not strictly limited by it ... That's each component, each layer, each core, each project." · "Yeah that's
      why we need to change it. The compiler updates previous iterations automatically and the language encoder is modular. A field also. The
      shape of the structure is the constraints. The field is the contents." Read (the coder's, to confirm): slice b, the program's own core
      (<project>.eg) declares its bundle nested in the platform's; slice c, rt.eg split into its parts by what they do, each a member of the
      bundle; with W7, a changed bundle propagates to what was built from it.
    decided_2026_12_12: >-
      His answers to the two readings (2026-12-12, asked which core declares the bundle and how): (a) "Both, nested": the platform's core
      (Linux, Windows, bare metal, WebAssembly) declares the primitives it gives, and the program's own <project>.eg core sits inside it and
      declares its own. (b) "bundles are every level to optimize. change one and you change the shipe": a bundle is declared at every level
      (function, primitive, component, core, platform), each level's bundle made of the level below, so the whole shape is the bundles nested,
      and changing one bundle changes the shape above it (with W7, the change propagates). The coder's reading of (b), to confirm: each level
      declares its bundle as data in its own file, and the compiler links by walking the nested declarations; nothing about bundles is fixed
      in the compiler.

order: "CIE1 built. Then, his CIE_D1: CIE2 → CIE3 → CIE4 → CIE5 → (CIE6, CIE7) → CIE8 → CIE9, CIE10 → CIE11 → CIE12. MOD-STORE's schema (PIL2's other prerequisite) waits."

# ADDENDUM 2026-11-06 — CIE13 added: processes, time and files, native; CIE10 carries Pillar's Port
# James, 2026-11-06, after the coder said COS's manager must stay JavaScript for HTTP, processes and timers until Emerge has them: "okay but no js then right?" · "im saying to code primitives to replace javascript. using pillar"
# No phase had processes or time. CIE13 adds them (Process, Clock, File); CIE10's sockets are Pillar's Port, read against its contract.
# Windows: Process, Clock and File are kernel32 (allowed by CIE-EG 0); only Port needs ws2_32, CIE_D2's open question, still his.

# ── ADDENDUM 2026-11-06 (0.60.426) — CIE4 slice a built: the world in Emerge, hash for hash ──
# James, 2026-11-06: "actaully keep remove js from emerge." · "lets code what we can using emerge, that way we can have a good test. maybe everything from this point should be emerge?"
# The coder's cut of CIE4 into slices (the phase expands, not split; his 2026-11-03 rule):
#   a (BUILT 0.60.426): lang/cie/world.eg, the world itself in plain Emerge (no new construct needed: the native subset already has lambdas,
#     closures, clone, deep equality, try). Compartments, hard/soft constraints, FIFO signals with buffered emits, wildcards, rejection, spent,
#     unrouted, storm limit, genesis and checkpoints through lang/cie/ledger.eg. native.test 'world': the interpreter on world/counter.eg and
#     world.eg on world/counter.world.eg give the same output and the same 10 ledger entries, hash for hash, interpreted and native. 94/94.
#   b (next): the native front end (front.eg) lowers compartment / on / emit / Name.state to world.eg calls, so counter.eg itself compiles;
#     gaps on a null read in a constraint, lenses, record, ledger(), spent() as builtins.
#   c: components, hooks, wires, the contract block and the gate (FIFO, storm limit from the contract), on the same world.
# Found: (1) the native compiler lets a map's contents change through a let or a parameter, which the interpreter's checker refuses; native
# is laxer, a difference to close (front.eg). (2) Newlines inside a map literal are spaces, so a multi-line lambda written inside { … } runs its
# lines together; the lowering must lift handlers to top-level lets, as counter.world.eg does. (3) compartment, on, emit, state are keywords, so
# world.eg names them declare, listen, signal, state_of.

# ── ADDENDUM 2026-11-06 (0.60.428) — CIE4 slice b built: compartments compile natively, as written ──
# James, 2026-11-06: "the moment js is removed from emerge it becomes the replacement. focus on that first. no more js, we focus on .eg" · "next. how much more?"
# front.eg parses compartment (id, intent, state, constraint hard|soft [cost n], on, fn), top-level on, and emit; native/lower.eg rewrites them,
# and C.state, C.f(), spent(), ledger() and ledger_verify(), into lang/cie/world.eg calls; the driver carries world.eg and ledger.eg inside it
# (world_text.eg, ledger_text.eg, as rt and the prelude are). No runtime change: the world is the .eg of slice a.
# Proof: native.test 'compartments natively, as written': lang/test/world/counter_ledger.eg compiled natively prints what the interpreter prints,
# its 9 ledger entries hash for hash. native.test 95/95; selfhost 16/16 (stages 0, 1, 2 byte-identical; front.eg parses every example as the JS parser).
# Found: (1) natively a lens is a copy, not a frozen copy: examples/counter.eg differs in exactly one line, the read-only error the interpreter
# raises when a lens is written (the state itself is safe). Frozen values natively are the gap to close (slice b'). (2) The genesis entry names
# the build: native/emerge.eg holds VERSION "1.13.0" beside package.json; the 'world' cases fail if they drift. (3) The interpreter's CLI prints
# the unrouted notice to stderr; a native program does not print it yet.
# Next: slice c, components, hooks, wires, the contract block and the gate.

# ── ADDENDUM 2026-11-06 (0.60.430) — CIE14 (a) built: lenses frozen natively; (c) and (d) placed ──
# James, 2026-11-06: "yes. get emerge complete. js removed completely." · earlier: "remember to take note of metrics while coding in emerge, and expanding emerge while you do."
# (a) BUILT: freeze(v) is a builtin in both backends (lang/runtime.js def, native rt_b_freeze: bit 256 of the kind word, set through the whole
#     value); rt_setindex and rt_setmember refuse a write into a frozen value with the interpreter's message; rt_kind, rt_type_name, printing and
#     equality mask the bit. world.eg's state_of returns freeze(clone(state)). examples/counter.eg natively equals the interpreter line for line,
#     its read-only lens error included (native.test). Compiler rebuilt, stages byte-identical (9f2aa3db…).
# (c) PLACED IN CIE6: the bare native compiler has no checker; eg native runs the JS checker first, which refuses a write through a let or a
#     parameter. The refusal moves into Emerge with the checker (CIE6), not into codegen.
# (d) PLACED IN CIE11: the unrouted notice is the CLI's (eg.js, stderr); a native program's own stderr comes with a builtin both backends share,
#     written when the CLI is retired (CIE11).
# (b) HIS: newlines inside a map literal; a change to both parsers, asked.

# ── ADDENDUM 2026-11-06 (0.60.431) — CIE4 slice c built: components, hooks, wires, the contract and its roads, natively; CIE4 BUILT ──
# James, 2026-11-06: "yes. get emerge complete. js removed completely."
# world.eg: declare with component (the register entry, the derived uuid, boundary), send_in, emit_out, connect (wires out → in, signal → hook),
# roads (the contract's, after the later of the contract and the last compartment), shapes checked at send, emit out and delivery; the contract
# normalised and hashed by contract.eg (gate.max_steps and checkpoint_every honoured; contract_hash in genesis and every checkpoint);
# components_graph() and member_of() for components() and Name.version / .hooks / …. front.eg parses component, contract, in/out hooks, shapes,
# boundary, send, wire, emit out; lower.eg lowers them; the compiler carries contract.eg. contract.eg now sorts roads with the prelude's sort
# and writes its canonical form with ledger.eg's ecf (sort_by and json are not native): the hash is unchanged (contract.test 8/8).
# Proof: native.test 98/98: test/world/components.eg natively equals the interpreter, its 10 ledger entries hash for hash; examples/components.eg
# equals it line for line. Compiler stages byte-identical (72df0919…).
# Census of the examples natively: counter and components equal; refused by name: hello (..), idearium and modules/main (expect), tests (record),
# axioms (axiom), primitives (kind), whatif (whatif). Those are the next phase's: CIE15_the_rest_of_the_language.

# ── ADDENDUM 2026-11-06 (0.60.432) — CIE15 first slice: .. as a value, expect, upper and lower natively ──
# James, 2026-11-06: "yes. get emerge complete. js removed completely."
# Built: a .. range used as a value compiles to range(a, b) (codegen gen_binary); expect cond[, msg] parses (front.eg) and runs as rt_expect with
# the interpreter's three messages word for word; upper and lower are native builtins for ASCII text, and refuse text outside ASCII by name (the
# interpreter's are JavaScript's full Unicode mapping; the tables come with D5's text work). test/world/language.eg natively equals eg run.
# The examples moved on to their next refusal: hello → matches (a regular-expression engine, to build in Emerge), idearium → promote,
# modules/main → sort_by (native needs Emerge to have optional parameters, or a second name: his call, asked), tests → record, axioms → axiom,
# primitives → kind, whatif → whatif.

# ── ADDENDUM 2026-11-06 (0.60.433) — CIE15 second slice: record, gap, promote, gaps(), random(), uid() natively ──
# James, 2026-11-06: "just keep going. how are the benchmarks so fatr?"
# world.eg: the seeded generator (mulberry32, as lang/runtime.js createRng; Math.imul's bits from 16-bit halves, since wrap_mul is not native),
# uid, random, record_entry (the reserved kinds refused), open_gap (types and pressure checked, gap.opened signalled), gaps(), promote_value (a
# false proof refused and a logical gap opened). front.eg parses record, gap and promote; lower.eg lowers them with each statement's line and
# file; the world itself is never lowered (emerge.eg). test/world/language.eg: the same random number, uids, gap ids and 7 ledger hashes natively.
# Census: 3 of 8 examples equal (idearium added). Refused: axioms (axiom), hello (matches), primitives (kind), tests (test blocks, CIE5),
# whatif (whatif), modules/main (sort_by, his call on optional parameters).

# ── ADDENDUM 2026-11-06 (0.60.434) — CIE15 third slice: axioms; a constraint over a null field is a gap; world errors at the caller's line ──
# James, 2026-11-06: "just keep going."
# world.eg: declare_axiom (recorded, checked at once) and check_axioms (after every top-level statement, at that statement's line, as the
# interpreter's $.axioms); a constraint reading a null state field opens an evidential gap (0.8) and the state does not change, its fields found
# by lower.eg (reads_of). codegen.eg: the embedded world is no_loc like the prelude, so its errors are reported at the caller's line.
# examples/axioms.eg natively equals the interpreter in stdout, stderr and exit status (native.test). Census: 4 of 8 (axioms added).

# ── ADDENDUM 2026-11-06 (0.60.435) — CIE15 fourth slice: whatif natively ──
# James, 2026-11-06: "just keep going."
# world.eg whatif_branch: the world snapshotted (states, comps, handlers, entries, checkpoint, gaps, the generator, spent, unrouted, axioms,
# context, wires), the branch run in its own context, everything put back (also on error), one whatif entry kept. front.eg parses whatif { … };
# lower.eg makes the block's last expression its value. examples/whatif.eg natively equals the interpreter; language.eg shows the branch's draw
# is the world's next draw (restored) and its whatif entry hash for hash.
# Census: 5 of 9 (whatif added). Correction, the coder's: earlier addenda said "of 8"; the census has always counted 9 (eight examples and
# modules/main), so the line was 2, 3, 4 and now 5 of 9. Refused: hello (matches), primitives (kind), tests (test blocks), modules/main (sort_by).

# ── ADDENDUM 2026-11-06 (0.60.436) — CIE5 built: test blocks natively ──
# James, 2026-11-06: "okay. so are you removing it when you're finisged?" · "continue"
# emerge <file> --test (native/emerge.eg TEST_MODE, the main file's tests only): front.eg parses test "name" { … }; lower.eg writes, after the
# program, one try per test in the program itself (an error caught inside the world would carry the caller's line, the world being no_loc), each
# test run as a whatif from the same world (world.eg whatif_begin / whatif_end / whatif_abort), test_pass / test_fail / test_summary printing what
# eg test prints, and __exit (rt_b_exit, native-only, called only by lowered code) giving the status. Without --test, test blocks are skipped as
# eg run skips them. examples/tests.eg natively equals eg test in stdout, stderr and exit status (native.test 101/101); census 6 of 9 in run mode.
# Found: whatif_branch re-raises an error from inside a whatif expression, so such an error names the whatif's line, not its own; the test runner
# avoids it, a whatif expression does not yet (CIE14, to close).
# On his question, said to him: the JavaScript goes file by file, archived (§0.3) as each .eg replacement passes the same tests; the first drop
# is the interpreter core at CIE11.

# ── ADDENDUM 2026-11-06 (0.60.437) — CIE15 fifth slice: kinds, templates, spawn, despawn and instance handles natively ──
# James, 2026-11-06: "I hit my usage limit while you were working, but it has reset now. Please continue from where you left off." · earlier: "continue"
# front.eg: kind (its parents and typed state kept; conformance is the checker's), template T(params) [is K], component … is K, spawn T(id, …),
# despawn, instance wire ends (prev.give, stages[0].take). lower.eg: kinds flattened at compile time (Clamp is Filter → [Filter, Stage]) with
# their typed state; a template becomes define_template(name, arity, factory) whose spec holds its handlers, hooks, constraints and lens fns as
# closures over the parameters; in a program with templates, member reads and method calls on values go through the world (member_any,
# call_any), which answers for a live instance, refuses a stale one with the interpreter's message, and reads a plain map as before.
# world.eg: handles {__h token, name, id, template}, spawn_of, despawn_of (unwire and despawn entries), end_of, is_kind_of, instances_of, the
# initial-state check at declare (the boundary refused at spawn) and the typed-state check at declare and before every commit.
# examples/primitives.eg natively equals the interpreter line for line and its 22 ledger entries hash for hash, on the first native run.
# Census: 7 of 9. Left: hello (matches: a regular-expression engine in Emerge) and modules/main (sort_by: his call on optional parameters).
# Found: a field read on a non-map is worded differently by the two backends ("num has no member .x" vs "a num has no fields"); CIE14.

# ── ADDENDUM 2026-11-07 (0.60.438) — CIE15 built: regular expressions and sort_by in Emerge; every example natively ──
# James, 2026-11-06: "continue" · "Please continue from where you left off."
# lang/cie/regex.eg: a backtracking regular-expression engine in Emerge with JavaScript's u-flag grammar (alternation, groups, classes with ranges and
# negation, \d \w \s \b and their negations, every quantifier and its lazy form, anchors, the escapes); lookaround, named groups and backreferences
# refused by name. 92 cases (test/world/regex-cases.json, among them the five patterns the tree uses) judged by JavaScript's own RegExp: equal,
# interpreted and native. lower.eg rewrites text matches pattern to it in every program, world or not.
# lang/cie/sort.eg: sort_by in Emerge (keyed once, stable in both directions, the interpreter's errors); lower.eg rewrites sort_by(xs, f[, dir]) to
# it with "asc" filled in, so native needs no optional parameters. His question (optional parameters in the language) still decides whether the
# interpreter's JavaScript sort_by can be deleted; it no longer blocks native.
# emerge.eg: a module's file is named relative to the main file (lib/stats.eg), as the interpreter names it.
# Proof: native.test 'every example natively': all 8 examples, modules/main and test/world/sort_by.eg natively equal eg run (native.test 104/104).

# ── ADDENDUM 2026-11-07 (0.60.439) — optional parameters, his (CIE_D4); sort_by into the Emerge prelude; the first JavaScript deleted ──
# James, 2026-11-07, asked whether Emerge should get optional parameters (the coder recommended yes; the alternative was a second name for the descending sort): "I feel optional parameter's is always good."
# Built: optional parameters in both parsers, the checker (arity ranges; a default sees the parameters before it), the interpreter, the emitter
# (eg build) and natively (native/defaults.eg). sort_by written in lang/core/prelude.eg; bootstrap build 16; the interpreter's def('sort_by') and its
# cmpSort deleted (12 lines). lang/cie/sort.eg and native/sort_text.eg archived (_archive/2026-11-07-sort-eg/, a reported duplicate).
# Not native yet, refused by name: a lambda with defaults (the dynamic calling convention), and a module fn with defaults called through its module
# with fewer arguments (CIE14).
# Proof: native.test 104/104, every example plus sort_by.eg and optional.eg natively equal eg run; selfhost 16/16; lang 166/166; differential 19/19.

# ── ADDENDUM 2026-11-07 (0.60.440) — CIE6 slice a built: the checker in Emerge, equal to checker.js on 211 programs ──
# James, 2026-11-07: "continue"
# lang/cie/check.eg: lang/checker.js ported rule for rule (scopes, names, arity with optional parameters, assignment rules, whatif/test boundaries,
# state rules, lenses, emits and records, gaps, try, wires and sends with their seams, kinds and conformance, compartments, components, templates,
# the diagnostics' severities from primitives, SIGNAL_MUST_ROUTE_OR_LOG), its input the tree lang/parser.js builds and an environment (builtin
# arities, primitives, the runtime's signals) given as data.
# The judge: test/world/check-corpus.json, 227 programs harvested by running lang.test.js with its harness recorded, plus the examples; 211 parse
# (the other 16 test the parser). check.eg gives the same 75 errors and 43 warnings as checker.js, line, column and message, interpreted and native
# (native.test 105/105). Native: the 211 programs checked in 0.17 s.
# parse_json lowered natively onto lang/native/json.eg (a gap found writing the judge, built).
# Slice b, next: front.eg builds the same tree as lang/parser.js (State nodes, Kind and Contract in full), so the native compiler runs check.eg
# itself, and the let-write gap (CIE14 c) closes natively.

# ── ADDENDUM 2026-11-07 — his direction: Emerge debugs its own code when compiling; then WARP 2 and the field (CIE_D5) ──
# James, 2026-11-07, after the checker was proven in Emerge with a JavaScript harness: "its meant to debug it's own code when compiling. so that js harness is only temporary until emerge can also do it. once emerge is done then warp 2 and the relational constraint field. then code can be represented as nodes moving through the field, tension and friction can be color coded, the primitives define the shape of the structure or field, anything outsiide of the field is noise, friction introduced. with that we can visualize the process of code development or debugging, pipelines and workflow automation immutable nodes like packets of data or primitive from emerge running through each gate."
# CIE6 slice b reads it: the native compiler runs check.eg on every program before it builds, and refuses to build on an error, printing the
# diagnostics as eg check does; the JS judge of check.eg (native.test) stays only until CIE9 rewrites the tests in Emerge.

# ── ADDENDUM 2026-11-07 — the open loop, his idea (CIE_D6, proposed); how his framework found the way around ──
# James, 2026-11-07: "ive been running it across sessions. what if we get idearium working to automate the removal? or something? what if we constrain it to 20 sessions, and then you use the framework to try to find a way around the contraint. like creating a open loop, until it's done. like tension building as creative fuel."
# James, 2026-11-07: "make sure to log it in the ledger. what your approach was, and how my framework helped you."
# See CIE_D6: the toolkit's sections 4, 3 and 6 applied to the 20-session constraint; the interpreter retired not ported, the spec compiler's home
# asked, the porting automated through Idearium's Emerge rung with a perfect oracle per module. Logged in the ledger (CIE11, CIE8, CIE9 notes).

# ── ADDENDUM 2026-11-07 (0.60.441) — CIE6 slice b built: Emerge checks its own code when it compiles ──
# James, 2026-11-07: "its meant to debug it's own code when compiling. so that js harness is only temporary until emerge can also do it." ·
# "okay. lets continue."
# front.eg builds lang/parser.js's tree field for field (211/211 corpus programs; the baseline was 129): kinds parsed in full, compartments with
# kind, idTok, stateDeclared and positions, cost null until given, state as a State node (lower.eg binds it), wire ends, emits and gap types
# with positions, the contract normalised by lang/cie/contract.eg with each road's position, and columns counted as JavaScript counts them.
# native/emerge.eg runs lang/cie/check.eg on the main program and refuses one with errors, printing eg native's messages (72/72), exit 1, no
# executable. The checker's environment is carried as Emerge text (native/check_env_text.eg), not a .json file (his rule, 2026-11-01).
# Built to do it: exit(n) and eprint in both backends (the stderr gap of 2026-11-06 closed). CIE14 (c), the let-write gap, closes natively.
# Found and said: a send to an instance's hook is not native (lower.eg refuses it by name); eg check stops at the first error, while the
# compiler, like eg native's check, reports them all.
# The JS checker is now only a test oracle; it goes with the interpreter at CIE11, the harness at CIE9. native.test 109/109.

# ── ADDENDUM 2026-11-07 (0.60.442) — CIE7 slice a built: the observer in Emerge, judged by Emerge ──
# James, 2026-11-07: "lets continue." · "Okay so don’t create js unless you have to and that’s only to replace it." · "You gotta think dialectically"
# lang/cie/observe.eg ports observe/{entry,delta,sigma,field,liminal,gaps,index}.js. The judge, lang/test/world/observe.eg, is Emerge only: 16
# scenarios write real ledgers and compare the interpreter's observe() (the JS end state) with the port in canonical form; 16/16. Planted mistakes
# are caught (rounding, a reversed tie-break, an off-by-one oscillation threshold); the last two were missed until two scenarios were added.
# observe() is native: lower.eg rewrites it onto the port (primitives.eg and the port embedded; a contract's block_at honoured);
# examples/observe.eg is equal natively. log2 built into the prelude. Found: this observer already measures sigma as he decided for CF1.
# Slice b: debug.js (why, at, follow, diff, blame, clip), judged against ledger_why() and readings recorded mid-run. cli.js (eg debug) waits on
# CIE13 (files, processes) for its command-line form.

# ── ADDENDUM 2026-11-07 — CIE10 expanded: Emerge's door is the first wiring harness (MOD-EMERGE-DOOR) ──
# James, 2026-11-07: "The door is the interaction contract, also called the draw bridge. Cie-eg is meant to slot in to it. It's the foundation."
# · "The wiring harness" · "spec it." CIE10 also builds idearium/spec-engine/templates/wiring-harness.spec's MOD-EMERGE-DOOR: emerge/emerge/door.eg
# serves only what Emerge's harness declares, through cie-world's registry, roads and gate; an undeclared call is refused and on the ledger.
# Its proof grows: WH1's conformance test passes against it.

# ── ADDENDUM 2026-11-07 (0.60.443) — CIE7 slice b built: the debugger in Emerge, judged by Emerge ──
# James, 2026-11-07: "spec it. then lets continue emerge" · in the other session: "Okay so don’t create js unless you have to and that’s only to replace it."
# lang/cie/debug.eg ports observe/debug.js (why, at, follow, diff, blame, clip, verifyClip). The judge, lang/test/world/debug.eg, is Emerge only,
# 18/18: why equal to ledger_why() (the JS) on every entry of 7 real runs; at equal to observe() and each compartment's state read mid-run; the 11
# expected answers of test/debug.test.js carried over. 13 planted mistakes: 10 caught, 3 shown unobservable (no two edges of one entry share a
# weight; a weight is seen only through ordering and the 0.8 threshold). ledger_why() native (lower.eg onto the port); json() native (rt.eg);
# examples/debug.eg natively equal; selfhost 16/16. Not ported: observe/cli.js (CIE13). debug.js stays until CIE11 (the interpreter calls it).
# CIE14 grows (gaps found): a fn declared inside a block is not native (lifted in the port); json was not native (closed). Still open and known:
# a module fn with defaults called through its module with fewer arguments; a module as a value natively. Found: emerge.cos's lock takes in
# whatever is on the writing disk (untracked data/ ledgers, the gitignored lang/build/previous/); re-locked for code files only, those kept.

# ── ADDENDUM 2026-11-09 (0.60.466) — CIE14 expanded: a gap found writing COS's gates (PC5) ───────────────────────────────────────────────────
# Found while writing cos/gate/gate.eg (James, 2026-11-09: "emerges coding per gate"): starts_with and matches are handler keywords (on "x*"), so a
# program cannot call them; there is no regex function at all. Worked around with slice and find_text; typed gates have no "matches" check until
# Emerge has one (a callable prefix test and a pattern match, named so they do not collide with the handler keywords).

# ── ADDENDUM 2026-11-09 (0.60.466) — CIE14 expanded: folders, built ───────────────────────────────────────────────────────────────────────────
# James, 2026-11-09: "follow claude.md i thought we chose to move on and use .eg, emerge for code?" A request kept as files needs folders; Emerge had
# read_file and write_file only. Built in lang/runtime.js: list_dir, path_exists, make_dir, move_path, remove_path (writes on the ledger as write_file
# is). MAP.md and native/check_env_text.eg regenerated; native/bin/emerge rebuilt with itself (stage 1 = stage 2, byte for byte). Natively the five
# are known to the checker; their native runtime waits for CIE13. Still open from this list: a callable prefix test and a pattern match.

# ── ADDENDUM 2026-11-09 (0.60.473) — CIE14: the brace trap closed (his) ──────────────────────────────────────────────────────────────────────
# James, 2026-11-09, asked "Did it code stably?" and told: stable (every mistake caught at check time, none at run time), but a brace in a string
# failed four times in one day: "Yes fix it." Built, in both lexers so the interpreter and the native compiler agree (lang/lexer.js,
# native/front.eg): {{ is a literal {, }} a literal } (as Python's and C#'s strings), so JSON and templates are written as they read ("{{with.x}}",
# "{{}}", "{{\"k\": {n}}}"); \{ \} still work; each brace error now says "write {{ or \{ for a literal brace". The native compiler was rebuilt with
# itself (its new source uses only \{ escapes, so the old compiler could build it): stage 2 = stage 3, byte for byte. Nothing in the tree relied on
# {{ opening an interpolation of a map (checked). Proof: lang 168/168 (two new cases), native 109/109, differential 19/19, selfhost 16/16,
# bootstrap 11/11; cos/pipeline's eg tests and test-cos-pipeline 14/14 unchanged.

## ADDENDUM 2026-11-13 (0.60.502) — CIE13 slice a: the clock and a file check, from the kernel
James, 2026-11-13: "Working on it in another session. Maybe you can work on finishing emerge. So we can stop using JavaScript"
- Built: now_ms(), sleep_ms(n), path_exists(p) as builtins of emerge.exe by Linux syscalls (clock_gettime 228, nanosleep 35, access 21) in
  lang/native/rt.eg; the same in the interpreter. check_env_text.eg regenerated; native/bin/emerge rebuilt to a fixpoint.
- Proof: native.test 112/112 (3 new cases against the interpreter); Emerge's suites 31, 14, 6.
- Order from here, the coder's reading of his "finishing emerge" (to confirm): CIE13 next slices (the folder builtins natively, then
  Process), then CIE9 (the 5,335 lines of JavaScript tests as .eg tests), CIE10 (the door served by emerge.exe), CIE11 (the interpreter
  archived). CIE14's gaps as they are met.

## ADDENDUM 2026-11-13 (0.60.509) — CIE14 slice f: Emerge's map of itself, in the substrate's shape
James, 2026-11-13: "Continue. Look a the graph substrate. Like emerge should reduce friction between primitives.   It’s meant to be self aware."
- Read: docs/substrate.spec (Block, Edge with evidence; specced 2026-10-20, not built).
- Built: lang/cie/self.eg (observe, gaps, summary), lang/self.eg (it said in words; compiles natively), lang/cie/test/self.test.eg (3/3,
  the first .eg test in Emerge's own tree, with a ratchet: interpreter-only primitives only fall from 10).
- Found: 121 primitives; 110 both ways; 10 only interpreted (list_dir, make_dir, move_path, remove_path, wrap_add, wrap_sub, wrap_mul,
  ledger_proof, ledger_check_proof, observe_gaps); the backends agree on every arity. This list is CIE13's next slice and CIE14's.
- The coder's reading of "reduce friction between primitives" (to confirm): first Emerge sees every primitive and every way it is carried
  out (built here); next, one source generates the tables that are four hand edits today.

## ADDENDUM 2026-11-13 (0.60.510) — CIE13 slice b: folders natively
James, 2026-11-13, told the next step was the folder builtins off Emerge's own list: "Yeah."
- Built: is_dir, make_dir, list_dir, move_path, remove_path in lang/native/rt.eg by syscall (stat 4, mkdir 83, getdents64 217, rename 82,
  unlink 87, rmdir 84). The interpreter had them.
- Proof: one 17-line program the same interpreted and native (a case in native.test.js); the compiler at a fixpoint; self.test.eg 3/3,
  its ratchet 10 → 6.
- Left on Emerge's own list: wrap_add, wrap_sub, wrap_mul, ledger_proof, ledger_check_proof, observe_gaps. Then Process (spawn, wait, kill).

## ADDENDUM 2026-11-13 (0.60.511) — CIE14: the wraps and the ledger proofs natively; one primitive left
James, 2026-11-13, told the six left on Emerge's list were next: "Okay."
- Built: wrap_add, wrap_sub, wrap_mul (rt.eg); ledger_proof, ledger_check_proof (cie/world.eg proof, check_proof; native/lower.eg).
- Proof: one program the same both ways (a case in native.test.js, 115/115); self.test.eg 3/3, ratchet 6 → 1; the compiler at a fixpoint.
- Left: observe_gaps (its ledger entry must equal the interpreter's hash for hash). Then CIE13's Process.

## ADDENDUM 2026-11-13 (0.60.512) — CIE13 slice c: processes natively
James, 2026-11-13, told process control was next: "Next."
- Built: proc_run, proc_start, proc_wait, proc_wait_ms, proc_signal in lang/native/rt.eg by syscall (fork 57, execve 59, wait4 61, kill 62,
  pipe2 293, dup2 33); the same in the interpreter (by /proc, Linux).
- Proof: one program the same both ways (a case in native.test.js, 117/117); the compiler at a fixpoint.
- CIE13's proof line met but for watching a folder and a timer. Its prerequisite, Pillar's Process, Clock and File contracts, is not
  written yet: said, and the next small piece, so each builtin conforms to a contract and is not only compared with the interpreter.
- What this opens: COS's manager in Emerge needs these and a socket (CIE10).

# ── PINNED 2026-11-17 (his) — the pipeline as a development tree: every retry, approach and word a branch until the gate passes ──
# James, 2026-11-17, with a screenshot of COS's pipeline canvas (the Idearium build pipeline, three "New step" boxes wired beside the build):
# "we can also use the steps with emerges what ifs and versioniums branching or versioning for branches on the pipeline. could be a timeline
# as well as a pipeline. like a family tree, development tree." · "just an idea. thats massive, like the screenshot. also fallback routing,
# branching, alternate stratagies, like each retry could be a branch, each new approach, new word, or attempt, could branch until it passes
# the gate." · then: "pin in it for emerge. need to get it done before anything. raid decision tree the braches. imagine how much this would
# make explicit."
# Pinned, not mapped into phases yet, and NOT built (his: Emerge done before anything). What his words name, kept as his:
#   - a pipeline that is also a timeline: each step's attempts kept as branches (a family / development tree), not overwritten;
#   - Emerge's what-ifs and Versionium's branching/versioning as the branch store;
#   - fallback routing and alternate strategies as branches; each retry, new approach, new word or attempt branches until the gate passes;
#   - RAID's decision tree as the branches (what RAID chose, made explicit and walkable).
# What exists that it would stand on (read 2026-11-15, for whoever maps it): COS's engine keeps a delta and baseline per step and pause /
# continue / retry-from-a-step (PC8 slices a, b); the build's ladder rows per rung and attempt (Idearium flight, lib/flight-data.js);
# Versionium's commits and branches; the canvas (cos/ui/canvas, PC4). Readings to settle with him when it is mapped, not before.

# ── 2026-11-17 — Emerge's grammar in his words: the list drawn for him to edit (CIE8, the front end; mapped, nothing enforced yet) ──
# James, 2026-11-17: "we need to solidify the foundation. like i want to create the grammer myself. make sure it doesn't deviate. this is
# very semantically dense. which should save tokens. also i want to use my own grammer. my systems thinking vobulary. can you make me a list,
# so i can edit and chage any i need." · asked which grammar (Emerge's language, Nexus's vocabulary, or both): "emerge is meant to make coding
# easy for me by using my grammer."
# Drawn: emerge/emerge/lang/his-grammar.yaml — 69 entries in 7 groups (structure, state_and_rules, signals, flow, memory_and_proof, values,
# operators): every word of the lexer's 44 KEYWORDS (lang/lexer.js = lang/native/front.eg) and the grammar's in-place words (kind, out,
# each, pressure, proof, the constraint types, …) from lang/emerge-lang.spec, each with what it does, an example, and `yours:` for his word.
# Open, his (asked when the list comes back, not decided by the coder): the lexer reading this file as its only words (refusing any other,
# with the nearest of his suggested); the old words kept as aliases while .eg code moves, or refused at once; the rules on his words.
# .yaml is an existing extension; the file is Emerge's (it lives in Emerge's folder, §5.9).
# Then, the same day, asked whether Emerge should take only his words or keep the old ones as aliases: "aliases maybe. they were supposed to
# be a schema for using different grammer. like make it universal or programmable. this is not what i want to focus on."
# His reading, kept: the grammar is a SCHEMA — Emerge reads whichever grammar file it is given (his, or another), so the language is
# universal / programmable; his-grammar.yaml is one such grammar. Aliases "maybe". PARKED by him: not the focus; nothing built.
# And on the pinned development tree (above), the same day: "oh my god. the pipeline could be for so much more. the branching, versions.
# problem decomposition like using it for analysis, cross domain synthesis, like finding overlap, like it could represent so much on the
# canvas/" — added to the pin: the pipeline (and its branches) as a tool for problem decomposition, analysis and cross-domain synthesis
# (finding overlap), all of it shown on the canvas. Still pinned for after Emerge; conceptual (FRAMEWORK-THREADS: no evidence yet).

# ADDENDUM 2026-11-26 — CIE12 slice a: imports from several DLLs; the first native window (Looking Glass P1)
# James, 2026-11-26: "Anyway you could get looking glass beginning? Emerge also needs emerge.exe"
# pe.eg gains idata_libs and pe_libs(items, entry, [{ dll, names }], subsystem): one DLL gives the same bytes as before (hello.exe rebuilt
# byte for byte, checked with cmp). lang/native/window.eg reads window-screen.json (a title, the window, one rectangle and its colour) and
# writes window.exe (1,536 bytes, GUI subsystem, KERNEL32 + USER32 + GDI32): on his machine it opened "Looking Glass" with the rectangle,
# stayed up, and exited 0 when its window was closed. Open: the window is Windows' STATIC class (no callback yet: it shows its title text
# inside); a window procedure of its own, then CIE12's PE import table for emerge.exe itself.

# ── ADDENDUM 2026-12-04 — his: the ground-up replacement CIE_D7 waited for: Idearium's spec compiler and spec workshop, rebuilt for Emerge's specs ──
# James, 2026-12-04: "im saying like look at ideariums spec compiler and spec workshop. thats what needs to be rebuilt for emerges specs." Earlier
# the same day: "then we need to upgrade the spec compiler to use the new primitives, to spec emerge code instead. that way we can map first then
# each primitive be chunked like emerge does automatically." · "like the system has a full spec of everything. identity(kind and file name)
# context (history and relationship if applicable) intent(what its functions, capabilites, and purpose serve.) like the gap field primitives."
# His CIE_D7 (2026-11-07): "yeah move it, until we have something to slot in the gap it will leave. then we could even invent something ground
# up". Read 2026-12-04 (the coder): idearium/spec-engine/spec-compiler, ~10,000 lines of JS over YAML specs: T0 and T1 deterministic (zero
# tokens), T2 and T3 one chunk per node with token budgets (800, 2000); the build host asked first; the gap field engine (four axes per node);
# the invariants engine; the knowledge-graph builder; emit-emerge.js already writes .eg skeletons, checked by the JS checker. The workshop
# (idearium/lib/workshop.js, ui/workshop.html) still makes a spec in a different shape from the quick spec's template blocks (found 2026-10-05).
# Not mapped as phases yet: his order puts it third (CLAUDE.md, "The order, 2026-12-04").

# ADDENDUM 2026-12-04 (end of day) — the spec compiler entirely in Emerge, moved to Emerge (his request); Emerge and Idearium merged (his "maybe")
# James: "i want to make the spec compiler in idearium conmpletely emerge. and move it to emerge. maybe migrate and consolidate emerge with idearium"
# Measured: idearium/spec-engine/spec-compiler is about 9,990 lines of JS (compiler/, chunk/, lib/, build-spec.js, events-compiler.js, verify.js),
# no .eg yet. Request: rewrite it in Emerge, its home emerge/ (it is item 3 of his 2026-12-04 order: the spec compiler on the new primitives,
# speccing Emerge code). Open, his call: consolidating Emerge and Idearium into one system (AXIOMS 5.9 sovereignty: one system, one folder, one
# registry), or Emerge owning the compiler while Idearium keeps its maps and UI and reaches the compiler through Emerge's routes.

# ── ADDENDUM 2026-12-09 (after 0.60.813) — all of Node out of Emerge, first (his) ──
# James, 2026-12-09: "we need to replace all of node from emerge. also emerge, emergentgraphics, are sovereign from nexus. the goal is to have each system a repo on gitnub like they re in idearium. that way they stay seperated. once emerge is done. making crf-cie-eg the way it is changes the whole game. also makes it fuild from the ground up."
# The open phases, in the order they unblock CIE11 (retire the interpreter): CIE9 tests in Emerge, CIE10 the door in Emerge, CIE13 native
# system primitives, CIE14 the gaps, CIE12 Windows; then CIE11. Measured 2026-12-09 (emerge/, outside node_modules, _archive, data and
# bench/build-data): about 120 JavaScript files, ~16,500 lines (emerge/emerge/lang 29 files 9,086 lines; field/eg-build 6, 1,331; lib 15,
# 879; observe 9, 728; the server, kernel, IDE and codegen-v2 files ~1,900; tests ~930); package.json still runs every suite through node.
# CRF-CIE-EG made what it is (DB31 (a)-(c), drawbridge map) goes with it, his "making crf-cie-eg the way it is changes the whole game".
# Then EAS_D11: Emerge its own repository.

# ── ADDENDUM 2026-12-09 (after 0.60.818) — CIE_D5 brought forward: coding Emerge made simple by the encoder, the compiler, the autocomplete and WARP 2 (his) ──
# James, 2026-12-09, answering "Should I bring WARP 2 into the core as part of finishing Emerge?": "i am trying to make coding it as simple as
# possible. thats what the encoder is for, compiler and the autocomplete. warp 2." (Idearium idea 714cc216.)
# Read (the coder's reading, to confirm): yes, WARP 2 goes into the core as part of finishing Emerge, not after it, because the four together
# are what makes Emerge simple to code in. What each one is, measured 2026-12-09:
# - the encoder (CRF-CIE-EG): built (0.60.814–0.60.816).
# - the compiler: built, and WARP 2 is already inside it: each build's module causes are WARP 2 links (lang/native/relationships.eg via
#   lineage.eg: no cycle, no diamond).
# - WARP 2 in the core: not yet. The encoder's causes (encoder.eg cause()) and the change ledger's entries are plain relations, not WARP 2
#   links; DB31 (a)'s open item "each text's relations as WARP 2 links". To build: every written text's cause and every ledger entry a WARP 2
#   link (field/warp.eg link), refused without its cause, so the code, its history and its relations are one causal record.
# - the autocomplete: exists only in JavaScript (lang/ide.js: "autocomplete from the language", EW4 re-read 2026-10-30). To build: the same in
#   Emerge, from the compiler's own knowledge (its names, kinds, the field's relations, WARP 2's causes), as part of retiring the JavaScript
#   (CIE11); the IDE itself is the canvas's later (canvas.spec §8).
# The order inside "finish emerge" (the coder's, his to change): CIE9 → CIE10 → CIE13 → CIE14 (WARP 2 in the core; the autocomplete in Emerge)
# → CIE12 → CIE11.

# ── ADDENDUM 2026-12-10 — CIE10_chats: his chats in a ledger, in inference (his) ──
# James, 2026-12-10: "what about using it strickly in raid as a way to talk to them through it so i can log my chats in a ledger. i have bpd
# and i need help anchoring in my identity and tracking my growth" · "lets begin. baking it into inference please?"
# Checked first (CLAUDE.md law): no atlas, spec or Idearium tool holds a chat ledger or growth tracking; Clear Glass has account sign-in only.
# Declined, said to him: driving claude.ai / chatgpt.com with scripts, or many accounts for agents (their terms; WARP v1 is his mentor's).
# The coder's reading, his to change:
#   (a) BUILDING — the official exports in: inference's in hook `chats` reads a Claude or ChatGPT export (conversations.json) and appends each
#       message once to a hash-chained ledger (lang/cie/ledger_file.eg) at inference/data/chats/chats.ledger: his own data, never in git
#       (.gitignore inference/data/). Characters outside the ledger's text subset (CIE-EG D5) are kept as \u{HEX}, lossless.
#   (b) next — every chat through inference's door (Copilot's) appended as it happens.
#   (c) later — anchors (his own words about who he is and what he values, dated) and growth over time, read from the ledger.
# Files: inference/chats/claude-export.eg, inference/chats/chatgpt-export.eg, inference/chats/ledger.eg, inference/drawbridge/drawbridge.eg (in chats),
#   inference/cli/cli.eg, inference/test/chats.test.eg. depends_on: [CIE10_the_door_in_emerge]. Axioms: §5.16 (through its hooks), §7.8 (ledgers,
#   not logs), §3.5 (each its own file), persistence.

## ADDENDUM 2026-12-11 (0.60.889) — RB1: a program carries only what it reaches
James, 2026-12-11: "Okay so runtime should be broken down" · "Changing the paradigm. Reinventing computer science" · "Fix it. Optimize it." ·
"Yes." (to rebuilding it on 0.60.888)
- Said after the day's domain tests measured a hello world at 192,613 bytes: every program carried the whole runtime and prelude.
- Built: codegen.eg compile_bundle records each unit's start; keep_reached keeps the units reachable from _start (rel32 and abs64 are the
  edges; data cut at its labels), walking the program in place. Decided by his axioms: §3.5 (the smallest unit), §17.13 (Emerge only: the
  pass is .eg), §1.1 (proven by the fixed point and every suite, not claimed).
- First built on branch rb1-runtime-reach from 0.60.877 (numbered 0.60.878 and 0.60.879 there, which main had already used; that branch is
  kept, §0.3). Rebuilt here on 0.60.888, with the speaker door.
- Measured on 0.60.888: hello 192,613 → 29,677 B; the compiler 1,886,974 → 1,529,822 B (Linux), 1,953,792 → 1,548,288 B (Windows);
  Emergence.exe 770,048 → 532,992 B; the tools 56–60% smaller. Self-build 1.96 s both. Fixed point d3cbea0c (Linux), 80bac260 (Windows).
- Every suite as with 0.60.888's compiler: Nexus 41 suites (the 17 spec-compiler suites among them), EGX 872 and the goldens, Emergence's
  suites. Found, not from RB1: Emergence's layers suite needs over 6 GB at Looking Glass 01953da with either compiler (73/73 at 231a4aa with
  either); live.eg's engine check needs Windows.
- RB2 (the core declares its primitives bundle) stays mapped, waiting on his two readings.

## ADDENDUM 2026-12-12 — 0.60.894: Emerge's own maths, the word primitives, a float buffer (the audio engine's gaps, closed in Emerge)
His words, 2026-12-11: "i want the audio engine done in relatinon with the spec" · "like emerge is meant to build the smallest possible eg
file. smallest primitives, for the smallest core. like you should be using emerge in nexus so you improve it" · (asked where the kernels
live) "that would be emerge right?"
- What the audio engine met (Looking Glass map ADDENDUM 2026-12-11 (m), (t); raid/pipeline/pipelines/audio-engine.pipeline gap steps):
  no sin/exp/ln of Emerge's own (the app wrote series within 1e-7), no float buffer (a list boxes each fraction and a region walks the
  whole list a block). Fixed in Emerge, not in the app (§17.13).
- Built: rt.eg f64_hi, f64_lo, f64_make (a double's two 32-bit words, the smallest primitives a maths library stands on) and floats,
  float_get, float_set, float_len (n doubles in raw memory, nothing boxed while kept, never walked by a region). lang/core/math.eg, carried
  as <emerge>/math.eg: fdlibm's algorithms through those words, so equal to V8 (v1's kernels are checked against V8's Math); where V8 12.4
  differs from fdlibm (pow's one division, exp(1)) V8 is followed and the line says so. A borrowed standard, said (his rule 2026-12-09):
  fdlibm and FreeBSD msun, their notice kept in the file.
- Proof: lang/test/math/math.test.eg (oracle.mjs, Node 22 / V8 12.4): 1 256 inputs x 18 functions, 22 391 bit for bit, 203 -0 (nums
  keep no sign of zero), 14 NaN payloads, 0 differ. Fixed point cffb16eb, stages 1-3 identical; emerge.exe cross-built on Linux.
- Not closed, said: arithmetic on fractions still boxes (16 bytes an op; kernels run in a region a block). gap-floats is half closed:
  storage flat, arithmetic boxed. Selfhost stage 0 fails before and after this change (the JS interpreter lacks append_bytes).

## ADDENDUM 2026-12-12 (b) — 0.60.896: the compiler's fast paths (his: "speed it up. optimize it.")
- Measured first: every operation a runtime call (loop step 24.5 ns, float multiply-add 122 ns). Now the common cases are machine code in place
  and everything else the runtime's as before, so every result is the same (all suites; EGX golden frames byte for byte). Numbers in
  docs/BENCHMARKS.md and CHANGELOG-0.60.896. Next lever, said: unboxed fractional locals (type inference in codegen), a map-field cache.

## ADDENDUM 2026-12-12 (c) — 0.60.897: idiv in place (found by EMG33's decoder; his: "okay but im saying our own audio file, our own encoder.")
- Measured first (§11.5): EMG33's weight update spent most of its time in the call to rt_idiv (25 ns a call, one per filter tap). Now two small
  nums with a divisor not zero are divided by the CPU and floored in place (the remainder's sign against the divisor's, as rt_floor_div);
  ints, nums beyond the small range and a zero divisor go to rt_idiv as before (a division by zero still raises by name). Checked: 187 pairs
  floored correctly (signs, ±(2^53-1), ints on the runtime's path); every suite as before. Fixed point e6268833.
- Also measured, not a compiler change: a map's field costs 78 ns to read and write, a float buffer's 9, a call 7. EMG33 keeps its per-sample
  state in float buffers for that reason (emerge/media/emg33.eg). The map-field cache stays the named lever (0.60.896 (b)).
# ── ADDENDUM 2026-12-13 (0.60.908) — RB2 slice b: Emerge's own core declares its bundle; the compiler is built from it (his) ──
# James Brooks, 2026-12-13: "so everything builds from the core right? including emerge itself? nothing is hardcoded." · "okay were working on emerge. getting all of this built into the core and encoder". Built in the Emerge repo (806a021), received here: emerge/kinds/core/emerge.eg (CRF-CIE-EG)
# declares the 37 pieces the compiler carries (RB2's "a core defines the primitives bundle", for Emerge's own core); emerge/emerge/lang/native/
# carry.eg writes carried.eg from it; rt_text.eg, rt_win_text.eg and the other 33 *_text.eg in files: above are gone (RB2 slice a's platform
# cores, carried as platform pieces of the core). Open: the core starting blank and filled from the bottom; the change ledger recording carry.
# ── ADDENDUM 2026-12-13 (0.60.909) — the event gate replaced by the relational field; the registry a relational field (his) ──
# James Brooks, 2026-12-13: "replace the event gate with the relational field" · "yes do it. also the relational field is what makes the registry work." · "this all needs to stay agnostic". Built in the Emerge repo (3d8dc73), received here: world.eg judges every event through
# field/field.eg and holds the registry's wires as its relations; the encoder's crossings are WARP 2 links from their cause. Emerge
# emerge.spec ADDENDUM 2026-12-13 (0.60.909). Open: lang/runtime.js (Node reference) still judges in its own loop.
