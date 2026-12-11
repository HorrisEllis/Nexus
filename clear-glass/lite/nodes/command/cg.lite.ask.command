envelope: 1
uuid: nexus-export-command-cg.lite.ask
type: command
id: cg.lite.ask
context: clear-glass lite inference engine — its drawbridge (CRF-CIE-EG): this node is the registry entry and the contract; the engine serves only what a node here declares and emits only the events it lists
intent: James, 2026-12-11: ".command nodes... with events" · asked which reading: "drawbridge is the crf-cie-eg of the relevant system", in the current node envelope
summary: Ask a signed-in account through its own window; one ask at a time per account
system: clear-glass
tags:
  - clear-glass
  - lite
  - command
source: clear-glass/lite/infer/engine.js
payload:
  method: POST
  path: /ask
  params:
    - m
  body: the prompt
  returns: the reply
  description: Ask a signed-in account through its own window; one ask at a time per account
  grammar:
    - ask web:<id> <prompt>
  emits:
    - ask.queued
    - ask.typed
    - ask.sent
    - ask.reply
    - ask.done
    - ask.failed
    - anchor.learned
    - anchor.picked
