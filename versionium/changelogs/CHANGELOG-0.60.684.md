# 0.60.684 — 2026-12-04 — a system's log stays in its own file; COS stops copying it into the service's pipe
James: "the pipeline is everything right now. And getting COS to stop crashing. So let's get it." · "It stops copying every system's log into the
services pipeline. Why the fuck is it doing that? Each system remains in its respective compartment. All the data gets tunneled through the
executable, through the drawbridge." · on the drawbridge in the exe: "I just don't want to do that until I'm certain the drawbridge is complete."

### Why
His hunch, the same day: "the service is fucked up". Read as a Windows architect, a JavaScript expert and a systems analyst (his lenses):
- Measured by test: on Windows a Node process whose stdout pipe is not read blocks its whole event loop (reader paused 3 s: 2,953 ms blocked).
- COS's manager inherits cos-svc.exe's pipe (lib/nexus/autopilot.js spawns it with stdio 'inherit'), and copied every line of every
  system's log file into it (cos/manager/supervisor.js lineIn, from MG15's tails). cos-svc.cs writes each line by opening, writing and closing
  its log file. Whenever the host fell behind (memory paging, the virus scanner on each write), COS froze.
- Why it was there: MG15 (2026-11-18) gave each system its own log file so it outlives COS; the copy into COS's output stayed from before.

### Changed
- cos/manager/supervisor.js lineIn: no log() of a system's line. The lines still go to the screen (bus 'line', GET /api/cos/systems/:name/logs,
  the last 400 kept) and [cos-boundary] lines to the ledger as walls. A system without a log file of its own (piped) is relayed as before.
- docs/2026-11-26-cos-service-and-resources-phasemap.spec SR5: expanded with slices a (this), b (the host keeps its log open), c (restart only
  when dead), d (his shutdown sequence).

### Tested
- test-cos-outlive 11/11.
- test-cos-supervisor 10/12: SV-03, SV-06 as in 0.60.683 (made-up systems in a temp folder; not this line).
- test-autopilot-handover 5/7: AH-01b — the test's manager adopted the real leftover cockpit on :7797 (a process the stopped service left); AH-04
  not yet read.
- test-compartment-declarations 3/5: CD-01 and CD-05 compare against the frozen kernel list and a temp path; not yet read against this change.

### Not verified
- COS has not run with this change (the service is stopped; starting it is his, in the Services app).

### Open Loops
1. SR5 b: cos-svc.cs keeps its log open (a rebuild of cos-svc.exe, and the installed copy in D:COS replaced while stopped).
2. SR5 c: restart COS only when it is dead. SR5 d: his shutdown sequence, with the rewind engine.
3. The service runs as LocalSystem: his to change in the Services app.
4. AH-04, CD-01, CD-05 read against 0.60.683-684.
