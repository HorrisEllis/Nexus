# CHANGELOG 0.60.906 — the spec and the core change each other

James Brooks, 2026-12-13: "the spec should change the shape the core and vise versa through crf-cie-cg." · "Yes. We need to get that build."

- emerge/kinds/core/shape.eg (new): sync(spec, core, last agreement) -> same | spec_to_core | core_to_spec | conflict; tests 5/5.
- emerge/kinds/core/shape_cli.eg (new): the same on files, written as CRF-CIE-EG; the link (shaped_by, shapes) and the last agreement (synced) in both files' relations.
- emerge/kinds/core/platforms/platforms.spec.eg (new): the spec of the machine cores, in CRF-CIE-EG.
- Proven on the real files: a spec edit rewrote the Linux core; a core edit was written back into the spec. Said: plain-text edits that drop both files' relations leave no record, and the spec leads.
