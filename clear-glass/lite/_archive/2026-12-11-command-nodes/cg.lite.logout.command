envelope: 1
uuid: nexus-export-command-cg.lite.logout
type: command
id: cg.lite.logout
context: clear-glass lite inference engine — its drawbridge (CRF-CIE-EG): this node is the registry entry and the contract; the engine serves only what a node here declares and emits only the events it lists
intent: James, 2026-12-11: ".command nodes... with events" · asked which reading: "drawbridge is the crf-cie-eg of the relevant system", in the current node envelope
summary: Sign an account out: its partition cleared, the account removed
system: clear-glass
tags:
  - clear-glass
  - lite
  - command
source: clear-glass/lite/infer/engine.js
payload:
  method: POST
  path: /logout
  params:
    - m
  returns: ok
  description: Sign an account out: its partition cleared, the account removed
  grammar:
    - logout web:<id>
  emits:
    - logout.done
