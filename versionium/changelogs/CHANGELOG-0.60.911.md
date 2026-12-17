# CHANGELOG 0.60.911 — copilot broken down into inference; COS's page without Node

James Brooks, 2026-12-17: "break down copilot. retire it" · "the data goes to the brain" · "like no more node.exe" · "each repo is supposed to have repo agent"

- Copilot is retired: its features are inference's components (lifeline, tool-runtime, intents, self-model, brain/person-model, intuition, diagnostics, module-builder, activity-recall, chat, server). Its server, port 3750 and process are in `_archive/retired-2026-12-17/copilot`; what it kept is in `inference/brain/data` (kept out of git: his chats). Asked in the asker's own process through `inference/tool-runtime`. Spec: `inference/spec/2026-12-17-copilot-into-inference-phasemap.spec` CR1-CR5.
- The repo agents answer again: they asked the deleted port 3749. The agent system and its tools moved from `lib/` to `inference/`.
- COS's page is served by Emerge (`cos/ui/serve.eg`, `cos/ui/bin/serve.exe`), not node.exe, and opens no black window. Spec MG34.
- A core at rest writes nothing (Emerge core.spec 2026-12-17 (b)): inference wrote about 200 MB a day saying nothing happened.
- Idearium's build revisits, improves and finishes steps; constraints and lenses run on each (PL19 I). Loom's readers moved to Idearium's phasemap and diagnostic (IP5).
- Open: about 15 tests still read copilot's old server; LoomDriver's callers (IP5c); test-cos-hub HB-11; test-cos-channel needs the retired orchestrator. A write through the Cloudflare tunnel is refused until Emerge can check its sign-in.
