# 0.60.712 — 2026-12-04 — systems are found by their heartbeat; the cockpit counts and names them as they are
James, 2026-12-04: "the ui is not supposed to be static. 14/14 systemes. like cos should only show what systems are added." · "12 systems but
says 14..." · "those need to be automatically detected. when adding or removing a system." · "Copilot and ollama-bridge are listed inside the
model server row now, those are not systems anymore so you are not. inference is the name."

### The cockpit (cos/ui/shell/page.js)
- The count is of systems, not processes: inference's processes (its models, copilot, ollama-bridge) count once, as inference. It read 14 for 12.
- No label is written in the page: a group row is named by its system ("inference", where it said "model server"); a one-process system is named
  by its system (RAID, whose process is still called idearium).
- A state for a name the cockpit does not hold, or a system that is gone, makes it read the list again: an added system appears, a removed one
  leaves, with no reload.

### The supervisor (cos/manager/supervisor.js, server.js) — PR6, AXIOMS §5.17
- A heartbeat from an id COS does not hold reads the declarations then (once a minute at most per id; nothing is polled). A system added while
  COS runs is declared from its first beat.
- A read of the declarations also forgets a system whose declaration is gone from disk, unless it is still running (ledger: `undeclared`).
- The screen stream says `gone` once for a system that left the list.

### Not verified yet
- Needs COS restarted to load the supervisor change (his to do). The cockpit's count was seen at 2/12 in the browser before the label and
  refresh edits; the new paths are checked for syntax only.
- A removed system is forgotten at the next read of the declarations: a beat from an unknown id or Rescan. A deleted folder does not beat, so
  nothing reads at that moment yet.

### His idea, recorded (not built)
"think of the ability to be able to click on any element in the ui and change its shape, like its component aware. like they can be show as the
ui in the forground but..... wait they could be the same file." Mapped to EmergentGraphics LG11 (the editor built from the same elements, editing
the live scene) and LG-I1 (an HTML surface read into UI data). docs/2026-11-14-idea-hub-phasemap.spec, ADDENDUM 2026-12-04 (later).
