# CHANGELOG 0.60.910 — the spec compiler's workflows are read by COS's canvas

James Brooks, 2026-11-08: "hooking in idearium. The pipeline in idearium is meant to be shown on the canvas."

Made in the Emerge folder first (HorrisEllis/Emerge, kinds/spec/briefs.eg), received here (Emerge -> Nexus).

- The fault: the compiler wrote its .pipeline as bare JSON. COS's reader (raid/automation/nodes.js parse) takes any text that starts with a brace as the old workflow export, looks for a steps list, and refused both compiled workflows (Idearium on EmergentGraphics, the timeline).
- Correction to what was said on 2026-12-13 before this: the shape was never wrong. The node, its tasks, steps and gates were already the ones the canvas reads; only how the file opens was.
- emerge/kinds/spec/briefs.eg file_text: the file opens with a # heading line (what it is, how many holes), then the node as JSON, which is YAML. Every spec compiled from now on lands the same way.
- raid/pipeline/pipelines/spec-idearium_on_egx.pipeline and spec-the_timeline.pipeline compiled again: the nodes are equal to the ones before, value for value.
- Proof: tests/briefs.eg 7/7 (its new check failed first, on the old writer); self 6/6, emit 6/6, gaps 4/4, dag 4/4. COS's own importer, run on a scratch store: both refused before, both imported after, 11 and 17 steps, valid, no warnings; also with Windows line endings.
- Not yet: the live canvas. COS runs from the main folder and takes an import only from a person or a system, so it shows once this is in main and he opens the Automation engine page or presses Sync there.
- Not changed: COS's reader still refuses any other node file written as bare JSON.
