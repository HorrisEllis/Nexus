envelope: 1
uuid: nexus-export-command-cg.lite.serve
type: command
id: cg.lite.serve
context: clear-glass lite inference engine — its drawbridge (CRF-CIE-EG): this node is the registry entry and the contract; the engine serves only what a node here declares and emits only the events it lists
intent: James, 2026-12-11: ".command nodes... with events" · asked which reading: "drawbridge is the crf-cie-eg of the relevant system", in the current node envelope
summary: Start Clear Glass Lite in the background (no window) with its engine
system: clear-glass
tags:
  - clear-glass
  - lite
  - command
source: clear-glass/lite/infer/engine.js
payload:
  method: CLI
  path: serve
  returns: ok
  description: Start Clear Glass Lite in the background (no window) with its engine
  grammar:
    - serve
  emits:
    - engine.started
