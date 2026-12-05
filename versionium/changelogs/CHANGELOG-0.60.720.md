# 0.60.720 — inference can be managed from its cockpit

James Brooks, 2026-12-05: "inference i cant even manage. i cant use copilot at all" · "fix inference first so i can manage it".

## What was wrong
Inference is several processes: Co-pilot, the model bridge (ollama-bridge) and each model's engine. None of them is named inference.
The sidebar's inference row opened the cockpit of "inference", the cockpit asked COS's supervisor for a process of that name, found none,
and showed "No system inference" with no buttons. Co-pilot could only be reached from its card on the Overview.

## What changed
- `cos/ui/cockpit/page.js`, `page.css`: a system whose processes carry other names gets a cockpit of its processes. Each row shows its
  state, port and pid, with Start (or Reset circuit) / Stop / Restart and Open (that process's own cockpit, as before). The hero shows how
  many are up, with Start all and Stop all. It refreshes when any of its processes changes state.
- `cos/manager/contract.json`: the cockpit page may read the systems list (GET /api/cos/systems).
- `tests/modules/test-cos-cockpit-group.test.js` (new): CG-01..CG-04, driven in Clear Glass's engine. 4 passed.

## How he uses it
COS → the sidebar → inference. Every process of inference is listed; Start copilot, or Start all. No COS restart is needed: the cockpit
reloads itself, and the contract is read on every request.

## Not done here
Why Co-pilot did not run on his PC is not known from here (no access to his machine): if Start fails, the row and the ledger say why.

## The coder's part
The process view is the coder's; the request is his.
