# 0.60.713 — 2026-12-04 — RAID owns its data; a box adapts by the field (AD11)
James, 2026-12-04: "yes each system is in charge of it's own data. is the drawbridge for those systems built?" · "i want each system to have an
adaptive exe from emerge with the drawbridge, hooked into the cie-e, maybe upgrade to crf-cie-eg" · "yes that makes this completely adaptive
and fluid. simple to build"

### RAID's data moved out of Cortex (cos-spine CS11 step d)
- `cortex/data/raid/*` (routing.json, routing.ledger.jsonl, addresses.node, inputs/), `cortex/data/contracts/v2` and `data/raid/{input,output,ledger}`
  → `raid/data/`. Never committed (`raid/data/` in .gitignore).
- Repointed: raid/reasoning routing.js, contract-v2-door.js, contract-intake.js (input, output, the CFR ledger), cortex/boot.js (4 lines),
  scripts/mco5-one-real-job.js. RAID routing 4/4, RAID input 8/8, contract door 4/4.
- Cortex and RAID's process read the new place after they restart; until then a write lands in the old folder.

### AD11: a box adapts by the field (emerge/kinds/core/adapt.eg)
- A box declares `variants` per regime (stable, resonant, turbulent, chaotic). The field is read from its own ledger by CIE-EG's observer,
  with the tunables in lang/core/primitives.eg. The variant for the regime read is laid over a copy of the box. A key naming a layer
  (`process: { restart_min_ms: 10000 }`) reaches into that layer.
- Adapting is a ledger entry (`adapted`) naming the reading. No variants, an empty ledger, or no variant for the regime: its own fields, said.
- The service kind adapts at its start from its own ledger.
- tests/adapt.eg 8/8 (a steady ledger keeps its fields; a run of refusals reads chaotic and takes that variant; the ledger still verifies).
  service 14/14, pulse 5/5, emerge-adaptive 43/44: the one failure, ADN-S4, was already there; the scene kind's message gained "source" in
  0.60.703 and the test's pattern was not updated.

### Found and fixed: every ledger the ledger kind wrote failed its own verification
- lang/cie/ledger_file.eg started a new ledger at seq 0; CIE-EG 4.2 starts at 1 and verify() refuses 0. Fixed, embedded again, emerge.exe
  rebuilt to its fixed point (stages 1, 2, 3 byte-identical); the Linux binary too. Ledgers already on disk that start at 0 (test and
  stand-in data) stay unverifiable.

### The drawbridge, asked
- Built as JS (registry-components.js) in architect, clear-glass, cortex, diagnostic, guardian, intelligence, loom, versionium, and inside RAID
  (raid/idearium) and inference (copilot, ollama); orchestrator has a draft. Inference's own is Emerge (inference.eg, a CIE-EG component).
  Emerge's own door is built in Emerge (CIE10a).
- Not built: the drawbridge as a layer of each system's Emerge exe (the expansion recorded in emerge.adaptive.spec, ADDENDUM 2026-12-04 later).

### Not yet
- adapt.eg is not in handler.eg: open.eg loads that and runs in the interpreter, which has no append_bytes (new JS needs his word).
- Variants by one reading (friction over, coherence under); the other kinds.
