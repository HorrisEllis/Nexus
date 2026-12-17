# Handoff 2026-11-30: the chat through RAID, the balancer, and emerge.exe replacing Node

His ask, 2026-11-30: "make a handoff. with maps, fiels, current work, a ledger, push and commit".
Repo: `D:\Backups\Downloads\nexus-0.60.356\nexus` (main, the folder COS runs). Every commit below is pushed.

## Read first
- `docs/SESSION-LEDGER.jsonl`, the last line (this session's).
- This file, then the maps it names.
- `docs/AXIOMS-v3.1.md` Part IV.

## What is true now (each one checked live)

**1. The chat answers through RAID, with real facts.**
- The path: the chat (`copilot/chat`, :47160) files a `.input` with RAID (Cortex :3748). It then POSTs `/api/raid/inputs/<id>/answer`.
- RAID gathers the facts itself, in the background of a pending `.response`:
  - COS's state of the systems he names (or of every system, for a status question).
  - Nexus's memory (`query_recall`).
  - Idearium's code search, for a question about code.
- Each tool is capped at 15 s. Each fact names its exact source: the route, the file that answers it, and when it was read.
- The model then answers from those facts, and the `.response` completes.
- Proof: `in-1796077020175-2d27f3`, status complete. Also a chat turn "Nexus · llama3.2:3b · through RAID" (193 s), which said Idearium is operational, as COS says.

**2. Co-pilot's tool loop is not used for the 3b.**
- Tried three times: Llama wrote tool calls as prose and made none (`toolCallLog` empty).
- RAID reasons, the model thinks (HN_D4).

**3. The chat's model is Llama 3.2 3b by default.**
- It is `huihui_ai/llama3.2-abliterate:3b`, already on disk, 2.2 GB.
- His words: "the smallest one that feels like a real person … i do not want deterministic robot."
- The coder 3b stays for code.
- The model's context is 4096 (his override in `inference/inference.database/settings.json`). It was 12288 for a while, then put back to free memory.

**4. The never-pretend rule is in every Nexus prompt.**
- His words: "if you dont know, dont pretend, i dont know isn't an answer … from nexus first, clearglass, the user, lifeline, another agent".
- RAID's tool core holds `ambiguity_pull` (his ladder) and `ask_james`.

**5. The chat page.**
- **Outbox:** a message that can't reach Nexus is kept in the page and sends itself when Nexus is back. The draft being typed is kept too.
- **The whole history is shown.** The turns are append-only in `data/chat/turns.jsonl`.
- **The placeholder** says who you talk to, never the model.

**6. The model server and the load balancer.**
- With memory at 2.8% free, COS answered the launch hook late, and every job went to Ollama's old address (uninstalled). The last known launch plan is now used.
- A model that does not fit stops idle engines first (CP6f). An engine counts as idle when its `/slots` shows no request processing. The stop goes through COS with a measured proof and RAID's approval.

**7. Clear Glass.**
- The window opened on asking (tray, `/window/open`, a second launch) went through Snowflake. The cause was CGB1 passing "who asked" as the network route.
- Fixed, but it applies only at Clear Glass's next restart. That restart needs his yes, and it is not done.

## Current work, open

**A. Replace every node.exe with emerge.exe.**
- His words: "yes all node.js. replace node.exe. you know." · "no. have the pipeline do it".
- The order, from the maps:
  1. CIE13's Windows half: process primitives through `win_call` in `rt_win.eg`.
  2. CA4 `expanded_2026_11_30_the_session_hook_in_emerge`: an Emerge program started at logon that starts and restarts Clear Glass. COS's asks travel as `<name>.ask` / `<name>.state` node files.
  3. CIE10 (sockets on Windows, WS2_32; Emerge's own door).
  4. COS's manager.
  5. Each system's `server.js`.
- He wants the pipeline to build it: COS Automation, the "Build one phase (you pick it)" pipeline (vars `map`, `phase`), or "Build 2026-11-06-cie-eg-build-phasemap".
- Not yet queued. Found: the builder reads a phase's `does`/`proof` only (`cos/build/emerge-build.js`), not its `expanded_*` keys. The Windows slice and the hook need their own `does` before a run can build them.
- Scale, said plainly: 2,387 JS files in Nexus today.

**B. The fixed address.**
- He has the domain `anonymousservers.info` and a Cloudflare account. The quick-tunnel link changes on every cloudflared restart. When it changed, the page's outbox was left on the old address, so nothing reached Nexus. His words: "if the url changes, the dom gets lost … which it did".
- The plan: a named tunnel run as its own Windows service, so it survives a COS crash. His part comes first, in Cloudflare: create the tunnel, add hostnames for the chat (`127.0.0.1:47160`) and COS (`127.0.0.1:7797`), and put Access in front of both. Then the "Run as its own service" button in Network settings, previewed first.
- Not built.
- Also his: "i don't want 2 cloudflared urls at a time. just have options for both". Today `outbound.tunnel.systems` is `["orchestrator","copilot-chat"]`.

**C. Co-pilot and the chat as one** (his: "copilot and copilot chat should not be seperate"). Not mapped yet.

**D. "Look at idearium, graphs, memory, searches, all of it".**
- Memory and code search are gathered. Graphs (`nexus_map`, Loom) are not yet.
- The line block tool he named is unresolved. Two candidates were asked about: the IDE code view (`idearium/ui/js/app.js:5615`) and the Code tab's code surface (`idearium/ui/css/code-surface.css`).

**E. Conversations as compartments with a hat**, an index, resume / archive / delete, with ledgers kept. HN1 expansion offered, not answered.

**F. Memory is the binding constraint.** The machine has 16 GB, at 93% in his Task Manager.

**G. Clear Glass restart** for the Snowflake fix, and the stray quote in its Co-pilot panel's navigate (`google.com'/`).

## Maps touched
- `raid/spec/2026-11-30-each-hat-a-mini-nexus-phasemap.spec`: HN3 slice a (ledger note). HN_D4 applies throughout.
- `docs/2026-11-01-the-compartment-phasemap.spec`: CP6f (ledger note: admission frees idle engines).
- `docs/2026-11-02-cos-the-application-phasemap.spec`: CA4 `expanded_2026_11_30_the_session_hook_in_emerge` (mapped, not built).
- `docs/2026-11-06-cie-eg-build-phasemap.spec`: CIE10, CIE11 and CIE13 are the path (read, unchanged).

## Files changed
- `cortex/core/raid/answer.js`: `pick`, `gather`, the background gathering, exact sources.
- `cortex/boot.js`: the answer route given `get` (noWake, 15 s) and `ask` (330 s).
- `copilot/chat/server.js`: Llama default; `tools: agent === 'nexus'`; the never-pretend prompt.
- `copilot/chat/index.html`: outbox, draft, full history, placeholder.
- `ollama/lib/ollama-client.js`: last launch plan kept; `_freeIdle`.
- `clear-glass/src/main/index.js`: `openWindowOnAsk` no longer passes `via`.
- `docs/2026-11-02-cos-the-application-phasemap.spec`: CA4 expansion.
- `idearium/phases/LEDGER.jsonl`: HN3, CP6f and CA4 lines.

## Commits (pushed, oldest first)
1e6dc4d31, 3c4828d58, 2f5196dad, eaab52f50, d50d74f3e, d0dd46282, 7ba7c83ad, 7a3961666, 3ca3b0d9f, 14691fe1b, 325babb5b, then this handoff.

## Rules learned this session
- Never send RAID a request as "by: person". The coder is not him. Starting Co-pilot was refused, rightly.
- Backslashes and regexes go through the Edit tool, never shell heredocs. Two edits were mangled this way.
- Editing a system's code restarts it (COS's code-moved rule). The chat went offline during his test because of the coder's edits.
