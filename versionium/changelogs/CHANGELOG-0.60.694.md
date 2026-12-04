# 0.60.694 — 2026-12-04 — native Emerge answers Windows' Service Control Manager (AD12, first slice)
James: "We need to rebuild nssm in emerge and from the bottom up. I want to design this." · "can we do that? then the service manager, then the
service. i want it adaptive." · "we need to continue towards todays goal."

### Built (AD12 slice a, emerge/emerge/spec/emerge.adaptive.spec)
- Four builtins on the Windows target (rt_win.eg): service_start(name) → true when Windows started the program as that service (reported
  running), false when it did not (run from a console); service_stopping() → whether Windows asked it to stop; service_wait(ms) → waits for
  that ask; service_stopped(code) → reports stopped, with the program's exit code.
- Windows calls a service on threads of its own, and Emerge's runtime has one thread. So Windows' side is raw code the code generator writes
  (codegen.eg win_svc_thunks): the dispatcher's thread (StartServiceCtrlDispatcherA), the service's entry (registers the control handler,
  reports running, raises the start event) and the control handler (on Stop or shutdown: reports stopping, raises the stop event). It touches
  only the service's own page, never the runtime's heap; the program stays on its own thread and waits on the two events.
- emerge.exe rebuilt: stage 2 = stage 3. rt_win_text.eg re-embedded.

### Mapped (a branch, his: "this is why i wanted branching in the pipeline for that kind of thing")
- ES1–ES6 in docs/2026-11-06-cie-eg-build-phasemap.spec: Emerge's own specs (identity, context, intent as .eg boxes), the compiler's
  deterministic tiers in Emerge, the gap field and invariants as primitives, a chunk per primitive, one workshop shape, the JavaScript retired.
  His order puts them third.

### Tested
- test-native-windows-proc 5/5: NWP-05 new, run from a console Windows refuses the dispatcher and service_start says false at once.
- test-native-regions 5/5, test-emerge-adaptive 40/40.

### Not yet proven
- A real start and stop by Windows: it needs a service installed, which is an administrator's act (his). The service entry and the control
  handler are written but have not been run by Windows yet.

### Open Loops
1. Prove the start and stop with a real install (his, as administrator).
2. CA9 b: the service manager in Emerge, using these builtins and proc_start.

### Proven the same day (07:36), by Windows itself
His: "Prove it now". He ran the one-click test as administrator. Windows' answers, from data/emerge/svc-test/result.txt:
- install: CreateService SUCCESS; start: START_PENDING, then RUNNING (STOPPABLE, ACCEPTS_SHUTDOWN), exit code 0.
- stop: STOP_PENDING, then STOPPED, exit code 0; remove: DeleteService SUCCESS. The service no longer exists.
- The Emerge program's own log: "service_start: true" · "stop asked by Windows after about 2 s" · "service_stopped: true" · "program ends".
So the service entry, the control handler and the dispatcher's thread all ran as Windows' code calling native Emerge, and none of it touched
the runtime's heap. AD12's proof holds: started, reported running, stopped from outside, reported stopped.
