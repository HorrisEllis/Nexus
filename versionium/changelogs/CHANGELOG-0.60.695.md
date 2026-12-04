# 0.60.695 — 2026-12-04 — the service manager in Emerge (CA9 b, first slice)
James: "continue to ca9 b" · earlier the same day: "We need to rebuild nssm in emerge and from the bottom up. I want to design this. This is the
kind of thing I want to be able to open in architect and look at the layers. And edit the pieces using emerge." · "can we do that? then the
service manager, then the service."

### Built (docs/2026-11-02-cos-the-application-phasemap.spec, CA9 b; its layers are CA_D11)
- **emerge/kinds/service.eg**: the service kind. A service box holds its layers as boxes. Its handler is the service itself: under Windows its
  exe is the one Windows starts (only that process can answer Windows, found at AD12).
- **The layer kinds,** each one file (AD14), read by the service's handler:
  - emerge/kinds/process.eg: run;
  - probe.eg: health;
  - log.eg: logs;
  - job.eg: children;
  - sequence.eg: stop.

  The map named them service.kind.eg … kinds.eg. Since 0.60.690 a kind is plain <kind>.eg and there is no central kinds.eg.
- **cos-svc.cs 0.60.685's rules, carried over:**
  - restarts spaced 2 s, doubling to 30 s, back to 2 s after 60 s up;
  - health asked after a grace, with a number of fails in a row before a restart;
  - slow is not dead: a port that accepts but has not answered yet is left alone;
  - stop asks first (an HTTP POST with its body), waits, then ends the process tree;
  - the program's output and errors held in its log, rotated between runs;
  - every act one JSON line in the acts file (service-host.jsonl), and said on stderr.
- **The verbs:**
  - --do run: a console, the default; a stop file ends it;
  - serve: only as Windows starts it;
  - install: copies the handler's exe and an absolute copy of the settings to data/emerge/services/, then sc create with start auto and
    restart-on-failure;
  - remove;
  - status.
- **The opener passes its handlers their own exe (--exe) and any flags beyond its own** (--do …). handler.eg gains flag(o, name).
- **Emerge expanded where the service manager needed it (Windows target, rt_win.eg):**
  - proc_start_io(cmd, args, dir, log): a child in its own folder, its output and errors appended to a log;
  - proc_pid(id);
  - remove_path and move_path: DeleteFileA, RemoveDirectoryA, MoveFileExA. They were refused before ("system call 87 is not in the Windows
    runtime yet").

  emerge.exe was rebuilt. Stage 2 = stage 3.

### Tested
- test-emerge-service 12/12. A stand-in program (Emerge, native) runs under the service kind:
  - when it dies, it is restarted, waiting 200, 400, 800, then 800 ms;
  - each start carries its rate per minute;
  - its log is rotated;
  - when healthy, it is never restarted, and a stop asks it with {"by":"service"} and it stops on its own;
  - when slow, it is left alone; asked to stop, it does not, so its tree is ended, and its own child is gone too;
  - when deaf, two refusals in a row end and restart it;
  - serve from a console is refused, status shows the last acts, and an unknown verb is refused.
- test-native-windows-proc 5/5, test-native-regions 5/5, test-emerge-adaptive 40/40.

### Not yet, and said
- **A real install is his,** because it needs administrator rights: double-click data/emerge/ca9b/Prove CA9 b - double-click me.cmd. It
  installs, starts and kills the stand-in (to see the restart), then stops and removes it, and writes result.txt.
- **Restarts are spaced by cos-svc's rule, not yet by the field** (AD11 is not built). Each start carries its starts in the last minute for
  the field to read.
- **Children end by taskkill /T, not yet a Windows job object.**
- **A stop at shutdown waits wait_s,** because Windows does not yet say whether it is a stop or a shutdown.
- **The acts are the ledger A_D11 asks every exe to carry,** in the form of a JSON-lines file until that ledger is built.
- **A refused port takes Windows about 2 s to report.** A "down" probe is therefore slow, by Windows' doing.

### Open Loops
1. His install proof (the .cmd above).
2. CA9 c: COS's new service as one box file on this manager.
3. AD11: restarts spaced by the field. A_D11: a ledger in every exe. A job object for children.
