# Superseded the same day (0.60.891 → 0.60.892), kept (§0.3)

0.60.891 made Lite's routes `.command` nodes, read by `registry.js` as the engine's own drawbridge. James, 2026-12-11, after it:
"the core.eg file is the drawbridge" · "inference." So the drawbridge for the web logins is the model server's core file,
`inference/inference.eg` (its `web_*` in hooks), and Lite is the engine behind it, as llama-server is behind a local model. The ledger moved
to `infer/ledger.js` (now carrying the job); the node gate is not used. Then: ".job .response. look at clearglass downlaod manager." —
`infer/records.js`.
