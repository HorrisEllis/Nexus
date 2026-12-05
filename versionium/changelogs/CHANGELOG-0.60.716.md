# 0.60.716 — 2026-12-04 — the cockpit reloads itself when its code changes; CRF-CIE-EG is the name
James, 2026-12-04: "also the systems are still 14 out of 14 dude." · "CIE-EG. should no longer be CIE-EG. crf-cie-eg is what i should be
hearing" · on EGX: "this needs to be an automated process using copilot or the add system button in cos."

### Why his window still said 14
- COS sends the right list: 18 processes in 12 systems (inference 7, RAID 1). A fresh load of the cockpit shows 2/12, with rows named
  inference and raid. His window was still running the page it loaded before 0.60.712; nothing told an open window its code had changed.

### The cockpit announces its own change (cos/manager/server.js, cos/ui/shell/page.js)
- COS watches the cockpit's files (fs.watch, never polled); after 400 ms of quiet it tells every open window once (cos.ui.changed), and the
  window reloads where it was. Needs COS restarted once to load; the restart itself reloads his window (it drops to the starting page while
  COS is down and loads the cockpit fresh when COS is back).

### The name
- What was CIE-EG, and each system's drawbridge, is CRF-CIE-EG (cie-eg.spec ADDENDUM). File and folder names (cie-eg.spec, lang/cie/) are kept
  until he asks.

### EGX, mapped not built
- SC4 expanded (docs/2026-11-02-cos-console-phasemap.spec): Add System and a Copilot verb import a project from outside Nexus. Today Add System
  takes only a top-level folder of Nexus. Open, his: what EGX runs as a system.
