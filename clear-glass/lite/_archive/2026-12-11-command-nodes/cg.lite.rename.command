envelope: 1
uuid: nexus-export-command-cg.lite.rename
type: command
id: cg.lite.rename
context: clear-glass lite inference engine — its drawbridge (CRF-CIE-EG): this node is the registry entry and the contract; the engine serves only what a node here declares and emits only the events it lists
intent: James, 2026-12-11: ".command nodes... with events" · asked which reading: "drawbridge is the crf-cie-eg of the relevant system", in the current node envelope
summary: Rename an account
system: clear-glass
tags:
  - clear-glass
  - lite
  - command
source: clear-glass/lite/infer/engine.js
payload:
  method: POST
  path: /rename
  params:
    - m
    - l
  returns: ok
  description: Rename an account
  grammar:
    - rename web:<id> <label>
  emits:
    - rename.done
