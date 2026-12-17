# CHANGELOG 0.60.914 — the model menu lists the model server's models

James Brooks, 2026-12-13: "can you get the model server connected to the model menu? in the canvas chat and the copilot chat. also make sure copilot starts with the system."

- raid/copilot/chat/server.js asks the model server's own door (GET /api/tags). Before, it asked through COS's hook, which runs inference/cli.eg in the older Emerge; that has failed on every command since the chat ledger (native only) was added to inference. Checked: 5 models in the menu, was 0.
- Copilot already starts with the system: Windows up 06:01:01, COS started it 06:02:00 (COS's ledger). Nothing changed.

"that needs to start with copilot? since it is one of its tools?"

- Why Clear Glass Lite never started: the COS window looked for a service named NexusCOS, his is named COS, so it started nothing that has a window; and its list came from compartment.json, which never named Lite. The window now sees the COS service and reads compartment.eg. Lite is no longer on demand: it starts with COS, as Co-pilot does. COS app 0.14.0.
- An on-demand system with a window (the full Clear Glass) starts when COS asks, not at every start.
- Checked: started the same way, Lite answered in 2.9 s, 3 web logins listed, 194 MB for its main processes.

"also if you can fix this. compartment.eg file" (The model server's settings could not be read: inference/cli.eg did not answer)
"compartment.eg is the cos settings. the compartment uses the core as the runtime. right? like it was the server.js, the core was to replace it"

- The core (inference/inference.eg) answers its own hooks by name; inference/cli.eg is that core as a native program (inference/bin/cli.exe), and COS runs it where a system has one. Before, COS ran it in the older Emerge, which has no sockets or byte appends, so every hook failed.
- Checked: registry, settings, models and web_models answer.
- Tests: HW 6/6 (2 new), SV 11/11.
- Open: inference has no compartment.eg of its own yet (it writes inference.cos).
