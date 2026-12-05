# 0.60.707 — AD7's Markdown half: documents into his format, checked there and back; EmergentGraphics has no .md left

James Brooks, 2026-12-05: "okay replace the md files. no md files." · asked which, "first one. also the .spec for the spec file"

## What changed
- `emerge/kinds/convert/markdown.eg` (new, the file AD7 names): `markdown eg <in.md> <out.eg> <id prefix>` writes each heading's section as a
  section box (the kind his atlas uses), its text verbatim; `markdown spec <in.md> <out.spec> <name>` writes a spec document as a .spec,
  one literal block per section; `markdown md` reads either back. Nothing is written unless the result reads back byte for byte.
- EmergentGraphics: SPEC.md became `egx.spec`; README, STATUS, LEDGER, PHASEMAP, PHASEMAP-EMERGE, five ADDENDUMs and the ERAVOS note
  became .eg; the .md files are deleted and every reference to them renamed.
- `emerge.adaptive.spec` AD7: in progress, with his words; `emerge/emerge.cos` hashes.

## Checked
- All 12 documents converted and read back identical by the converter; `egx.spec` also read by a YAML reader, its sections joined equal to
  SPEC.md. EGX's core suite still green (93).

## Not yet
Headings nested by level (sections are flat, in order); Nexus's own .md files and the rules that ask for them (his word, one system at a
time). GitHub shows no README page for EmergentGraphics now: it reads only README.md.

## The coder's part
The section form, the |2+ block and the byte-for-byte gate are the coder's; the request and the order are his.
