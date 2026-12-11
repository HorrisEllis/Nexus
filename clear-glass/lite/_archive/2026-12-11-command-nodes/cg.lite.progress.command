envelope: 1
uuid: nexus-export-command-cg.lite.progress
type: command
id: cg.lite.progress
context: clear-glass lite inference engine — its drawbridge (CRF-CIE-EG): this node is the registry entry and the contract; the engine serves only what a node here declares and emits only the events it lists
intent: James, 2026-12-11: ".command nodes... with events" · asked which reading: "drawbridge is the crf-cie-eg of the relevant system", in the current node envelope
summary: How far the running ask is (the model server reads it to tell a stall)
system: clear-glass
tags:
  - clear-glass
  - lite
  - command
source: clear-glass/lite/infer/engine.js
payload:
  method: GET
  path: /progress
  params:
    - m
  returns: the reply characters so far
  description: How far the running ask is (the model server reads it to tell a stall)
  grammar:
    - progress web:<id>
  emits: []
