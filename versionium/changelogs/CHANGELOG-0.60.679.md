# 0.60.679 — 2026-12-03 — set a pipeline's domain, kind, framework and intent from the Runs list
James (asked whether New pipeline and Rename should set domain, kind, intent and framework): "continue. yes"

### Added
- cos/automation/routes.js: GET /api/cos/automation/pipeline-types: the domains and kinds, each read from its own .domain / .kind file.
  Frameworks come from the existing GET /api/cos/frameworks (reused, not duplicated). Contract entry (cos/manager/contract.json);
  command row cos.pipeline-types (idearium/cli/route-commands.js).
- cos/ui/automation/index.html: typeForm: New pipeline and Rename open one form on the card (name, domain, kind, framework, intent). Choosing a
  domain fills its own framework if none is chosen. A value COS does not list is still shown, so saving never clears it.

### Changed
- cos/automation/pipeline.js _clean keeps `framework`; savePipe sends domain, kind, intent, framework; the view feed carries framework.
- The Runs list does not redraw while the form is open.

### Verified
- In the cockpit: the form opens on Rename, holds through refreshes, shows the pipeline's own domain and kind, lists innovation-toolkit.
- Not yet: the domain and kind choices, and saving a framework, need COS's manager restarted (routes.js and pipeline.js load at start).

### Open Loops
1. COS restart to load the new route and the framework field (his to do: Restart in the COS app).
2. Intent is empty on all 5 pipelines until he gives each one.
