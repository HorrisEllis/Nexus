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
  MOD-SPEC-GENESIS:
    id: module:emerge:spec-genesis
    path: emerge/kinds/spec/genesis.eg
    phase: SE1_a_spec_is_an_emerge_file, SE6_the_dag_and_prerequisites
    state: built 0.60.755 (0.60.754's template.eg renamed and corrected; its hollow copy of genesis removed)
    test: emerge/kinds/spec/tests/genesis.eg (3 passed)
    his: "we have a genesis template. i didnt ask for a new one." · "not every component gets copies only onces needed for the idea." · "dag from every layer from the relationship from each component"
    exports:
      - "read(text) → { version, spine, roots, binds, axioms: [{ name, says, domain }], domains: [{ name, terms }], files: [{ name, uuid, intent, summary, source, depends }], schemas }"
      - "needed(g, picks) → { components: [{ path, id, intent, summary, depends }], added, unknown } the picks and everything they depend on, in genesis's order"
      - "layers(components) → [[path]] layer 0 depends on nothing inside the idea; each next layer only on layers before it; a cycle is said"
      - "edges(components) → [{ from, to }]"
      - "map_idea(g, idea, picks) → { idea, from, components, layers, edges, added, unknown }"
    gate_pipeline:
      - "genesis is read, never copied: the template stays raid/pipeline/idearium/spec-engine/templates/genesis.spec"
      - "only the picked components and their depends closure are taken; a pick genesis does not have is returned as unknown, never invented"
    behavioral_contracts:
      - "config.js alone takes 2 components in 2 layers (it and what it depends on)"
      - "server.js takes 20 of 71 components in 5 layers, 25 edges"
    error_paths:
      - "a pick not in genesis: listed in unknown; nothing taken for it"
    open:
      - "which components an idea needs is the idea's choice (the workshop, or a build agent behind its gate: SE4, SE10); never guessed here"
      - "his: the specs rebuilt as .eg (\"we need to rebuild the specs i feel like. each use a eg\"), a system kind with a core and a module core (\"maybe\"), the field workshop dynamic toward the compiler"