envelope: 1
uuid: nexus-export-command-cg.lite.login
type: command
id: cg.lite.login
context: clear-glass lite inference engine — its drawbridge (CRF-CIE-EG): this node is the registry entry and the contract; the engine serves only what a node here declares and emits only the events it lists
intent: James, 2026-12-11: ".command nodes... with events" · asked which reading: "drawbridge is the crf-cie-eg of the relevant system", in the current node envelope
summary: Open the sign-in window: a new account, or that one
system: clear-glass
tags:
  - clear-glass
  - lite
  - command
source: clear-glass/lite/infer/engine.js
payload:
  method: POST
  path: /login
  params:
    - p
    - a
  returns: web:<id>
  description: Open the sign-in window: a new account, or that one
  grammar:
    - login <provider>
  emits:
    - login.opened
