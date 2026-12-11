envelope: 1
uuid: nexus-export-command-cg.lite.health
type: command
id: cg.lite.health
context: clear-glass lite inference engine — its drawbridge (CRF-CIE-EG): this node is the registry entry and the contract; the engine serves only what a node here declares and emits only the events it lists
intent: James, 2026-12-11: ".command nodes... with events" · asked which reading: "drawbridge is the crf-cie-eg of the relevant system", in the current node envelope
summary: Is the engine up
system: clear-glass
tags:
  - clear-glass
  - lite
  - command
source: clear-glass/lite/infer/engine.js
payload:
  method: GET
  path: /health
  returns: ok
  description: Is the engine up
  grammar:
    - health
  emits: []
