# 0.60.700 — 2026-12-04 — COS's service, rebuilt on the Emerge service manager (CA9 c)
James, 2026-12-04, asked whether the next piece is the pulse layer or the service: "yes the service. thats what runs the system." · then: "no  it
needs to be COS not nexus cos." · "i told you rebuild. like it needs to be removed and replaced". Earlier, 2026-12-03: "the service should be
called cos not nexus cos. its own cos, and what connects through cos."

### Added
- `cos/app/service-host/cos.service.eg`: COS's service as one box file, named COS (display name COS). It is run by Emerge's service kind and has
  three layers:
  - run (process): node and Nexus's autopilot, `--status-port=7799`, with COS_SERVICE=1 and AUTOPILOT_STATUS_PORT=7799. Restarts start at
    2 s and double up to 30 s, back to 2 s after 60 s up. Its output is set aside past 10 MB.
  - record (ledger): `cos/data/service/COS.ledger`, in COS's own data.
  - stop (unwind_sequence): COS is asked to shut down (POST /api/cos/shutdown {"by":"service"}) and given 60 s. Only then is what is left
    ended.
  These are cos-svc.exe's settings (`data/cos-service/service.json`), carried over.
- `cos/app/service-host/Switch to COS - double-click me.cmd`: his, run as administrator.
  - It stops NexusCOS (which asks COS to shut down) and removes it.
  - It installs COS through the service kind's own install, starts it, and writes every answer to `cos/data/service/switch-result.txt`.
- `cos/app/service-host/Switch back to NexusCOS - double-click me.cmd`: the way back. It removes COS and installs NexusCOS again from
  cos-svc.exe and its unchanged config.
- Emerge, native (Windows): `env_set(name, value)`. Every child started after it inherits the setting. It uses SetEnvironmentVariableA in
  `rt_win.eg` and `codegen.eg`. On Linux it is refused by name.
- `emerge/kinds/process.eg`: the process kind carries `env`, a list of "NAME=value" set before each start.
- emerge.exe was rebuilt: s2 = s3, sha 0ad10088…. The 0.60.699 exe is kept in the coder's scratch.

### Verified
- `emerge/kinds/tests/service.eg`: 10 passed, 0 failed, twice. The new SV-10 shows env reaching the program it starts: "seen COS_SERVICE=1
  PORT=7799".
- `emerge/emerge/lang/native/tests/packet.eg`: 11/11.
- `emerge.exe cos/app/service-host/cos.service.eg --do status` opens and builds the box file. It says COS is not installed yet and that its
  ledger is empty.

### Failed runs (kept as data)
- The first service test run gave 9/10. SV-01 saw three restarts in its 5 s instead of four, because the changed process kind's handler was
  rebuilt inside that window. It passed 10/10 on both runs after.

### Not proven (said)
- COS under the new service has not run yet. NexusCOS is running on his machine, so a second COS in a console would take its ports; the switch
  is his.
- The rework's serve path under Windows (CA9 b's proof, `emerge/data/ca9b/Prove CA9 b - double-click me.cmd`) has not been run either.
- cos-svc.exe, cos-svc.cs and cos/app/service.js (the COS app's switch, JavaScript) stay on disk, unchanged. The way back uses them, and the
  app's switch still names cos-svc. Changing service.js is JavaScript: it waits for his word.

### Open Loops
1. His: double-click "Switch to COS - double-click me.cmd", approve the Windows prompt, then check Services: COS, Running. Paste
   switch-result.txt.
2. PR4 slice b: the pulse layer (his name, 2026-12-04) in the service manager.
3. boot_sequence.
4. Versionium is down: this release has not been recorded into it.
