# emerge/emerge/spec/spec-kind.spec — the spec kind's modules, the spec compiler rebuilt in Emerge (docs/2026-12-04-spec-compiler-in-emerge-phasemap.spec).
# Author: James Brooks (the idea, the calls). The code is the coder's.
# James Brooks, 2026-12-06: "rebuild the spec compiler from emerge primitives. fields, kinds, like using the primitives create a field, like using
# the genasis spec as the structure and everything else filles in, builds on from that. like can you make the genesis spec into all the components
# without anything added. like a hollow shell awaiting a core kind? like everything waits for the idea and slots into the empty core."

spec:
  id: spec:emerge:spec-kind
  type: module
  system: emerge
  map: docs/2026-12-04-spec-compiler-in-emerge-phasemap.spec

modules:
  MOD-SPEC-TEMPLATE:
    id: module:emerge:spec-template
    path: emerge/kinds/spec/template.eg
    phase: SE1_a_spec_is_an_emerge_file
    state: built 0.60.754
    test: emerge/kinds/spec/tests/template.eg (3 passed)
    output: emerge/kinds/spec/genesis.shell.eg (the shell laid out from genesis 1.5.0)
    exports:
      - "read(text) → { version, spine, roots, binds, axioms: [{ name, says, domain }], domains: [{ name, terms: [{ name, means }] }], files: [{ name, uuid, intent, summary, source, depends }], schemas: [{ name, axiom_id, checks, fails }] }"
      - "hollow(g, from) → { kind: genesis-shell, from, version, core: { kind: null, idea: null }, laws, roots, domains, components, baselines } every slot holds null"
      - "slot(shell, kind, idea) → the shell, its core filled; nothing else"
      - "ready_of(shell) → [path] empty components whose depends are all filled; [] while the core is empty"
      - "fill(shell, path, holds) → { ok, shell } | { ok: false, why }"
      - "open_of(shell) → { core, roots, components, terms, baselines } what is still empty"
      - "write(path, shell) → the shell as one field file (core/box.eg through convert/box-value.eg); never JSON or YAML"
    gate_pipeline:
      - "read is deterministic: genesis's lines only, no model; a catalog entry's fields kept as written (lists as lists)"
      - "hollow adds nothing: each slot carries genesis's own words for what it is for and holds null"
      - "fill refuses before the core is filled, and refuses a component that waits on one not filled"
    behavioral_contracts:
      - "genesis 1.5.0 reads as 14 roots, 33 laws, 17 domains with 109 terms, 71 components, 6 baselines"
      - "with an idea slotted in, the components that depend on nothing are ready (33 of 71); filling one opens those that waited on it"
      - "the written shell reads back equal to a fresh one (box-value differ gives \"\")"
    error_paths:
      - "fill before the core: { ok: false, why: the core is empty … }"
      - "fill of a component not ready: { ok: false, why: <path> is not ready … }"
    open:
      - "what fills a component (the person, Pillar's reuse, or a build agent behind its gate) is SE4/SE5/SE10's, not this module's"
      - "his \"remake field in emerge\" with the ERAVOS canvas attached: which field is meant is asked, not guessed"
