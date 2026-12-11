envelope: 1
uuid: nexus-export-command-cg.lite.models
type: command
id: cg.lite.models
context: clear-glass lite inference engine — its drawbridge (CRF-CIE-EG): this node is the registry entry and the contract; the engine serves only what a node here declares and emits only the events it lists
intent: James, 2026-12-11: ".command nodes... with events" · asked which reading: "drawbridge is the crf-cie-eg of the relevant system", in the current node envelope
summary: The signed-in accounts, each a model
system: clear-glass
tags:
  - clear-glass
  - lite
  - command
source: clear-glass/lite/infer/engine.js
payload:
  method: GET
  path: /models
  returns: one line each: web:<id> <provider> <label>
  description: The signed-in accounts, each a model
  grammar:
    - models
  emits: []
