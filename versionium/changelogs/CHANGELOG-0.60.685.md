# 0.60.685 — 2026-12-04 — the service supervises, not controls: logs held open, a slow COS left alone, a stop asks first
James: "Okay, just fuck everything I'm saying right now. Let's fix the service. It all starts upstream." · "Probably need like a shutdown sequence,
right? So that way they all shut down the way they're supposed to, all wrap up their work. Or, right, this is what the fucking rewind engine is
for, right? To save the system state. The supervisor is supposed to supervise, not control. Right? It's not supposed to take everything down with it."

### Found (read as a Windows architect, a JavaScript expert and a systems analyst, his lenses)
- The host wrote each line by opening, writing and closing its log file; on Windows a Node process whose pipe is not read stops whole.
- The host killed a COS that was slow, not dead; the kill freed no memory (the systems outlive COS) and added a boot.
- COS already had a shutdown sequence (his Quit › Shut down, 2026-11-30); the service's stop never asked for it: taskkill /F at once.

### Changed
- cos/app/service-host/cos-svc.cs (rebuilt to cos/app/bin/cos-svc.exe, sha256 in cos-svc.exe.sha256):
  - RotLog: one open stream per log, flushed each line, reopened after rotation or an error.
  - Watch: health late but the port takes a connection = alive and busy, left alone, said once; only "nothing listens" counts (10 in a row).
  - Stop: POST /api/cos/shutdown { by: "service" }, wait up to 60 s for COS to end by itself (Windows asked for 90 s), then end what is left;
    Windows shutting down: 15 s. When COS cannot be asked, the old way (the tree ended) and said.
- cos/manager/server.js: /api/cos/shutdown takes { by: "service" } (the service's own stop) beside "person"; asked by the service it does not run
  sc stop again, and ends 1.5 s after its systems are stopped.
- tests/modules/test-cos-service.test.js SV-08: healthFails 10 (since 0.60.677), not 3.
- Installed: D:COSesourcesappcosappincos-svc.exe is the new host; the old one kept beside it as cos-svc.exe.before-0.60.685 (renamed
  while it runs). It takes effect at the service's next start.

### Tested
- A stand-in COS under the new host (console mode): frozen 9 s, left alone ("COS is slow ... left alone", then "answers again"); port closed,
  restarted after 3 checks, twice; a stop asked COS, which ended by itself. Its log held 2,000-6,000 lines.
- test-cos-service 11/11.
- The running COS (started 11:59 UTC by the service) carries 0.60.684: no system line copied into its output since it started.

### Not verified
- The new host under the real service: it runs from the next start (Services app › Nexus (COS supervisor) › Restart).
- The systems' own wrap-up: COS's shutdown stops each system; a system saving its work and the rewind engine saving the state (CP5) is next.

### Open Loops
1. Each system asked to wrap up and save before it is stopped; the rewind engine (CP5) saves the state at a stop.
2. A job object for what the service started, so nothing is missed at a stop.
3. The service runs as LocalSystem: his to change in the Services app.
