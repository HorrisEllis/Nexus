# 0.60.717 — 2026-12-05 — import any project into a COS compartment, and release it; RF1 decided as the one judge
James, 2026-12-04: "yeah thats the problem fix that. look how much cos can do, in relation to what the ui lets me do. importing projects. pull
and pushing them into a compartment. importing any of my projects" · on RF1 becoming the one judge: "That changes RF1, your WARP 2 work, so
it's your call." · "then we can eventually start removing siso from nexus"

### Import (Add System, SC4 expanded)
- The Add System form has "Project folder, anywhere". A project that declares itself (a .cos node or compartment.json) is taken as it says;
  otherwise its Command and Runs are asked for, and its declaration, `<name>.cos`, is written in its own folder (its own file).
- COS keeps the folder in `cos/data/manager/imports.list` (one path a line, no JSON) and reads its declaration beside Nexus's top-level
  folders (supervisor.js readDeclarations); its processes run from its own folder. A COS compartment is made for it. COS finds it at once
  (rescan), no restart.
- An agent's import (Copilot, `by: "agent:copilot"`) is held as a proposal, as every agent's add is; his own is taken in the click.
- Release: the system page of an imported, stopped project has a Release button (POST /api/cos/systems/:name/release). COS forgets it; its
  folder and files are left as they are.
- The coder's reading of "pull and pushing": pull = import into a compartment, push = release out of it. To confirm.

### The audit: what COS can do against what its screens let him do
- 66 routes; 46 reached from a screen; 20 with no button. Listed in docs/2026-11-02-cos-console-phasemap.spec, ADDENDUM 0.60.717.

### Decided, not built: RF1 is the one judge
- His constraint relational field (field/field.eg) becomes the judge inside every component: soft constraints with cost added, world.eg judging
  through it, the ledger equal to the interpreter's. SISO (his mentor's) is then replaced by CRF-CIE-EG one caller at a time: "eventually".

### Not verified yet
- COS was restarted (his, 2026-12-05) and serves the new code: its systems list carries `importedFrom`, and the cockpit shows 2/12 with rows
  named inference and raid.
- Committed on his "push and commit." before the scratch-folder import ran; the console test's result was not read before the commit.

### Tried after the commit (2026-12-05, his "Yes, try import"), in the cockpit at :7797, a scratch folder outside Nexus
- Import held: Add System with "Project folder, anywhere", Command `cmd`, Runs `/c exit` → the cockpit went to 2/13 and opened
  import-scratch's page; `import-scratch.cos` written in the project's own folder; its path in `cos/data/manager/imports.list`; the
  ledger has proposal-held, declared, proposal-taken. No restart.
- Release held: the Release button, confirmed → "Released: import-scratch", back to 2/12; imports.list empty; the ledger says undeclared;
  the folder and both its files left as they were.
- Found: no COS compartment is on disk for it. The compartment store (%APPDATA%/CompartmentOS/.cos/state.json) was last written
  2026-11-14 and does not name import-scratch; the import's result (where a compartment error would show) is not kept. The
  "a compartment is made" claim above is not shown to hold.
- Found: the declaration's `runtime.entry` is `/c` (Runs' first word) for a command that is not node; harmless, wrong.
- EGX not imported yet.
