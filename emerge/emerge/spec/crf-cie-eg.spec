spec:

  # ════════════════════════════════════════════════════════════════════════════
  # crf-cie-eg.spec
  # CIE-EG Specification v0.3.1 as machine-readable YAML, read by the spec compiler (emerge/compiler).
  # Source of truth for the text: CIE-EG_Specification_v0_3_1.md (repo root). This file carries the same content:
  #   sections:        one block per section of the .md, in its order (0–13, then 12 open decisions)
  #   modules / events / schemas / enforcement:  the compiler-facing view, derived from those sections
  # Every rule has a status from meta.status_tags and, where the .md says so, a built note.
  # Section 14 (data types and stores) is NEW in this file and is PROPOSED only; it is not in the .md.
  # ════════════════════════════════════════════════════════════════════════════

  meta:
    name:        cie-eg
    version:     0.3.1
    date:        2026-10-28
    author:      james-brooks
    uuid:        nexus-cie-eg-v0-3-1-2026-1028-jamesbrooks-001
    source_document: CIE-EG_Specification_v0_3_1.md
    title: "CIE-EG Specification v0.3.1"
    purpose: >
      Emerge's core architecture: a Component registry, an Interaction contract, and an Event gate with an event ledger
      that records gaps. Written for a from-scratch, self-hosted emerge.exe.
    revision: >
      v0.3.1 added section 0 (Purpose). The self-hosted executable is now named emerge.exe (it was eg.exe);
      the command-line tool is still called eg.
    executable: emerge.exe
    cli: eg
    target_runtime: [emerge.exe]
    build_root: ../..                 # build plan paths are relative to the repo root (this file is emerge/spec/)
    language_stack: [emerge]          # the spec compiler emits .eg and asks T2 for Emerge (compiler/target.js)
    build_plan: >
      Each module carries build: {state, file, blocked_by, existing, next}. The spec compiler reads it: built → DONE (never
      re-emitted), blocked_by an open decision (section 12) → DEFERRED, otherwise decided by readiness. Remove a decision id
      from blocked_by once it is decided. PROPOSED items not tied to an open decision are buildable.
    scaffold_runtime: [node]          # stage 0 only (10.1), then retired (0.4)
    built_tag:
      BUILT: "implemented in emerge/lang/ledger.js and the runtime, with tests. A note after a heading records what was done and where it departs from the text."
    status_tags:
      DECIDED:  "James said so."
      ADOPTED:  "proposed in discussion, accepted by moving on."
      PROPOSED: "a recommendation, needs James's yes."
      OPEN:     "a question only James can answer."
    constraints:
      - id: CIE-001
        description: "Components never reference each other; reached only through the registry and the gate."
        type: hard
        status: DECIDED
        spec_ref: s01_principles.P1
      - id: CIE-002
        description: "Nothing fails silently; every refusal, mismatch or failure is a typed gap entry."
        type: hard
        status: DECIDED
        spec_ref: s01_principles.P2
      - id: CIE-003
        description: "The finished system has no Node, no npm and no JavaScript in it."
        type: hard
        status: DECIDED
        spec_ref: s00_purpose.end_state
      - id: CIE-004
        description: "No invented cryptography: SHA-256 and AES-256-GCM from the OS or CPU."
        type: hard
        status: DECIDED
        spec_ref: s01_principles.P5
      - id: CIE-005
        description: "Emerge depends on nothing above it; no project (Nexus included) is required by emerge/. Integrations are adapters outside it."
        type: hard
        status: DECIDED
        spec_ref: s00_purpose.foundation

  # ══════════════════════════════════════════════════════════════════════════
  # SECTIONS — one block per section of the .md
  # ══════════════════════════════════════════════════════════════════════════
  sections:

    s00_purpose:
      number: "0"
      title: Purpose
      status: DECIDED
      summary: >
        Emerge is the author's own: the language, the compiler, the runtime and the toolchain, owned end to end.
        CIE-EG exists to make emerge.exe replace node.exe. The component registry, the interaction contract and the
        event gate become the runtime that hosts every system, in place of Node.
      goal: { replace: node.exe, with: emerge.exe }
      rules:
        - id: end_state
          text: "emerge.exe is one self-hosted executable. It compiles itself (section 10). The finished system has no Node, no npm and no JavaScript in it."
          refs: [s10_build_and_bootstrap]
        - id: outside_dependencies
          text: "The operating system only: file I/O, memory and exit from kernel32, and the OS crypto library (10.2). Nothing else is borrowed."
          allowed: [kernel32.file_io, kernel32.memory, kernel32.exit, os.crypto]
          refs: [s10_build_and_bootstrap.backend]
        - id: systems_built_from_emerge
          text: "A system is written as components, registered in the component registry, connected by roads in the contract, run by the gate, and recorded on the ledger. Systems never reach each other by importing code or by calling over a network. They are reached only through the registry and the gate (principle 1)."
          forbidden: [import_across_systems, network_call_between_systems]
          refs: [s01_principles.P1]
        - id: node_is_scaffolding
          text: "The existing Node interpreter may run once to produce the first emerge.exe (10.1, stage 0) and is then retired. It is not part of the finished system."
          refs: [s10_build_and_bootstrap.stages]
        # ADDENDUM 2026-10-31 — who Emerge is for, and the place of AI. DECIDED: James, 2026-10-31, after "What can energe do?" was
        # answered: "Also it's meant for me. To make coding easy for me using my own language. Ai is additive. Also it's working
        # towards removing the dependency of ai."
        - id: for_its_author
          status: DECIDED
          text: "Emerge is meant for its author: to make coding easy for him, in his own language. A feature earns its place by making his own coding easier."
        - id: ai_is_additive
          status: DECIDED
          text: "AI is additive. Emerge works without a model; a model may add to what he writes, never stand in for it."
          refs: [s10_build_and_bootstrap]
        - id: toward_no_ai_dependency
          status: DECIDED
          text: "Emerge is working towards removing the dependency on AI."
        - id: how_dependency_falls
          status: PROPOSED
          text: "The coder's reading, to confirm. What a model does once becomes Emerge's own: a template, a generator, a checker rule or a prelude function, so the same thing never needs a model again. Every path a model can take has a deterministic path beside it (eg gen, the spec compiler's scaffold, the checker), and a model's answer is accepted only through the checker (already so: build-spec's T2 gate)."
        - id: foundation
          status: DECIDED
          decided: 2026-10-28
          james: '"don''t couple to nexus. like its what i want all my projects to be built from. everything from the ground up"'
          text: "Emerge is the foundation every project is built from, from the ground up. It depends on nothing above it: no project, Nexus included, is imported, called or required by anything in emerge/. Projects depend on Emerge. A project's own integration (where a build reports, which model writes code) lives outside emerge/, as an adapter that uses Emerge's public interfaces: the build host (emerge/compiler/host.js) and the model (emerge/compiler/model.js)."
          checks:
            - "No require, import or file path in emerge/ reaches above emerge/."
            - "emerge/ copied alone into an empty folder: every module loads and every self-contained test passes."
            - "Emerge ships a local host (a build record in the output folder) and local model backends (Ollama, OpenAI-compatible), so a build needs nothing else."
          refs: [s01_principles.P7]
      consequences:
        status: PROPOSED
        items:
          - "A feature that only makes sense inside Node is out of scope."
          - "Anything added to the Node runtime in the meantime is temporary. It is worth adding only if it can be written again in .eg and run by emerge.exe unchanged."
          - "The ledger format is fixed before the native runtime is written, so it is ported once, not twice. This covers the causal-parent field (13.8)."

    s01_principles:
      number: "1"
      title: Principles
      principles:
        - { id: P1, name: components_isolated,      status: DECIDED, text: "Components are isolated. They never reference each other. They are known by id in the registry and reached only through the gate." }
        - { id: P2, name: nothing_fails_silently,   status: DECIDED, text: "Every refusal, mismatch, or failure becomes a typed gap entry in the ledger." }
        - { id: P3, name: interpretation_by_context, status: DECIDED, text: "A symbol keeps its identity, code point, and numeric value as properties. Which one applies is declared by the contract at each hook, never guessed." }
        - { id: P4, name: own_the_model,            status: ADOPTED, text: "Own the model, not the byte encoding. UTF-8 at every boundary. Emerge defines the symbol model, normalization, and error rules on top." }
        - { id: P5, name: no_invented_crypto,       status: DECIDED, text: "SHA-256 for chaining, AES-256-GCM for sealing, both from the OS or CPU. Emerge designs the structure around them, not the primitives." }
        - { id: P6, name: uuids_name_hashes_prove,  status: ADOPTED, text: "Identity is a derived name. Integrity is the full 256-bit hash." }
        - { id: P7, name: foundation,               status: DECIDED, text: "Emerge depends on nothing above it. Projects depend on Emerge, never the reverse; their integrations are adapters outside emerge/ (0, foundation)." }

    s02_text_model:
      number: "2"
      title: Text model
      subsections:
        encoding:
          number: "2.1"
          status: ADOPTED
          rules:
            - "Source files, ledger bytes, hashes, keys, and external exports are UTF-8. No byte-order mark."
            - "Strings are sequences of Unicode code points. len(s) counts code points. byte_len(s) is a separate function."
            - "UTF-16 appears nowhere. Lone surrogates are not valid text."
          encoding: utf-8
          bom: false
          string_unit: code_point
          builtins: ["len(s) → code points", "byte_len(s) → bytes"]
        strict_decoding:
          number: "2.2"
          status: ADOPTED
          text: "Invalid UTF-8 never becomes a replacement character. The text component refuses it and the gate records a gap."
          on_invalid: { gap_type: structural, pressure: 0.95, carries: byte_offset_of_first_bad_byte }
          replacement_character: forbidden
        normalization:
          number: "2.3"
          status: PROPOSED
          rules:
            - "Any text that is hashed, used as an id, or placed in a ledger body must be NFC."
            - "The gate does not normalize silently, since that would be a hidden change. Non-NFC input is refused with a gap. The text component offers an explicit normalize hook for callers who want it."
          form: NFC
          applies_to: [hashed_text, ids, ledger_bodies]
          on_non_nfc: { gap_type: structural, pressure: 0.5 }
          explicit_hook: text.normalize
          open:
            status: DECIDED   # 2026-11-06, D5: "Restricted subset first" (James)
            question: "Build the Unicode composition tables in .eg, or limit hashed text to a stated subset at first (ASCII identifiers are trivially NFC)?"
            decision_ref: D5
        identifiers:
          number: "2.4"
          status: PROPOSED
          text: "Component ids, hook names, namespaces, and contract ids use only [A-Za-z0-9_] segments joined by '.', each segment starting with a letter or '_'. This blocks lookalike and zero-width characters from ever entering the registry. Ordinary string values remain full Unicode."
          applies_to: [component_id, hook_name, namespace, contract_id]
          segment_regex: "^[A-Za-z_][A-Za-z0-9_]*$"
          separator: "."
          full_regex: "^[A-Za-z_][A-Za-z0-9_]*(\\.[A-Za-z_][A-Za-z0-9_]*)*$"
        symbol_properties:
          number: "2.5"
          status: DECIDED
          text: "Every character exposes properties through builtins, taken from Unicode data."
          builtins: ["code(ch)", "category(ch)", "digit_value(ch)"]
          example: { char: "1", code: 49, category: decimal-digit, digit_value: 1 }
          interpretation_rules:
            - "The type declared at a hook decides interpretation: string is text, num or int is a number."
            - "Conversion is always explicit: num(\"1\"), str(1). The gate never converts."
            - "A value of the wrong interpretation at a hook is refused with a gap."
            - "+ never turns text into a number. \"1\" + 1 is a runtime error, as it is today."
          on_wrong_interpretation: { gap_type: contextual, pressure: 0.7 }

    s03_numbers_and_bytes:
      number: "3"
      title: Numbers and bytes
      status: DECIDED
      motivation: "Emerge had one numeric type, a 64-bit float. SHA-256, AES-GCM framing, and the PE writer need exact integers and bit operations."
      types:
        int:
          built: "v0.2"
          width: 64
          signed: true
          literal: "42i"
          overflow: error
          wrapping_functions: [wrap_add, wrap_sub, wrap_mul]
          division: "int / int is refused; use idiv"
        bytes:
          built: true
          immutable: true
          operations: [len, slice, concat, "index → int"]
        num:
          representation: ieee754_double
          purpose: fractions
          alias: float
          note: "The spec says float; the language keeps its existing name num, and float is an alias in annotations."
      bitwise:
        built: true
        operators: ["&", "|", "^", "~", "<<", ">>"]
        functions: [shr_u, rotl, rotr]
        on_int: 64-bit
        on_num: 32-bit words
      mixing: "No implicit int/num mixing: int(x) and num(x) are explicit, and a mix is a runtime error."
      canonical_form: "Canonical form (4.3) rejects NaN and infinity, and writes -0 as 0."
      sha256: "Stays a runtime builtin for now (principle 5); a pure-.eg SHA-256 is now possible but not required."
      decision_ref: D2

    s04_ledger:
      number: "4"
      title: Ledger
      subsections:
        entry:
          number: "4.1"
          status: [BUILT, DECIDED]
          fields: [seq, kind, body, prev, hash]
          seq_starts_at: 1
          append_only: true
          schema_ref: LedgerEntry
        hash_input:
          number: "4.2"
          status: BUILT
          text: "SHA-256 over length-prefixed fields, so no two different entries can produce the same input bytes by shifting a boundary."
          layout:
            - { field: tag,  encoding: "\"eg.ledger.entry.v1\" 0x00", note: domain separation }
            - { field: prev, encoding: "32 bytes" }
            - { field: seq,  encoding: "u64 big-endian" }
            - { field: kind, encoding: "u32 length || kind" }
            - { field: body, encoding: "u32 length || canonical(body)" }
          hash: "SHA-256(input)"
          genesis_prev: "32 zero bytes"
          display: "64 lowercase hex digits in the file and in ledger(); the bytes are what is hashed"
          built: "Verified against a separate Python implementation (known-answer vectors in lang/test/ledger.test.js). Different record families (entry, checkpoint, registry, contract) use different tags."
        canonical_form:
          number: "4.3"
          name: ECF
          status: BUILT
          rules:
            - "One byte sequence per value."
            - "UTF-8, strings NFC, no whitespace."
            - "Map keys sorted by raw byte order."
            - "Integers in plain decimal; non-integers as the shortest decimal that round-trips."
            - "null/true/false lowercase."
            - "NaN, infinity, and non-data values (fns, compartments) are rejected and recorded as a gap."
          built: >
            Rejection is a runtime error today; recording it as a structural gap comes with the gate. Strings use minimal
            JSON escapes (\" \\ \b \f \n \r \t, other C0 controls as \u00xx). A number that is not an integer below 2^53 is
            written in ECMAScript's shortest round-trip form; a self-hosted emerge.exe must reproduce that form (Ryu or
            Grisu). An int and a num of the same value write the same bytes, so the ledger does not record which type a value had.
          string_escapes: ["\\\"", "\\\\", "\\b", "\\f", "\\n", "\\r", "\\t", "\\u00xx for other C0"]
          native_requirement: "shortest round-trip float formatting (Ryu or Grisu)"
        verify:
          number: "4.4"
          status: BUILT
          text: "Verify() recomputes every hash and checks every prev link and seq. Any edit, deletion, or reordering fails it."
          built: >
            Also checks each checkpoint against the chain it sits in (head, entry count, gap count, Merkle root).
            ledger_verify(seq) verifies from a checkpoint. A truncated tail still verifies, since a chain cannot prove that
            nothing follows; the latest checkpoint's head and count notice a truncation once the ledger is on disk.
            Gaps() lists every entry of kind gap.
          functions: ["Verify()", "ledger_verify(seq)", "Gaps()"]
        entry_kinds:
          number: "4.5"
          kinds:
            - { kind: genesis,    written_when: "A chain begins. Commits to the boot record (section 7).", built: "with seed, version, chain id and text settings; manifest root, builder, contract hash and registry hash wait for the boot chain (7)" }
            - { kind: boot,       written_when: "Every later start. Links to the previous run's head." }
            - { kind: register,   written_when: "A component registers.", built: "the runtime's former component entry" }
            - { kind: deliver,    written_when: "The gate delivers an event along a road." }
            - { kind: gap,        written_when: "Any check fails (section 6.3)." }
            - { kind: gap.ack,    written_when: "A gap is acknowledged (section 6.4)." }
            - { kind: gap.close,  written_when: "A gap is closed (section 6.4)." }
            - { kind: transition, written_when: "A compartment commits a state change." }
            - { kind: rejected,   written_when: "A transition is refused by a hard constraint." }
            - { kind: checkpoint, written_when: "Micro-snapshot (4.6).", built: true }
            - { kind: rekey,      written_when: "A sealing key is rotated (section 8.5)." }
            - { kind: record,     written_when: "A program writes a record explicitly." }
        checkpoints:
          number: "4.6"
          status: BUILT
          built_extent: partly
          written: ["every N entries (default 256, set in core/primitives.eg)", at boot, at rekey, at clean shutdown]
          interval_default: 256
          interval_source: core/primitives.eg
          schema_ref: CheckpointBody
          merkle:
            leaf: "SHA-256(0x00 || entry hash)"
            node: "SHA-256(0x01 || left || right)"
            odd_node: "carried up unchanged, not duplicated"
            empty_range: "SHA-256(\"eg.merkle.empty.v1\")"
          built: >
            Checkpoints at the interval and at clean shutdown; registry_hash (5.3) is not in the body yet, and boot and
            rekey checkpoints wait for their entries. ledger_proof(seq) and ledger_check_proof prove an entry belongs under
            its checkpoint.
          functions: ["ledger_proof(seq)", "ledger_check_proof"]
          uses:
            - verify from the last checkpoint instead of from the start
            - prove one entry belongs to the ledger
            - show which component's state changed
            - anchor whatif and replay
          optional: "A checkpoint can carry the full sealed state, making it a restorable snapshot."
        dedup:
          number: "4.7"
          status: DECIDED   # D4 (James, 2026-11-06): no lossy dedup; a failure-mode report to learn from (confirmed: "Failure mode report.")
          text: "Cobalt counts repeated events instead of storing copies. That conflicts with an exact, replayable history."
          proposal: "Chain every event; keep the repeat count as a separate index, or write periodic count entries."
          question: "Do you want dedup at all?"
          related: "13.6 proposes: exact history stays chained, the count is an index."
          decision_ref: D4
        persistence:
          number: "4.8"
          status: PROPOSED
          file_format: "a sequence of records, each u32 length || entry bytes"
          write_policy: "An entry is flushed to disk before the gate reports its event as delivered."
          torn_tail: { action: "truncate the incomplete last record and write a gap", gap_type: structural, pressure: 0.6, message: "torn tail recovered", silent: false }
          unwritable: "If the ledger cannot be written (disk full, key missing), the gate halts and says so. It never continues unrecorded."
        time:
          number: "4.9"
          status: PROPOSED
          text: "The ledger has no hidden clock. Time enters only as data from a registered clock component whose events pass the gate like any other. Hashes therefore never depend on an unrecorded outside value."
          clock_component: clock

    s05_component_registry:
      number: "5"
      title: Component registry (C)
      subsections:
        record:
          number: "5.1"
          status: ADOPTED
          schema_ref: ComponentRecord
          fields:
            - { field: id,         rule: "Unique, identifier charset (2.4)." }
            - { field: namespace,  rule: "Identifier charset." }
            - { field: name,       rule: "Display name." }
            - { field: version,    rule: "Semver major.minor.patch, optional pre-release and build." }
            - { field: uuid,       rule: "Derived (section 9)." }
            - { field: hooks,      rule: "Map of hook name to {dir: in or out, shape}." }
            - { field: shape_hash, rule: "SHA-256 of the canonical form of all hooks and shapes." }
          on_register: "writes a register entry"
          on_duplicate_id: gap
          on_malformed: gap
        isolation:
          number: "5.2"
          status: DECIDED
          text: "A component's state is private. Another component cannot read it, call it, or hold a reference to it. The only entry point is its in hook, invoked by the gate. The registry holds components; it does not give them to each other."
        registry_hash:
          number: "5.3"
          text: "SHA-256 over the sorted list of (id, version, uuid, shape_hash). Recorded in the genesis and in every checkpoint."
          input: "sorted list of (id, version, uuid, shape_hash)"
          recorded_in: [genesis, checkpoint]

    s06_contract_and_gate:
      number: "6"
      title: Interaction contract (I) and event gate (E)
      subsections:
        contract_format:
          number: "6.1"
          status: DECIDED   # D7, 2026-11-06 (James): "New contract block". BUILT 2026-11-06 (MOD-CONTRACT, Nexus phase CIE1). Was: PROPOSED (§0.3).
          text: "A contract is declared in Emerge's own syntax, as data."
          example: |
            contract emerge_main {
              version = "1.0.0"
              text   { encoding = "utf-8"  normalization = "nfc" }
              gate   { block_at = 0.9  max_steps = 100000  checkpoint_every = 256 }
              road Counter.changed -> Display.show
            }
          defaults: { block_at: 0.9, max_steps: 100000, checkpoint_every: 256 }
          rules:
            - "A road is the only way an event can travel, from one out hook to one in hook. The existing wire statement is the same thing and compiles to a road."
            - "Hook shapes live on the components: out changed: { count: int, label: string }."
            - "The contract_hash is SHA-256 over the canonical contract. It goes into the genesis and every checkpoint."
            - "Changing a contract changes its version and hash. An old ledger stays verifiable against the contract it recorded."
          schema_ref: Contract
          decision_ref: D7
        gate_pipeline:
          number: "6.2"
          status: ADOPTED
          text: "Every event goes through the same steps, in order. The first failure stops the event and writes a gap."
          steps:
            - { step: 1, check: "The source is a registered out hook.",                                   on_fail: unregistered_source }
            - { step: 2, check: "The payload is valid text (2.2) and NFC where required (2.3).",          on_fail: [malformed_utf8, non_nfc] }
            - { step: 3, check: "The payload fits the source hook's shape, with the declared interpretation of each field.", on_fail: [shape_broken, wrong_interpretation] }
            - { step: 4, check: "The contract has at least one road from this hook.",                     on_fail: no_road }
            - { step: 5, check: "For each road: the destination is a registered in hook, and the payload fits its shape.", on_fail: [road_to_nothing, shape_broken] }
            - { step: 6, action: "Write a deliver entry, then call the destination." }
            - { step: 7, check: "If delivery fails, write a gap. Other roads still run.",                 on_fail: delivery_failed }
          queue: fifo
          queue_rule: "Events raised during delivery wait in a first-in-first-out queue."
          storm_rule: "Past max_steps deliveries in one drain, the gate stops and records a storm gap."
        gap_types:
          number: "6.3"
          status: PROPOSED
          types: [logical, evidential, temporal, assumption, contradiction, structural, contextual, causal]
          types_source: core/primitives.eg
          pressure_range: [0, 1]
          failures:
            - { id: unregistered_source,  failure: "Unregistered source hook",                        type: structural,    pressure: 0.9 }
            - { id: no_road,              failure: "No road leaves the hook",                         type: structural,    pressure: 0.6 }
            - { id: road_to_nothing,      failure: "Road ends at no registered in hook",              type: structural,    pressure: 0.9 }
            - { id: shape_broken,         failure: "Payload breaks a shape",                          type: contradiction, pressure: 0.8 }
            - { id: wrong_interpretation, failure: "Wrong interpretation (text where num is declared)", type: contextual,  pressure: 0.7 }
            - { id: delivery_failed,      failure: "Delivery failed",                                 type: causal,        pressure: 0.7 }
            - { id: malformed_utf8,       failure: "Malformed UTF-8",                                 type: structural,    pressure: 0.95 }
            - { id: non_nfc,              failure: "Non-NFC text",                                    type: structural,    pressure: 0.5 }
            - { id: signal_storm,         failure: "Signal storm",                                    type: structural,    pressure: 1.0 }
            - { id: key_missing,          failure: "Key missing or unreadable",                       type: evidential,    pressure: 0.9 }
            - { id: boot_verify_failed,   failure: "Boot verification failed",                        type: contradiction, pressure: 1.0 }
            - { id: torn_tail,            failure: "Torn tail recovered (4.8)",                       type: structural,    pressure: 0.6 }
          body_schema_ref: GapBody
          body_text: "A gap body holds type, message, pressure, the from and to endpoints, and the hash of the refused event, so the refusal itself is provable and cannot be swapped for another event later."
        gap_lifecycle:
          number: "6.4"
          status: PROPOSED
          states: [open, acknowledged, closed]
          entries: { open: gap, acknowledged: gap.ack, closed: gap.close }
          rules:
            - "Each step is a ledger entry referencing the gap's hash with a reason."
            - "Gaps are never deleted."
            - "A gap at or above block_at closes its road: the gate refuses further events on it until the gap is closed."

    s07_boot_hash_chain:
      number: "7"
      title: Boot hash chain
      status: ADOPTED
      genesis_commits_to:
        - { field: manifest_root, meaning: "Merkle root of the SHA-256 of every core file (Cobalt's sealed manifest, made into one hash)" }
        - { field: builder,       meaning: "hash of the compiler that produced this emerge.exe" }
        - { field: contract_hash, meaning: "6.1" }
        - { field: registry_hash, meaning: "5.3" }
        - { field: chain_id,      meaning: "the chain's UUID" }
        - { field: text,          meaning: "text settings: encoding and normalization" }
      schema_ref: GenesisBody
      rules:
        - "Each later start writes a boot entry with prev equal to the previous run's head. One ledger therefore spans runs, and 'this history came from exactly this code under exactly this contract' can be checked."
        - "At boot the system recomputes the manifest root. On mismatch it writes a gap (contradiction, 1.0) and refuses to continue. It never starts quietly."
      cobalt_gaps_fixed:
        - "its ledger hashes are not chained"
        - "the payload is cut at 200 characters"
        - "the digest is truncated to 64 bits"
        - "the manifest has no root"

    s08_sealing:
      number: "8"
      title: "Sealing: AES-256-GCM"
      status: DECIDED
      details_status: PROPOSED
      subsections:
        coverage:
          number: "8.1"
          text: "GCM protects each entry's contents and detects tampering with that entry. The hash chain protects order and completeness. Both are required, since GCM alone cannot see a deleted or swapped entry."
        layout:
          number: "8.2"
          aad: [seq, kind, prev, "gap.type", "gap.pressure", "gap.endpoints"]
          aad_note: "Authenticated and readable. Binds an entry to its position and lets anyone list and sort gaps without the key."
          ciphertext: canonical body
          chain_hash_over: ciphertext
          chain_hash_note: "so the chain verifies without any key"
        nonce:
          number: "8.3"
          bits: 96
          layout: ["4 bytes from the chain id hash", "seq as 64-bit big-endian"]
          rule: "Unique by construction. A nonce must never repeat under one key, since repetition breaks GCM."
        keys:
          number: "8.4"
          status: DECIDED   # D3 (James, 2026-11-06): "Credential store with an export to file. Optional passphrase."
          derivation: "A root key derives one key per component with HKDF-SHA-256, using the component uuid as context. A component can decrypt only its own entries."
          release: "The root key is released only if the genesis verifies, so altered code cannot open the ledger."
          question: "Where does the root key live, and what happens if it is lost? (OS credential store, a file, a passphrase, hardware token.)"
          options: [os_credential_store, file, passphrase, hardware_token]
          decision_ref: D3
        rotation:
          number: "8.5"
          text: "Rotating a key writes a rekey entry into the chain. Old entries stay readable under their old key id, and the change is on the record."
        implementation_rule:
          number: "8.6"
          text: "No hand-written AES. Use the CPU's AES-NI and carry-less multiply instructions, or the Windows crypto library. Software table AES leaks through timing."
          allowed: [aes_ni_with_clmul, windows_crypto_library]
          forbidden: [software_table_aes]

    s09_identity:
      number: "9"
      title: Identity
      component_uuid:
        rule: "first 128 bits of SHA-256(\"eg.component.v1\" 0x00 namespace \"/\" id \"@\" version)"
        stable: "The same component always gets the same uuid. Shape changes are caught by shape_hash, so the uuid stays stable."
      chain_id: "a UUID written in the genesis, used in nonces"
      entry_identity: "its hash; no separate entry id"
      layout:
        status: DECIDED   # D6, James, 2026-11-06: "Standard form"
        options: ["standard 8-4-4-4-12 with version and variant bits set", "emerge-component- prefix form"]
        built: "for the chain id only: the standard form, version 8 and variant 10, derived from SHA-256(\"eg.chain.v1\" 0x00 seed \" \" version) so two runs from one seed and build agree."
        decision_ref: D6

    s10_build_and_bootstrap:
      number: "10"
      title: Build and bootstrap
      subsections:
        stages:
          number: "10.1"
          status: DECIDED   # D1: Node was stage 0, self-hosting proven (selfhost.test.js 16/16, 2026-11-06)
          stages:
            - { stage: 0, name: scaffold,  text: "The existing Node interpreter, used once and then retired. It runs the .eg compiler to emit the first emerge.exe." }
            - { stage: 1, name: compiler,  text: "The compiler, written in Emerge: lexer, parser, checker, code generator." }
            - { stage: 2, name: self_host, text: "emerge.exe compiles the compiler's own source. The stage-1 and stage-2 outputs must be byte-identical." }
          question: "Is Node acceptable as the throwaway stage 0?"
          decision_ref: D1
        backend:
          number: "10.2"
          text: "An x86-64 encoder and a Windows PE writer, both in .eg. The only outside dependencies are the OS: kernel32 (file I/O, memory, exit) and the OS crypto library."
          files: [emerge/lang/native/x64.eg, emerge/lang/native/pe.eg, emerge/lang/native/elf.eg, emerge/lang/native/codegen.eg]
        first_milestone:
          number: "10.3"
          text: "A tiny .eg program that emits a valid PE file which runs and prints a line. This proves the path before anything else rests on it."
          file: emerge/lang/native/milestone.eg
        self_host:
          built: "2026-10-28, Linux x86-64: stage 0 (Node, once) → stage 1 → stage 2, byte-identical (MOD-NATIVE)"
          node_after_stage_0: "not needed to build the compiler: native/bin/emerge rebuilds itself"

    s11_acceptance_tests:
      number: "11"
      title: Acceptance tests
      tests:
        - { id: AT-01, do: "Edit one ledger byte.",                                  expect: "Verify() fails." }
        - { id: AT-02, do: "Delete or reorder an entry.",                            expect: "Verify() fails." }
        - { id: AT-03, do: "Emit from an unregistered hook.",                        expect: "A gap appears. Nothing is delivered." }
        - { id: AT-04, do: "Emit with no road.",                                     expect: "A gap appears." }
        - { id: AT-05, do: "Send \"1\" where the contract says int.",                expect: "A contextual gap appears. Nothing converts." }
        - { id: AT-06, do: "Feed invalid UTF-8.",                                    expect: "A gap appears with the byte offset. No U+FFFD is produced." }
        - { id: AT-07, do: "Truncate the ledger mid-record.",                        expect: "Reopening writes a torn-tail gap and continues." }
        - { id: AT-08, do: "Alter a core file.",                                     expect: "Boot refuses and records a gap." }
        - { id: AT-09, do: "Move a sealed entry to another position.",               expect: "GCM authentication fails." }
        - { id: AT-10, do: "Register two components with the same id.",              expect: "The second is refused with a gap." }
        - { id: AT-11, do: "Rebuild the compiler with itself.",                      expect: "The output is byte-identical." }

    s13_observation:
      number: "13"
      title: Observation
      status: PROPOSED
      built: emerge/observe/
      summary: >
        The ledger read as a field. observe(entries) is a pure function of a verified chain and of primitives.observe;
        a report is a reading and is never written back. Time is the seq (4.9); no wall clock is read.
      parts:
        - id: entry_reading
          number: "13.1"
          text: "An entry is 'about' a key (kind|compartment-or-name|signal, constraint, message, path or wire ends). Entries the observer itself caused (a gap with source: observe, an unrouted for a runtime notification signal) are left out of every measurement and stay in the gap inventory, so no reading can feed on itself."
        - id: deltas
          number: "13.2"
          name: RFR2
          measures:
            S: "z-score of the tick gap since the previous entry of the same key (spread floored at one tick; signed z kept)"
            K: "change in the share of stress entries between two consecutive windows"
            C: "causal depth; null until entries carry a causal parent"
          rule: "Not measured is null / measured: false, never 0."
        - id: sigma_regime
          number: "13.3"
          precedence: [insufficient_data, collapsing, oscillatory, degraded, stable]
          drivers: { collapsing: K, oscillatory: O, degraded: S }
          rule: "Thresholds in primitives. A stable window has no dominant cause."
        - id: cfr_field
          number: "13.4"
          dimensions: [coherence, friction, resonance, entropy]
          range: [0, 1]
          rules:
            - "per-kind nudges, damping toward neutral"
            - "gap nudges scaled by pressure"
            - "deviation adds entropy and friction"
            - "resonance rises only when a stress entry repeats a recent key"
          regimes: [stable, resonant, turbulent, chaotic]
        - id: liminal
          number: "13.5"
          signals:
            constitutional_threshold: [bounced, absorbed, dissolved]
            velocity_field: "runaway is an early warning before the max_deliveries storm"
            coherence_surface: "one signal both accepted and refused"
            root_terminus: [aborted, unrouted]
          crystals: "need min_count and min_confidence; suggestions only"
        - id: gap_hunter
          number: "13.6"
          rules:
            - "A proposal needs an evidence object."
            - "Batch confidence is the minimum, not the mean."
            - "One condition has one dedup key; repeats raise occurrences (the answer proposed for 4.7: exact history stays chained, the count is an index)."
            - "A gap closes on a gap.close entry naming it, or when its predicate is false and an artifact entry proves it."
            - "Tension (pressure, age, repeats) only raises severity and is compared with block_at; closing a road is the gate's act (6.4)."
        - id: builtins
          number: "13.7a"
          functions:
            - { name: "observe()",      does: "reads; refuses an unverifiable ledger" }
            - { name: "observe_gaps()", does: "passes proposals through the gate as gap entries carrying source, dedup_key, evidence; refused in a lens; a second call opens none" }
      tunables_note: "All numbers are tunables carried over from the intelligence system's CFR, RFR2, liminal and gap work by analogy, not measurements."
      debugging:
        number: "13.7"
        status: PROPOSED
        built: [emerge/observe/debug.js, eg debug, ledger_why]
        summary: >
          Entries carry no causal parent, so every causal edge here is inferred from structure and labelled (via): state lineage,
          the previous entry with the same signal, the reading an observe gap was opened from, the gap a gap.close names.
          Nothing is written to the ledger.
        inferred_edges: [state_lineage, same_signal_previous, observe_gap_reading, gap_close_target]
        functions:
          - { name: "why(seq)",      does: "the chain back from an entry to what explains it" }
          - { name: "at(seq)",       does: "state of every compartment, open gaps, field and sigma after that entry (a verified prefix is itself a valid chain)" }
          - { name: "follow",        does: "entries about one compartment, signal or kind" }
          - { name: "diff(a, b)",    does: "the first entry whose hash differs (equal hashes prove an equal past) with state either side" }
          - { name: "blame",         does: "the first struggle and the first turbulent or chaotic field, each with its why" }
          - { name: "clip(from, to)", does: "a slice anchored by the hash before it and its own head, re-verifiable alone and against a whole ledger" }
        cli: "eg debug <ledger.json> blame | why N | at N | follow | diff F | clip A B | verify-clip | report"
        cli_rules:
          - "Ledger files are read so that integers beyond 2^53 stay exact."
          - "A ledger that does not verify is refused."
        program_builtin: "ledger_why(n) is the same why, from inside the program."
        future: "Once entries carry a real causal parent, edges() is replaced by it and structuralDeviation (13.2) can be measured; the commands do not change."
      causal_parent:
        number: "13.8"
        note: "Referenced by 0 (consequences): the causal-parent field is fixed in the ledger format before the native runtime is written."

    s14_data_types_and_stores:
      number: "14"
      title: Data types and stores
      status: PROPOSED
      new_in: crf-cie-eg.spec (not in the .md yet)
      summary: >
        Named data types defined by schemas, grouped into stores, the way SQL has a database and table definitions.
        A schema is a reusable record type. A store is a component that holds tables of rows of those types. Every write
        goes through the gate and onto the ledger, so a table is a fold over the ledger: replayable, provable, never edited
        in place. Existing kind (a schema for components) and template (a parameterized component) are unchanged; schema is
        the missing schema for data.
      analogy:
        - { sql: database,      emerge: store,      note: "a registered component; isolated (5.2); reached only through the gate" }
        - { sql: "CREATE TABLE", emerge: schema,     note: "a named, versioned record type; reusable as a hook shape" }
        - { sql: table,         emerge: table,      note: "a named collection of rows of one schema inside a store" }
        - { sql: row,           emerge: row,        note: "an ECF value (4.3) that fits the schema" }
        - { sql: "PRIMARY KEY", emerge: key,        note: "one field, or a list of fields; unique within the table" }
        - { sql: "FOREIGN KEY", emerge: ref,        note: "a field naming a row in another table of the same store" }
        - { sql: "CHECK",       emerge: check,      note: "an Emerge boolean expression over the row; a hard constraint" }
        - { sql: SELECT,        emerge: query,      note: "filter, order, limit over one table; joins are an open question" }
        - { sql: "ALTER TABLE", emerge: migrate,    note: "an explicit fn from schema vN to vN+1, written to the ledger" }
      example: |
        schema Supplier v1 {
          key id: string
          name: string
        }

        schema Item v1 {
          key id: string
          name: string
          qty: int = 0i          check qty >= 0i
          price: num?
          supplier: ref Supplier
        }

        store inventory v1 {
          table suppliers: Supplier
          table items: Item
        }

        component Shop {
          out restock: Item            // a schema used as a hook shape
        }

        road Shop.restock -> inventory.insert
      rules:
        - id: DT-01
          text: "A schema is declared once, by name and version, and has a schema_hash = SHA-256(\"eg.schema.v1\" 0x00 || canonical(schema))."
        - id: DT-02
          text: "Field names follow the identifier charset (2.4). Field types are the language types (int, num, string, bool, bytes, list, map), another schema by name, or ref <Schema>. A trailing ? makes a field optional."
        - id: DT-03
          text: "A schema may be used anywhere a shape is used (hooks, 6.1). The hook's shape_hash then covers the schema_hash, so changing the schema changes the component's shape_hash."
        - id: DT-04
          text: "A store is a component. Declaring it registers it (register entry) with generated hooks: in insert, in update, in delete, in query, out changed, out result. No other code can read its tables (5.2)."
        - id: DT-05
          text: "Every accepted write is one ledger entry of kind row (new kind) with body {store, table, op, key, row}. The table's state is the fold of those entries; checkpoints carry the store's digest (4.6)."
        - id: DT-06
          text: "Defaults are applied by the store only when declared in the schema, and the stored row (with the default filled in) is what is written to the ledger. The gate itself still never converts (2.5)."
        - id: DT-07
          text: "Changing a schema means a new version. Rows move to it only through an explicit migrate fn; running it writes a migrate entry naming both schema hashes. Old ledgers stay verifiable against the schema they recorded."
        - id: DT-08
          text: "A query is a read: it returns rows on out result and writes a deliver entry like any event, but it never changes the table."
      gaps:
        - { failure: "Row misses a required field or has an unknown field", type: contradiction, pressure: 0.8 }
        - { failure: "Field has the wrong interpretation (\"1\" where int is declared)", type: contextual, pressure: 0.7 }
        - { failure: "Duplicate key on insert", type: contradiction, pressure: 0.7 }
        - { failure: "update or delete of a key that does not exist", type: evidential, pressure: 0.6 }
        - { failure: "ref names a row that does not exist", type: causal, pressure: 0.7 }
        - { failure: "check expression is false", type: contradiction, pressure: 0.8 }
        - { failure: "delete of a row another row refs", type: causal, pressure: 0.7 }
      schema_refs: [SchemaDecl, StoreDecl, RowEntryBody]
      open:
        - { id: DT-Q1, question: "Keyword: schema (as here), type, or record? record is already a statement and type is a contextual word in gap.", answer: "James, 2026-11-06: \"schema\"" }
        - { id: DT-Q2, question: "Is the ledger the only storage (tables rebuilt by replaying from the last checkpoint), or does a store keep a sealed snapshot file with the ledger as its log?", answer: "James, 2026-11-06: \"Snapshot + ledger\"" }
        - { id: DT-Q3, question: "Queries: one table only at first, or joins along ref fields from the start?", answer: "James, 2026-11-06: \"One table, no indexes\" (one table at first)" }
        - { id: DT-Q4, question: "Indexes beyond the key: declared in the schema, in the store, or not at all at first?", answer: "James, 2026-11-06: \"One table, no indexes\" (no indexes beyond the key at first)" }
        - { id: DT-Q5, question: "Deleting a referenced row: refuse with a gap (as proposed), or allow a declared cascade?", answer: "James, 2026-11-06: \"Refuse with a gap\"" }

    s15_chunks_as_layers:
      number: "15"
      title: Chunks as layers
      status: PROPOSED
      new_in: crf-cie-eg.spec (not in the .md yet)
      principle: "Boundaries clearly defined at every edge; the chunk is the minimal reducible unit that still executes."
      summary: >
        A chunk is the smallest unit that still runs and can be tested alone. It is not a position in a file or a row in a
        table: it is one identity (its hash) with one record in each layer of CIE-EG. Each layer defines one thing about it
        and nothing else, so structure comes from declared meaning (edges), never from what sits on the next line.
      layers:
        - { layer: C,  part: registry, defines: "what the chunk is: identity, boundary (shape, 1 to 5 invariants), hash" }
        - { layer: I,  part: contract, defines: "how it connects: typed, declared edges (road, ref, depends_on, part_of)" }
        - { layer: E,  part: gate,     defines: "how it crosses: every crossing of a boundary or an edge is checked; failure is a gap" }
        - { layer: EG, part: ledger,   defines: "what happened: every crossing in linear, provable order, each naming its causal parent (13.8)" }
      rules:
        - id: CH-01
          text: "Every chunk declares its boundary in layer C: input shape, output shape, state shape if any, and its invariants. Nothing about a chunk is implied by where it is written."
        - id: CH-02
          text: "A chunk reaches another only along an edge declared in layer I. An edge has a type and a shape on each end."
        - id: CH-03
          text: "Minimal reducible: a chunk is cut until it does one thing that can be tested alone. A chunk that cannot be tested alone is not yet a chunk."
        - id: CH-04
          text: "Chunk code is stateless: (state rebuilt from the ledger, incoming event) → (state change, emitted events). State lives only in the ledger, so the same inputs always give the same output."
        - id: CH-05
          text: "A chunk's whole context is its own boundary plus the signatures of the chunks its edges reach. It never sees their code (principle 1)."
        - id: CH-06
          text: "The ledger's seq order stays linear. The meaning layer (edges, causal parents) sits on top of the chain and never replaces it, because the single order is what proves completeness."
        - id: CH-07
          text: "Components, schema rows (14) and code units are kinds of chunk: one base concept (boundary, hash, edges), not four."
      synthesis:
        text: >
          The spec is the compressed form. A chunk's prompt, its tests and its gate checks are decompressed from its boundary
          deterministically. Careful handwork is reduced by cutting a hard piece until every unit fits a small model's
          context; the hard part that remains is drawing the boundaries, which is spec work.
        context_budget: "a few hundred tokens per chunk (measured: largest utf8_decode unit is ~620 tokens with the syntax card)"
      deterministic_first:
        status: PROPOSED
        principle: "Start from deterministic code and expand from there. Pay tokens only for what cannot be stated as data or as a known pattern, and pay them once."
        same_as: "the spec compiler's tiers: T0/T1 emit with zero model tokens, T2/T3 use a model (SPEC_COMPILER.spec)"
        ladder:
          - rung: 1
            name: derive
            tokens: 0
            when: "the boundary is fully stated as data"
            how: "the synthesizer emits the code directly from the boundary"
            boundary_forms:
              - form: cases
                meaning: "input ranges or values → outputs; first match wins; an else is required"
                example: "seq_len: cases [{when: 0x00..0x7F, then: 1}, {when: 0xC2..0xDF, then: 2}, {when: 0xE0..0xEF, then: 3}, {when: 0xF0..0xF4, then: 4}], else: 0"
              - form: formula
                meaning: "one expression over the inputs"
                example: "add_cont: (acc << 6) | (b & 0x3F)"
              - form: predicate
                meaning: "a boolean expression or a range test"
                example: "is_cont: b in 0x80..0xBF"
              - form: reject_if
                meaning: "a list of conditions, any true → false (or a gap); otherwise true"
                example: "valid_scalar: reject_if [n == 2 and cp < 0x80, n == 3 and cp < 0x800, n == 4 and cp < 0x10000, cp in 0xD800..0xDFFF, cp > 0x10FFFF]"
          - rung: 2
            name: template
            tokens: "a few expressions"
            when: "the unit follows a known pattern"
            how: "the synthesizer emits the template's fixed skeleton; a model fills only the named holes, each one expression"
            templates:
              - { name: fail_fast_scan, shape: "walk a list by a step the body chooses; stop at the first failure with its position; else return the accumulated result", example: "decode: holes step = seq_len(bs[i]), item = …, ok = valid_scalar(cp, n)" }
              - { name: fold,           shape: "state + each item → new state" }
              - { name: validate,       shape: "a value against a boundary → value or a gap" }
              - { name: route,          shape: "an event → one of several out edges by a declared key" }
            note: "templates are chunks themselves, so the set grows as patterns repeat"
          - rung: 3
            name: model
            tokens: "a chunk prompt (a few hundred)"
            when: "the logic cannot be stated as data or as a template"
            how: "a model writes the unit from its boundary alone (CH-05), with retries on test failure"
        rules:
          - id: DF-01
            text: "Every new chunk is tried at the lowest rung first. It moves up only when its boundary cannot be stated at that rung."
          - id: DF-02
            text: "Every chunk records the rung it was made at and the hash of the boundary it was made from, so model-written code is always known and can be found."
          - id: DF-03
            text: "Pay tokens once: an accepted rung-2 or rung-3 result is kept by boundary hash. The same boundary is never sent to a model again; a changed boundary is."
          - id: DF-04
            text: "When a model result repeats a pattern, the pattern becomes a template (rung 2), and the units using it move down a rung. Expansion means the deterministic core grows."
          - id: DF-05
            text: "Code at every rung must pass the chunk's tests. Rung 1 is not exempt."
          - id: DF-06
            text: "Independent check: code derived from a boundary agrees with tests derived from the same boundary, so a mistake in the boundary passes both. Every rung-1 or rung-2 chunk also needs known-answer vectors from a source outside the spec (a standard's test vectors or a separate implementation), as the ledger hash did with Python (4.2)."
        expected_effect: "In utf8_decode, five of six units are rung 1 (zero tokens) and decode is rung 2 (three holes). Not measured yet; bench/chunks.js gains a third condition for it."
      evidence:
        bench: bench/chunks.js
        suite: bench/chunks/utf8_decode/chunks.spec
        status: "plumbing proven against a fake model server; no real model has run it yet (model hosts are blocked in the build workspace)"
        observed: "In mutation testing, three of ten deliberate mistakes in one unit were absorbed by another unit's boundary: the assembled decoder's output did not change."
      relation_to_existing:
        - "emerge/chunk/ builds a prompt payload per knowledge-graph node; this section makes every unit fit that payload by construction."
        - "component boundary (1 to 5 invariants) becomes the boundary of every chunk."
        - "roads become one edge type among several."
      open:
        - { id: CH-Q1, question: "Does layer I (the contract) hold every edge, including links between data rows, or only structural ones (roads, dependencies) while data edges stay inside their store? Holding all makes every new row link change the contract hash.", answer: "the coder's pick by his delegation, 2026-11-06 (his: \"Pick the most effective and high leverage\"): structural edges only (roads, dependencies, part_of) in layer I; data links stay inside their store; his to overturn" }
        - { id: CH-Q2, question: "Edge types: a fixed set (road, ref, depends_on, part_of), or declarable like kinds?", recommended: "2026-11-06, an outside analysis (ChatGPT) he brought, picking by leverage: fixed core set (road, ref, depends_on, part_of) plus declared custom types: each with an explicit declaration and validation rules, namespaced; an unknown type is a diagnostic, never silently given meaning. His adoption to confirm" }
        - { id: CH-Q3, question: "Code as chunks: store .eg source content-addressed (fns and components by hash), or keep files and derive chunks from them?", answer: "the coder's pick by his delegation, 2026-11-06 (his: \"Pick the most effective and high leverage\"): .eg code stored content-addressed (fns and components by hash); his to overturn" }
        - { id: CH-Q4, question: "Where do known-answer vectors come from for each chunk (DF-06), and who signs off that a source is independent?", recommended: "2026-11-06, an outside analysis (ChatGPT) he brought, picking by leverage: independent, provenance-tracked fixtures: from independently specified examples, reference implementations or independently derived outputs; each records source, version, expected result and derivation; sign-off by a reviewer who did not write the code; adversarial, boundary and regression cases required. Independent authorship does not by itself prove correctness. His adoption to confirm" }
        - { id: CH-Q5, question: "Is the synthesizer written in .eg from the start (so emerge.exe runs it, section 0), or prototyped in the spec compiler first?" }

    s16_the_loop:
      number: "16"
      title: The loop — one atom at every zoom
      status: PROPOSED
      new_in: crf-cie-eg.spec (2026-10-31; not in the .md yet)
      his_words:
        - "James, 2026-10-31: \"what about specs being blueprints?\""
        - "James, 2026-10-31: \"Replable code generation, without ai.\""
        - "James, 2026-10-31: \"Replay engine. A gate inbetween each function? That defines boundaries.\""
        - "James, 2026-10-31: \"Zoom out. I'm a systems thinker. Non linear.\""
        - "James, 2026-10-31: \"Yes, and agnostic. Learns from each failed test. This is basically becoming a llm\""
      reading: >
        The coder's reading of those words, to confirm. Sections 4, 6, 13 and 15 are one loop, and the loop has one atom.
      atom:
        name: crossing
        text: >
          gate + boundary + record. Every boundary (system, component, UI layer, macro step, function, chunk) is a gate.
          The gate's declaration IS the boundary (input shape, output shape, 1 to 5 invariants). Every crossing is
          checked; a failed check is a gap at that exact edge; every crossing is recorded naming the crossing that caused
          it. Replay, rewind, fork, clips, failure reports, macros, test vectors and the UI timeline are views of the
          recorded crossings, not separate systems.
        zoom: "his increments of zoom (2026-10-02): system → component → function → expression; the same atom at each."
      loop:
        - "SPEC = BLUEPRINT. The spec is intent and the only thing called a blueprint. Nothing observed rewrites it."
        - "SYNTHESIZE (15): derive → template → gap. No model inside the loop."
        - "COMPILE: .eg → exe (10)."
        - "RUN: every boundary a gate (6, extended to functions)."
        - "TIMELINE: crossings into the ring; failures and checkpoint digests into the ledger (4)."
        - "VIEWS: replay, clips, macros, the UI timeline."
        - "OBSERVE (13): repeats and drift become gaps and proposals."
        - "LEARN: back into the vocabulary and templates (eg say / teach), never into the spec's intent."
      agnostic:
        text: >
          The gate does not care what is behind it: an .eg fn, a JS function, a shell command, a model call, a macro step,
          a person. Anything behind a gate is replayable once its result is recorded. A model is one impure function
          behind a gate: recorded, replayable with the model stopped (as Nexus's ollama tape already does), and each
          accepted answer becomes a template or a word, so the next run needs no model.
      learning:
        text: >
          Learns from each failed test. A failed crossing is a gap carrying caller, callee, inputs and the recorded
          neighbourhood (a clip). The fix is learned as a named, dated, inspectable entry: a case, a template, or a word,
          each holding the failing crossing as its proof. The system learns HOW (vocabulary, templates, cases); only he
          changes WHAT (the spec).
        rules:
          - id: LP-01
            text: "A learned entry is accepted only if every recorded crossing still replays with the same output (no regression). Otherwise it is a proposal."
          - id: LP-02
            text: "A learned entry is never anonymous: it names the failure it came from, its date, and its proof crossings."
          - id: LP-03
            text: "Nothing is guessed. What no word, template or case covers is a gap, closed once."
          - id: LP-04
            text: "Model use is measured: the count of gaps closed by a model per run. The loop's direction is that count falling to zero."
          - id: LP-05
            text: "Negative space: what never crossed is measured, not assumed covered — boundaries and edges never crossed, cases and else branches never taken, error paths never produced, input ranges a boundary admits but no crossing has shown, and an expected successor missing (A is followed by B in the grammar; here it was not). Each is a gap (evidential) and a test target before it fails."
          - id: LP-06
            text: "Shadow: what happened but went unnoticed is probed, not trusted — a deliberate break of one unit that no gate catches is a boundary too loose (as in 15's evidence: three of ten mistakes absorbed by another unit's boundary); a gap that fires downstream of its cause is attributed to its root by causal parent, not to where it surfaced; a soft constraint absorbing the same cost again and again is friction carried, not resolved. Each is a gap (assumption) that tightens a boundary."
          - id: LP-07
            text: "Innovation outside its own scope: negative space and shadow are relative to what it already knows (its box). To leave the box it recombines: two known entries (templates, cases, words, boundaries, components) combined, or one mutated, gives a candidate it was never taught. The gate selects: a candidate survives only if it holds its boundary, fills a negative-space region or a gap, and every recorded crossing still replays (LP-01). Survivors are learned with their lineage (parent A + parent B, the mutation, the proof). Rolls are seeded and recorded, so an innovation replays like anything else. Candidates may propose a spec change; they never make one (intent is his)."
            his_words:
              - "James, 2026-10-31: \"it can only reason inside of its own relative scope of learning … if we use variable-based innovation, taking two things and innovating and creating, then we can innovate outside the relative scope of understanding … Mutating, integrating something new from what's known already.\""
              - "His innovation toolkit (Nexus docs/innovation-toolkit-main.md, 4. Variable-Driven Innovation): \"Take two existing variables and combine them … Add variables one at a time. Observe how the meaning shifts. Combine until something clicks.\" · 22. \"Box Identification: Any assumption or accepted way is a box.\" · 25. \"Force recombination across domains … Accept contradictions as scaffolding.\""
          - id: LP-08
            text: "Constraint-based imagination aims the recombination of LP-07; it is never blind. (a) A gap's boundary is the target: candidates are built only from parts whose shapes can meet it, so the constraint is both the direction and the selection. (b) Imagine by whatif: suspend one invariant or add one, preview the world it makes, the real state untouched (the language's whatif, toolkit 9 and 22). (c) Import a constraint from another domain or project and apply it here (toolkit: constraints you don't understand become levers). (d) Tight boundaries at one level free recombination at the next, because every part below is proven (toolkit: constraints at one level may enable creativity at another). A seeded roll may choose the constraint (his meta-dice: Modifier / Constraint)."
            his_words:
              - "James, 2026-10-31: \"I know it can't, because I can't either. But constraint-based imagination, that's how I discovered the variable-based innovation.\""
              - "His toolkit: \"Some of the most novel innovation comes from working around constraints, not letting obstacles become walls.\" · 9. \"Constraint Suspension: Pick one assumption and flip it … Observe what emerges.\" · \"Constraints you don't understand become unexpected levers.\" · \"Key principle: Constraints at one level may enable creativity at another.\""
        design_principle: >
          The loop mirrors how its author thinks, not how a model is trained: no creation from nothing (he: "because I
          can't either"), constraints as the engine of imagination, recombination as the way out of the box, and every
          step kept where he can see it.
        sources_of_learning: >
          Three, one per tense of evidence: failed tests (what happened and failed), shadow (what happened and was not
          noticed), negative space (what never happened). A model learns only from what it sees; this knows the shape of
          what it has not seen, because every boundary is declared and every crossing is recorded.
        human_text_detectors: >
          Not ported. Nexus rfr2/liminal shadow.js and negative-space.js read human language (pronouns, minimisation,
          grief, avoidance); the ledger has none, and people-modelling sits behind his consent boundary. The same decision
          observe/liminal.js already records ("left behind on purpose"). Only the reasoning shape is carried over.
        versus_a_model: >
          Like a language model: it learns from examples (crossings), turns a description into code, and improves with
          failures. Unlike one: every learned thing is a named entry with its source, not a weight; the same input gives
          the same bytes; it can say why; and it does not generalise past what it was taught — it names the gap instead.
          It trades generalisation for proof.
      levels:
        text: "per gate, his StreamLog levels: OFF (check only) · EVENTS (which crossed) · DEEP (+ shapes) · DATA (+ values; replay needs this)."
      defaults_to_override:
        - "every fn gets a gate, not only exports (his: \"a gate inbetween each function\")"
        - "default level DATA in eg test and eg replay, EVENTS in eg run"
        - "ring = the replay window; ledger = failures, ingress results and a digest of the ring at each checkpoint (answers the RFR2 ring vs ledger question)"
        - "a list or map crossing a gate may not be mutated by the callee (checker refuses), so CH-04 holds"
        - "impure builtins (read_file, read_bytes, args, time, a model) are ingress gates: their result is recorded and replay feeds it back"
      sources_merged:
        - "Nexus intelligence/rfr2: kernel, causality, clip, compress, context, query, enforcement, version-gate (to port to .eg; field/relational.js excluded: his consent boundary)"
        - "Nexus clear-glass .macro: gated steps, already his node envelope"
        - "Nexus ollama/lib/tape.js: model calls as recorded frames"
        - "Nexus lib/blueprint.js: divergence from the blueprint opens a gap"
      first_milestone:
        text: "record bench/chunks/utf8_decode at DATA, replay it byte for byte, then replay seq_len alone from its recorded crossings."
        exit_test: "replay output identical to the recorded run; a deliberately broken seq_len is caught at its gate as a gap naming the crossing."

    s12_open_decisions:
      number: "12"
      title: Open decisions, in priority order
      decisions:
        - { id: D1, priority: 1, question: "Node as stage 0?",                                          ref: "10.1", status: DECIDED, resolution: "Yes, and already done: Node ran once as stage 0; native/bin/emerge rebuilds itself byte for byte (lang/test/selfhost.test.js 16/16, AT-11, 2026-11-06). James, asked: \"Look at main. Some of this might be addressed already\"" }
        - { id: D2, priority: 2, question: "Add int, bytes, and bitwise operators",                     ref: "3",    status: DECIDED, resolution: "Real 64-bit int added." }
        - { id: D3, priority: 3, question: "Root key storage and loss policy.",                         ref: "8.4",  status: DECIDED, resolution: "James, 2026-11-06: \"Options for all maybe? Backup to a file for sure.\" Read as: all four stores offered, chosen per machine (OS credential store, passphrase, file, hardware token), and a backup to a file always kept. Confirmed 2026-11-06: \"Credential store with an export to file. Optional passphrase.\" — the OS credential store is the default, with an export to a file; a passphrase is optional." }
        - { id: D4, priority: 4, question: "Keep Cobalt-style dedup?",                                  ref: "4.7",  status: DECIDED, note: "13.6 proposes the count as an index", resolution: "James, 2026-11-06: \"Keep a failure more report so it can learn.\" Confirmed 2026-11-06: \"Failure mode report.\" — no lossy dedup; every event stays chained; the repeats of a failure are gathered into a failure-mode report the system learns from (the count kept beside the history, as 13.6)." }
        - { id: D5, priority: 5, question: "NFC tables in .eg, or a restricted subset first?",          ref: "2.3",  status: DECIDED, resolution: "James, 2026-11-06: \"Restricted subset first\". Hashed text, ids and ledger bodies are limited to a stated subset at first (ASCII identifiers are trivially NFC); anything outside it is refused with a gap, never normalized silently; the full tables later. ADDENDUM 2026-11-06 (Nexus CIE3): the subset, asked of him with the readings side by side, answered \"no idea what that means\", so decided by the axioms (§1.2, determinism, TRUTH_OVER_COHERENCE): every code point below U+0300 plus – — ‘ ’ “ ” … → ─ ✓ ✗ (the punctuation the system writes itself; none decomposes or combines, checked against Python's unicodedata), enforced the same in lang/ledger.js and lang/cie/ledger.eg; he can overturn it." }
        - { id: D6, priority: 6, question: "UUID layout: standard form or prefix form?",                ref: "9",    status: DECIDED, resolution: "James, 2026-11-06: \"Standard form\" — 8-4-4-4-12 with version and variant bits set (the chain ids already are)." }
        - { id: D7, priority: 7, question: "Contract syntax: new contract block as proposed, or reuse wire only?", ref: "6.1", status: DECIDED, resolution: "James, 2026-11-06: \"New contract block\" — a contract { … } block as proposed (gates, steps, limits in one place)." }
        - { id: D8, priority: 8, question: "Data types and stores (14): adopt, and answer DT-Q1..Q5?",  ref: "14",   status: DECIDED, note: "new in crf-cie-eg.spec", resolution: "Adopted with DT-Q1..Q5 answered by James, 2026-11-06: schema · snapshot + ledger · one table, no indexes at first · refuse with a gap." }
        - { id: D9, priority: 9, question: "Chunks as layers (15): adopt, and answer CH-Q1..Q3?",       ref: "15",   status: DECIDED, note: "new in crf-cie-eg.spec; bench/chunks.js measures it", resolution: "Adopted 2026-11-06. CH-Q1 and CH-Q3 were his to pick and he delegated them: \"Pick the most effective and high leverage\". The coder picked structural edges in the contract (a row link must not change the contract hash) and code stored by hash (stable identity, stored once, provable in the ledger, one hash per verified primitive). CH-Q5 answered by doing (.eg first, 2026-10-31). CH-Q2 (edge types fixed or declarable) and CH-Q4 (known-answer vectors and who signs them off) still open." }
        - { id: D10, priority: 10, question: "The loop (16): adopt, and keep or override its defaults_to_override?", ref: "16", status: DECIDED, note: "new 2026-10-31; MOD-REPLAY builds on it", resolution: "James, 2026-11-06: \"Adopt, keep defaults\" — the loop adopted with every default as stated." }

  # ══════════════════════════════════════════════════════════════════════════
  # COMPILER VIEW — modules, events, schemas, enforcement, derived from the sections above
  # ══════════════════════════════════════════════════════════════════════════

  modules:

    - id:    MOD-TEXT
      name:  text
      uuid:  cie-eg-text-v0-3-1-0001
      build:
        state: partial
        file: emerge/lang/cie/text.eg
        blocked_by: []
        existing:
          - "emerge/lang/runtime.js: strict UTF-8, byte_len, NFC check"
        next: "code(ch), category(ch), digit_value(ch) (2.5) and is_identifier (2.4) in .eg; decode refuses with a structural 0.95 gap carrying the byte offset. normalize waits on D5 (NFC tables)."
      spec_ref: s02_text_model
      description: >
        The text component. Strict UTF-8 decoding, NFC check and explicit normalize, identifier charset, symbol properties.
        Refuses; never repairs. Every refusal is a gap through the gate.
      exports:
        - "decode(b: bytes) → string | gap(structural, 0.95, byte_offset)"
        - "is_nfc(s: string) → bool"
        - "normalize(s: string) → string   (explicit hook only)"
        - "is_identifier(s: string) → bool"
        - "len(s) → int · byte_len(s) → int"
        - "code(ch) → int · category(ch) → string · digit_value(ch) → int?"
      gate_pipeline:
        - "GATE-TXT-001: bytes → strict UTF-8 decode → string, else gap malformed_utf8"
        - "GATE-TXT-002: string (hashed, id or ledger body) → NFC check → string, else gap non_nfc"
        - "GATE-TXT-003: id, hook, namespace or contract id → identifier charset check → else gap"
      behavioral_contracts:
        - "Never produces U+FFFD."
        - "Never normalizes implicitly; normalize is a hook a caller asks for."
        - "UTF-16 and lone surrogates appear nowhere."
      error_paths:
        - "invalid UTF-8 → gap structural 0.95 with byte offset of the first bad byte"
        - "non-NFC where NFC is required → gap structural 0.5"
        - "identifier outside [A-Za-z0-9_] segments → refused with a gap"

    - id:    MOD-LEDGER
      name:  ledger
      uuid:  cie-eg-ledger-v0-3-1-0001
      build:
        state: built
        blocked_by: []
        existing:
          - "emerge/lang/ledger.js"
          - "emerge/lang/test/ledger.test.js"
      file_ref: emerge/lang/ledger.js
      # 2026-11-06 (Nexus CIE3, his "Remove the last of the JavaScript"): the same format in Emerge, lang/cie/ledger.eg (ecf, hash_entry,
      # merkle_root/proof/fold, verify, verify_from), interpreted and native, byte for byte this file's (native.test 'ledger': ledger.test's
      # independent known answers, a real run's 24 entries re-verified, a forged entry caught); and D5's text subset in both.
      spec_ref: s04_ledger
      status: BUILT
      description: >
        Append-only, hash-chained ledger. Length-prefixed SHA-256 entry hashing with domain tags, ECF canonical bodies,
        checkpoints with Merkle roots, proofs, verify. Persistence with torn-tail recovery is PROPOSED.
      deps:
        - { name: text }
      schema_refs: [LedgerEntry, CheckpointBody, GapBody, GenesisBody]
      produces: [genesis, boot, checkpoint, gap]
      exports:
        - "append(kind: string, body: any) → LedgerEntry"
        - "Verify() → bool"
        - "ledger_verify(seq: int) → bool"
        - "Gaps() → LedgerEntry[]"
        - "ledger_proof(seq: int) → Proof"
        - "ledger_check_proof(proof: Proof) → bool"
        - "canonical(v: any) → bytes   (ECF)"
      gate_pipeline:
        - "GATE-LED-001: body → canonical(body) (ECF; NaN, infinity, fns and compartments refused)"
        - "GATE-LED-002: tag || prev || seq || len(kind) || kind || len(body) || body → SHA-256 → hash"
        - "GATE-LED-003: every checkpoint_every entries → checkpoint {head, entries, gaps, digests, root}"
        - "GATE-LED-004: entry bytes → u32 length || bytes → flush before delivered is reported (4.8)"
      behavioral_contracts:
        - "Genesis prev is 32 zero bytes; seq starts at 1."
        - "Any edit, deletion or reordering fails Verify()."
        - "A checkpoint is checked against the chain it sits in (head, count, gap count, Merkle root)."
        - "An int and a num of the same value write the same bytes."
        - "No hidden clock: time enters only as data from a clock component (4.9)."
      error_paths:
        - "non-data value in a body → gap structural (today a runtime error)"
        - "torn tail on open → truncate, gap structural 0.6 'torn tail recovered'"
        - "ledger unwritable → the gate halts and says so"

    - id:    MOD-LEDGER-FILE
      name:  ledger_file
      uuid:  cie-eg-ledger-file-v0-3-1-0001
      build:
        state: not_built
        file: emerge/lang/cie/ledger_file.eg
        blocked_by: []
        next: "the on-disk format of 4.8 in .eg: write, open with torn-tail recovery, and the causal-parent field (13.8) fixed before the native runtime is written (section 0)."
      spec_ref: s04_ledger.persistence
      description: >
        The ledger on disk (4.8). A file is a sequence of records, each u32 length || entry bytes. An entry is flushed before
        the gate reports its event delivered. On open, an incomplete last record is truncated and recorded as a gap; if the
        ledger cannot be written, the gate halts. Split from MOD-LEDGER, which is built, so that work is not reopened.
      deps:
        - { name: ledger }
      schema_refs: [LedgerEntry]
      produces: [gap]
      exports:
        - "encode_record(entry: map) → bytes   (u32 big-endian length || canonical entry bytes)"
        - "decode_records(b: bytes) → map   ({ entries: list, torn_at: int? }: whole records, and the offset of an incomplete tail)"
        - "write_entry(path: string, entry: map) → bool   (appends one record and flushes)"
        - "open_ledger(path: string) → map   ({ entries: list, recovered: bool }; a torn tail is truncated and recorded as a gap)"
      gate_pipeline:
        - "GATE-LF-001: entry → canonical bytes (ECF, 4.3) → u32 BE length prefix → record"
        - "GATE-LF-002: record → append to file → flush → only then is the event reported delivered"
        - "GATE-LF-003: open → read whole records → an incomplete last record → truncate → gap structural 0.6 'torn tail recovered'"
        - "GATE-LF-004: records → Verify() (4.4) → refuse to continue on failure"
      behavioral_contracts:
        - "encode_record then decode_records returns the same entries, byte for byte."
        - "A file cut anywhere inside its last record reopens with every whole record and one torn-tail gap (AT-07)."
        - "Recovery is never silent: a truncation always writes a gap."
        - "The causal-parent field (13.8) is part of the record format before the native runtime is written."
      error_paths:
        - "incomplete last record → truncate, gap structural 0.6 'torn tail recovered', continue"
        - "write fails (disk full, key missing) → the gate halts and says so; it never continues unrecorded"
        - "a record whose length runs past the end of the file → treated as a torn tail"

    - id:    MOD-LINEAGE
      name:  lineage
      uuid:  cie-eg-lineage-v0-1-0-0001
      build:
        state: built
        file: emerge/lang/native/lineage.eg
        built: "2026-12-06 (0.60.741), emerge.adaptive.spec AD15b; lang/native/test/lineage.test.eg 5/5 natively; expanded 2026-12-06 (0.60.748), AD15d: 7/7"
        blocked_by: []
      james: '"I just mean when it compiles. Like it''s a lineage of its build." · "Do it. Expand it. And enforce through the compiler. Agnostic." · "specs should always be build on first creation. and updated each change." (2026-12-06)'
      description: >
        The lineage of a build. Every compile writes <out>.lineage, a ledger on disk (MOD-LEDGER-FILE) hash-chained by MOD-LEDGER,
        before the program: who built it, every module it took in with its source's hash and what it uses, and what came out. Its
        kinds say nothing about Emerge's language, so any compiler can write them. The native compiler (emerge.eg) enforces it: no
        lineage, no program.
      deps:
        - { name: ledger }
        - { name: ledger_file }
        - { name: relationships }
      schema_refs: [LedgerEntry]
      exports:
        - "entries(meta: map, modules: list, out_path: string, out_bytes: bytes) → list   (the chain: build.begin, build.module per module, build.output; nothing written)"
        - "write(meta: map, modules: list, out_path: string, out_bytes: bytes) → string   (writes <out>.lineage afresh; its path)"
      gate_pipeline:
        - "GATE-LN-001: meta → build.begin { compiler, version, target, main }, seq 1, prev zero"
        - "GATE-LN-002: each module loaded → build.module { id, path, hash: sha256 of its source, uses: the ids it took in, cause: the module whose use loaded it first, else build }"
        - "GATE-LN-002b: the modules → MOD-RELATIONSHIPS cross, then causes → the first refusal ends the chain as build.refused { id, layer: field|cause, why } in place of build.output"
        - "GATE-LN-003: the program's bytes → build.output { path, hash, bytes }"
        - "GATE-LN-004: the chain → <out>.lineage, the old one removed first → read back, the count checked → only then is the program written"
      behavioral_contracts:
        - "The entries verify as one chain (MOD-LEDGER verify)."
        - "build.output's hash is the program's own sha256."
        - "A module's recorded hash changed afterwards no longer verifies."
        - "A second build replaces the lineage; it never appends to the last one."
      error_paths:
        - "the lineage cannot be written, or reads back with the wrong count → raise; the build fails and no program is written"
        - "a module refused by the field or the causes → the lineage is written up to it, ending in build.refused (the exact point of failure); raise; no program"
      not_yet: "the lesson for the model from each passing build (AD15c); lineage across systems; parse and check errors as entries"

    - id:    MOD-RELATIONSHIPS
      name:  relationships
      uuid:  cie-eg-relationships-v0-1-0-0001
      build:
        state: built
        file: emerge/lang/native/relationships.eg
        built: "2026-12-06 (0.60.748), emerge.adaptive.spec AD15d; lang/native/test/relationships.test.eg 4/4 natively"
        blocked_by: []
      james: '"yes. what holds emerge code together." · "its what replaced ut-16" · "we use cause and effect instead like in warp. or fields as gates." (2026-12-06)'
      description: >
        What holds a build's code together: his two layers. Every module is a node crossing the build's field (field.eg), judged by hard
        constraints; its uses are the field's relations. Each module's cause is the module whose use loaded it first, linked as a WARP 2
        cause and effect (warp.eg), a tree under the build. The compiler runs both through MOD-LINEAGE before any program is written.
      deps:
        - { name: field }
        - { name: warp }
      exports:
        - "constraints() → list   (uses_resolve, hashed: both hard)"
        - "cross(modules: list) → { ok, field, refused: [{ id, why }] }   (each module through the gate, children first; its uses related)"
        - "causes(modules: list) → { ok, field, refused: [{ id, why }] }  (each module a WARP 2 link from its cause, parents first)"
      gate_pipeline:
        - "GATE-RL-001: a module → propose { id, set: { path, hash, uses }, cause: build } → admitted, or refused with why"
        - "GATE-RL-002: each use of an admitted module → relate { from, to, kind: uses }"
        - "GATE-RL-003: the build → root link; each module, list reversed → link(cause, id), cause = the module at its cause path, else the build"
      behavioral_contracts:
        - "A diamond of uses crosses (uses are relations, never causes)."
        - "Causes form a tree under the build."
        - "A use naming a module not yet in the build is refused, with the module named."
        - "A module without a 64-character source hash is refused."
      error_paths:
        - "a refusal → returned in refused, never raised; MOD-LINEAGE writes it as build.refused and fails the build"
      not_yet: "each primitive's interaction contract read from the field; the field kept and queried after the build"

    - id:    MOD-LINEAGE-VIEW
      name:  lineage_view
      uuid:  cie-eg-lineage-view-v0-1-0-0001
      build:
        state: built
        file: emerge/lang/native/lineage_view.eg
        built: "2026-12-06 (0.60.749), emerge.adaptive.spec AD15e; lang/native/test/lineage_view.test.eg 4/4 natively; lineage_view_main.eg → bin/lineage-view.exe"
        blocked_by: []
      james: '"also i want to the canvas to make this visual" · "yes make it eg aware" (2026-12-06)'
      description: >
        A build's lineage drawn as one page, plain HTML and SVG with no script: modules placed by their causes, uses dashed, a refusal red
        at its module; each module's record opened by clicking, linking its cause, uses, users and what it caused. COS's canvas shows it.
      deps:
        - { name: lineage }
        - { name: crf }
      exports:
        - "render(entries: list) → string   (the page)"
        - "write(lineage_path: string, entries: list) → string   (writes <lineage_path>.html; its path)"
      gate_pipeline:
        - "GATE-LV-001: entries → begin, modules, the end (build.output or build.refused)"
        - "GATE-LV-002: modules → places: depth by cause from the build, rows depth first"
        - "GATE-LV-003: places → SVG (uses, causes, boxes) + one record per module, shown by :target"
      behavioral_contracts:
        - "Every module is a box linking to its record."
        - "A record links its cause and what uses it."
        - "A refused build ends red at its module, its why on it."
        - "Text from a module is escaped, never markup; the page holds no script."
      error_paths:
        - "a lineage with no entries → lineage-view says so and exits 1; COS answers 500 with its words"
      not_yet: "the field inside each module; editing from the drawing"

    - id:    MOD-REGISTRY
      name:  registry
      uuid:  cie-eg-registry-v0-3-1-0001
      build:
        state: partial
        file: emerge/lang/cie/registry.eg
        blocked_by: []
        existing:
          - "emerge/lang/components.js: register entries, derived uuids"
        next: "shape_hash (5.1) and registry_hash (5.3); a duplicate or malformed record is refused with a gap, not an error (AT-10)."
      file_ref: emerge/lang/components.js
      spec_ref: s05_component_registry
      description: "Component registry. Validates records, derives uuids and shape hashes, writes register entries, computes the registry hash."
      deps:
        - { name: ledger }
        - { name: identity }
        - { name: text }
      schema_refs: [ComponentRecord]
      produces: [register, gap]
      exports:
        - "register(rec: map) → string | gap   (rec is a ComponentRecord)"
        - "registry_hash() → hash"
        - "lookup(id: string) → hook table   (gate only; never handed to components)"
      gate_pipeline:
        - "GATE-REG-001: record → identifier charset and semver check → else gap"
        - "GATE-REG-002: record → duplicate id check → else gap"
        - "GATE-REG-003: record → derive uuid (9) and shape_hash → register entry"
      behavioral_contracts:
        - "The registry holds components; it does not give them to each other."
        - "registry_hash = SHA-256 over sorted (id, version, uuid, shape_hash); recorded in genesis and every checkpoint."
      error_paths:
        - "duplicate id → second refused with a gap (AT-10)"
        - "malformed record → refused with a gap"

    - id:    MOD-CONTRACT
      name:  contract
      uuid:  cie-eg-contract-v0-3-1-0001
      build:
        state: built
        file: emerge/lang/cie/contract.eg
        blocked_by: []   # D7 decided 2026-11-06 (James); removed per build_plan
        built: >-
          2026-11-06 (Nexus phase CIE1; James: "New contract block", then "Next"): contract <id> { version, text { }, gate { }, road A.h -> B.h }
          in the language (lang/parser.js, checked by lang/contract.js; one per program, never in a module); its gate settings replace the
          primitives' for the run (max_steps the storm limit, checkpoint_every, block_at for observe); contract_hash (SHA-256 over ECF) in the
          genesis entry and every checkpoint; each road runs as a wire, wired once every component is declared, in both backends. The same
          parse and hash in Emerge, lang/cie/contract.eg (parse_contract, contract_hash, roads_from, canonical), byte for byte the scaffold's
          (lang/test/contract.test.js CT-08). Departures, said: roads are a set (sorted in the canonical form; a road twice is refused); a
          program with no contract keeps its genesis exactly as before.
        existing:
          - "emerge/lang/contract.js"
          - "emerge/lang/test/contract.test.js"
        next: "emerge.exe's own parser (lang/native/front.eg) learns the block with MOD-NATIVE-LANG; the gate closes a road at block_at (MOD-GATE)."
      spec_ref: s06_contract_and_gate.contract_format
      description: "The interaction contract: version, text settings, gate settings, roads. wire compiles to a road. contract_hash goes into genesis and every checkpoint."
      deps:
        - { name: text }
        - { name: ledger }
      schema_refs: [Contract]
      exports:
        - "parse_contract(src) → Contract"
        - "contract_hash(c: Contract) → hash"
        - "roads_from(hook: string) → Road[]"
      gate_pipeline:
        - "GATE-CON-001: contract source → parse (version, text, gate, roads); wire statements → roads"
        - "GATE-CON-002: every road end → identifier charset (2.4) → else refused"
        - "GATE-CON-003: contract → canonical (ECF) → SHA-256 → contract_hash → genesis and every checkpoint"
      behavioral_contracts:
        - "A road is the only way an event travels: one out hook to one in hook."
        - "Changing a contract changes its version and hash; an old ledger stays verifiable against the contract it recorded."
      error_paths:
        - "road endpoint not an identifier → refused at parse"

    - id:    MOD-GATE
      name:  gate
      uuid:  cie-eg-gate-v0-3-1-0001
      build:
        state: partial
        file: emerge/lang/cie/gate.eg
        blocked_by: []
        existing:
          - "emerge/lang/runtime.js: wire dispatch, FIFO queue, max_deliveries storm"
        next: "the seven steps of 6.2 in .eg (the runtime emerge.exe will run): a deliver entry per delivery, every failure a gap from the 6.3 table with from, to and event hash, block_at closes a road (AT-03, AT-04, AT-05). Roads come from wire and, since 2026-11-06 (CIE1), from the contract's road lines, which run as wires."
      spec_ref: s06_contract_and_gate.gate_pipeline
      description: "The event gate. Runs every event through the seven steps of 6.2; first failure stops it and writes a gap. FIFO queue, storm limit, road blocking at block_at."
      deps:
        - { name: registry }
        - { name: contract }
        - { name: ledger }
        - { name: text }
      schema_refs: [GapBody]
      produces: [deliver, gap, gap.ack, gap.close]
      exports:
        - "gate_emit(from: string, payload: any) → bool   (named gate_emit: emit is an Emerge keyword)"
        - "drain() → { delivered: int, gaps: int }"
        - "ack(gap_hash, reason) · close(gap_hash, reason)"
      gate_pipeline:
        - "GATE-EG-001: source is a registered out hook → else unregistered_source (structural 0.9)"
        - "GATE-EG-002: payload valid UTF-8 and NFC where required → else malformed_utf8 / non_nfc"
        - "GATE-EG-003: payload fits source shape with declared interpretation → else shape_broken / wrong_interpretation"
        - "GATE-EG-004: at least one road from this hook → else no_road (structural 0.6)"
        - "GATE-EG-005: per road, destination is a registered in hook and payload fits its shape → else road_to_nothing / shape_broken"
        - "GATE-EG-006: write deliver entry, then call the destination"
        - "GATE-EG-007: delivery failed → gap causal 0.7; other roads still run"
      behavioral_contracts:
        - "The gate never converts a value."
        - "Events raised during delivery wait in a FIFO queue."
        - "Past max_steps deliveries in one drain → stop and record a storm gap (structural 1.0)."
        - "A gap at or above block_at closes its road until the gap is closed."
        - "Gaps are never deleted."
      error_paths:
        - "every failure in the gap table (6.3) → a gap entry carrying type, message, pressure, from, to, event hash"

    - id:    MOD-BOOT
      name:  boot
      uuid:  cie-eg-boot-v0-3-1-0001
      build:
        state: not_built
        file: emerge/lang/cie/boot.eg
        blocked_by: []
        next: "manifest_root over the core files, genesis fields manifest_root/builder/contract_hash/registry_hash, a boot entry linking to the previous head, mismatch refuses with a contradiction 1.0 gap (AT-08)."
      spec_ref: s07_boot_hash_chain
      description: "Boot hash chain. Genesis commits to manifest root, builder, contract and registry hashes, chain id and text settings. Each later start writes a boot entry linking to the previous head."
      deps:
        - { name: ledger }
        - { name: registry }
        - { name: contract }
        - { name: identity }
      schema_refs: [GenesisBody]
      produces: [genesis, boot, gap]
      exports:
        - "boot(manifest: file[]) → ok | halt"
        - "manifest_root(files) → hash"
      gate_pipeline:
        - "GATE-BOOT-001: core files → SHA-256 each → Merkle root → manifest_root"
        - "GATE-BOOT-002: manifest_root vs genesis → mismatch → gap contradiction 1.0 → halt"
        - "GATE-BOOT-003: first start → genesis {manifest_root, builder, contract_hash, registry_hash, chain_id, text}"
        - "GATE-BOOT-004: later start → boot entry with prev = previous run's head → boot checkpoint"
      behavioral_contracts:
        - "Manifest mismatch → gap contradiction 1.0 and refuse to continue; never start quietly."
      error_paths:
        - "core file altered → boot refused with a gap (AT-08)"

    - id:    MOD-SEAL
      name:  seal
      uuid:  cie-eg-seal-v0-3-1-0001
      build:
        state: not_built
        file: emerge/lang/cie/seal.eg
        blocked_by: []   # D3 decided 2026-11-06 (James); removed per build_plan
        next: "AES-256-GCM sealing once root key storage is decided."
      spec_ref: s08_sealing
      description: "AES-256-GCM sealing of entry bodies with readable AAD, per-component HKDF keys, nonce from chain id and seq, rekey entries."
      deps:
        - { name: ledger }
        - { name: identity }
      produces: [rekey, gap]
      exports:
        - "seal(entry, key) → ciphertext"
        - "open(entry, key) → body | gap"
        - "rekey(component) → rekey entry"
      gate_pipeline:
        - "GATE-SEAL-001: genesis verifies → release root key → else gap evidential 0.9"
        - "GATE-SEAL-002: root key + component uuid → HKDF-SHA-256 → component key"
        - "GATE-SEAL-003: nonce = 4 bytes of chain id hash || seq (u64 BE)"
        - "GATE-SEAL-004: AAD (seq, kind, prev, gap type/pressure/endpoints) + canonical body → AES-256-GCM → ciphertext"
        - "GATE-SEAL-005: ciphertext → chain hash (verifies without the key)"
      behavioral_contracts:
        - "The chain hash is over the ciphertext, so the chain verifies without any key."
        - "A nonce never repeats under one key."
        - "No hand-written AES: AES-NI with carry-less multiply, or the OS crypto library."
      error_paths:
        - "key missing or unreadable → gap evidential 0.9"
        - "sealed entry moved → GCM authentication fails (AT-09)"

    - id:    MOD-IDENTITY
      name:  identity
      uuid:  cie-eg-identity-v0-3-1-0001
      build:
        state: partial
        file: emerge/lang/cie/identity.eg
        blocked_by: []   # D6 decided 2026-11-06 (James); removed per build_plan
        existing:
          - "emerge/lang/runtime.js: chain id (UUID v8)"
          - "emerge/lang/components.js: component uuid in the emerge-component- prefix form"
        next: "component uuid in the layout D6 picks."
      spec_ref: s09_identity
      description: "Derived names: component uuid from namespace/id@version, chain id from seed and version. Entries are identified by their hash."
      exports:
        - "component_uuid(namespace, id, version) → uuid"
        - "chain_id(seed, version) → uuid"
      gate_pipeline:
        - "GATE-ID-001: namespace, id, version → identifier and semver check"
        - "GATE-ID-002: \"eg.component.v1\" 0x00 namespace \"/\" id \"@\" version → SHA-256 → first 128 bits → uuid"
        - "GATE-ID-003: \"eg.chain.v1\" 0x00 seed \" \" version → SHA-256 → UUID v8, variant 10 → chain_id"
      behavioral_contracts:
        - "Same component → same uuid; shape changes are caught by shape_hash."
      error_paths:
        - "id, namespace or version malformed → no uuid; the registry refuses the record with a gap"

    - id:    MOD-OBSERVE
      name:  observe
      uuid:  cie-eg-observe-v0-3-1-0001
      build:
        state: built
        blocked_by: []
        existing:
          - "emerge/observe/"
          - "emerge/test/observe.test.js"
          - "emerge/test/debug.test.js"
      file_ref: emerge/observe/index.js
      spec_ref: s13_observation
      description: "Pure readings of a verified ledger: deltas, sigma regime, CFR field, liminal signals, gap hunter; debugging with why, at, follow, diff, blame, clip."
      deps:
        - { name: ledger }
      exports:
        - "observe(entries) → Report"
        - "observe_gaps() → gap entries through the gate"
        - "why(seq) · at(seq) · follow · diff(a, b) · blame · clip(from, to)"
      gate_pipeline:
        - "GATE-OBS-001: ledger → Verify() → else refused"
        - "GATE-OBS-002: entries → about-key; drop observer-caused entries from measurement"
        - "GATE-OBS-003: entries → deltas (S, K, C) → sigma regime"
        - "GATE-OBS-004: entries → CFR field → liminal signals → gap hunter proposals"
        - "GATE-OBS-005: observe_gaps() → proposals through the gate as gap entries (deduped)"
      behavioral_contracts:
        - "A report is never written back to the ledger."
        - "Entries the observer caused are excluded from every measurement."
        - "Not measured is null, never 0."
      error_paths:
        - "unverifiable ledger → refused"

    - id:    MOD-NATIVE
      name:  native
      uuid:  cie-eg-native-v0-3-1-0001
      build:
        state: built
        blocked_by: []
        existing:
          - "emerge/lang/native/emerge.eg, front.eg, codegen.eg, rt.eg, rt_text.eg, x64.eg, elf.eg, pe.eg, json.eg, embed.eg"
          - "emerge/lang/native/bin/emerge (Linux x86-64, self-built)"
          - "emerge/lang/test/native.test.js (72 programs, native == interpreter)"
          - "emerge/lang/test/selfhost.test.js (stage 0 == stage 1 == stage 2, AT-11)"
      file_ref: emerge/lang/native/emerge.eg
      spec_ref: s10_build_and_bootstrap
      built_note: >
        2026-10-28. The native compiler is written in Emerge and compiles itself on Linux x86-64: Node ran it once (stage 0,
        about 9 s); the binary it made compiles the compiler's own source to the same bytes (stage 1 and stage 2, about
        0.3 s each). Values are tagged 64-bit words; the runtime (rt.eg) is Emerge in raw mode, carried inside the compiler.
      description: "The native compiler, in Emerge: front end, code generator, runtime, x86-64 encoder, ELF and PE writers; stage 0 → 1 → 2 byte-identical."
      exports:
        - "emerge <main.eg> [-o out]   (native/bin/emerge)"
        - "eg native <file.eg> [-o out] [--stage0]"
      gate_pipeline:
        - "GATE-NAT-001: main file and every used module → front.eg → syntax trees (dependencies first)"
        - "GATE-NAT-002: trees + the embedded runtime → codegen.eg → x64.eg → ELF executable"
        - "GATE-NAT-003: the compiler compiles itself → byte-compare with the committed binary (selfhost.test.js)"
      behavioral_contracts:
        - "Only outside dependency: the Linux kernel (syscalls). No libc, no Node at run time or at build time after stage 0."
        - "Stage-0, stage-1 and stage-2 outputs are byte-identical (AT-11)."
        - "Every native program gives the interpreter's stdout and exit status (native.test.js)."
      error_paths:
        - "construct outside the native subset → refused by name, never skipped"
        - "runtime error → message on stderr, exit status 1, as in the interpreter"

    # ── retiring Node: everything below runs on Node today. Built in this order; each step keeps the interpreter as the
    #    reference until its native replacement passes the same tests. (2026-10-28, James: "i want node out of here")
    - id:    MOD-NATIVE-LANG
      name:  native_lang
      uuid:  cie-eg-native-lang-v0-3-1-0001
      build:
        state: not_built
        file: emerge/lang/native/codegen.eg
        blocked_by: []
        next: "F5: ** with a fractional operand (a port of fdlibm's pow, as V8's Math.pow). Built: closures, fn values, try/else, ** and the prelude (2026-10-29); fractional nums (2026-10-31, emerge 1.9.0)."
      spec_ref: s10_build_and_bootstrap
      description: "The rest of the expression language, natively: closures, functions as values, try, **, the prelude, fractional nums."
      deps:
        - { name: native }
      exports:
        - "lambdas and fn values in native programs; try … else e { }; a ** b; prelude functions"
      gate_pipeline:
        - "GATE-NL-001: Lambda → closure object (code address + captured cells); calls through it"
        - "GATE-NL-002: try → a handler frame; raise unwinds to it; the error text reaches the else variable"
        - "GATE-NL-003: core/prelude.eg compiled into every program that uses it"
        - "GATE-NL-004: num → IEEE double when not integral; printing matches the interpreter (shortest round-trip)"
      behavioral_contracts:
        - "Every case in native.test.js and differential.test.js gives the interpreter's output."
      error_paths:
        - "anything still outside the subset → refused by name"
      # ADDENDUM 2026-10-31 (emerge 1.8.0). James: "Fix the primitives. Use all of my quotes from nexus to consolidate emerge functions."
      # GATE-NL-003 widened: 22 builtins moved from lang/runtime.js into core/prelude.eg (ceil round abs sort clone trim replace hex
      # from_hex u8 u16le u32le u64le i32le i64le u16be u32be u64be read_u64be wrap32 rotl rotr), so every native program has them,
      # proven case by case in native.test.js ("moved to the prelude"). s02 enforced in the interpreter too: strings are code points.
      # Still outside native: fractional nums (GATE-NL-004), upper / lower (case tables, with D5), sort_by and the other variadic
      # builtins (no optional parameters yet), json / parse_json, the `..` value, matches. Full record: lang/emerge-lang.spec addendum.
      # ADDENDUM 2026-10-31 (b): fractional nums natively, GATE-NL-004. Mapped before code.
      # James, 2026-10-31, quoting the open list back: "native compiler doesn't handle fractional numbers, and can't do upper, lower
      # or matches (regex). Compartments, the ledger and components run only in the interpreter, not natively yet."
      # Order (this plan's): F1–F4 fractional nums; then upper/lower (waits on D5, his), matches, and native_system (ledger,
      # compartments, components).
      # The representation: a num whose value is a whole number within 2^53 stays the tagged small form (every fast path unchanged);
      # any other double (a fraction, larger, ±Infinity, NaN) is boxed [K_FLT][64-bit pattern]. Every result is normalised back to
      # the small form when it can be, so 0.5 + 0.5 is the same value as 1. -0 is 0 (nothing in Emerge can observe the sign).
      # The reference is the interpreter (JavaScript doubles), to the last bit and the last printed digit.
      #   F1 rt.eg: native/float_draft.eg wired in. + - * / % (JavaScript's ((a % b) + b) % b), unary -, < <= > >= ==, floor, idiv,
      #      min / max, type_of; overflow past 2^53 becomes a double (rounded as JavaScript rounds), never a refusal.
      #      depends_on: [native] · files: lang/native/rt.eg (native/float_draft.eg merged into it and removed as a duplicate; in git)
      #   F2 text: printing is JavaScript's shortest round-trip (str, print, repr, json: Infinity / NaN print as in the interpreter,
      #      null in json); num(string) is Number(string), trimmed, decimal with exponent, 0x / 0o / 0b, Infinity; int(num) truncates
      #      toward zero; int / num of a string trimmed as the interpreter does. depends_on: [F1] · files: lang/native/rt.eg
      #   F3 literals: front.eg reads 1.5, 1e-7, 2.5e3; codegen emits a fractional literal as a boxed constant whose 64-bit pattern is
      #      computed in Emerge (exactly, by scaling: the same bits in the interpreter and natively). sqrt via SSE2 (IEEE, correctly
      #      rounded, as Math.sqrt). depends_on: [F1, F2] · files: lang/native/front.eg, lang/native/codegen.eg, lang/native/rt.eg
      #   F4 proof: native.test cases for every path above, the prelude battery's fractional cases, the self-host fixed point (AT-11)
      #      re-reached, CI on Linux and Windows. depends_on: [F3] · files: lang/test/native.test.js, lang/native/bin/emerge
      #   F5 ** with a fractional operand: JavaScript's Math.pow is V8's fdlibm port; matching it bit for bit means porting fdlibm's
      #      pow. Until then a fractional ** is refused natively by name. depends_on: [F4]
      # BUILT 2026-10-31 (emerge 1.9.0): F1–F4. native.test.js 91/91 — three new cases (literals and printing; division, conversions,
      # overflow to doubles and every refusal; the 57-case prelude battery with its fractional cases), each the interpreter's output
      # byte for byte. The compiler reaches its fixed point again (selfhost.test.js: stages 0, 1, 2 identical, AT-11). Open: F5.

    - id:    MOD-NATIVE-SYSTEM
      name:  native_system
      uuid:  cie-eg-native-system-v0-3-1-0001
      build:
        state: partial
        file: emerge/lang/native/rt.eg
        blocked_by: []
        built: >-
          2026-11-06 (Nexus phase CIE2; James: "Remove the last of the JavaScript", "Start the JS removal now"): sha256 natively from the
          CPU's SHA extensions (CIE-004): codegen intrinsics cpu_sha and sha256_block carry the instructions (x64.eg, assembled from the
          standard SHA-NI sequence, the round constants inline), rt.eg pads and writes the digest; a CPU without them is refused by name.
          native.test 'sha256': FIPS 180-4's five vectors (the million a's among them) and 14 padding boundaries equal to the interpreter.
          Not proved here: the refusal on a CPU without SHA-NI (this one has it).
          2026-11-06 (Nexus phase CIE4, slice a; James, 2026-11-06: \"actaully keep remove js from emerge.\" · \"lets code what we can using emerge, that way we can have a good test. maybe everything from this point should be emerge?\"): the world in Emerge,
          lang/cie/world.eg: compartments with state, hard and soft constraints, signals FIFO with a handler's emits buffered until it
          commits, wildcard patterns, rejection (emits discarded), spent, unrouted, the storm limit, genesis with the chain id, and checkpoints,
          the ledger written through lang/cie/ledger.eg. native.test 'world': lang/test/world/counter.eg run by the interpreter and
          counter.world.eg on world.eg give the same output and the same 10 ledger entries, hash for hash, interpreted and native. Not yet:
          the native front end lowering compartment / on / emit to it (slice b); gaps on a null constraint read, lenses and record (slice b);
          components, hooks, wires, the contract block and the gate (slice c).
          2026-11-06 (CIE4 slice b, 0.60.428): compartments compile natively as written. front.eg parses compartment, on and emit;
          native/lower.eg rewrites them into world.eg calls; the compiler carries world.eg and ledger.eg inside it. native.test: counter_ledger.eg
          native equals the interpreter, 9 ledger entries hash for hash; selfhost byte-identical. Gap: a lens is a copy natively, not a frozen
          copy (the interpreter's read-only error is not raised).
          2026-11-06 (CIE14 a, 0.60.430): closed. freeze(v) in both backends; a lens is frozen natively; examples/counter.eg natively equals the
          interpreter line for line.
          2026-11-06 (CIE4 slice c, 0.60.431): components, hooks, wires, the contract and its roads natively (world.eg, front.eg, lower.eg);
          components.eg natively equals the interpreter, 10 ledger entries hash for hash; examples/components.eg line for line.
        next: "the ledger natively (ECF, checkpoints — same bytes as lang/ledger.js; SHA-256 is built, CIE2), then compartments, constraints and signals, then components, hooks, wires and the gate; test blocks and expect, so `emerge test` replaces `eg test`."
      spec_ref: s04_ledger
      description: "The system half of the language, natively: ledger, compartments, constraints, signals, components, the gate, test blocks."
      deps:
        - { name: native_lang }
        - { name: ledger }
      exports:
        - "emerge run <file.eg> · emerge test <file.eg>"
      gate_pipeline:
        - "GATE-NS-001: ledger entries hashed natively → equal to lang/ledger.js's known-answer vectors"
        - "GATE-NS-002: compartments and constraints → transitions, rejections and gaps on the ledger"
        - "GATE-NS-003: components, hooks, wires → the gate's seven steps (6.2)"
        - "GATE-NS-004: test blocks and expect → emerge test"
      behavioral_contracts:
        - "A program's ledger is byte-identical whether it runs in the interpreter or natively."
      error_paths:
        - "hash mismatch against the JS ledger → the build fails, never ships"

    - id:    MOD-NATIVE-TOOLS
      name:  native_tools
      uuid:  cie-eg-native-tools-v0-3-1-0001
      build:
        state: not_built
        file: emerge/lang/native/emerge.eg
        blocked_by: []
        next: "emerge check (the checker in .eg), emerge run, emerge test, emerge build-spec (the spec compiler ported from emerge/compiler/*.js, 6k lines), observe and debug (emerge/observe/*.js); the test harnesses rewritten in Emerge. Then the JavaScript interpreter is retired."
      spec_ref: s00_purpose
      description: "The tools, in Emerge, inside emerge: check, run, test, build-spec, observe, debug. The end of Node in this repository."
      deps:
        - { name: native_system }
      exports:
        - "emerge check | run | test | build-spec | observe | debug"
      gate_pipeline:
        - "GATE-NT-001: each tool ported → its JS tests pass against the native tool"
        - "GATE-NT-002: test harnesses in Emerge → npm test replaced by emerge test"
        - "GATE-NT-003: no .js file left in emerge/ (section 0, end state)"
      behavioral_contracts:
        - "Each JS tool is deleted only after its native replacement passes the same tests."
      error_paths:
        - "a ported tool disagrees with the JS original → the JS stays until it agrees"

    - id:    MOD-NATIVE-WINDOWS
      name:  native_windows
      uuid:  cie-eg-native-windows-v0-3-1-0001
      build:
        state: not_built
        file: emerge/lang/native/pe.eg
        blocked_by: []
        next: "a Windows target: the runtime's syscalls become kernel32 imports (WriteFile, ReadFile, CreateFileW, VirtualAlloc, ExitProcess, GetCommandLineW), the PE writer gets an import table; the compiler builds emerge.exe and emerge.exe rebuilds itself byte for byte."
      spec_ref: s10_build_and_bootstrap.backend
      description: "emerge.exe: the same compiler and runtime on Windows x64 through kernel32."
      deps:
        - { name: native }
      exports:
        - "emerge <main.eg> --target windows -o out.exe"
      gate_pipeline:
        - "GATE-NW-001: runtime I/O behind one OS layer: Linux syscalls or kernel32 imports"
        - "GATE-NW-002: pe.eg writes the import table; the code calls through it"
        - "GATE-NW-003: emerge.exe compiles itself → byte-identical (AT-11 on Windows)"
      behavioral_contracts:
        - "Only kernel32 and the OS crypto library are imported (section 0)."
      error_paths:
        - "an import missing at load → Windows refuses to start the program; the build test catches it"

    - id:    MOD-STORE
      name:  store
      uuid:  cie-eg-store-v0-3-1-0001
      build:
        state: not_built
        file: emerge/lang/cie/store.eg
        blocked_by: []   # D8 decided 2026-11-06 (James); removed per build_plan
        next: "schemas and stores (section 14) once adopted."
      spec_ref: s14_data_types_and_stores
      status: PROPOSED
      description: "Schemas (named data types) and stores (components holding tables of rows). Writes are row entries on the ledger; tables are folds over them."
      deps:
        - { name: registry }
        - { name: gate }
        - { name: ledger }
      schema_refs: [SchemaDecl, StoreDecl, RowEntryBody]
      produces: [row, migrate, gap]
      exports:
        - "in insert { table, row } · in update { table, key, row } · in delete { table, key } · in query { table, where?, order?, limit? }"
        - "out changed { table, op, key } · out result { rows }"
        - "schema_hash(s) → hash"
      gate_pipeline:
        - "GATE-STO-001: write event → table exists in the store → else gap"
        - "GATE-STO-002: row → fits the schema (fields, interpretation, checks); declared defaults filled → else gap"
        - "GATE-STO-003: key unique on insert, present on update/delete → else gap"
        - "GATE-STO-004: every ref resolves; no delete of a referenced row → else gap causal 0.7"
        - "GATE-STO-005: row entry on the ledger → fold into the table → out changed"
      behavioral_contracts:
        - "A table is never edited in place; its state is the fold of row entries."
        - "A query never changes a table."
        - "A schema change is a new version; rows move only by an explicit migrate fn, which is recorded."
      error_paths:
        - "missing or unknown field → gap contradiction 0.8"
        - "duplicate key → gap contradiction 0.7"
        - "dangling ref → gap causal 0.7"

    - id:    MOD-SYNTH
      name:  synth
      uuid:  cie-eg-synth-v0-3-1-0001
      build:
        state: partial
        file: emerge/lang/cie/synth.eg
        blocked_by: []   # D9 decided 2026-11-06 (James); removed per build_plan
        built: "2026-10-31: rungs 1 and 2 in .eg (CH-Q5 answered by doing: .eg first). Forms cases, predicate, formula, reject_if; template fail_fast_scan. bench/chunks.js derive: utf8_decode 6/6 units generated and passing, the assembled decoder passes the monolith tests, byte-identical on a second run, 0 model calls."
        next: "known-answer vectors from outside the spec (DF-06); a cached result by boundary hash (DF-03); more templates (fold, validate, route); rung 3 stays a gap, never a model (section 16, LP-03)."
      spec_ref: s15_chunks_as_layers.deterministic_first
      status: PROPOSED
      description: >
        The chunk synthesizer. Turns a chunk's boundary into code by the lowest rung that can: derive (cases, formula,
        predicate, reject_if; zero tokens), template (fixed skeleton, a model fills named holes), or model (the unit from
        its boundary alone). Keeps accepted results by boundary hash so tokens are paid once.
      deps:
        - { name: registry }
        - { name: ledger }
      exports:
        - "synthesize(boundary) → { code, rung, boundary_hash }"
        - "derive(boundary) → code | not_derivable"
        - "fill(template, holes, chat) → code"
        - "promote_template(units) → template   (DF-04)"
      gate_pipeline:
        - "GATE-SYN-001: boundary → hash → cached result? → reuse, zero tokens (DF-03)"
        - "GATE-SYN-002: boundary in a rung-1 form → derive code (DF-01)"
        - "GATE-SYN-003: else boundary names a template → emit skeleton → model fills holes"
        - "GATE-SYN-004: else → model writes the unit from its boundary, retries on test failure"
        - "GATE-SYN-005: code → chunk tests and known-answer vectors → accept (DF-05, DF-06)"
        - "GATE-SYN-006: record rung and boundary_hash with the accepted code (DF-02)"
      behavioral_contracts:
        - "Rung 1 output is byte-identical for the same boundary."
        - "No result is accepted without passing its tests, at any rung."
        - "A rung-1 or rung-2 chunk without independent known-answer vectors is flagged, never silently accepted."
      error_paths:
        - "cases without an else → refused at derive (not derivable)"
        - "template hole fails its tests after retries → the unit moves to rung 3, recorded"
        - "rung 3 fails after retries → a gap (structural) naming the chunk and its boundary hash"

    - id:    MOD-REPLAY
      name:  replay
      uuid:  cie-eg-replay-v0-3-1-0001
      build:
        state: not_built
        file: emerge/lang/cie/replay.eg
        blocked_by: []
        next: "fn boundary syntax in the parser and checker; a gate around every fn call in lang/runtime.js (interpreter and compiled JS byte-identical); a cross ledger kind; eg replay <run> [--fn name]; first milestone of section 16."
      spec_ref: s16_the_loop
      status: PROPOSED
      description: >
        The gate between functions. Each fn's boundary (shapes and 1 to 5 invariants) is checked at every call, the
        crossing is recorded at the gate's level, and a recorded run can be replayed whole or one fn at a time. Failed
        crossings are gaps carrying their clip; they are what the loop learns from.
      deps:
        - { name: ledger }
        - { name: gate }
      exports:
        - "cross(fn, args) → result | gap    (the gate)"
        - "replay(run) → { identical, diffs }"
        - "replay_fn(run, name) → { identical, diffs }"
        - "clip(gap) → the failed crossing with its recorded neighbourhood"
      gate_pipeline:
        - "GATE-RPL-001: call → check input against the fn boundary → gap on failure (caller, callee, inputs)"
        - "GATE-RPL-002: run the fn; impure builtin → record its result as ingress"
        - "GATE-RPL-003: check output against the boundary → gap on failure"
        - "GATE-RPL-004: record the crossing at its level, causal parent = the calling crossing"
        - "GATE-RPL-005: replay → feed recorded inputs and ingress → compare outputs byte for byte"
      behavioral_contracts:
        - "Replay of a DATA-level run is byte-identical, or names the first differing crossing."
        - "Every recorded crossing has a causal parent, except the run's root."
        - "Interpreter and compiled JS record the same crossings."
      error_paths:
        - "boundary check fails → gap (contradiction) at that crossing, never a silent pass"
        - "replay meets an impure call with no recorded result → gap (evidential), never a live call"
        - "callee mutates a list or map that crossed its gate → refused by the checker"

  events:
    ledger:
      - "genesis { seed, version, chain_id, text, manifest_root, builder, contract_hash, registry_hash }"
      - "boot { prev_head }"
      - "register { id, namespace, name, version, uuid, hooks, shape_hash }"
      - "deliver { from, to, event_hash }"
      - "gap { type, message, pressure, from, to, event_hash }"
      - "gap.ack { gap, reason }"
      - "gap.close { gap, reason }"
      - "transition { compartment, changes }"
      - "rejected { compartment, constraint }"
      - "checkpoint { head, entries, gaps, digests, root }"
      - "rekey { component, key_id }"
      - "record { body }"
    proposed:
      - "row { store, table, op, key, row }"
      - "migrate { store, table, from_schema, to_schema }"

  schemas:
    - id: LedgerEntry
      name: LedgerEntry
      complete: true
      description: "One ledger entry (4.1)."
      fields:
        seq:  { type: int,    required: true, description: "from 1, consecutive" }
        kind: { type: string, required: true, description: "an entry kind (4.5)" }
        body: { type: any,    required: true, description: "ECF-canonical data (4.3)" }
        prev: { type: hash,   required: true, description: "hash of the previous entry; 32 zero bytes for genesis" }
        hash: { type: hash,   required: true, description: "SHA-256 over the length-prefixed input (4.2)" }

    - id: CheckpointBody
      name: CheckpointBody
      complete: true
      description: "Body of a checkpoint entry (4.6)."
      fields:
        head:          { type: hash,                 required: true }
        entries:       { type: int,                  required: true, description: "running count" }
        gaps:          { type: int,                  required: true, description: "running count" }
        digests:       { type: "map<string, hash>",  required: true, description: "component id → SHA-256 of canonical state" }
        root:          { type: hash,                 required: true, description: "Merkle root since the previous checkpoint" }
        registry_hash: { type: hash,                 required: false, description: "5.3; not in the built body yet" }
        contract_hash: { type: hash,                 required: false, description: "6.1" }

    - id: GapBody
      name: GapBody
      complete: true
      description: "Body of a gap entry (6.3)."
      fields:
        type:       { type: string, required: true, enum: [logical, evidential, temporal, assumption, contradiction, structural, contextual, causal] }
        message:    { type: string, required: true }
        pressure:   { type: num,    required: true, range: [0, 1] }
        from:       { type: string, required: false }
        to:         { type: string, required: false }
        event_hash: { type: hash,   required: false, description: "hash of the refused event" }
        source:     { type: string, required: false, description: "observe for gaps the observer opened (13)" }
        dedup_key:  { type: string, required: false }
        evidence:   { type: map,    required: false }

    - id: GenesisBody
      name: GenesisBody
      complete: true
      description: "Body of the genesis entry (4.5, 7)."
      fields:
        seed:          { type: string, required: true }
        version:       { type: string, required: true }
        chain_id:      { type: uuid,   required: true }
        text:          { type: map,    required: true, description: "{encoding, normalization}" }
        manifest_root: { type: hash,   required: false, description: "waits for the boot chain" }
        builder:       { type: hash,   required: false, description: "waits for the boot chain" }
        contract_hash: { type: hash,   required: false, description: "waits for the boot chain" }
        registry_hash: { type: hash,   required: false, description: "waits for the boot chain" }

    - id: ComponentRecord
      name: ComponentRecord
      complete: true
      description: "A registry record (5.1)."
      fields:
        id:         { type: identifier, required: true, unique: true }
        namespace:  { type: identifier, required: true }
        name:       { type: string,     required: true }
        version:    { type: semver,     required: true }
        uuid:       { type: uuid,       required: true, derived: "section 9" }
        hooks:      { type: "map<identifier, {dir: in|out, shape}>", required: true }
        shape_hash: { type: hash,       required: true }

    - id: Contract
      name: Contract
      complete: true
      description: "An interaction contract (6.1)."
      fields:
        id:      { type: identifier, required: true }
        version: { type: semver,     required: true }
        text:    { type: map,        required: true, description: "{encoding: utf-8, normalization: nfc}" }
        gate:    { type: map,        required: true, description: "{block_at: 0.9, max_steps: 100000, checkpoint_every: 256}" }
        roads:   { type: "list<{from: hook, to: hook}>", required: true }

    - id: SchemaDecl
      name: SchemaDecl
      complete: true
      description: "PROPOSED (14). A named, versioned data type."
      fields:
        name:        { type: identifier, required: true }
        version:     { type: int,        required: true }
        key:         { type: "list<identifier>", required: true }
        fields:      { type: "map<identifier, {type, optional, default?, check?, ref?}>", required: true }
        schema_hash: { type: hash,       required: true, derived: "SHA-256(\"eg.schema.v1\" 0x00 || canonical(schema))" }

    - id: StoreDecl
      name: StoreDecl
      complete: true
      description: "PROPOSED (14). A store: a component holding tables."
      fields:
        id:      { type: identifier, required: true }
        version: { type: semver,     required: true }
        tables:  { type: "map<identifier, schema name>", required: true }

    - id: RowEntryBody
      name: RowEntryBody
      complete: true
      description: "PROPOSED (14). Body of a row entry."
      fields:
        store: { type: identifier, required: true }
        table: { type: identifier, required: true }
        op:    { type: string,     required: true, enum: [insert, update, delete] }
        key:   { type: any,        required: true }
        row:   { type: map,        required: false, description: "absent on delete" }

  enforcement:
    gates:
      - { id: AT-01, name: ledger-byte-edit,     description: "Edit one ledger byte → Verify() fails.",                              severity: fatal, spec_ref: s11_acceptance_tests }
      - { id: AT-02, name: ledger-delete-reorder, description: "Delete or reorder an entry → Verify() fails.",                      severity: fatal, spec_ref: s11_acceptance_tests }
      - { id: AT-03, name: unregistered-source,  description: "Emit from an unregistered hook → gap, nothing delivered.",           severity: fatal, spec_ref: s11_acceptance_tests }
      - { id: AT-04, name: no-road,              description: "Emit with no road → gap.",                                           severity: fatal, spec_ref: s11_acceptance_tests }
      - { id: AT-05, name: no-conversion,        description: "Send \"1\" where int is declared → contextual gap, nothing converts.", severity: fatal, spec_ref: s11_acceptance_tests }
      - { id: AT-06, name: strict-utf8,          description: "Invalid UTF-8 → gap with byte offset, no U+FFFD.",                   severity: fatal, spec_ref: s11_acceptance_tests }
      - { id: AT-07, name: torn-tail,            description: "Truncate mid-record → reopen writes torn-tail gap and continues.",   severity: fatal, spec_ref: s11_acceptance_tests }
      - { id: AT-08, name: manifest,             description: "Alter a core file → boot refuses and records a gap.",                severity: fatal, spec_ref: s11_acceptance_tests }
      - { id: AT-09, name: gcm-position,         description: "Move a sealed entry → GCM authentication fails.",                    severity: fatal, spec_ref: s11_acceptance_tests }
      - { id: AT-10, name: duplicate-id,         description: "Register two components with one id → second refused with a gap.",  severity: fatal, spec_ref: s11_acceptance_tests }
      - { id: AT-11, name: self-host,            description: "Rebuild the compiler with itself → byte-identical output.",         severity: fatal, spec_ref: s11_acceptance_tests }
# ADDENDUM 2026-11-07 — CIE-EG is the foundation each system's door slots onto (his)
# James, 2026-11-07: "Cie-eg. Component registry, interaction contract, and event bus with handshake verification and event ledger." · "The door
# is the interaction contract, also called the draw bridge. Cie-eg is meant to slot in to it. It's the foundation. Look at the architecture and
# genesis spec." Read with s00 (the runtime that hosts every system) and P1 (systems reached only through the registry and the gate): the
# door of every system in genesis (idearium/spec-engine/templates/genesis.spec, REGISTRY_IS_THE_DRAWBRIDGE) is CIE-EG at system scale. CIE10
# (the door in Emerge) is the first: Emerge's own door, on CIE-EG. Readings to confirm: genesis.spec addendum 2026-11-07.

# ADDENDUM 2026-12-04 (0.60.698) — native append; MOD-LEDGER-FILE appends in place
# James: "lets continue phases". append_file and append_bytes in the native runtime (O_APPEND; Windows FILE_APPEND_DATA). lang/cie/ledger_file.eg
# write_entry appends one record instead of rewriting the file. emerge.exe rebuilt, stage 3 = 4. The interpreter has no append (no new JS).

# ADDENDUM 2026-12-05 (0.60.704) — the surface door's tick rate, for EmergentGraphics' motion
# James: "fluid. get it fluid nothing less. adding layers to the ui. also the ability to edit it in realtime." surface_rate(ms) (rt_win.eg):
# the surface's one tick, 10 to 10000 ms (it was fixed at 250 since 2026-12-02). EGX asks for 16 ms only while a layout glides and returns
# to 250 when still (EGX SPEC §2.6, the motion budget). Windows only, like the rest of the door. The compiler rebuilds itself byte-identically.

# ADDENDUM 2026-12-05 (0.60.705) — pixel_blend_row: a row of pixels blended toward one colour, natively
# James: "show me the fluidity, i want to see it transform from one kind to another in a transition". Filming EmergentGraphics' morph found
# a soft light of see-through discs cost seconds a frame, blended pixel by pixel in Emerge. pixel_blend_row(px, first, n, colour, alpha)
# (rt.eg, every target) blends with EGX's own rounding (d*(255-a)+s*a+127 over 255), so its frames are byte-equal. The compiler reaches its
# fixed point at stage 3 (a new runtime builtin: stage 2 differs from stage 1, stage 3 equals stage 2).

  # ADDENDUM 2026-12-05 (0.60.709) — regions never free what is still reachable
  # His words: "can you make sure that is implimented and enfourced in emerge in nexus?" (after EmergentGraphics' player died on his Windows
  # run reading a layer kept in a module variable, made in a frame's region and freed at its end: "a fn has no fields"; before it the same
  # day, "cie-eg is meant for all of this.")
  # The runtime's regions (rt.eg, region_begin / region_end; 2026-12-02) freed everything a pass made except what it handed on. A value made
  # in the pass and kept anywhere else (a module variable, or a value made before the mark and changed in the pass) was freed under it and read
  # back as garbage. The rule "hand it on, or rebuild it" was a comment a program could break without being told. Now region_end's roots are
  # what is handed on AND every module variable (codegen lists their slots, rt_roots); values made before the mark are walked once each and
  # what they reach from the pass is copied out with the kept part. Nothing reachable dangles, whatever a program does; a walk too large for
  # its table is a named failure (P2), never a silent one. Test: emerge/emerge/lang/native/tests/region.eg (6 checks; the compiler before
  # this one fails its first). Cost measured: about 0.14 ms a pass with a small module state.

# ADDENDUM 2026-12-04 (0.60.713) — a new ledger's first entry is seq 1
# Found building AD11 (emerge.adaptive.spec): open_ledger gave an empty ledger the head seq -1, so the first entry was 0 and verify() (4.2,
# "seq starts at 1") refused the chain. The head is now seq 0. ledger_file_text.eg embedded again; the compiler reaches its fixed point at
# stage 2 (stages 1, 2, 3 byte-identical).

# ADDENDUM 2026-12-04 — its name is CRF-CIE-EG (his)
# James, 2026-12-04: "Call the drawbridge crf-cie-eg." · "CIE-EG. should no longer be CIE-EG. crf-cie-eg is what i should be hearing". What
# this spec describes is called CRF-CIE-EG from here on (AXIOMS §16.8, his names only): the constraint relational field joined to the
# component registry, interaction contract and event bus with its ledger (lang/cie/crf.eg; every component's ledger on disk, 0.60.715). The
# file and folder names (crf-cie-eg.spec, lang/cie/) are kept until he asks for them renamed.

# ADDENDUM 2026-12-06 (0.60.769) — four more pixel built-ins: a mask, a soft light, a radial row, a rounded box's glow
# His words: "okay. so its rendered. optimize as much as possible. like can you make any ui element covered with anything gone." (EmergentGraphics'
# seal, after "its interactive" · "its a ui not an image": a frame took 15.5 s; the window wants 33 ms.) EGX first cut what it could itself
# (L-099: what is covered is not drawn; glyphs kept at every size; a text's shadow blurred once and kept): 15.5 s to 4.3 s. What was left
# was its per-pixel loops, each pixel several calls. Four built-ins do them in the runtime, each with EGX's own whole-number arithmetic, so
# its frames are unchanged (tests/native.eg in EGX: each against the loop it replaces, pixel for pixel, over a busy background):
#   pixel_mask(px, fw, x, y, mask, mw, mh, step, c, a)   a colour through a mask (a value every step bytes: 1 a glyph, 4 a kept mask)
#   pixel_blob(px, fw, cx, cy, r, c, a)                  a soft round light, (1 - d²/r²)² to nothing at r
#   pixel_radial_row(px, i, n, x, lx, dyy, of, c0, c1, a)  a row of EGX's radial fill (squared distance from its light, col.mix's rounding)
#   pixel_shadow(px, fw, x, y, w, h, r16, dx, dy, blur, c, a, opacity)  EGX's draw_shadow whole: geom.sd_round_box (an exact whole root),
#                                                        the smoothstep over the blur, outside the box only
# Every target (rt.eg, which Windows' runtime extends). Each is refused by name outside its buffer or with an alpha out of 0..255. The
# compiler reaches its fixed point at stage 3 (new built-ins: stage 2 differs from stage 1, stage 3 equals stage 2). EGX's seal, a frame
# without start-up, opened: 1529 ms with the first three, 904 ms with all four; closed: 181 ms (EGX LEDGER L-100).

# ── ADDENDUM 2026-12-09 — CRF-CIE-EG is Emerge's own encoding; UTF-8 only at the edge (his; supersedes P4 and 2.1, kept §0.3) ──
# James, 2026-12-09, shown the two readings of his "utf-8 should be gone. crf-cie-eg should be the only encoding now, with backwards
# compatability" ((a) CRF-CIE-EG its own bytes, UTF-8 read and written only by an adapter at the edge; (b) CRF-CIE-EG a layer over UTF-8
# bytes, which the coder recommended): "that wouldn't be mine then would it?" · "A. it should have been that from the start. I told you emerge
# should be mine. we need to work on that." · the order: "get done with what you were doing with raid, warp and the intelligence system. then
# crf-cie-rg. rebuild the core if needed. then we need to start enforcing strict boundaries."
# Superseded, kept: P4 own_the_model ("Own the model, not the byte encoding. UTF-8 at every boundary.", status ADOPTED: taken in with the
# 2026-11-01 import, never his decision) and 2.1's "Source files, ledger bytes, hashes, keys, and external exports are UTF-8."
# Now, his: CRF-CIE-EG is Emerge's byte encoding inside Nexus; UTF-8 is an adapter at the edge (read in, written out to what only speaks
# UTF-8: models, browsers, git hosts, editors), so every UTF-8 file and record still reads (backwards compatibility). The coder's notes, said
# to him: the code points stay Unicode's; what makes the encoding his is what UTF-8 cannot carry (his 2026-12-06: "its the encoder that tracks
# the relationships"). Open, his: whether source files (.eg, specs) are stored in CRF-CIE-EG or stay UTF-8 on disk for GitHub and models.
# Built after RAID, WARP 2 and Intelligence's open slices (his order); "rebuild the core if needed".
# Then, the same day: "then why not use the crf-cie-eg to make it agnostic?" Read (the coder's, to confirm): the edge is not a separate UTF-8
# layer but CRF-CIE-EG's own interaction contract. Each boundary declares the form it speaks (a model or a browser UTF-8, Windows' APIs UTF-16,
# Nexus inside its own bytes), and CRF-CIE-EG encodes to it and back, recording each crossing in its ledger. UTF-8 becomes one declared form
# among others, not the base. For git hosts the contract can sit at git's own boundary (its clean and smudge filters), so GitHub shows readable
# text while Nexus holds CRF-CIE-EG; which side is stored in the repository is the open question above.

# ── ADDENDUM 2026-12-09 (0.60.791) — eg build across folders ──
# Found moving regime.eg into RAID (his "raid is the reasoning, so yes 1."): eg build refused any module outside the main file's folder.
# lang/index.js buildFile now writes every module at its path under the folder they all share, so each built file finds what it uses by the
# same relative path as its source; when all are under the main file's folder, the output is unchanged. Test lang/test/build-across.test.js
# 3/3; lang 168, contract 8, ledger 21 unchanged. Also found: gap is a reserved word (a variable named gap is refused).

# ── ADDENDUM 2026-12-09 (0.60.792) — the spec is named crf-cie-eg.spec (his); the dependencies are recorded by CRF-CIE-EG itself ──
# James, 2026-12-09: "Change the name of the spec to crf-cie-eg." · "I feel like we need to record the dependancies. No it would inherently."
# Renamed emerge/emerge/spec/cie-eg.spec → crf-cie-eg.spec (git keeps its history). Every living reference follows (95 files: maps, specs, code
# comments, the spec compiler's tests); the records of what happened (changelogs, ledgers, his words, the version lines, the archive) keep the
# old name as written, §0.3. His second thought read (the coder's, to confirm): the dependencies need no separate record, because CRF-CIE-EG
# is the component registry, causal chain ledger and interaction contract: who depends on what is what it records as it encodes. Today a
# rename still had to be followed by hand (95 files): that is the gap CRF-CIE-EG closes once it is the encoding (his order: after RAID, WARP
# 2 and Intelligence). Found, said: the spec compiler's gap-field test reads 6 gaps on this spec (3 structural:orphaned, 3 propagation),
# present before today (0 at 0.60.340, 6 before 0.60.788's addenda); not from the rename.

# ── ADDENDUM 2026-12-09 (0.60.799) — the drawbridge's core is CRF-CIE-EG itself (his) ──
# James, 2026-12-09: "im thinking we need to make the core .eg for the drawbridge. but that needs crf-cie-eg completed." · then, when the coder
# placed the drawbridge's core as a step of its own: "it is the drawbridge look at it". Read again: lang/cie/crf.eg opens "CRF-CIE-EG, the
# drawbridge" (his, 2026-12-04: "Call the drawbridge crf-cie-eg"); emerge/kinds/drawbridge.eg's every ask crosses it. So completing CRF-CIE-EG
# (its own encoding, his order step 2) is making the drawbridge's core; there is no separate step. What is still JavaScript beside it,
# lib/drawbridge-registry.js (DB9/DB10: a system's registry as its dependency graph, with its negative space; 8 files use it), folds into
# CRF-CIE-EG's registry, where dependencies are recorded as it encodes (ADDENDUM 0.60.792), and is retired with it.

# ── ADDENDUM 2026-12-09 (0.60.807) — no servers between systems: the drawbridge is the only way in ──
# James, 2026-12-09: "each system needs to be soverien." · "no thats dependancy" · "if we go that route we need to stop using a server and start calling through each systems core, using the interaction contract for direct calling. each system has its own tools, manages its own data, and can run independany of the other systems. cross dependancies are what lib and pillar are for. share components." · "nexus is the system, each module a subsystem. cos is the superviser, each system hooks into the service as a subsystem. cos.exe supervises the service and systems in nexus"
# What this makes the drawbridge (this spec, his: "it is the drawbridge"): the only way one system reaches another. Not HTTP, not a read of
# its folder or data: an ask box through that system's core (emerge/kinds/drawbridge.eg: judged by CRF-CIE-EG, answered by the system's own
# program, every crossing in the ledger), under its interaction contract. Each system owns its tools and data and runs alone; what systems
# share is a component in lib/ or Pillar, run by each on its own data; COS supervises the service and every subsystem. The servers each
# system runs today (server.js, its port, its routes) are what this replaces (his order step 3, strict boundaries); the first system to
# carry it is to be chosen with him. Found the same day: a Versionium slice (VR7, docs/2026-10-07-versionium-releases-phasemap.spec) built
# on routes and cross-folder reads, taken back before commit; re-mapped to this rule.

# ── ADDENDUM 2026-12-09 (0.60.810) — CRF-CIE-EG in each system's core; every crossing measured, versioned, reversible (his) ──
# James, 2026-12-09: "im wanting to make architect a way manage the architecture of the system. like the drawbridge becomes crf-cie-eg, in the core of each system to replace the server.js · that way relationships, events, components, interactions, etc  are all build in. and i want to be able to manage the systems using the canvas, also. like each systems components are a file each, which is the minimal core of its capability, then anything added is a module. any changes are additive using the regresssion gate. i am trying to use emerge to code structurally. self-correcting, devbuggable by nature, easy to maintain, should we add the devation system and deltas to crf-cie-eg.. that could benchmark and add iteration and versioning automatically. reversability from the event ledger."
# Mapped in docs/2026-10-17-system-drawbridge-phasemap.spec DB27–DB30: this spec's component registry, interaction contract, event gate and
# ledger become each system's core, replacing server.js (DB27); the deviation (wave.eg) and the deltas join the core, so every crossing is a
# benchmark, every change a version, every version compared with the last, and any state reversible from the ledger (DB28); components one
# file each, additions modules, through the regression gate (DB29); Architect manages it on the canvas (DB30).

# ── ADDENDUM 2026-12-09 (0.60.811) — the encoder open-ended, carried by the compiler; the core's features by flag (his) ──
# James, 2026-12-09: "i want this done. what if we make the encoder modular? like leave it open ended? like the compiler can update the encoder when you run old versions of emerge through it. · the compiler does this. maybe have flags or options to enable these as features." Mapped: DB31 (docs/2026-10-17-system-drawbridge-phasemap.spec): each encoded form a module, added never edited;
# the encoder versioned and the compiler upgrading older programs as they pass through it, each upgrade kept; the ledger, deviation, deltas,
# reversal and the regression gate as options the compiler enables per system.

# ── ADDENDUM 2026-12-09 (0.60.812) — MOD-CHANGE: the change ledger inside each system (DB28, built; his) ──
# James, 2026-12-09: "crf-cie-eg can you build it. like we need each change logged in a ledger inside of each system, a new version, that needs to corralate with the specs addendum." · then: "yes."
# Built: lang/cie/change.eg, one module of CRF-CIE-EG (DB31), and change_cli.eg (bin/change.exe, native, Windows). A system's changes live in
# its own data/changes: the hash-chained ledger (this spec's s04 format, ledger_file.eg's file), each file's bytes stored once by SHA-256 (the
# baseline stores all, a change only what is new: the deltas), the whole file list of every version (so any version is restored: reversal), and
# the ask for Versionium's snapshot. The first entry is the baseline, the whole system. Every later change is refused, nothing written, unless it
# names its spec and an ADDENDUM heading in that spec carries its key, names at least one test, and every test passed; its entry records the
# version, the addendum, the delta (added, changed, removed) and the ask. Proven: test/change.test.eg 4/4 (native); RAID baselined (2,000
# files, 1,999 blobs, 15 MB, 59 s, chain verified).
# Not yet, said: Versionium reads the asks only once it carries a drawbridge (DB27); the change ledger is not yet called by the compiler on every
# build (DB31), nor by the refactor tool or the pipeline; history is read back by parsing each entry's canonical text as JSON.

# ── ADDENDUM 2026-12-09 (0.60.813) — MOD-BUILD: every build in the change ledger of the system it belongs to (DB31, his) ──
# James, 2026-12-09: "i want emerge core and compiler using the crf-cie-eg. using the new chanfgweas" · "yes its replacing utf-8. i also need
# looking glass/emergentgraphics updated through the compiler as the test surface." Earlier the same day (the coder's reading he answered
# with these): the ledger belongs in the core and the compiler, so every build records into the ledger of the system it belongs to, with
# nothing to remember to run.
# lang/cie/build.eg, one module of CRF-CIE-EG (DB31: each aspect a module). emerge.exe, after the lineage and before the program, finds the
# system the main file belongs to: the nearest folder above it holding data/changes/ledger (a system is one once baselined, MOD-CHANGE).
# It appends one entry to that system's data/changes/builds, a hash-chained ledger of its own beside the change ledger (so the change
# ledger's seq stays its version): kind "build", { compiler, version, target, main, output, hash, bytes, lineage, from_version,
# unversioned }. from_version is the system's last version; unversioned names each module of the build whose bytes are in no version of
# the system (edited since, or another system's code), so a build says how far it is ahead of what was recorded. A program in no system
# is built as before, its lineage its only record. --no-changes turns the record off for one build (DB31 (c), the first feature by flag).
# A record that cannot be written fails the build, as the lineage does. Test lang/cie/test/build.test.eg. EmergentGraphics is the test
# surface (drawbridge map DB31_gate_widened_egx_the_test_surface): baselined, rebuilt by this compiler, its build in its own ledger.
# Not in this slice, said: the encoder replacing UTF-8 (DB31 (a)), the compiler upgrading older programs (b), the other aspects as modules
# on or off (c).

# ── ADDENDUM 2026-12-09 (after 0.60.813) — the two fields by his definition; features optional per project (his) ──
# James, 2026-12-09 (while 0.60.813 was being built): "crf-cie-eg is what the drawbridge was. i want raid to be able to run different frameworks for its reasoning. the relational field is what exists between nodes. the constraint field is what defines the boundary. optional flags or features per project. imagine how valuable that is. it fixes major problems with coding today and slm would have way less complexity to manage. sigmas to compare pillar components to a new request." · "hardcoding has to each its place. emerge is modular and fluid by nature. adaptive."
# His definitions, his names (AXIOMS §16.8), read into this spec as written: the relational field is what exists between nodes; the
# constraint field is what defines the boundary. crf.eg already joins them (a gate between nodes holds the constraints that bound it); the
# words above are the definition every later part of this spec is read against. "crf-cie-eg is what the drawbridge was" confirms 0.60.799.
# Optional per project, not only per system (DB31 (c) widened, drawbridge map): a project turns on the CRF-CIE-EG features it needs (the
# change ledger, the build record, the deviation, reversal, the regression gate, each encoded form), the rest is not built in. The coder's
# reading of why it matters, to confirm: what a small model has to hold for a project is only what that project turned on.
# "hardcoding has to each its place" read as his 2026-10-05 rule "hardcoded has to earn its place": the compiler's core keeps only what
# every program needs; the rest is a module, on by the project's choice.

# ── ADDENDUM 2026-12-09 (0.60.814) — MOD-ENCODER: CRF-CIE-EG's own form for text; UTF-8 and UTF-16 forms at the edge; the runtime reads it (DB31 (a), his) ──
# James, 2026-12-09: "The next step in your order is the encoder replacing UTF-8. do that now." · "so utf-8 is gone from emerge and now uses
# crf-cie-eg?" · then, while it was built: "we are removing utf. this is an invention not a shell. or a wrapper." · "this is the compiler can
# convert encoding languages to ours. how about that? that way its not dependendant on ours and makes it agnostic." · "should we build warp
# 2 into emerge? thats what crf is in crf-cie-eg tracking the cause to the effect." · "like you built the actual encoder right"
# Built: lang/cie/form_crf.eg (Emerge's own form, version 1), form_utf8.eg and form_utf16.eg (the edge forms, each a module, added never
# edited), encoder.eg (read any form, write any form, to_crf, upgrade, each crossing in a ledger), encode_cli.eg (bin/encode.exe). The
# layout of version 1, the coder's by the axioms (P5, P6), versioned so a later one is carried by the compiler (DB31 (b)): C0 C1 (two bytes
# that never occur in UTF-8, so neither is ever read as the other), the version, the text's relations (kind, value), its code points (each
# an unsigned varint), and the SHA-256 of every byte before it (a text proves itself). rt.eg's read_file reads it natively, so the compiler
# and every program read CRF-CIE-EG text; other bytes are read as UTF-8, as before (backwards compatibility).
# Proven: encoder.test.eg 9/9 (round trips; strict UTF-8 and UTF-16 refusals with byte offsets, AT-06; a changed byte, a newer version, a
# cut text refused; read_file of both forms). The compiler built from its 152 sources in CRF-CIE-EG is byte-identical to the one built from
# UTF-8; EmergentGraphics' 85 sources in CRF-CIE-EG build byte-identical programs (17/17), its suites pass and its frames match (L-104).
# Said to him, not yet true: (1) a string in memory is still UTF-8 bytes inside the runtime (the next step: the runtime's string is
# CRF-CIE-EG's own); (2) write_file still writes UTF-8 by default, until his open question (source files on disk in CRF-CIE-EG or UTF-8
# for GitHub and models) is answered; (3) the code points keep Unicode's numbering, which UTF-8 and UTF-16 only store; a numbering of his
# own is his to ask for (nothing outside Emerge would read it); (4) the JavaScript interpreter does not read CRF-CIE-EG (it is retired by
# CIE11, no new JS). His "the compiler can convert encoding languages to ours" is the open encoder: each other encoding one form at the edge.
# His "build warp 2 into emerge": WARP 2 is in Emerge (field/warp.eg) and the compiler links each module's cause with it (AD15d); the step
# read from his words (to confirm): each text's relations become WARP 2 links, its cause (the text or crossing it came from) to its effect.

# ── ADDENDUM 2026-12-09 (0.60.815) — MOD-ENCODER, the write side: Emerge's own writes in CRF-CIE-EG, each carrying its cause; the compiler carries the encoder (his) ──
# James, 2026-12-09: "so continue it. get it done." · "this is meant to track the lineage, the relationships between components and
# primitives, track the cause and effect of the events in the ledger, the interaction contract to understand the relational field" · "it
# doesn;t need to track relationships, dependancies, debug, gates for each edge, etc" (of a small model working inside Emerge) · and, sent
# back, the coder's question "Should I start on the next piece, the runtime holding text as CRF-CIE-EG in memory?" (read as his yes).
# Built: encoder.eg write_text, read_text, cause (a relation of kind "cause" naming what made a text); the compiler carries the encoder and
# its forms (<cie>/encoder.eg, <cie>/form_crf.eg, <cie>/form_utf8.eg, <cie>/form_utf16.eg), so any program writes and reads CRF-CIE-EG
# without reaching into Emerge's folders. Moved to CRF-CIE-EG: the change ledger's versions (cause: the system's version) and
# EmergentGraphics' build (each component file caused by its source and its hash; components.eg by the compose; builtin.eg by its scene and
# face). Edges kept UTF-8, by the 2026-12-09 encoding addendum's list (models, browsers, git hosts, editors) and the Node systems: the
# Versionium asks, lineage_view's HTML, atlas and markdown output, source files people and models edit (open.eg, handler src), COS's
# session state. Not moved this slice, said: the kinds' handler cache (it is also built outside the native compiler).
# Proven: change 6/6 (a version is CRF-CIE-EG, its cause named, read back); encoder 9/9; the compiler at its fixed point (stage 1); EGX's
# compose writes CRF-CIE-EG and its 17 programs build byte-identical, its suites and frames pass (L-105).
# The step left, with its cost (said to him, his call): inside a running program a string is still held as UTF-8 bytes, and bytes(s) and
# sha256(s) read those bytes. Every ledger hash is computed over them (ledger.eg hash_entry: ecf's bytes), so changing what a string is in
# memory changes every hash: every chain on disk (RAID's, Emerge's, EGX's change ledgers, every program's lineage) would stop verifying
# unless the ledger carries a version and keeps today's rule as version 1 for the entries already written (nothing lost, §0.3), with the new
# rule for new entries. The coder's recommendation: ledger version 2, hashing CRF-CIE-EG's own canonical bytes, version 1 kept as a module
# and read by it; then the runtime's string held as code points. His "track the lineage ... cause and effect" is met where text crosses a
# file (each text names its cause) and in the build (lineage, relationships, AD15d); a string inside a running program carrying its cause
# is the further reading, to confirm.

# ── ADDENDUM 2026-12-09 (0.60.816) — the ledger, version 2; old code converted automatically (his) ──
# James, 2026-12-09: "version 2. UTF-8 stays for the files people edit. no it doesn't. we can create an ide for it ourselves. we can use the
# canvas to make a workflow as an ide. we can use the encoder on itself. make the ui disposable and hotswappable." · "i want the old code to
# be able to be recompiled and converted automatically." · "thats what cfr-cie-eg is. thats why its modular so we can add on later. debugs
# itself, as well as the compiler rejects core with errors. the is isolated from everything else. each addition is a new file. nothing makes
# the core dependant on its additoins." · "thats how i want the canvas. each system. every component has the core." · "using emerge to build itself."
# Built:
# - lang/cie/ledger_v2.eg (its own file): SHA-256("eg.ledger.entry.v2" 0x00 ‖ prev ‖ seq u64 BE ‖ n(kind) u32 BE ‖ P(kind) ‖ n(body) u32 BE ‖
#   P(ecf(body))), P each code point as an unsigned LEB128 varint (CRF-CIE-EG's text), so the hash no longer rests on UTF-8. ledger.eg's
#   hash_entry reads an entry's v: none is version 1 (kept whole, every entry already written verifies), 2 is this rule, a later one is
#   refused by name. L.entry(seq, kind, body, prev) makes a version 2 entry. Writing version 2: the change ledger, the build ledger, CRF's
#   field ledger, the encoder's crossings, every program's lineage, the kinds' ledger. Kept at version 1, said: each program's own world
#   ledger (world.eg), while the JavaScript interpreter must still agree with it hash for hash (native.test 'world'); it moves when the
#   interpreter is gone (Node out, CIE9).
# - lang/cie/convert.eg (its own file; the encoder does not depend on it): plan(dir, to) and tree(dir, to, by) convert a folder's Emerge text
#   (.eg .spec .pipeline .contract .dag .phase .graph; never .git, node_modules, data, build, _archive) into CRF-CIE-EG or back out to an edge,
#   each file naming its cause (its path, the form it came from, its SHA-256), the folder's crossing one version 2 entry in
#   <dir>/data/changes/encode. encode.exe tree, encode.exe plan.
# Proven: ledger_v2 5/5 (version 1 hashes equal to those taken before version 2; a mixed chain verifies; the version is sealed; a newer one
# refused); convert 3/3; a copy of EGX's ledger (4 entries, version 1) takes a version 2 entry and verifies (the 0.60.815 change.exe does
# not: it cannot read version 2, which is why the version is named); EGX's 86 tracked text files converted in 0.4 s, its 17 programs
# rebuilt from them byte-identical to the repository's under the same compiler, carried back to UTF-8 byte-identical to the originals.
# Not done, and why (the coder's reading; his call): the repositories themselves are not converted yet. Every tool that edits them today
# (editors, git's diffs, the coder's own file tools, the local models) reads UTF-8, so converting now would lock him and the models out of
# their own code until the IDE he named exists. His order read so: the IDE on the canvas first (drawbridge map DB32, expanded), then the
# repositories converted by encode.exe tree, with git shown through the encoder.

# ── ADDENDUM 2026-12-09 (0.60.819) — WARP 2 in the core: the compiler carries it; every text Emerge writes is a link from its cause ──
# James, 2026-12-09: "okay. build in warp 2." · "i am trying to make coding it as simple as possible. thats what the encoder is for, compiler
# and the autocomplete. warp 2."
# Built: lang/native/emerge.eg embeds field/field.eg, causal.eg, wave.eg and warp.eg as <field>/… (field_<m>_text.eg, regenerated with
# embed.eg); lang/cie/encoder.eg uses <field>/warp.eg: link(path, relations) makes a text one WARP 2 link from each of its causes, root(of)
# marks a root, and write_text refuses a text with neither before writing it. Bootstrapped once: stage 1 built with WARP 2 read from disk
# (the old compiler did not carry it), stages 2 and 3 with it carried, byte-identical (86e82e40…). Proven: encoder 12/12, change 6/6,
# convert 3/3, ledger v2 5/5, field 38/38, EmergentGraphics 16 suites and its frames equal to golden.
# Open: lang/native/relationships.eg still reads WARP 2 from disk (../../field/warp.eg); it moves to <field>/warp.eg at the next rebuild.
# Each ledger entry as a WARP 2 link, and WARP 2's expectations from the spec as the words allowed next (T27), are the next slices.

# ── ADDENDUM 2026-12-09 (0.60.838) — every ledger one form: the service, adapt and lineage ledgers as .eg ──
# James, 2026-12-09: "uses .eg file a ledger." · "right then each file is completely compatible with each otgher" · "continue work from the
# other session". 0.60.831 made CRF-CIE-EG read ledgers only as .eg; three writers still wrote records. Now: the service kind's ledger
# (kinds/ledger.eg, the old file kept as <path>.records), adapt's test, and the build's lineage (native/lineage.eg) are .eg ledgers. A kind
# said in words is kept whole as a field, the header says entry, the hash unchanged (lang/cie/ledger_eg.eg). The compiler's built-in copy
# (native/ledger_eg_text.eg) is regenerated with embed.eg and its use paths named <cie>/<emerge>: a change to ledger_eg.eg reaches compiled
# programs only after that and a rebuild to the fixed point (found when the source fix did not reach the service). Proven: lineage 7/7 (was
# 4/7), service 14/14, adapt 9/9, ledger_eg 3/3; the compiler at its fixed point. Open: lower.eg for self.test; proc_run native on Windows.

# ── ADDENDUM 2026-12-10 (0.60.872) — no gates: the constraint field; every ledger entry a WARP 2 link ──
# His, 2026-12-10: "we stop using gates. we use relational fields" · "contraint fields are structured fields defined by their edges. like
# nodes" · "nodes should be fields. edges defined by constraints." · asked to update Emerge's core and CRF-CIE-EG: "yes".
# - lang/cie/crf.eg: gate(name, ledger, seed, constraints) is now constraint_field(...); cross returns { field, verdict, seq }. A crossing
#   with no cause is refused and written as rejected (constraint "cause"): WARP 2's rule, nothing exists without its cause.
# - field/warp.eg: as_gate removed (a constraint belongs to an edge: field/process.eg).
# - lang/cie/ledger_warp.eg (new module): any ledger read as WARP 2 links, each entry from the cause its body names (an earlier entry, or a
#   cause from outside, kept once as a root) or else the entry before it; a ledger that does not verify is refused whole. No writer changed.
#   build.eg's entries now name their cause (the main file built). Carried by the compiler as <cie>/ledger_warp.eg.
# - Not yet: the contract's gate { … } block (Emerge's syntax; its new word is his to name); a core defined by its kind (world.eg).

# ── ADDENDUM 2026-12-11 (0.60.876) — the contract's gate { } is relationalfield { } (rf { } its short form); no gates left in the core ──
# His, 2026-12-11: "did you get the relational field replacing gates?" · "do it." · the word: "rf?" · "relationalfield?" · both. So §6.1's
# example reads relationalfield { block_at = 0.9  max_steps = 100000  checkpoint_every = 256 } (or rf { … }), its defaults unchanged.
# - lang/cie/contract.eg: the block is read into the contract's relationalfield key; relationalfield and rf are one block (both written:
#   "written twice"); gate { } is refused, the refusal naming what to write. The words and the refusal live there only
#   (RELATIONALFIELD_WORDS, NO_GATE); front.eg and the scaffold (lang/parser.js, lang/contract.js) read them from it, never retype them.
# - lang/cie/world.eg: MAX_STEPS and CHECKPOINT_EVERY from _contract.relationalfield; gate_block_at() is relationalfield_block_at()
#   (lower.eg's observe() call follows). The canonical form's key changed, so every contract's hash changed with it.
# - field/narrow.eg: the system gate is the relational field over the whole: its result key gate is relationalfield.
# - lang/say/say.eg, words.eg: the gates said on a field were constraints all along (they write constraint … hard): gates → constraints,
#   gate:nonneg/gate:max → constraint:nonneg/constraint:max; his own quoted words kept verbatim.
# - emerge.units.eg remade (raid/core/make_cores.eg): crf.eg#gate and world.eg#gate_block_at are gone from it.
# - Kept, for him to say: "gates" in his own words (coding.eg's "intelligent gates, gates as working memory"), rt.eg's memory regions "per
#   gate pass" ("Regions per gate", his), the GATE-… requirement ids, and the axioms that still say gate (§5.18), read as the relational
#   field they stand for. Emergence's old compiler copy (core/) still has gate { } in its own test world, untouched.

# ── ADDENDUM 2026-12-12 (0.60.898) — the drawbridge runs this machine's build; the change ledger's ask is CRF-CIE-EG (OH1a) ──
# His, 2026-12-12: "finish the other half of the 12-10" · "The drawbridge first". lang/cie/crf.eg ask(): where <name> without .exe exists it is
# taken before <name>.exe (a repository carrying both handed Linux the Windows build: EACCES, exit 127). lang/cie/change.eg: the ask for
# Versionium is a box for its commit hook in CRF-CIE-EG (was JSON for a snapshot hook never offered). Map:
# docs/2026-12-12-architecture-other-half-phasemap.spec OH1a; the refusal of what is not CRF-CIE-EG at the drawbridge is OH1c, after OH1b.

# ── ADDENDUM 2026-12-13 (0.60.907) — MOD-SIGMA-DELTA: sigmas and deltas, a module of CRF-CIE-EG; the spec and the core read both ways (his) ──
# James Brooks, 2026-12-13: "changing the spec is meant to change the core and vise versa. this is to make it future proof. changes to the
# core ripple out. can we add sigmas and deltas to crf--cie-eg, as a module, that would increase capability immensely" · asked whether to
# measure against the spec's bands, the learned baseline or both: "i guess?" · "this needs to start being built. sick of ideas."
# Earlier, his (2026-11-07, CF1): "Deltas measure gaps and sigmas measure deviation" · "Sigmas and deltas are how nexus finds gaps, measures
# tension or friction. It's meant to be an agnostic way to systems think." Mapped since 2026-12-09 as DB28 (a), "the deviation of each
# crossing" (docs/2026-10-17-system-drawbridge-phasemap.spec), each aspect a module (DB31 c); open until now.
# Built: lang/cie/sigma_delta.eg, one module, reusing field/synth.eg (position) and field/wave.eg (measure), neither rewritten.
#   crf.eg measured(g)   turns it on for one constraint field (off unless asked, DB31 c). From then every crossing is measured twice:
#     declared  against the spec: a data constraint with min and max, or expected and band, is a band (synth): sigma the weighted deviation
#               inside the bands, delta how many outside or unknown. expected/band is measured, not enforced: structured by the spec, not
#               limited by it (his 2026-12-13: "structured by the bundle of then previous but not strictly limited by it").
#     learned   against the field's own past: each number a crossing sets, against what this field admitted before, read from its own
#               ledger (wave): sigma the departure from the learned middle, delta how far past the band its own peaks hold. With no crest
#               and trough learned yet it is not measured (measured: false), never 0 (13.2).
#     drift     a declared band the learned band has gone past: the core has moved from its spec. The signal for the spec to change, or the
#               core to be brought back: map and terrain read both ways (OH4), now measured on every crossing.
#   The measure is written with the crossing (body.measure: sigma, delta, learned, drift), refused and gapped crossings included; only
#   admitted crossings are learned from. reading(path) gives the last crossing's measure. A field measured later relearns from its ledger.
#   Carried by the compiler as <cie>/sigma_delta.eg (and crf.eg's carried text regenerated by embed.eg).
# Proof: lang/cie/test/sigma_delta.test.eg 8/8; crf.test 7/7 unchanged; every lang/cie and field test, 129, passes on the old and the new
# compiler alike; programs that do not measure build byte-identical (hello, factory, synth.test, wave.test); the compiler a fixed point
# (28fd3f84, three generations equal). Shown: a load of 58 inside the spec's 50 ± 10 (declared delta 0, sigma 0.8) is 5 past the band the
# core learned (learned delta 5, sigma 3.27): what the spec alone would never see.
# Not yet: a change ledger entry or a spec addendum written by drift itself (the spec changing from the core, W7); measured(g) declared by
# a system's box file rather than called; Versionium recording the version.
# Cost, measured (DB28: "measured when built"): 200 crossings 2.47 s off, 3.33 s on (+35 %); the ledger 115 KB off, 202 KB on (+75 %).
# The learned baseline is recomputed from a path's whole series each crossing, so the cost grows with the history: a window or a running
# baseline is the next step if a field crosses often (to measure, not to guess).

# ── ADDENDUM 2026-12-13 (0.60.908) — MOD-SIGMA-DELTA: the gap's way is the spec's; the compiler carries CRF-CIE-EG from Emerge's own core ──
# His, 2026-12-13: "nothing is hardcoded." sigma_delta.eg measured every learned gap both ways; the way is now declared on the path's
# constraint (way = "spike" | "dip" | "both"), and with none, sigma is read and delta is not, the missing way said (sigma_delta.test 9/9).
# wave.eg's held_after is primitives.eg's. Every CRF-CIE-EG module the compiler carries is now a piece of Emerge's own core
# (kinds/core/emerge.eg), written into the compiler by carry.eg: emerge.spec ADDENDUM 2026-12-13 (0.60.908). Correction to 0.60.907 above:
# the lang/cie and field tests then numbered 120, not 129.

# ── ADDENDUM 2026-12-13 (0.60.909) — the event gate (§ "Interaction contract (I) and event gate (E)" above) is the relational field ──
# His, 2026-12-13: "replace the event gate with the relational field" · "the relational field is what makes the registry work." · "this all
# needs to stay agnostic". Where this spec says event gate, read: each event proposed to the relational field (field/field.eg) over its
# compartment's state and constraints, the field's verdict the outcome; the component registry's wires, relations in a relational field;
# the encoder's crossings, WARP 2 links from their cause. One judge, agnostic of what it judges: emerge.spec ADDENDUM 2026-12-13 (0.60.909).

# ── ADDENDUM 2026-12-13 — write_file writes CRF-CIE-EG by default; no UTF-8 (his; answers the open question of 0.60.813) ──
# James Brooks, 2026-12-13: "crf-cie-eg the glue that holds the components, that replaced utf-8 is what is supposed to be baked in the language
# automatically" · "yes right now before anything. it was meant to be that way from the start. no utf-8. the compiler converts the old emerge
# files right?" Specced first, compiled by the spec compiler: emerge/spec/crf-by-default.spec.eg (order points → encode → write → read).
# Done: rt.eg rt_b_write_file encodes every text as form_crf.encode(points, []) (C0 C1, version 1, no relations, the code points, the proof);
# carry.eg writes carried.eg with it, so the compiler is built from its own sources in CRF-CIE-EG. Old UTF-8 files still read; write_bytes
# unchanged; convert.eg and the encoder write their forms through write_bytes, as before. .gitattributes: *.eg -text (git never touches the bytes).
# Proven: lang/cie/test/write_file.test.eg 5/5 (the bytes equal form_crf.encode; read back equal; ASCII and empty; old UTF-8 still reads;
# write_bytes unchanged). The compiler a fixed point built from CRF-CIE-EG carried sources: windows 4764ec5c (c3 = c4 = c5), linux 9b3b7b42.
# Every cie and field test as before (convert.test's fixture now writes its old files as UTF-8 bytes on purpose: 3/3 on both compilers; self.test
# 2/3, its one failure pre-existing). Not changed, named in the spec's open box: append_file (the ledgers append; a CRF-CIE-EG file is one
# whole with its proof), a written file's relations (empty; the encoder names a cause), print (the terminal is the edge), strings in memory
# (still UTF-8 bytes inside the runtime), and Nexus's JavaScript that reads files Emerge programs write: it needs one CRF-CIE-EG reader before
# Nexus takes this compiler. Nothing outside Emerge changes until it takes this release: Emergence pins bac387a4, Nexus's emerge/ is locked.

# ADDENDUM 2026-12-17 — the adaptive data packet: the structure is the signature, the content anything (his idea; spec only, nothing built)
# James Brooks, 2026-12-17: "adaptive data packet. using the structure to authenticate connections between two points" · "yes, but for
# encrypted communication." · "imagine the field or contents wouldn't define the cryptographic signature the structure would. could be a mp3,
# a picture anything" · "spec it. think of the impact. use my leverage formula". Kept in Idearium as he said them (ideas 0e59c99e, debc8050,
# 0c52c87e). The idea is his; this map is the coder's reading of it, his to correct.
#
# The idea. A file's content is its nodes; how its points are arranged (order, grouping, numbering, relations) is its edges. The signature lives
# in the arrangement, not the content: the same mp3 laid out two ways carries two signatures and plays the same. Any content can carry it
# (CRF-CIE-EG already makes any file numbered points). Two points prove their connection by the shape what crosses between them has, as
# cores already join hooks by name and shape (lang/cie/core/core.eg _gives/_crossed). It is his architecture applied to data in transit:
# "nodes should be fields. edges defined by constraints" (2026-12-10).
#
# What exists for it: every CRF-CIE-EG file carries a sha256 proof of its bytes (rt_crf_text; the interpreter checks it since 2026-12-17);
# the drawbridge judges every ask box by CRF-CIE-EG; sealing is mapped and not built (GATE-SEAL-004/005 above: seal(entry, key), the chain
# hash over the ciphertext). Nothing in Emerge encrypts today. GATE-SEAL names AES-256-GCM: a borrowed standard, not his (said, not chosen).
#
# The line any version must hold: the arrangement cannot be the secret by itself. Once Emerge is published its rules are known, so the
# arrangement for two points must come from what only they hold and change each exchange, or the first captured packet gives the pattern.
#
# Phases (each its own file when built; the files' names are his to give):
#   AP1 the arrangement as a value. depends_on: []. Content as points and an arrangement (order, grouping, numbering) written apart; the same
#       content under two arrangements gives two packets; reading needs the arrangement. Gate: one picture, two arrangements, both read back
#       byte for byte, the two packets differ.
#   AP2 the arrangement from what the two ends share. depends_on: [AP1]. DECIDED 2026-12-17 (his: "Both"): both a shared secret and the
#       history of their exchange. The secret seeds the first arrangement and proves identity (only the two can start); the history ratchets
#       it forward so every exchange differs. The secret answers "is this really you", the history "is this fresh"; the gate holds without a
#       bolted-on counter, and the cold start is covered because the secret gives a starting point (idea 80fe65aa). What is ratcheted is the
#       arrangement of any carrier, not just a key — the one line that is his and not Signal's root-key/chain ratchet the spec names below.
#       Gate: a packet captured at exchange n does not fit exchange n + 1.
#   AP3 the signature is the arrangement. depends_on: [AP1, AP2]. A packet verified by its arrangement without reading its content; the
#       carrier stays valid as itself (an mp3 still plays, a picture still opens). Gate: a real mp3 and a real picture carry a signed message
#       and still open in their own players; one point moved fails the check.
#   AP4 encrypted. depends_on: [AP3]. The content sealed where GATE-SEAL put it. DECIDED 2026-12-17 by the 3b, its own choice (his: "have
#       the 3b spec it" · "we have it make a choice. then it can learn from it mistakes at worst."): RIDE ON — the content is sealed with a
#       separate, standard, well-tested cipher, and the arrangement sits on top as an added layer; it does NOT replace the cipher. Reached by an
#       even-handed fork (A ride on / B replace, described equally, neither recommended) that forced one letter; the 3b
#       (huihui_ai/qwen2.5-coder-abliterate:3b) chose A and defended it (job job-1797505075806-50, through inference's drawbridge, no port). Its
#       words kept: "A. RIDE ON ... uses a separate, standard, well-tested cipher to seal the content ... The arrangement is an added layer that
#       sits on top of the cipher ... derived from a shared secret and the exchange history, proving identity and freshness."
#       How it was reached, honestly (the method matters, PC bias rule): a first ask was BIASED — the coder supplied two options with one already
#       recommended, so that answer is discounted, not the 3b deciding. An open ask with no options produced a DODGE ("encrypt both"), not a
#       choice. Forcing an even-handed fork produced the committed choice above. The lesson the 3b still needs, named for the rung (EMB2): it
#       twice called the cipher's job "integrity"; a cipher gives confidentiality (it hides the content), while integrity is the proof's job
#       (rt_crf_text's sha256, and the arrangement as signature). Its own gate was vague ("run a cipher test on the content"); the real gates
#       stand — GATE-SEAL-005 (the chain verifies without the key), and: strip the arrangement and the content under it is still the proven
#       cipher's ciphertext, decryptable only with the cipher's key, so the arrangement adds a layer and removes none.
#   AP5 at the drawbridge. depends_on: [AP3]. A crossing between two cores carries the packet; the drawbridge refuses one whose arrangement
#       does not fit the connection. Gate: two cores talk; a third replaying a captured packet is refused, in the ledger.
#   AP6 attacked. depends_on: [AP2, AP3, AP4, AP5]. Hostile verification before any claim: a captured packet replayed; the rules known and
#       the arrangement rebuilt; the content re-saved by another program; many packets of one pair compared for the pattern. Gate: each
#       attack written down with its result, failures kept.
#       Purpose, his (2026-12-17): "for free speach" — a hidden layer of traffic for people under censorship, speech that does not advertise
#       itself as something to block (idea c03f6c0b). So detectability is a property AP6 MEASURES and reports honestly, never a number to game:
#       a claim like "indistinguishable from an ordinary mp3" is believed only once it has survived a detector built to break it. The coder's
#       line, said once: the design is dual-use; this map serves authentication and censorship-resistant speech, and does not tune for
#       defeating a lawful defender.
#
# Impact, by his leverage equation as code (intelligence/equations.eg: Leverage = Tension × Weight × f(Slope), Tension = Weight^(k−1) ×
# (1 − confidence), k 2, f(slope) threshold 1; Novel = Leverage − (certainty + structure)). Inputs are the coder's (weight, confidence,
# slope, certainty, structure), his to correct; run 2026-12-17:
#   B any file is the carrier: an mp3 or a picture holds the signed message      34.00  novel 33.70  (5, 0.2, 1.3, 0.1, 0.2: slope past 1, inverted)
#   D his name on an original idea in cryptography (IP, credibility)            31.50  novel 31.00  (5, 0.3, 0.8, 0.2, 0.3)
#   A cores and systems talk sealed: drawbridge crossings carry the packet      15.36  novel 14.66  (4, 0.4, 0.6, 0.3, 0.4)
#   E the arrangement alone as the cipher, no proven cipher under it            11.34  novel 11.19  (3, 0.1, 1.6, 0.05, 0.1: inverted)
#   C the shape is the handshake: a connection proven by its structure           8.96  novel  8.06  (4, 0.6, 0.4, 0.4, 0.5)
# Read: the carrier (B) and his name on it (D) lead; both need AP6 first, since a claim in cryptography is worth only what survives attack.
# E scores low and is the riskiest reading: its slope is past the threshold. Order to build: AP1, AP2, AP3, then AP5 and AP4, AP6 on each.
# Known neighbours, named so the claim is honest: steganography hides a message in a carrier; Signal's ratchet rolls keys every message. What
# is his and not in either: the signature in the arrangement itself, rolled with the exchange, any content its carrier.

# ADDENDUM 2026-12-17 (b) — the GPU, the speaker and Ripple: EGX as a full replacement for Electron (spec only, nothing built)
# James Brooks, 2026-12-17: "egx. can we add gpu support. its laggy. like i want this a full replacement for electron. as optoimimzed as
# possiv" · "also the codec and audio engine for the canvas." The calls below are the coder's reading, his to correct.
#
# Measured first (Windows, today's builds; the numbers every phase is judged against):
#   EGX frame, CPU (egx.exe --shot --bench 20): seal 111 ms · chat 62 · showcase 47 · cos 25 · world 23. Every pixel drawn by Emerge code
#     into fb.eg's buffer, copied to the window by GDI SetDIBitsToDevice (rt_win.eg rt_b_surface_show); the window ticks every 250 ms
#     unless the program asks faster (surface_rate).
#   The canvas's bass (home/music/engine wobble-bass.eg render, one channel, one voice): 10 s of sound made in 1583 ms, 6.3 x real time.
#     Sounded through WINMM waveOut, 32 buffers of 256 frames, a 30 ms lead.
#   Ripple (media/ripple.eg) on that 10 s: encode 8270 ms (1.2 x real time), decode 1993 ms (5 x); 882044 -> 119239 bytes.
#   Program: scratch speed.eg, built by Nexus's emerge.exe. Not yet measured: how much of an EGX frame is layout (shown, flatten) and how
#   much is drawing; which stage of Ripple's encode takes the 8 s.
#
# The gap under all of it: the Windows runtime calls Windows only by name (win_call "DLL:Function", resolved into the import table). Every
# GPU door (Direct3D 11, Direct2D, OpenGL past 1.1, Vulkan) and WASAPI are COM or driver entry points: reached through an address the system
# hands back. Emerge cannot call an address today, so nothing GPU can be built above it until it can.
#
# Where the GPU helps and where it does not (said, so no phase promises what it cannot give):
#   Drawing: yes. Rounded rects, gradients, borders, shadows and glows are each a small program run per pixel, in parallel; text is glyphs
#     drawn once into a texture and reused. This is where the 23 to 111 ms goes.
#   Sound: no. A buffer is 256 frames, 5.8 ms; a round trip to the GPU costs about as much as the buffer. The engine goes faster on the CPU:
#     native float code, more channels per pass, and a speaker door woken by the card (WASAPI's event) instead of polled.
#   Ripple: in part. Choosing a predictor for each block tries many and keeps the best: independent work, parallel (CPU cores first, GPU
#     compute if that is not enough). The range coder is one bit after another: CPU only. Decode is already 5 x and stays CPU.
#
# Borrowed doors, named (his rule: never the default without saying): Direct3D 11 / DXGI and WASAPI are Windows' own doors, as user32 and
# gdi32 are today; Electron draws on Windows through Direct3D 11 (Chromium's ANGLE). The door is the OS's; what is drawn and how is Emerge's
# and EGX's. Under these words the program does not change (surface_*, speaker_*), so another OS answers with its own door later.
#
# Phases (deepest first; each measured against the numbers above; spec addendum per phase as it is built):
#   GP1 call an address. depends_on: []. rt_win.eg and codegen.eg: win_call_at(addr, a1..a12), the same calling convention as win_call.
#       Gate: an address from GetProcAddress("KERNEL32.dll", "GetTickCount64") called gives what win_call gives; emerge.exe still rebuilds
#       itself byte for byte (c3 = c4).
#   GP2 a COM call. depends_on: [GP1]. A method is the address at vtable + 8 x slot, called with the object first. Gate: D3D11CreateDevice
#       (hardware, then WARP software) gives a device; Release brings its count to 0.
#   GP3 the surface on the GPU. depends_on: [GP2]. surface_open makes a DXGI flip-model swap chain on its window; surface_show writes the
#       BGRX bytes into a texture and presents. GDI stays the fallback when no device opens. Gate: the pixels read back from the swap chain
#       equal fb.eg's, byte for byte; show time measured against SetDIBitsToDevice's.
#   GP4 paced by the display. depends_on: [GP3]. surface_next answers "frame" at each vertical blank (the swap chain's waitable object)
#       while the program has asked for frames, and nothing while still (the motion budget, SPEC §2.6). Gate: a gliding morph runs at the
#       monitor's rate with no frame missed in 10 s; a still window uses no CPU.
#   GP5 draw on the GPU. depends_on: [GP3]. A door that takes a list instead of pixels: gpu_draw(list), each item a rounded rect (corners,
#       gradient's two colours and direction, border, shadow or glow, opacity), an image, or a run of glyphs; one shader for every rect, the
#       shape by its distance field. Glyphs rasterised once by ttf.eg into an atlas texture. Gate: each EGX scene drawn by both paths; the
#       rounded/gradient/text pixels within 1 of 255 per channel of the CPU's; frame time per scene against the table above. CPU drawing stays
#       for --shot and the goldens (byte for byte, as today).
#   GP6 layout measured, then cut. depends_on: [GP5]. With drawing off the CPU, what is left is EGX's layout in Emerge; measured per scene,
#       then reused when nothing it reads changed. Gate: a still frame of seal under 4 ms of CPU; a typing frame of chat under 8 ms.
#   SP1 the speaker on WASAPI. depends_on: [GP2]. speaker_open, _room, _write, _close unchanged; under them a shared-mode WASAPI stream,
#       event-driven: the engine waits on the card's event, not on a 1 ms timer. Gate: the engine's own report (ran dry, longest between top-ups)
#       at 10 ms lead, 0 dry in 10 minutes of the bass held; the 30 ms lead's numbers beside it.
#   SP2 the engine faster. depends_on: []. pass_in measured by part (oscillators, filter, shaper, envelope); the slowest made native float
#       code in the compiler where it boxes today. Gate: two channels, eight voices at 4 x real time or better; every engine test's samples
#       unchanged, bit for bit (tests/timeline.eg TL-20).
#   RP1 Ripple's encode measured, then parallel. depends_on: []. Each stage timed; the predictor search split across processes by block
#       (proc_* doors, until Emerge has threads); GPU compute only if the CPU cores fall short. Gate: encode at 5 x real time or better; the
#       bytes identical to today's encoder on every corpus file (listen/corpus); decode unchanged.
#
# Electron, what "full replacement" further asks (named, not in these phases): one window's memory and start-up time measured against an
# Electron window of the same scene; several windows from one program; the clipboard, IME and text selection; accessibility for screen
# readers. Each its own addendum when reached.
# Order: GP1, GP2, GP3, GP4, GP5, GP6; SP1 after GP2; SP2 and RP1 stand alone and can go any time.
#
# ── (b), run through his framework (2026-12-17). His: "use my framework to build it. end-state: least amount of tokens, most leverage. beats
# ableton". Lenses read by the coder (lens.eg's door, 127.0.0.1:3749, no longer answers since inference moved: a gap, said); leverage run
# by intelligence/equations.eg (k 2, threshold 1), inputs the coder's, his to correct.
#   End state: a canvas that beats Ableton. Bedrock (first principles): sound on time, never a gap; a surface that answers at the display's
#     rate; instruments; files in and out. Ableton holds the first today (5 to 10 ms on WASAPI/ASIO; ours 30 ms on waveOut).
#   Negative space: Emerge has no MIDI input at all (no midiIn in the runtime); no plugin hosting; no second track mixed live.
#   Fractal / shadow: one shape repeats under the GPU, WASAPI, ASIO, MIDI and plugins: a door reached through an address. GP1 casts over all.
#   Inverse: lag is not a problem when nothing unchanged is drawn again and the engine is never starved; the engine is its own process
#     already (D3), so drawing cannot starve sound today.
#   Counterfactual / hostile: if seal's 111 ms is layout, not drawing, the GPU does not fix it. Measured before GP3 (M0: --bench split).
#   Contrast with Ableton (what it cannot do): a sound described in words becomes a patch on this machine; every take renders bit for bit
#     what was heard (TL-20); every edit a link in a hashed ledger; songs in Ripple, smaller than FLAC.
#   Leverage (run): H words become a patch 31.5 · V host VST3 (borrowed) 28 · GP1 call an address 19 · GPU drawing 13.6 · SP1 WASAPI
#     10.24 · SP2 engine 7.65 · M0 measure 7.56 · RP1 Ripple 2.4.
#   Read: H leads and is his ground (no other DAW owns it); V is borrowed, named, never the default. GP1 is the keystone joint: least code,
#     deterministic, and the GPU, WASAPI, MIDI and any plugin door stand on it. Build order: GP1 now; M0 before GP3; H beside them (the
#     mapping deterministic, the 3b only fills what the vocabulary lacks); RP1 last.
#   GP1 and GP2 BUILT 2026-12-17. codegen.eg: win_call_at(addr, a1 … a12), the address loaded into rax last and called (FF D0), the same
#   convention as win_call. rt_win.eg: gpu_open() and gpu_close() (builtins in codegen's table). d3d11.dll is not imported: every Emerge
#   program imports each DLL its runtime names (found: lev.exe imports ADVAPI32, DWMAPI, GDI32, KERNEL32, SHELL32, USER32, WINMM), so the door
#   is reached by LoadLibraryA, GetProcAddress and win_call_at, and only a program that opens the GPU loads Direct3D.
#   Proof: gp1.eg (scratch): gpu_open "hardware" in 269 ms; again "hardware" (kept); gpu_close count 0 (the context released, then the
#   device's last Release returns 0); again 0. The compiler a fixed point built from the repository's root: windows 0f40b1d9 (c2 = c3 = c4),
#   installed as bin/emerge.exe with its sha256 and lineage; pixel_copy.test 4/4; a program built by it runs as before (equations).
#   Not proven: the WARP fallback (this machine has a hardware device). Next: GP3 (a swap chain on the surface), M0 before GP5.
#   PREDICTIONS, registered 2026-12-17 before any result (his: "what is the prediction"). The coder's, each with its confidence; judged
#   against what is measured, misses kept.
#     M0  seal's 111 ms is about 70 % drawing (shadows, glows, gradients per pixel), 30 % layout (about 35 ms); chat about 60 % drawing;
#         world and cos mostly drawing. Confidence 0.5.
#     GP3 a swap chain in place of GDI saves 1 to 3 ms a frame, little else: the frame is made on the CPU before it is shown. Confidence 0.7.
#     GP4 the felt lag drops most here: frames at the monitor's rate while moving, none while still, a still window near 0 % CPU. 0.6.
#     GP5 drawing under 1 ms a frame on the GPU; the frame is then layout alone, so seal reaches about 28 fps, not 60. The GPU alone does
#         not beat the lag; GP6 (layout reused) does. Confidence 0.6.
#     SP1 shared-mode WASAPI holds a 10 ms lead with 0 dry. Matching Ableton's 3 to 5 ms needs WASAPI's low-latency shared periods
#         (IAudioClient3) or exclusive mode, a later step. Confidence 0.6.
#     SP2 boxed floats are most of the engine's cost; native float code makes it 3 to 5 x faster, so eight stereo voices run at about 1.5 to
#         2.5 x real time: SP2's gate (4 x) is missed on the first pass. Confidence 0.4.
#     RP1 the predictor search is about 80 % of Ripple's encode; split over 8 cores it reaches 5 to 6 x real time, bytes identical. 0.5.
#     Beats Ableton: not on latency or plugins this year; yes on a sound described in words, exported samples identical to those heard,
#         every edit in a hashed ledger, songs smaller than FLAC. Confidence 0.7.
#   THE CONSTRAINT (his: "what ois the constraint?", 2026-12-17). Bedrock: the sound's deadline, 256 frames = 5.8 ms a buffer, every buffer,
#   never missed (a dropped frame of the canvas is a stutter; a missed buffer is a click). Measured: one mono voice of the bass at 6.3 x real
#   time is about 0.9 ms a buffer, so eight stereo voices (16 x the work) are about 14.7 ms: 2.5 x over the deadline. Under it: the code
#   Emerge's compiler writes boxes every fractional number on the heap (rt.eg rt_fnum; rt.eg's own note: "a list keeps a box per fractional
#   number"), on one thread (the only CreateThread is the service's). The GPU is not the constraint; it lifts the canvas's, not this one.
#   Read: after GP1, the joint with most reach is native unboxed float arithmetic in the compiler (SP2 at its deepest layer): it moves the
#   engine, and the canvas's layout and Ripple as far as they compute in fractions (not yet measured how far).
# ADDENDUM 2026-12-19 (SP1 BUILDING), the speaker on WASAPI. James Brooks, 2026-12-19, of EGX's sound engine: "speed it up. use ripple. WASAPI or
# ASIO (D1, EN4). yeah we invented that also find it." FOUND: what we invented is EMG29a (Emergence spec/emergence.map.spec, 2026-12-10, his
# "virtual driver, a replacent ti asio4all"): our own user-mode ASIO driver, any DAW sees it as an ASIO device with the engine behind it, many
# programs at once, several devices as one. MAPPED, not built; it needs a DLL target in Emerge and the ASIO SDK's licence read. WASAPI needs
# neither: GP1 and GP2 (BUILT 2026-12-17) are the COM call it stands on. So SP1 now, EMG29a stays mapped with what it waits on.
# SP1 as built here (the coder's reading, his to correct): speaker_open, _room, _write, _close unchanged, so no program changes. Under them:
#   rt_win.eg opens the default render device by COM (ole32 by LoadLibraryA as the GPU door does, so no program imports it): CoInitializeEx,
#   CoCreateInstance(MMDeviceEnumerator), GetDefaultAudioEndpoint(render, console), Activate(IAudioClient), Initialize(shared,
#   AUTOCONVERTPCM | SRC_DEFAULT_QUALITY, a 20 ms buffer, the program's 16-bit PCM at its own rate: Windows converts to the mix), GetService
#   (IAudioRenderClient), Start. room = the buffer's frames - GetCurrentPadding; write = GetBuffer, copy, ReleaseBuffer. waveOut stays the
#   fallback: a card or a Windows that refuses any step opens as before. speaker_kind() says which ("wasapi" | "waveout").
#   Not in this slice: event-driven (the engine still waits 1 ms; it needs a wait word), exclusive mode, IAudioClient3's small periods.
# Gate: EGX tests/sound.eg as before; egx/sound/play.eg heard on WASAPI with its report (dry, longest between top-ups) at a 20 ms lead beside
# waveOut's at 60 ms; the compiler the same from itself (c2 = c3); then the same hunk in Nexus.
# SP1 BUILT (shared mode, polled) 2026-12-19: rt_win.eg wa_open/wa_room/wa_write/wa_close under the four words, speaker_kind() (codegen's
#   table); the 1 ms timer for WASAPI too (found: without it a 1 ms wait slept 15.6 ms and a 20 ms lead ran dry 76 times); a 40 ms buffer.
#   Carried (99 pieces), the compiler from itself: c3 = c4; installed in Emerge; the same rt_win.eg and codegen.eg in Nexus, carried, its own
#   n3 = n4, installed (Nexus's compiler still differs from Emerge's elsewhere, as before: README.eg e33).
#   MEASURED (EGX egx/sound/play.eg, 8 s, 8 nodes): on wasapi at a 20 ms lead 0 dry, longest between top-ups 13 ms; at 10 ms 799 dry.
#   waveOut at 60 ms: 0 dry, 25 ms. Checks: EGX tests/sound.eg 30/30 on both compilers, tests/edit.eg 30/30, audio/ kernels as before
#   (filter-svf 32/32, delay-line 16/16, lfo, osc-va, env-adsr exact). NOT YET: the waveOut fallback not forced and seen this time; the event
#   (SP1's gate is 10 ms); exclusive mode; the Linux binary (bin/emerge) not rebuilt.
# ADDENDUM 2026-12-19 (KD, OUR OWN DRIVER). James Brooks, 2026-12-19: "ASIO device. WASAPI. are not our own engine." · "cleardriver?" · "start
# with the audio driver like i said". CORRECTION to SP1 above: WASAPI is Windows' engine and ASIO is Steinberg's; neither is ours. SP1 stays only
# as the fallback door. What he invented is in Emergence spec/emergence.map.spec ADDENDUM 2026-12-10 (f), his: "we make the encoding, the file
# extension, and the audio engine, and the druve'" (the encoding is Ripple, the engine EGX egx/sound, the driver this). The map found how the
# baseline works: ASIO4ALL is a user-mode driver that talks to the card through Windows' kernel streaming (WDM-KS), under WASAPI's engine, not
# through it. So ours is the same road, written in Emerge, with our engine behind it: user mode, no kernel code, nothing to sign (D1 kept).
# ASIO is only a door at the edge, for other people's DAWs (EMG29a), never the driver. ("cleardriver": Clear Glass's page driver, not sound.)
# KD1 THE CARD FOUND: card_list() → the render filters kernel streaming offers (SetupDi on KSCATEGORY_RENDER), each a path; card_pins(path)
#     → how many kinds of pin the filter has (IOCTL_KS_PROPERTY, KSPROPERTY_PIN_CTYPES). Gate: his machine's cards listed, each answering.
# KD2 A PIN OPENED: the render pin that takes PCM found (pin data ranges, its dataflow), KsCreatePin with our format; its state RUN.
# KD3 SOUND THROUGH IT: the card's own buffer (WaveRT: KSPROPERTY_RTAUDIO_BUFFER mapped, its position read) or streamed headers
#     (IOCTL_KS_WRITE_STREAM) on older cards; under the same speaker words (speaker_kind "ours"), WASAPI then waveOut when it refuses.
# KD4 MEASURED against WASAPI and ASIO4ALL on his card: the lead held with 0 dry, the round trip.
# KD5 MANY PROGRAMS AT ONCE: a pin takes the card alone (ASIO4ALL's failing, his "a disappointment"), so the engine is the one mixer: other
#     programs reach it as devices (EMG29 B), and the card hears one stream.
# KD1 MEASURED 2026-12-19: card_list() (SetupDi, KSCATEGORY_RENDER) finds 5 render filters on his machine: Steam streaming speakers and microphone,
#   NVIDIA HDMI (ven_10de, wave09), Realtek (ven_10ec) secondary line out and S/PDIF. Each opens (read and write, overlapped). card_pins asks
#   KSPROPERTY_PIN_CTYPES and every filter answers 122 (STATUS_BUFFER_TOO_SMALL): the request's 24 bytes checked one by one (the set's GUID, id 0,
#   GET), the 32-byte KSP_PIN form too, by address and by the direct call: the same. OPEN, not guessed: why the filters refuse it.
#   card_list, card_pins, card_why in codegen's table; carried, k3 = k4, installed in Emerge; Nexus the same, n3 = n4. EGX sound 30/30, edit 30/30.
# ADDENDUM 2026-12-19 (KD REBUILT: THE AUDIO CORE). James Brooks, 2026-12-19: "yes all the way down to the bottom. use my framework rebuild it" ·
# "try to make it agnostic. we are making our own os at some pooint" · "make sure its adaptive. dynamic" · "maybe its a audio core?" · "yes
# slots into the slots".
# HIS FRAMEWORK (Nexus CLAUDE.md 2):
#   end state    sound reaches any card on any OS, ours included, from one audio core: the engine, the format (Ripple) and the driver are its parts;
#                what is above it (EGX's engine, Emergence, any app) says the same words everywhere; it adapts while it plays.
#   have         the default core and its slots (SL1: a slot is a folder a core names; filled by its files); Emerge's doors on Windows (speaker on
#                WASAPI and waveOut, card_list); EGX egx/sound (the graph); Ripple; the kernels (audio/).
#   gap          the driver is runtime words that name Windows; nothing is a core; nothing adapts (the lead is a number typed by hand).
#   before cause the speaker was made as a door of the runtime first (2026-12-11), before cores had slots (2026-12-16).
#   downstream   live.eg asks the core, not the speaker; Emergence's music engine the same; a new OS fills a slot and nothing above changes.
#   slope        the core laid from the default core with an OS slot each; Windows' slot first, holding the doors there are.
#   smallest     one word through one slot: Card.find answered by the Windows slot from card_list.
# LENSES: inverse (worse: every program names its OS: that is today's speaker_kind); negative space (no slot for our OS, no word for "the card
#   went away", no measure the lead is chosen from); tension (a kernel-streaming pin takes the card alone, so the core must be the one mixer: KD5).
# THE AUDIO CORE (emerge/core/audio, laid by core.exe new from emerge/core/default, nothing hand-copied):
#   SLOTS (SL1), the core's own: idea · spec · ui (the default's) · windows · linux · metal (our own OS: HD Audio's registers and its DMA ring,
#     no OS under it). Each OS slot answers the same words with that OS's doors; the core opens the slot of the OS it runs on; a slot left
#     empty is an OS not reached yet, said by the core's open_slots, never hidden.
#   WORDS (its components): Card.find (the cards, each with what it takes) · Card.open (one, at a rate, channels, a lead) · Card.give (frames)
#     · Card.where (how far the card has played) · Card.lost / Card.back (a card gone and returned: the stream moves and comes back, EMG31).
#   ADAPTIVE, DYNAMIC: the lead is not typed: the core keeps the measured gaps between top-ups and the times it ran dry, and moves the lead (up
#     at once on a dry, down slowly while it holds), within what the card allows; a card that changes rate or goes away is picked up, not crashed.
#   ORDER: A1 the core laid, its slots seen in its own table · A2 Card.find through windows/ (card_list) · A3 Card.open/give/where through
#     windows/ (kernel streaming when the pin answers; until then the speaker door as the fallback, said as such) · A4 the adaptive lead · A5 lost
#     and back · A6 EGX live.eg asks the core · A7 linux/ (ALSA) · A8 metal/ with our OS.
#   Proof: each word asked of the core by ask.eg, its answer and its ledger; the lead moving on its own under load, measured.
# A1 and A2 BUILT 2026-12-19: emerge/core/audio laid by core.exe new from emerge/core/default (uuid 2712122f-f0e4-4fc7-8020-a0a1e9034cac); its slots
#   idea, spec, ui, windows, linux, metal; windows/cards.eg (card_list, card_pins, card_why); Card/Card.eg (find). core.exe build: built. Asked
#   Card.find by ask.eg: found = 5, the five paths kept in the core's state; open_slots = idea, linux, metal, spec, ui (windows filled). The same
#   folder in Nexus, built there. FOUND: Emerge has no word that names the OS a program is made for, so Card names windows/ itself (said in
#   Card.eg); an "<os>" use, or the target choosing the slot, is the Emerge piece A7 stands on. NEXT: A3 Card.open/give/where (the pin's refusal
#   122 found first, else the speaker door as the slot's fallback), A4 the adaptive lead, A5 lost and back, A6 EGX live.eg asks the core.
# A3 MEASURED 2026-12-19 (his: "okay get it working end to end"). The 122 was the coder's: KSPROPERTY_PIN_CTYPES is 1, not 0 (0 is CINSTANCES).
#   With 1 every filter answers (Realtek and NVIDIA 2 pin kinds, Steam 4); pin 0 of each hdaudio filter takes sound (dataflow in, sink); each
#   says 1 possible instance, 0 in use. card_open (rt_win.eg, KD3: KsCreatePin by address, WaveRT looped interface, WAVEFORMATEXTENSIBLE,
#   KSPROPERTY_RTAUDIO_BUFFER, CONNECTION_STATE, AUDIO_POSITION; card_size, card_where, card_put, card_close) written. The request's shape is
#   proven: Steam's virtual pin is made by it and stops only at the WaveRT buffer (1170, it is no WaveRT pin). The real cards refuse the pin:
#   22 on 16-bit stereo (48 and 44.1 kHz), 87 on what they do not take; the plain streaming interface 1169 (no match: WaveRT only). PortAudio's
#   WDM-KS (pa_win_wdmks.c, PinInstantiate) reads 22 as "pin is occupied (by another application)": Windows' audio engine (audiodg) holds the
#   card's one WaveRT stream while that output is open in Windows, as ASIO4ALL meets it. NOT YET TRIED: the card opened with Windows' engine
#   let go (the Windows Audio service stopped, his say: it silences every program while stopped). The probe words (card_raw, the variants in
#   card_open) are in rt_win.eg's source and carried.eg, not installed: the installed compilers hold KD1 only.
# A3 TRIED WITH WINDOWS' ENGINE LET GO 2026-12-19 (his: "yes you can stop it"; his UAC yes): Windows Audio stopped, audiodg gone, the test run as
#   administrator: NVIDIA wave09, Realtek line out and S/PDIF each refuse the pin with 22 as before; Windows Audio started again by the same script
#   (running after). So 22 is not Windows' engine holding the card: the reading taken from PortAudio's comment does not hold here. Still open,
#   to read before trying again: PortAudio's whole WaveRT road word for word (its file was only read in part); the pin's own mediums
#   (KSPROPERTY_PIN_MEDIUMS) and data ranges (DATARANGES) in place of the standard medium and a format of ours; whether the vendor's own
#   service (Realtek's) or AudioEndpointBuilder holds the stream.
#
# ADDENDUM 2026-12-19 (GP3, GP4, GP5 BUILDING), the window and the drawing on the graphics card. James Brooks, 2026-12-19: "make the edit.zip and
# build it into egx.exe. also there is an audio driver, and we were working on graphics card support. its laggy as hell".
#   M0 MEASURED (EGX apps/play.eg --bench, its own parts): shapes 107 ms a frame (layout 0.8, painting 100.9) · seal 91 (0.5, 89.9) · chat 54
#     (0.2, 50.1) · showcase 36 (4.9, 24) · world 22 (0.5, 17.3) · cos 10 (2.1, 6.4). The prediction (70 % drawing, 0.5) was low: painting is 83 to 99 % on
#     five of the six, 64 % on cos. So the card lifts it, and GP6 (layout reused) is not the lever.
#   Words in rt_win.eg, knowing nothing of what is drawn (what an item is is the caller's shader's):
#     gpu_shade(text)                        the program the card runs, HLSL (vs, ps), made by Windows' d3dcompiler_47 → true, or why not
#     gpu_put(which, x, y, w, h, bytes, step) a rectangle into the card's picture sheet (which 0: 4 bytes a pixel) or mask sheet (1: one byte, every
#                                            step bytes of what is given)
#     gpu_draw(items, n, data, m, w, h)      n items of 24 words drawn in order, in one call, with m words beside them, into the window, shown at
#                                            the display's next beat → false when the card said no (the caller draws as before)
#     gpu_picture(items, n, data, m, w, h)   the same into a picture of its own, handed back as BGRX bytes (the gate's comparison)
#   GP4: after a frame is shown, surface_next answers "tick" at once while the rate asked is 16 ms or less; the display's beat is the pace.
#   Borrowed, named: HLSL is Direct3D's own language and d3dcompiler_47 is Windows'; an OS of ours answers these words its own way.
# BUILT (2026-12-19): GP3 gpu_shade and gpu_put, GP4 the tick after a shown frame, GP5 gpu_draw and gpu_picture, in rt_win.eg. MEASURED in
#   EmergentGraphics' shapes scene in its window: 58.8 frames a second, where the processor took 1,950 ms a frame. The compiler builds itself
#   identically with them, here and in Nexus. GP6 stays open. Where the card says no, the words answer false and the program draws as before.

# ADDENDUM 2026-12-21 (the audio core moves to Pillar, whole). James Brooks, 2026-12-21: "No split. I hate split. It should be pillar. That is
# literally what pillar is for". KD, KD REBUILT (A1 to A8) and the audio core laid at emerge/core/audio go on in Nexus pillar/spec/pillar.spec,
# ADDENDUM 2026-12-21 (all of sound is Pillar's), with the engine, its kernels and Ripple. A3 to A8 are built there, not here. Nothing here is removed.
