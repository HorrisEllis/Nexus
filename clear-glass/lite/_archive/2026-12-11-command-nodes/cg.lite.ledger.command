envelope: 1
uuid: nexus-export-command-cg.lite.ledger
type: command
id: cg.lite.ledger
context: clear-glass lite inference engine — its drawbridge (CRF-CIE-EG): this node is the registry entry and the contract; the engine serves only what a node here declares and emits only the events it lists
intent: James, 2026-12-11: ".command nodes... with events" · asked which reading: "drawbridge is the crf-cie-eg of the relevant system", in the current node envelope
summary: The engine's event ledger after a sequence number
system: clear-glass
tags:
  - clear-glass
  - lite
  - command
source: clear-glass/lite/infer/engine.js
payload:
  method: GET
  path: /ledger
  params:
    - since
  returns: one line each: <seq> <ms> <event> <model> <detail>
  description: The engine's event ledger after a sequence number
  grammar:
    - ledger [since]
  emits: []
