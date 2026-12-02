# 0.60.671: a failure mode names its cause, its effect, and where it lies

James Brooks, 2026-12-02, asked why the faults go to Cortex: "yes, or where the failure lies. if a system is down and causes a failure mode, it needs to be included in the failuremode log. rfr2 is meant to track the cause and the effect, same with warp 2."

Map: docs/2026-10-17-pieces-not-order-phasemap.spec, EMB8, expanded_2026_12_02_where_the_failure_lies.

**Each failure mode now carries three new fields.** Cortex still keeps the books (his rule of 2026-11-09), and `cortex/self-heal/failure-intake.js` is still its one writer.
- `cause`: `{ system, kind, why }`, the system that was down or refused. The reporter declares it from what it saw. It is never inferred (RFR2's rule C-1).
- `effect`: `{ system, where }`, where the failure showed.
- `liesIn`: the system where the failure lies. That's the cause's system when one is named, and otherwise the reporter's.
- The same failure filed again keeps each cause it had.

**Who fills them in:**
- **A build gate's fault:** it carries the cause its step saw. COS's gate door adds the effect: COS, at that step.
- **The builder:** it declares the model server (ollama-bridge) down when waking it through COS fails, and that cause rides on the next red gate.
- **COS not deciding a gate:** the builder files that straight with Cortex as `gate-undecided`, with COS as its cause.

**Not live yet:** both changes wait for Cortex and COS to restart. The restart was refused by this session's permission check, so it's James's to approve.

Not done:
- Each cause → effect as an RFR2 edge. Intelligence's kernel takes bus events with `causedBy`, and Intelligence is declared but not running.
- WARP 2's layer above (his).
- Keeping each fault in the data of the system where it lies (IM6, with Cortex keeping only the catalog) is a reading still to confirm with him.
