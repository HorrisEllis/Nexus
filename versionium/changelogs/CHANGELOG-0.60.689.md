# 0.60.689 — 2026-12-04 — kinds are modular and disposable: one file each, a schema they are checked against, a template; delete one and nothing breaks
James: "i want kinds to modular and disposable. thats optimimal for every layer. like the core and the components. just like eravos canvas" ·
"just the core is the foundation. its the component that holds up the rest. basically eravos has a canvas application that expands when drag tools
into it using a dag." · "like i want each component isolated from its core. like kinds in emerge can be added or removed. schemas and templates for
adding new ones. like schemas would be the deterministic aspects that everything builds from." · "resusable deterministic schemas, components,
primitives in emerge, specs, macros." · "like if we delete a kind i dont want emerge to break or anything. thats what hard coded has to earn its
place. like deterministic is thre hardcoded. thats what ther constraint field also is"

### Found
- A kind lived in two places: a box in the central kinds.eg and a handler file. Deleting one without the other broke the opener.
- A file holding a box of a deleted kind could not be read at all (its body was read as fields).

### Built (AD14, emerge/emerge/spec/emerge.adaptive.spec)
- The core: box.eg, handler.eg, open.eg, and emerge/kinds/kind.schema.eg (what every kind declares: body, runs, does; a handler as a code box).
- Each kind one file: program, test, atlas, section, systems, system, ledger (.kind.eg). Found by listing the folder; nothing names them centrally.
- emerge/kinds/kind.template.eg: a new kind starts here.
- emerge/kinds/kinds.eg: only the settings.
- A deleted kind: its boxes kept verbatim (read as node, never run); opening one refused, naming the kind files there are. A kind file breaking the
  schema skipped and said. No schema: refused, nothing guessed. node is the core's own: deleting kinds never takes reading away.
- Emerge: `use` of an absolute Windows path (D:/...) is kept, not joined to the source's folder (emerge.eg resolve_path); emerge.exe rebuilt,
  stage 2 = stage 3.

### Tested
- test-emerge-adaptive 32/32 (3 skipped as before): ADK-01 a kind from the template; ADK-02 a kind without a handler; ADD-01 program.kind.eg deleted;
  ADD-02 a kind breaking the schema; ADD-03 no schema; ADA-01..04 the atlas through the new kinds. README.md rendered the same as 0.60.688.

### Open Loops
1. The same for every layer (his "thats optimimal for every layer"): Pillar's components and primitives, specs, macros, each a disposable file
   against its schema.
