# 0.60.683 — 2026-12-04 — COS starts only what the pipeline needs: Guardian and Clear Glass on demand
James: "Guardian is only needed when providers are which needs clearglass. So neither are needed for the pipeline. Okay. Only the model running
should be loaded. That's why the pipeline needs to understand what's needed from the systems. Or raid does. Like I said. A dag. Which is system
wide." · asked "Do I start with step 1?": "Yes". His decision of 2026-10-23, restated: "you start with just cos. Then open systems as needed." (CS4)

### Why
COS was not crashing: it froze and the service killed it after 10 unanswered health checks. From COS's own records since 11-30: 1,575 freezes,
745 minutes frozen, the longest 293 s; blocking calls explain 2%; in 76 of 97 freezes over 30 s another process froze too; free memory was under
20% before every one. The hour after a start freezes most (11.2 min an hour), because every start loaded every system.

### Changed
- guardian/compartment.json: onDemand true (with onDemandWhy). Not started at boot; opened through COS (the automation resolver starts a system a
  pipeline step names; POST /api/cos/systems/guardian/touch).
- clear-glass/compartment.json: onDemand true (with onDemandWhy).
- Copilot unchanged: always on, his 2026-11-17 decision (stopped, the builds climbed to paid browser agents).

### Tested
- lib/system-registry kernels(): guardian and clear-glass read onDemand true; cortex, orchestrator, diagnostic, idearium, copilot, emerge at boot.
- test-system-registry 9/9, test-boot-phases 8/8, test-autopilot-boot-gates 9/9.
- test-cos-supervisor 10/12: SV-03 and SV-06 fail on made-up systems in a temp folder (no real declaration is read), the same on each run; not
  caused by this change, not yet looked into.

### Not verified
- COS has not been started with this change (it is stopped; starting it is his, in the Services app).

### Open Loops
1. Guardian reaches Clear Glass directly (:7704), not through COS: when Guardian is opened, Clear Glass may not be. Guardian should ask COS.
2. Callers that reach Guardian by its port, not through COS, find it down until something opens it.
3. CS4's next slices: each DAG node names the systems and model it needs (Idearium: economy, tokenizer, ladder); RAID opens them before the gate.
