# 0.60.682 — 2026-12-03 — each kind drawn as itself; the contract opens and is configured; radial and the constraint field in the menu
James: "linear needs to be linear. non linear needs to be non linear." · "need to be able to change and configure the contract. also all of the
nodes need to open" · "the drop menu needs to be updated with a contraint field and radial being added. like the canvas could be used to design
memory architecture, reasoning, frameworks, etc."

### Changed
- cos/ui/automation/index.html: the Type menu is the pipeline's kind: Linear, Nonlinear, Radial, Constraint field, Associative, Agnostic. Each is
  drawn as itself (linear: one line in order; nonlinear: branching; radial; field; associative: field; agnostic: branching). Choosing one sets kind.
- New linear layout. Verified: the Idearium build pipeline (linear) draws as one line.
- The request and end-state nodes open their own screen (openContract): the contract editor (end state, name, domain, kind, framework, intent),
  where the run stands, and for a phase build its checklist. Right-click on them: Open.
- typeForm's lookups time out after 4 s; with COS not answering, the kinds come from the canvas's own list.
- cos/pipeline/kinds: radial.kind, field.kind; every kind names what it draws. cos/pipeline/domains: memory.domain, framework.domain.

### Not verified
- The contract screen opens (seen), but its form did not render on the first try (the lookup hung while COS was busy); the timeout is the fix, unseen.

### Open Loops
1. Restart COS: GET automation/pipeline-types, the framework field and the layout/kind saving load at start.
2. See the contract form render and save from the end-state node.
3. RQ2: the pipeline reads "done" as built (RQ1 is async, "planned"); grow wait-until-built and "sync, then retry" branches.
4. RAID's queued contracts do not run through COS's pipelines yet.
5. The engine runs by dependencies only; a run order of its own for radial and the field.
6. Four pipelines have no end state; all five have no intent.
