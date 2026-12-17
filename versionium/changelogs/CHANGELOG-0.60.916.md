# CHANGELOG 0.60.916 — specs written in blocks are read, and a core's database can be read while it runs

James Brooks, 2026-12-17: "any type of file. any framework." · "free from ai." · "fix the database in the core." · "core types. which are kinds."

- `emerge/kinds/spec/blocks.eg`: the second shape a spec is written in (identity, ports, params, modes, assembles, packs, behaviour, rules, acceptance). Of 317 such specs 157 now give settings to build; before, 2 of 575 gave anything (SE17). No model.
- A setting keeps its range or its choices as a rule, starts where the spec says (`def 9`), and has one event that sets it. "TO WRITE" is a gap.
- Received from Emerge 56e7411: a running core writes its tables once it has been quiet for two seconds; a table, kinds, says what a core can be and which cores are it.
- RAID, inference and COS take the new core the next time each is built.
