'use strict';
/**
 * copilot/tool-runtime.js — P1 of the omniscience phasemap
 * UUID: nexus-copilot-tool-runtime-v1-0000-2026-0730-001
 * Version: 1.0.0
 *
 * §PHASEMAP P1 (docs/copilot-omniscience-phasemap.spec). Wires the SOVEREIGN
 * tool-calling loop (lib/agent-tools) into copilot by injecting copilot's own
 * model dispatch as `callModel`. agent-tools stays sovereign — it knows nothing
 * about copilot; copilot brings the model, agent-tools brings the loop and the
 * 10 tools (§10.1 — copilot owns its callModel, not the loop; §16.5 — use the
 * module, don't duplicate it).
 *
 * This is deliberately a SEPARATE module, not inlined into the 1266-line
 * server.js: the loop + the callModel adapter + the persistence/stream threading
 * are testable in isolation here, and server.js just calls run().
 *
 * §B / non-linear — the same lib/agent-tools is wired into guardian in P4 with a
 * DIFFERENT callModel (guardian's providers). Nobody owns the loop.
 */

const agentTools = require('../agent-tools/index.js');
const http = require('http');
const path = require('path');
const nodeExport = require('../../lib/node-export.js');
const { uid } = require('../../cortex/memory/jaa-db.js');

// §ADDED 2026-09-13 — the .injection node type. James: "every time
// something gets prepended to a dispatch, there'd be a real node
// recording what and why" (see lib/node-schemas/schema.injection,
// status:REAL). Written at the one real construction site
// (makeNcpCallModel's callModel, below) every call, primed or not —
// a skipped injection is real data too, not just a sent one. Same
// non-fatal discipline as this file's own gapField.report() calls:
// a write failure here must never break the real dispatch it's
// describing.
// Overridable for tests, same convention as test-node-index.js's JAA_DATA_DIR
// redirect — real writes must never land in the real data dir during a test run.
// 0.39.257 — a test process gets a temp dir first (lib/test-sandbox.js); the override alone was opt-in, and
// tests/modules/lifeline-fluid-routing.test.js left .injection files in the real tree on every run.
require('../../lib/test-sandbox.js').ensure();
const INJECTION_NODES_DIR = process.env.COPILOT_INJECTION_DIR || path.join(__dirname, '..', 'brain', 'data', 'nodes', 'injection');
function _recordInjection(payload) {
  try {
    nodeExport.exportToFile('injection', uid(), payload, {
      context: 'copilot/tool-runtime.js makeNcpCallModel callModel',
      system: 'copilot',
      source: 'copilot.tool-runtime.makeNcpCallModel',
    }, INJECTION_NODES_DIR);
  } catch (e) {
    console.warn(`[copilot/tool-runtime] .injection record failed (non-fatal): ${e.message}`);
  }
}

// §ADDED 2026-09-11 — the fallback lookup for makeNcpCallModel's failure
// path below. GET /response/:jobId already exists on guardian's server
// (server.js ~1875, built for Forge's GuardianClient) with real, already-
// built multi-layer recovery: in-memory `jobs` Map -> persisted JAA jobs
// table -> matching artifact content. Not new infrastructure — this just
// reaches an endpoint that was already there and already more resilient
// than the in-memory-only path that fails in the screenshot's exact
// scenario (dispatch completes, response never reaches the caller).
const GD_URL = process.env.GUARDIAN_URL || 'http://127.0.0.1:7820';
function _fetchGuardianResponse(jobId, timeoutMs = 4000) {
  return new Promise((resolve) => {
    if (!jobId) return resolve(null);
    const req = http.get(`${GD_URL}/response/${jobId}`, { timeout: timeoutMs }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => {
        try {
          const j = JSON.parse(body);
          resolve(j?.ok && j.response ? j : null);
        } catch (_) { resolve(null); }
      });
    });
    req.on('timeout', () => { req.destroy(); resolve(null); });
    req.on('error', () => resolve(null));
  });
}


/**
 * makeOllamaCallModel(dispatch, pollJob) — adapt copilot's job-based ollama
 * dispatch into the (messages, toolSchemas) => {text, toolCalls} shape
 * runToolLoop expects.
 *
 * copilot's dispatch is async/job-based (POST /api/jobs then poll), and returns
 * ollama's response which may contain tool_calls. This adapter:
 *   1. flattens messages into the prompt/context shape _dispatchToOllama wants,
 *   2. awaits the job to completion,
 *   3. extracts tool_calls from the response (ollama returns them OpenAI-shaped),
 *   4. returns { text, toolCalls } — null toolCalls means "final answer".
 *
 * dispatch(prompt, context, opts) — copilot's _dispatchToOllama (returns a job or job result)
 * pollJob(jobRef) — resolves a job to its final { text, toolCalls?, model } (injected; copilot owns the poll)
 */
function makeOllamaCallModel(dispatch, pollJob, opts = {}) {
  // §0.39.337 SB37 — the working set: James, "Find the context one by one, put it in an index, and then synthesize it
  // into, into just what it needs. Signal to noise." With the caller's 'workset' template (composed runs), each tool
  // result goes into a JSON file (copilot/lib/workset.js) and later rounds send the prompt + the synthesis, never the
  // raw transcript — which grew past the window every round and lost the question first.
  const WS = opts.composed && opts.worksetTemplate ? require('./workset.js') : null;
  let ws = null, _taken = 0;
  const _pending = [];
  const _feed = (messages) => {
    for (; _taken < messages.length; _taken++) {
      const m = messages[_taken];
      if (m.role === 'assistant' && Array.isArray(m.tool_calls)) for (const c of m.tool_calls) _pending.push(c.arguments || {});
      else if (m.role === 'tool') { let r = m.content; try { r = JSON.parse(m.content); } catch (_) { /* text */ } WS.add(ws, m.name, _pending.shift() || {}, r); }
    }
  };
  const callModel = async function callModel(messages, toolSchemas) {
    // Flatten the running message list: system+user+prior tool results become
    // the context; the latest user/tool content is the live prompt.
    // 0.60.780 — the call format is said on this path too: only the browser-agent path (makeNcpCallModel) said it, so a local model was
    // never told how to call a tool and wrote the command out as text (Copilot's chain, 2026-12-08: "clear_glass_browser tool act navigate …")
    const _sys = messages.find(m => m.role === 'system')?.content || '';
    const system = opts.composed ? '' : (_sys + (toolSchemas && toolSchemas.length ? '\n\n' + _toolInstructions(toolSchemas, { guide: true }) : ''));
    const firstUser = String((messages.find(m => m.role === 'user') || {}).content || '');
    if (WS && !ws) ws = WS.create({ question: opts.question || firstUser.slice(-600), checklist: opts.checklist || null, meta: { agentId: opts.agentId || null, sessionId: opts.sessionId || null } });
    if (WS) _feed(messages);
    // 0.39.258 composed: ollama keeps no conversation, so every turn is re-sent — but unlabeled, as composed, with
    // tool results framed by the caller's 'tool-result' template. §SB37: with a working set, the synthesis instead —
    // §SB39: only once a real read is in it (the seeded checklist is already in the first message; never sent twice).
    const convo = WS
      ? [firstUser, ws.reads.some(r => r.tool !== 'checklist') ? opts.worksetTemplate.split('{reads}').join(String(ws.reads.length)).split('{workset}').join(WS.synthesize(ws, { budget: opts.worksetBudget || undefined })) : ''].filter(Boolean).join('\n\n')
      : opts.composed
      ? messages.filter(m => m.role !== 'system').map(m => m.role === 'tool' ? formatToolResult(opts.resultTemplate, m.name, m.content) : String(m.content || '')).filter(Boolean).join('\n\n')
      : messages
      .filter(m => m.role !== 'system')
      .map(m => {
        if (m.role === 'tool') return `[tool:${m.name}] ${m.content}`;
        if (m.role === 'assistant') return `ASSISTANT: ${m.content || ''}`;
        return `USER: ${m.content || ''}`;
      })
      .join('\n');

    const jobRef = await dispatch(convo, system, {
      ...opts,
      tools: toolSchemas,            // ollama-bridge passes these to /api/chat tools
      intent: 'tool-loop',
      componentId: 'copilot.tool-runtime',
      hookId: 'copilot.tool-runtime.to-ollama',
    });

    const final = await pollJob(jobRef);
    // 0.60.780 — a job the door refused or that failed ends the loop as failed, with its words (runToolLoop's response.failed), never as an answer
    if (final && final.failed && final.error) return { text: final.text || '', failed: true, error: final.error };
    // Normalize: a job result may carry toolCalls (ollama tool_calls) or just text.
    const toolCalls = _extractToolCalls(final);
    const text = final.text || final.result || '';
    if (toolCalls && toolCalls.length) return { text, toolCalls };
    // §0.39.336 SB36 — the bridge runs a tool-loop job as a plain generate (no native tools reach /api/chat), so a call
    // is what the model WRITES: the same ```tool block (or bare {"name": …} of a known tool) the browser agents write,
    // read by the same parser. Before this an Ollama agent had no way to call any tool.
    const known = (toolSchemas || []).map(t => t && t.function && t.function.name).filter(Boolean);
    const found = _findToolCalls(text, known.length ? known : null);
    if (WS && !found.calls.length) WS.answer(ws, text);   // §SB37 — the answer, in the file with what it was drawn from
    return { text: found.calls.length ? found.text : text, toolCalls: found.calls.length ? found.calls : null };
  };
  callModel.workset = () => (ws ? WS.summary(ws) : null);
  return callModel;
}

/** Pull OpenAI/ollama-shaped tool_calls out of a job result, normalized to runToolLoop's shape. */
function _extractToolCalls(final) {
  const raw = final.toolCalls || final.tool_calls || final.message?.tool_calls;
  if (!Array.isArray(raw)) return null;
  return raw.map((c, i) => {
    const rawArgs = c.arguments !== undefined ? c.arguments : c.function?.arguments;
    return {
      id: c.id || `call_${i}`,
      name: c.name || c.function?.name,
      arguments: typeof rawArgs === 'string' ? _safeParse(rawArgs) : (rawArgs || {}),
    };
  }).filter(c => c.name);
}

function _safeParse(s) { try { return JSON.parse(s); } catch { return {}; } }

// ── P6.5 (2026-08-13) — "co-pilot is the hat, the agents are who wear
// them." Ollama gets real tool-calling because ollama-bridge's /api/chat
// takes a real `tools` param. Claude/chatgpt/gemini/mistral/perplexity via
// NCP are browser automation (guardian's userscripts driving the actual
// web chat UI) — there is no function-calling API in that path, structurally
// can't be, you're typing into a textbox and reading back what appears. So
// "wearing the copilot hat" for those agents was pure conversation, no
// tools — checked and confirmed live before building this, not assumed.
//
// Fix: give NCP-driven agents the SAME tool loop through prompt-engineered
// structured responses instead of a native API param. Not inventing a new
// convention — clear-glass/src/copilot/bridge.js's _parseCommands() already
// scans co-pilot responses for fenced ```tool blocks containing raw JSON
// (built for browser-driver commands). Reusing that exact fenced-block
// SYNTAX for agent-tools calls too — same shape any of these models can
// already produce reliably (a JSON code block), no retraining, no new
// protocol to teach them beyond what's in the prompt itself.
const TOOL_BLOCK_RE = /```tool\s*\n([\s\S]*?)\n```/g;

// §0.39.261 — James, live: the agent answered
//     tool
//     {"name":"file_tree","arguments":{}}
// and "tool did nothing". A browser agent's reply is read from the RENDERED
// page (guardian's userscripts take the DOM text), where a ```tool fence is
// already a code block: its text is the language label on its own line,
// sometimes a "Copy code" button label, then the JSON — no backticks at all.
// TOOL_BLOCK_RE only ever matched the raw-markdown form, so every tool call
// from ChatGPT/Claude's rendered page was silently dropped. _findToolCalls
// reads all three forms: the fence, the rendered block, and a bare JSON call
// object. A non-fence form counts ONLY when its name is one of the tools
// actually offered (known), so an answer that merely contains JSON never
// triggers a tool.
function _jsonObjectAt(text, start) {
  let depth = 0, q = null;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '"') q = c;
    else if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) return text.slice(start, i + 1); }
  }
  return null;
}

function _findToolCalls(text, known = null) {
  const src = String(text || '');
  const calls = [], spans = [];
  const knownSet = known && known.length ? new Set(known) : null;
  const take = (obj, from, to, fenced) => {
    // 0.60.780 — a fenced ```tool block with no name, when only one tool is in scope, can only be that tool (the 3b, Copilot's chain
    // 2026-12-08: ```tool {"action":"open","url":"https://example.com"} ```, skipped, the step left unverified)
    if (obj && typeof obj === 'object' && !obj.name && fenced && knownSet && knownSet.size === 1) obj = { name: [...knownSet][0], arguments: obj.arguments && typeof obj.arguments === 'object' ? obj.arguments : obj };
    if (!obj || typeof obj.name !== 'string' || !obj.name) return false;
    if (!fenced && !knownSet) return false;                 // bare JSON needs a known tool list to be trusted
    if (knownSet && !knownSet.has(obj.name)) return false;
    const args = obj.arguments && typeof obj.arguments === 'object' ? obj.arguments : (obj.args && typeof obj.args === 'object' ? obj.args : {});
    calls.push({ id: `call_${calls.length}`, name: obj.name, arguments: args });
    spans.push([from, to]);
    return true;
  };
  TOOL_BLOCK_RE.lastIndex = 0;
  let m;
  while ((m = TOOL_BLOCK_RE.exec(src)) !== null) {
    try { take(JSON.parse(m[1].trim()), m.index, m.index + m[0].length, true); } catch (_) { /* malformed block — skipped, not fatal */ }
  }
  const inSpan = (i) => spans.some(([a, b]) => i >= a && i < b);
  const rx = /\{\s*"name"\s*:/g;
  while ((m = rx.exec(src)) !== null) {
    if (inSpan(m.index)) continue;
    const raw = _jsonObjectAt(src, m.index);
    if (!raw) continue;
    let obj; try { obj = JSON.parse(raw); } catch (_) { continue; }
    // widen the span over a rendered code block's label lines ("tool", "Copy code") just above it
    let from = m.index;
    const before = src.slice(0, from);
    const lab = before.match(/(?:^|\n)[ \t]*(?:tool|json)[ \t]*\n(?:[ \t]*copy(?: code)?[ \t]*\n)?[ \t]*$/i);
    if (lab) from = before.length - lab[0].length + (lab[0].startsWith('\n') ? 1 : 0);
    if (take(obj, from, m.index + raw.length, !!lab && !knownSet)) rx.lastIndex = m.index + raw.length;
  }
  let rest = src;
  for (const [a, b] of spans.slice().sort((x, y) => y[0] - x[0])) rest = rest.slice(0, a) + rest.slice(b);
  return { calls, text: rest.replace(/\n{3,}/g, '\n\n').trim() };
}

function _parseToolBlocks(text, known = null) {
  if (known) return _findToolCalls(text, known).calls;
  const commands = [];
  TOOL_BLOCK_RE.lastIndex = 0; // regex has /g — reset between calls, a shared module-level regex with lastIndex is a real footgun otherwise
  let m;
  while ((m = TOOL_BLOCK_RE.exec(text || '')) !== null) {
    try {
      const parsed = JSON.parse(m[1].trim());
      if (parsed && parsed.name) commands.push({ id: `call_${commands.length}`, name: parsed.name, arguments: parsed.arguments || {} });
    } catch (_) { /* malformed block — skip it, don't crash the loop over one bad JSON attempt */ }
  }
  return commands;
}

function _toolInstructions(toolSchemas, opts = {}) {
  // §FIXED 2026-09-13 — James: "i bet you its the agent model." Right
  // instinct, exact real cause: runViaAgent() (below) already bakes
  // lib/agent-tools/tool-guide.js's full "how and when to use" prose —
  // name + description + edge-case + prefer-this-over-that, for every
  // real tool — into systemPrompt BEFORE this function ever runs. This
  // function then re-listed every tool's own full description a SECOND
  // time, in a different format, for the exact same real purpose. Two
  // real, independently-built, both-correct pieces that were never
  // reconciled — same collision class as the earlier `tools:[]` fix,
  // just one level up: that one stopped GUARDIAN duplicating the
  // catalog; this stops COPILOT duplicating it against its own already-
  // included guide.
  //
  // guide:true (passed by makeNcpCallModel below, since runViaAgent's
  // systemPrompt always includes toolGuide()) renders ONLY what
  // toolGuide() genuinely does not say — the exact machine-readable
  // calling syntax — plus a bare name list, not a second copy of every
  // description. Defaults to the original, fuller format for any other
  // real caller that hasn't already given the model a guide.
  const list = opts.guide
    ? toolSchemas.map(t => t.function.name).join(', ')
    : toolSchemas.map(t => `- ${t.function.name}: ${t.function.description}`).join('\n');
  return [
    'You have real tools available. To use one, respond with EXACTLY this format (a fenced code block, nothing else in that block):',
    '```tool',
    '{"name": "tool_name_here", "arguments": {"param": "value"}}',
    '```',
    'Only one tool call per response. If you don\'t need a tool, just answer normally in plain text — no fenced block.',
    opts.guide ? 'Available tools (see YOUR TOOLS above for what each does and when to use it):' : 'Available tools:',
    list,
  ].join('\n');
}

// §FIXED 2026-09-13 — James: "i have no idea that the problem. i type
// mdawp in tv ui floating menu cli and it pastes a mountain." Traced:
// every single call to callModel() below rebuilds and resends the
// FULL system context (copilot-context.js's 7-layer L0-L6 assembly +
// axioms + user model + session history + recall context) AND the
// complete tool catalog (_toolInstructions() above, 60+ real tools with
// full descriptions) — regardless of how trivial the actual message is.
// A 5-character "mdawp" produces the exact same multi-thousand-word
// paste as a real, complex request, every time, because nothing here
// ever asked "does the live tab this is going to already have this
// context from a moment ago?"
//
// It usually does: guardian dispatches into ONE real, persistent
// browser tab per provider (clear-glass/src/providers/host.js) that
// keeps its own real conversational memory as long as it stays alive.
// Re-sending the whole mountain on every turn of an ongoing exchange is
// real, unnecessary, repeated cost — the tab already has it.
//
// §HONEST LIMIT — the real provider often isn't resolved yet at this
// point (RAID can still be routing 'auto'), and there is no live,
// cross-process signal here for "was this exact tab destroyed and
// recreated since I last sent full context" — clear-glass/src/
// providers/host.js's own real idle-timeout (IDLE_TIMEOUT_MS, 120000ms
// default) is the only real, named number that bounds how long a tab
// can go quiet before ProviderHost genuinely destroys and later
// recreates it, wiping its conversational memory. Reusing that exact
// constant here, not inventing a new one: a provider heard from within
// the last 120s is treated as still the same live, already-primed tab
// (skip the mountain); anything older, or a provider never primed
// before, gets the real, full context again. When genuinely uncertain
// (provider not yet resolved), this errs toward sending full context —
// an occasional repeated mountain is a real cost, but silently losing
// tool access mid-conversation because a guess about tab freshness was
// wrong would be a worse one.
const PROVIDER_IDLE_MS = 120000; // matches clear-glass/src/providers/host.js's own real IDLE_TIMEOUT_MS
const _lastPrimedAt = new Map(); // provider -> ts of the most recent exchange (full or short)

function _isFreshlyPrimed(provider) {
  if (!provider || provider === 'auto') return false; // unresolved — can't know which tab this is, don't guess
  const last = _lastPrimedAt.get(provider);
  return typeof last === 'number' && (Date.now() - last) < PROVIDER_IDLE_MS;
}

/**
 * makeNcpCallModel(dispatchToAgent) — adapt guardian's NCP dispatch (a
 * browser-driven agent — claude/chatgpt/gemini/mistral/perplexity) into the
 * (messages, toolSchemas) => {text, toolCalls} shape runToolLoop expects.
 * No native function-calling exists on this path; tool calls are parsed
 * from a fenced ```tool block in the plain text response instead.
 *
 * dispatchToAgent(prompt, opts) — a single async call that returns the
 * agent's real text response (e.g. lifeline.js's _tryGuardian shape:
 * {ok, text, confidence}). No separate poll step — NCP dispatch is already
 * one round trip by the time this is called.
 */
// ── 0.39.258 composed mode ──────────────────────────────────────────────────
// James: "not to inject anything into it that i cant edit in the agent settings." A composed caller (idearium's
// repo agent) has already built the whole prompt from blocks the person edits (lib/repo-prompt-blocks.js). Here
// only its two tool placeholders are filled — {tools}: the names in scope; {tool_guide}: tool-guide.js for those
// names — and nothing is added: no system prompt, no identity, no USER:/ASSISTANT: labels, no priming logic.
// Follow-up rounds send ONLY the new tool results, each framed by the caller's 'tool-result' template ({name},
// {result}); with no template a result goes as its bare JSON. A browser tab keeps its own conversation, so the
// earlier turns are never re-pasted.
function _scopeNames(scope) {
  const all = agentTools.getToolSchemas().map(t => t.function.name);
  return Array.isArray(scope) && scope.length ? all.filter(n => scope.includes(n)) : all;
}
function fillToolPlaceholders(text, scope) {
  let out = String(text || '');
  if (out.includes('{tools}')) out = out.split('{tools}').join(_scopeNames(scope).join(', '));
  if (out.includes('{tool_guide}')) {
    let guide = '';
    try { guide = require('../agent-tools/tool-guide.js').toolGuide(_scopeNames(scope)); }
    catch (e) { guide = ''; console.warn(`[copilot/tool-runtime] {tool_guide} could not be built (left empty, not guessed): ${e.message}`); }
    out = out.split('{tool_guide}').join(guide);
  }
  return out;
}
function formatToolResult(template, name, content) {
  if (typeof template !== 'string' || !template) return String(content);
  return template.split('{name}').join(String(name || '')).split('{result}').join(String(content));
}

function makeNcpCallModel(dispatchToAgent, opts = {}) {
  let _composedSent = 0;   // composed mode: how many messages this tab has already been given
  let _offTaskRetried = false;   // §0.60.50 CE3 — one re-prompt per run
  return async function callModel(messages, toolSchemas) {
    if (opts.composed) {
      // First round: the user message exactly as composed. Later rounds: only the tool results since then.
      const fresh = messages.slice(Math.max(_composedSent, 1)).filter(m => m.role === 'user' || m.role === 'tool');
      let out = fresh.map(m => m.role === 'tool' ? formatToolResult(opts.resultTemplate, m.name, m.content) : String(m.content || '')).join('\n\n');
      // §0.60.50 CE2 — Nexus keeps the task (lib/run-state.js); the agent is told it at the head of every follow-up round (tool
      // results only) and at the start of a RESUMED run (attempt > 1: a retry, a fallback, a restart), from the editable
      // 'task-header' block. No run or no template (block off): nothing is added.
      const _hdr = () => { try { return opts.runId && opts.headerTemplate ? require('../../lib/run-state.js').header(opts.runId, opts.headerTemplate) : null; } catch (_) { return null; } };
      const _followUp = _composedSent >= 1;
      if (_followUp || (opts.runAttempt || 1) > 1) { const h = _hdr(); if (h) out = `${h}\n\n${out}`; }
      _composedSent = messages.length;
      _recordInjection({ provider: opts.provider || 'auto', primed: false, composed: true, injectedSystemPrompt: false,
        injectedToolGuide: false, toolCount: toolSchemas.length, promptLength: out.length, idleMsThreshold: PROVIDER_IDLE_MS });
      const result = await dispatchToAgent(out, { ...opts, tools: [] });
      if (!result || !result.ok) {
        const jobId = result && result.jobId;
        const recovered = jobId ? await _fetchGuardianResponse(jobId) : null;
        if (recovered && recovered.response) return { text: recovered.response, toolCalls: null, viaLedgerFallback: true, recoveredJobId: jobId };
        const why = (result && result.error) || 'no response';
        return { text: (result && result.text) || `[NCP dispatch failed — ${why}]`, toolCalls: null, failed: !(result && result.text), error: why, jobId: jobId || null };
      }
      const _known = (opts.toolScope && opts.toolScope.length ? opts.toolScope : toolSchemas.map(t => t.function.name));
      let found = _findToolCalls(result.text, _known);
      // §0.60.50 CE3 — the reply must show the agent still has the task (lib/step-gates/reply.on_task.step_gate): a reply that
      // hands the task back to the person ("What would you like me to do with this material?") and calls no tool is blocked
      // AT THIS STEP — an event (step.blocked), not a result — and the round is sent once more with the task header (the
      // re-prompt is the editable block, nothing else). Only with a run and a header; one retry; then the reply stands.
      if (!found.calls.length && opts.runId && opts.headerTemplate && !_offTaskRetried) {
        let g = null; try { g = require('../../lib/step-gate.js').gate('reply.on_task', { text: result.text }, { source: 'copilot.tool-runtime', causedBy: opts.runId }); } catch (_) {}
        if (g && !g.ok) {
          _offTaskRetried = true;
          const h = _hdr();
          if (h) {
            try { require('../../lib/run-state.js').note(opts.runId, 'off-task', g.reasons.map(r => r.reason).join('; ')); } catch (_) {}
            const again = await dispatchToAgent(h, { ...opts, tools: [] });
            if (again && again.ok && again.text) {
              const f2 = _findToolCalls(again.text, _known);
              return { text: f2.calls.length ? f2.text : again.text, toolCalls: f2.calls.length ? f2.calls : null, reprompted: true };
            }
          }
        }
      }
      return { text: found.calls.length ? found.text : result.text, toolCalls: found.calls.length ? found.calls : null };
    }
    // §EXTENDED 2026-08-13 (P8) — a hat with a toolScope narrows which
    // tools are even OFFERED, not just which are allowed to run. A
    // "debugging hat" scoped to {read_file, diagnose} should never see
    // schedule_task in its own instructions — narrower is honest, not
    // just enforced after the fact.
    const scoped = opts.toolScope && opts.toolScope.length
      ? toolSchemas.filter(t => opts.toolScope.includes(t.function.name))
      : toolSchemas;

    const system = messages.find(m => m.role === 'system')?.content || '';
    const convo = messages
      .filter(m => m.role !== 'system')
      .map(m => {
        if (m.role === 'tool') return `[tool result — ${m.name}] ${m.content}`;
        if (m.role === 'assistant') return `ASSISTANT: ${m.content || ''}`;
        return `USER: ${m.content || ''}`;
      })
      .join('\n');

    const primed = _isFreshlyPrimed(opts.provider);
    const fullPrompt = primed
      ? convo // already has real, live tools/context from moments ago — just the real new turn
      : [system, _toolInstructions(scoped, { guide: true }), convo].filter(Boolean).join('\n\n');
    const _lastPrimedTs = _lastPrimedAt.get(opts.provider);
    _recordInjection({
      provider: opts.provider || 'auto',
      primed,
      injectedSystemPrompt: !primed,
      injectedToolGuide: !primed,
      toolCount: scoped.length,
      promptLength: fullPrompt.length,
      idleMsThreshold: PROVIDER_IDLE_MS,
      ...(typeof _lastPrimedTs === 'number' ? { msSinceLastPrimed: Date.now() - _lastPrimedTs } : {}),
    });
    if (opts.provider && opts.provider !== 'auto') _lastPrimedAt.set(opts.provider, Date.now());
    // §FIXED 2026-09-13 — James: screenshots showing chatgpt's real,
    // dispatched prompt with TWO complete, DIFFERENT-SYNTAX tool catalogs
    // stacked in one message ([[TOOL: name {...}]] followed by a second,
    // full ```tool``` fenced-block catalog) — the exact same class of bug
    // guardian/ask.js's own 2026-09-02 fix already found and fixed for
    // ITS OWN internal manifest ("two independent tool-call mechanisms...
    // never reconciled"), but not for this specific chain: fullPrompt
    // above ALREADY embeds this loop's own complete _toolInstructions(),
    // and dispatchToAgent (copilot/lifeline.js's _tryGuardian) defaults
    // `tools: opts.tools || ESCALATION_TOOLS` — opts here never set
    // `tools`, so ESCALATION_TOOLS fell through every time, and
    // guardian/userscript-<agent>.js's own _buildToolsHeader(tools) then
    // prepended a SECOND, complete, [[TOOL:...]]-syntax catalog on top.
    // Real fix, at the source rather than patched downstream: this loop
    // is always the single source of truth for tool instructions once
    // fullPrompt is built, so it explicitly tells guardian not to build
    // its own — `tools:[]` is truthy (empty array), so it overrides the
    // `|| ESCALATION_TOOLS` fallback correctly rather than being treated
    // as unset.
    const result = await dispatchToAgent(fullPrompt, { ...opts, tools: [] });
    if (!result || !result.ok) {
      // §FIXED 2026-09-11 — this used to always return the canned
      // '[NCP dispatch failed — no response]' string, the exact string
      // shown in the screenshot even though the provider had already
      // answered correctly. Real cause traced to copilot/lifeline.js's
      // _tryGuardian discarding result.jobId on this exact failure path
      // (fixed there too, same pass) — without a jobId there was never
      // anything to recover from. With it, guardian's own GET
      // /response/:jobId (already real, already more resilient than the
      // in-memory-only path that failed) can often still answer.
      const jobId = result && result.jobId;
      const recovered = jobId ? await _fetchGuardianResponse(jobId) : null;
      if (recovered && recovered.response) {
        // §HONEST, per "nothing pretends to work" — a recovered answer
        // is not the same as a live round trip and must stay
        // distinguishable downstream, not silently presented as identical.
        return { text: recovered.response, toolCalls: null, viaLedgerFallback: true, recoveredJobId: jobId };
      }
      // §FIXED 2026-09-13 — James: "with the no response, need to know
      // why, like give me gap or error id... everything error needs to
      // log for every system." This fallback previously returned a bare
      // string with nothing behind it — no id, no record of promptLen/
      // provider/jobId to actually investigate why. Every other failure
      // branch in this same function already reports to lib/gap-field.js
      // (copilot/lifeline.js's own _tryGuardian does too, on its own
      // throw/empty-response paths) — this was the one silent gap in an
      // otherwise-consistent pattern. type/dedup_key stay stable per
      // provider so repeat failures bump occurrences on the same real
      // gap row instead of creating a new one every time (see this
      // file's own _dedupKey — same discipline as every other reporter).
      let gapUuid = null;
      try {
        const gapField = require('../../lib/gap-field.js');
        const rep = gapField.report({
          type: 'copilot.ncp-dispatch-no-response',
          body: `NCP dispatch returned no usable response for provider "${opts.provider || 'unknown'}"` +
            (jobId ? ` (jobId ${jobId}, GET /response/:jobId recovery also came back empty)` : ' (no jobId — recovery was never reachable)'),
          source: opts.provider || 'copilot',
          domain: 'system',
          severity: 'medium',
          meta: {
            jobId,
            provider: opts.provider || null,
            promptLength: fullPrompt.length,
            recoveryAttempted: !!jobId,
            resultError: (result && result.error) || null,
          },
        });
        gapUuid = rep.gap && rep.gap.uuid;
      } catch (e) {
        console.warn(`[copilot/tool-runtime] gap report for NCP no-response failed (non-fatal): ${e.message}`);
      }
      // 0.39.257 — marked as a failure, with guardian's own reason (ask.js says which gate it stopped at) and
      // the jobId (its reply may still come), so runToolLoop ends the run as a failure instead of returning this
      // text as the answer, and the caller can watch for the late reply.
      const why = (result && result.error) || 'no response';
      return {
        text: (result && result.text) || `[NCP dispatch failed — ${why}${gapUuid ? ` — gap ${gapUuid}` : ''}]`,
        toolCalls: null,
        gapUuid,
        failed: !(result && result.text), error: why, jobId: jobId || null,
      };
    }

    // Strip the tool call out of the visible text if a call was made — the
    // JSON is machine-facing, not something the loop should echo back as if it
    // were a real answer once a real tool call is going to run. Enforcement of
    // opts.toolScope lives in runToolLoop's allowedTools (lib/agent-tools/
    // index.js); the known list here only decides what COUNTS as a call.
    const found = _findToolCalls(result.text, scoped.map(t => t.function.name));
    return { text: found.calls.length ? found.text : result.text, toolCalls: found.calls.length ? found.calls : null };
  };
}

/**
 * runViaAgent(agent, dispatchToAgent, userPrompt, opts) — the NCP-agent
 * equivalent of run() below. "Co-pilot is the hat, the agents are who wear
 * them" — whichever agent is dispatched to gets the SAME tool loop, same
 * system prompt discipline (tool-guide, memory, live stream), as ollama.
 */
async function runViaAgent(agent, dispatchToAgent, userPrompt, opts = {}) {
  // §FIXED 2026-09-13 — provider was never actually threaded into
  // makeNcpCallModel's opts (only modelOpts/toolScope were), so the
  // real, resolved agent this call is going to was invisible inside
  // callModel() — the "skip resending full context to an already-primed
  // tab" check above could never fire, since opts.provider was always
  // undefined regardless of which real agent this dispatch targets.
  const callModel = makeNcpCallModel(dispatchToAgent, { ...(opts.modelOpts || {}), toolScope: opts.toolScope, provider: agent,
    composed: !!opts.composed, resultTemplate: opts.resultTemplate || null,
    runId: opts.runId || null, headerTemplate: opts.headerTemplate || null, runAttempt: opts.runAttempt || 1 });   // §0.60.50 CE1-CE3
  if (opts.composed) {
    // 0.39.258 — the caller's prompt is the whole prompt; nothing of copilot's own is added.
    return agentTools.runToolLoop(callModel, '', fillToolPlaceholders(userPrompt, opts.toolScope), {
      maxIterations: opts.maxIterations || 6, allowedTools: opts.toolScope || undefined, context: opts.context || null,
      maxToolErrors: opts.maxToolErrors || 0, onToolCall: opts.onToolCall || null,   // §CT6/CT8
    });
  }
  // 0.39.257 — opts.identity: who this run is (a repo's project agent says so, instead of "the NEXUS co-pilot");
  // opts.context: what its tools work in (context.repoDir → file tools default to that repo, lib/agent-tools/tool-root.js).
  const systemPrompt = [
    opts.identity ? `${opts.identity}\nYou are running as ${agent}. You have tools; use them to read files, run diagnostics, query memory, and act on the system.`
      : `You are the NEXUS co-pilot, currently running as ${agent}. You have tools; use them to read files, run diagnostics, query memory, and act on the system.`,
    'ALWAYS look for a tool that can fulfill the request before answering from memory or escalating. Prefer a tool over a guess.',
    (() => { try { return 'YOUR TOOLS (how and when to use them):\n' + require('../agent-tools/tool-guide.js').toolGuide(opts.toolScope); } catch { return ''; } })(),   // 0.60.780 — the scope only
    opts.personaPrompt ? `\nYOUR CURRENT PERSONA (this hat):\n${opts.personaPrompt}` : '',
    opts.memory ? `\nWHAT YOU REMEMBER ABOUT THIS USER AND SYSTEM:\n${opts.memory}` : '',
    opts.streamDigest ? `\nLIVE SYSTEM STREAM (most recent events):\n${opts.streamDigest}` : '',
  ].filter(Boolean).join('\n');

  return agentTools.runToolLoop(callModel, systemPrompt, userPrompt, {
    maxIterations: opts.maxIterations || 6,
    allowedTools: opts.toolScope || undefined,
    context: opts.context || null,
    maxToolErrors: opts.maxToolErrors || 0, onToolCall: opts.onToolCall || null,   // §CT6/CT8
  });
}

/**
 * run(opts) — the P1 entry point copilot/server.js calls.
 *
 * @param {object} o
 *   o.userPrompt   — the user's request
 *   o.dispatch     — copilot's _dispatchToOllama
 *   o.pollJob      — copilot's job-poll resolver
 *   o.memory       — persistent user-model context string (P2), optional
 *   o.streamDigest — live normalized event stream string (P3), optional
 *   o.maxIterations
 * @returns {Promise<{text, iterations, toolCallLog}>}
 */
async function run(o = {}) {
  if (!o.dispatch || !o.pollJob) throw new Error('[tool-runtime] dispatch and pollJob are required');
  const callModel = makeOllamaCallModel(o.dispatch, o.pollJob, { ...(o.modelOpts || {}), toolScope: o.toolScope || undefined,
    composed: !!o.composed, resultTemplate: o.resultTemplate || null,
    worksetTemplate: o.worksetTemplate || null, worksetBudget: o.worksetBudget || null, question: o.question || null,   // §0.39.337 SB37
    checklist: o.checklist || null,   // §0.39.339 SB39 — the checklist seeds the working set
    agentId: o.context && o.context.agentId || null, sessionId: o.sessionId || null });
  if (o.composed) {
    // 0.39.258 — as runViaAgent: the caller's prompt is the whole prompt.
    const loop = await agentTools.runToolLoop(callModel, '', fillToolPlaceholders(o.userPrompt, o.toolScope), {
      maxIterations: o.maxIterations || 6, allowedTools: o.toolScope || undefined, context: o.context || null,
      maxToolErrors: o.maxToolErrors || 0, onToolCall: o.onToolCall || null,   // §CT6/CT8
    });
    const w = callModel.workset();
    return w ? { ...loop, workset: w } : loop;
  }

  // The system prompt carries co-pilot's identity + persistent memory (P2) +
  // the live continuous stream (P3). Both are optional and injected, so P1
  // works alone and P2/P3 enrich it without changing this contract.
  const systemPrompt = [
    o.identity ? `${o.identity}\nYou have tools; use them to read files, run diagnostics, query memory, and act on the system.`   // 0.39.257
      : 'You are the NEXUS co-pilot. You have tools; use them to read files, run diagnostics, query memory, and act on the system.',
    'ALWAYS look for a tool that can fulfill the request before answering from memory or escalating. Prefer a tool over a guess.',
    // 0.60.780 — only the tools in scope are described (toolGuide(names)): all of them are ~9k tokens, past a 3b's 8k window
    (() => { try { return 'YOUR TOOLS (how and when to use them):\n' + require('../agent-tools/tool-guide.js').toolGuide(o.toolScope); } catch { return ''; } })(),
    o.memory ? `\nWHAT YOU REMEMBER ABOUT THIS USER AND SYSTEM:\n${o.memory}` : '',
    o.streamDigest ? `\nLIVE SYSTEM STREAM (most recent events):\n${o.streamDigest}` : '',
  ].filter(Boolean).join('\n');

  return agentTools.runToolLoop(callModel, systemPrompt, o.userPrompt, {
    maxIterations: o.maxIterations || 6,
    allowedTools: o.toolScope || undefined,   // 0.39.257 — enforced, as runViaAgent already was
    context: o.context || null,
    maxToolErrors: o.maxToolErrors || 0, onToolCall: o.onToolCall || null,   // §CT6/CT8
  });
}

// §CT8 0.39.352 — James: "i want to see the agents activity in the code tab, in real time". The caller names a sink
// (body.tools.progressUrl); each tool call is POSTed there as it starts and ends. Loopback only — a prompt cannot make
// copilot post to another host — and fire and forget: a sink that is down never slows or stops the run.
function toolEventSink(url, extra = {}, post = null) {
  if (!url || typeof url !== 'string') return null;
  let u; try { u = new URL(url); } catch (_) { return null; }
  if (u.protocol !== 'http:' || !['127.0.0.1', 'localhost', '::1', '[::1]'].includes(u.hostname)) return null;
  return (ev) => {
    let args = null; try { args = JSON.stringify(ev.arguments || {}).slice(0, 300); } catch (_) {}
    const data = JSON.stringify({ ...extra, state: ev.state, name: ev.name, args, iteration: ev.iteration, error: ev.error || null, at: ev.at || Date.now() });
    if (post) return post(u, data);   // tests
    const req = require('http').request({ hostname: u.hostname.replace(/^\[|\]$/g, ''), port: u.port || 80, path: u.pathname + u.search, method: 'POST',
      headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) }, timeout: 2000 }, (r) => r.resume());
    req.on('error', () => {}); req.on('timeout', () => req.destroy());
    req.end(data);
  };
}

// §0.39.356 LS2 — the stream sink: the toolEventSink's rules (loopback only, fire and forget, 2 s), for what the model
// writes. ev: { event: dispatched | chunk | complete | error | timeout, jobId, model, text, fullLen, generating, chars }
function streamSink(url, extra = {}, post = null) {
  if (!url || typeof url !== 'string') return null;
  let u; try { u = new URL(url); } catch (_) { return null; }
  if (u.protocol !== 'http:' || !['127.0.0.1', 'localhost', '::1', '[::1]'].includes(u.hostname)) return null;
  return (ev) => {
    const data = JSON.stringify({ ...extra, ...ev, text: typeof ev.text === 'string' ? ev.text.slice(-20000) : undefined, at: Date.now() });
    if (post) return post(u, data);   // tests
    const req = require('http').request({ hostname: u.hostname.replace(/^\[|\]$/g, ''), port: u.port || 80, path: u.pathname + u.search, method: 'POST',
      headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) }, timeout: 2000 }, (r) => r.resume());
    req.on('error', () => {}); req.on('timeout', () => req.destroy());
    req.end(data);
  };
}

// ── CR2, 2026-12-17 — what was asked of copilot's :3750 is done here, by inference itself (James Brooks: "break down copilot. retire it"). serve(path, body) answers
// { status, json }; ask(path, body, ms) is the same from another system's process: it runs in a thread of its own, so a tool that reads the whole tree (30 s)
// never holds the page of who asked. No port, no process.
const WAIT_MS = Number(process.env.INFERENCE_JOB_MAX_WAIT_MS) || 660000, POLL_MS = 700;

function defaultBackend(provider) {
  const p = String(provider || process.env.COPILOT_DEFAULT_PROVIDER || 'auto');
  if (p === 'guardian') return { provider: p, backend: 'guardian', agent: null, note: 'guardian picks the agent (RAID)' };
  if (['ollama', 'auto', 'copilot'].includes(p)) return { provider: p, backend: 'ollama', agent: null };
  return { provider: p, backend: 'guardian', agent: p };
}

/** a job's answer, waited for; sink is told what is written as it is written */
async function waitJob(ref, sink = null) {
  if (!ref || !ref.jobId) return { text: '', failed: true, error: 'inference refused the job: ' + String((ref && ref.error) || 'no reason given').slice(0, 300), toolCalls: null };
  const L = require('../lifeline/lifeline.js'), end = Date.now() + WAIT_MS;
  let said = '';
  if (sink) sink({ event: 'dispatched', jobId: ref.jobId, generating: true });
  while (Date.now() < end) {
    await new Promise(r => setTimeout(r, POLL_MS));
    const job = await L.jobOfInference(ref.jobId);
    if (!job) continue;
    const text = String(job.result || job.partial || '');
    if (sink && text.length > said.length) sink({ event: 'chunk', jobId: ref.jobId, model: job.model || null, text: text.slice(said.length), fullLen: text.length, generating: true });
    if (text.length > said.length) said = text;
    if (job.status === 'complete' || job.status === 'failed') {
      const failed = job.status === 'failed';
      if (sink) sink({ event: failed ? 'error' : 'complete', jobId: ref.jobId, model: job.model || null, chars: said.length, generating: false });
      return { text: said, modelUsed: job.model || null, failed, error: failed ? 'the model job failed: ' + String(job.error || '').slice(0, 300) : null, toolCalls: null };
    }
  }
  if (sink) sink({ event: 'timeout', jobId: ref.jobId, generating: false });
  return { text: said, timedOut: true, toolCalls: null };
}

async function _prompt(given) {
  // who answers: the backend named, else what the provider named means (ollama, guardian, an agent of it; nothing or copilot: the default)
  const at = given.backend === 'guardian' || given.backend === 'ollama' ? {} : defaultBackend(given.provider === 'copilot' ? null : given.provider === 'auto' ? 'guardian' : given.provider);
  const b = { ...given, ...(at.backend ? { backend: at.backend, agent: given.agent || at.agent || undefined } : {}) };
  const L = require('../lifeline/lifeline.js'), crypto = require('crypto');
  const prompt = (b.systemExtra ? String(b.systemExtra) + '\n\n' : '') + String(b.prompt || '');
  if (!String(b.prompt || '').trim()) return { status: 400, json: { ok: false, error: 'prompt required' } };
  const requestId = b.requestId || crypto.randomUUID(), guardian = b.backend === 'guardian';
  const model = !guardian && typeof b.model === 'string' && b.model.trim() ? b.model.trim() : undefined;
  if (!b.tools || typeof b.tools !== 'object') {
    if (guardian) {
      const r = await L.dispatchToNcpAgent(prompt, { provider: b.agent || undefined, agentId: b.agentId || undefined, timeoutMs: b.timeoutMs || undefined, requestId, sessionId: b.sessionId, canonical: b.canonical });
      return r && (r.ok || r.text) ? { status: 200, json: { ok: true, text: r.text, provider_used: r.provider || b.agent, requestId } }
        : { status: 502, json: { ok: false, error: (r && r.error) || 'guardian gave no answer', jobId: (r && r.jobId) || null, requestId } };
    }
    const r = await waitJob(await L.askInference(prompt, { model, agentId: b.agentId, maxTokens: b.maxTokens }));
    return r.text && !r.failed ? { status: 200, json: { ok: true, text: r.text, provider_used: 'ollama', model_used: r.modelUsed, requestId } } : { status: 502, json: { ok: false, error: r.error || 'the model gave no answer in time', requestId } };
  }
  const T = b.tools, scope = Array.isArray(T.scope) && T.scope.length ? T.scope : undefined;
  const context = T.repoDir || T.repoUuid ? { repoDir: T.repoDir ? String(T.repoDir) : null, agentId: b.agentId || null, repoUuid: T.repoUuid ? String(T.repoUuid) : null } : null;
  const maxIterations = Math.min(Math.max(parseInt(T.maxIterations, 10) || 6, 1), 12), maxToolErrors = Math.min(Math.max(parseInt(T.maxToolErrors, 10) || 0, 0), 20);
  const who = { session: b.sessionId || null, repoUuid: T.repoUuid ? String(T.repoUuid) : null };
  const sink = toolEventSink(T.progressUrl, who), runId = typeof T.runId === 'string' && T.runId ? T.runId : null;
  const onToolCall = !runId && !sink ? null : (ev) => {
    if (sink) { try { sink(ev); } catch (_) {} }
    if (runId && ev && (ev.state === 'ok' || ev.state === 'failed')) { try { require('../../lib/run-state.js').step(runId, { name: ev.name, arguments: ev.arguments, ok: !ev.error, error: ev.error, iteration: ev.iteration, result: ev.result }); } catch (_) {} }
  };
  const composed = T.composed === true, identity = !composed && typeof T.identity === 'string' && T.identity.trim() ? T.identity.trim() : null;
  const resultTemplate = composed && typeof T.resultTemplate === 'string' ? T.resultTemplate : null;
  const base = { identity, context, toolScope: scope, maxIterations, composed, resultTemplate, maxToolErrors, onToolCall };
  let loop, used = null;
  if (guardian) {
    let canon = typeof b.canonical === 'string' ? b.canonical : undefined;
    loop = await runViaAgent(b.agent || 'guardian', (full, o = {}) => { const x = canon; canon = undefined; return L.dispatchToNcpAgent(full, { ...o, provider: b.agent || undefined, agentId: b.agentId || undefined, timeoutMs: b.timeoutMs || undefined, requestId, sessionId: b.sessionId, canonical: x }); },
      prompt, { ...base, runId, runAttempt: T.runAttempt, headerTemplate: T.headerTemplate });
  } else {
    const stream = streamSink(T.streamUrl, who);
    loop = await run({ ...base, userPrompt: prompt, worksetTemplate: composed && typeof T.worksetTemplate === 'string' ? T.worksetTemplate : null, question: typeof T.question === 'string' ? T.question : null,
      sessionId: b.sessionId, checklist: Array.isArray(T.checklist) ? T.checklist.slice(0, 20) : null,
      dispatch: (convo, sys) => L.askInference(composed ? convo : `SYSTEM CONTEXT:\n${sys}\n\nUSER: ${convo}\nANSWER: `, { model, agentId: b.agentId || b.sessionId }),
      pollJob: async (ref) => { const r = await waitJob(ref, stream); used = r.modelUsed || used; return r; } });
  }
  const gave = (x) => { if (x == null) return null; let s; try { s = typeof x === 'string' ? x : JSON.stringify(x); } catch (_) { s = String(x); } return s.length > 1200 ? s.slice(0, 1200) + '…' : s; };
  const toolCallLog = (loop.toolCallLog || []).map(x => ({ name: x.name, arguments: x.arguments, iteration: x.iteration, scopeRejected: !!x.scopeRejected, ok: !(x.result && x.result.error),
    error: x.result && x.result.error ? String(x.result.error).slice(0, 300) : null, result: x.result && !x.result.error ? gave(x.result) : null }));
  const tools = { scope: scope ? scope.length : 'all', iterations: loop.iterations, calls: toolCallLog.length };
  if (loop.failed) return { status: 502, json: { ok: false, error: loop.error, ...(loop.toolErrors ? { toolErrors: true } : {}), jobId: loop.jobId || null, toolCallLog, tools, requestId } };
  return { status: 200, json: { ok: true, text: loop.text, ...(loop.workset ? { workset: loop.workset } : {}), provider_used: guardian ? (b.agent || 'guardian') : 'ollama', model_used: used || model || null, toolCallLog, tools, requestId } };
}

async function serve(where, body, m = null) {
  const u = new URL(where, 'http://inference'), b = body || {};
  try {
    if (u.pathname === '/api/prompt') return await _prompt(b);
    if (u.pathname === '/api/prompt/tools') {
      const r = await run({ userPrompt: String(b.prompt || ''), maxIterations: Math.min(Math.max(parseInt(b.maxIterations, 10) || 6, 1), 12), sessionId: b.sessionId, dispatch: (c, sys) => require('../lifeline/lifeline.js').askInference(`${sys}\n\n${c}`, { agentId: b.sessionId }), pollJob: (ref) => waitJob(ref) });
      return r.failed ? { status: 502, json: { ok: false, error: r.error } } : { status: 200, json: { ok: true, text: r.text, iterations: r.iterations } };
    }
    if (u.pathname === '/api/prompt/fulfill') {
      const r = await require('../intuition/adaptive-fulfillment.js').fulfill(String(b.prompt || ''), async (p) => { const x = await _prompt({ prompt: p, backend: 'ollama' }); return { ok: !!x.json.ok, text: x.json.text || '', error: x.json.error }; }, { maxAttempts: b.maxAttempts });
      return { status: r.ok === false ? 502 : 200, json: r };
    }
    // the person model's and the applications' own routes, each in its component: their rules (what only he may approve) are theirs
    for (const R of ['../brain/person-model/routes.js', '../activity-recall/opportunity.js']) {
      let out = null;
      const took = await require(R).handle(null, null, { method: m || (body ? 'POST' : 'GET'), url: u, pathname: u.pathname, json: (_, status, json) => { out = { status, json }; }, readBody: async () => b });
      if (took && out) return out;
    }
    if (u.pathname === '/api/prompt/resolve') return { status: 200, json: { ok: true, ...defaultBackend() } };
    if (u.pathname === '/api/route') {
      const AP = require('../agent-system/agent-providers.js'), url = process.env.GUARDIAN_URL || 'http://127.0.0.1:7820';
      const [tabs, ready] = await Promise.all([AP.guardianTabs({ url }), AP.guardianReady({ url })]);
      return { status: 200, json: require('../../lib/model-door.js').route(b, { defaultProvider: defaultBackend().provider, resolve: defaultBackend, tabs, ready }) };
    }
    if (u.pathname === '/api/route/outcome') { const r = require('../../lib/model-door.js').outcome(b); return { status: r.ok ? 200 : 400, json: r }; }
    if (u.pathname === '/api/reword') {
      const r = await require('../lifeline/reword.js').reword({ text: b.text, key: b.key || 'default', n: Math.min(Math.max(parseInt(b.n, 10) || 3, 1), 5), model: b.model || null, useModel: b.useModel !== false, guidance: typeof b.guidance === 'string' ? b.guidance : '' });
      return { status: r.ok ? 200 : 400, json: r };
    }
    if (u.pathname === '/api/tools/list') {
      const C = require('../agent-tools/tool-catalog.js'), q = u.searchParams;
      const scope = q.get('scope') ? q.get('scope').split(',').map(x => x.trim()).filter(Boolean) : null;
      let noteFor = null; try { noteFor = require('../agent-tools/tool-guide.js').noteFor; } catch (_) {}
      const all = C.catalog({ tools: [...agentTools.TOOLS.values()], noteFor, scope }), tools = C.search(all, q.get('q') || '');
      // PG16b (a) 2026-12-19: each tool's record (inference/agent-tools/index.js keeps it); a tool with no row yet, its failures from fault_log
      try {
        const jaa = require('../../cortex/memory/jaa-db.js').jaaDB;
        // three tool threads, each its own copy of the store: read what the others wrote before reading the records
        try { jaa.reloadTable('tool_record'); jaa.reloadTable('fault_log'); } catch (_) {}
        const rec = new Map(jaa.query('tool_record').map(r => [r.name, r])), seen = new Map();
        for (const f of jaa.query('fault_log', r => r.system === 'agent-tools')) { const s = seen.get(f.component) || { ok: 0, failed: 0, last: null, before: true, at: 0, why: null }; s.failed++; if ((f.ts || 0) >= s.at) { s.at = f.ts || 0; const e = f.error || (f.meta && f.meta.error); s.why = e ? String(e).slice(0, 300) : null; } seen.set(f.component, s); }
        for (const t of tools) { const r = rec.get(t.name) || seen.get(t.name); t.record = r ? { ok: r.ok || 0, failed: r.failed || 0, last: r.last || null, before: !!r.before, at: r.at || null, why: r.why || null } : null; }
      } catch (_) { /* the record is additive: the list is unaffected */ }
      return { status: 200, json: { ok: true, total: all.length, count: tools.length, groups: C.GROUPS.map(g => ({ id: g.id, title: g.title })), tools } };
    }
    if (u.pathname === '/api/tools/run') {
      if (!b.name) return { status: 400, json: { ok: false, error: 'name required' } };
      if (Array.isArray(b.scope) && b.scope.length && !b.scope.includes(b.name)) return { status: 403, json: { ok: false, error: `"${b.name}" is outside this caller's tool scope — not run` } };
      if (!agentTools.TOOLS.has(b.name)) return { status: 404, json: { ok: false, error: `no tool "${b.name}"` } };
      const result = await agentTools.executeTool(b.name, b.args || {}, { context: b.context || null, agent: typeof b.agent === 'string' && b.agent ? b.agent.slice(0, 64) : 'idearium' });
      return { status: 200, json: { ok: !(result && result.error), name: b.name, result } };
    }
    return { status: 404, json: { ok: false, error: `inference does not answer ${u.pathname}` } };
  } catch (e) { return { status: 500, json: { ok: false, error: e.message } }; }
}

// 2026-12-17: one thread for all meant one tool that reads the whole tree held every other ask (the page said "no route: timed out"). An ask goes to a
// thread with nothing to do; with none, another is begun, up to THREADS; then to the one with the least waiting.
const THREADS = 3; let _threads = []; const _waiting = new Map(); let _n = 0;
function _free() {
  const busy = (w) => { let n = 0; for (const v of _waiting.values()) if (v.w === w) n++; return n; };
  const by = _threads.map((w) => ({ w, n: busy(w) })).sort((a, b) => a.n - b.n);
  if (by.length && (by[0].n === 0 || by.length >= THREADS)) return by[0].w;
  const w = _start(); _threads.push(w); return w;
}
function _start() {
  const { Worker } = require('worker_threads');
  const w = new Worker(__filename, { workerData: { inferenceToolRuntime: true } });
  const gone = (why) => { _threads = _threads.filter((x) => x !== w); for (const [k, v] of _waiting) if (v.w === w) { _waiting.delete(k); v.done({ status: 502, json: { ok: false, error: 'inference\'s tool thread ended: ' + why } }); } };
  w.on('message', (m) => { const v = _waiting.get(m.id); if (v) { _waiting.delete(m.id); v.done(m.r); } });
  w.on('error', (e) => gone(e.message)); w.on('exit', (code) => gone('exit ' + code));
  w.unref();
  return w;
}
function ask(where, body, ms = 30000, method = null) {
  return new Promise((resolve) => {
    const w = _free(), id = ++_n;
    const t = setTimeout(() => { if (_waiting.delete(id)) resolve({ status: 0, json: { ok: false, error: `timed out after ${ms}ms` } }); }, ms);
    _waiting.set(id, { w, done: (r) => { clearTimeout(t); resolve(r); } });
    w.postMessage({ id, method, where, body: body == null ? null : JSON.parse(JSON.stringify(body)) });
  });
}
{ const W = require('worker_threads');
  if (!W.isMainThread && W.workerData && W.workerData.inferenceToolRuntime) W.parentPort.on('message', async (m) => { const r = await serve(m.where, m.body, m.method); W.parentPort.postMessage({ id: m.id, r: JSON.parse(JSON.stringify(r)) }); }); }

module.exports = { defaultBackend, serve, ask, waitJob, toolEventSink, streamSink, run, runViaAgent, makeOllamaCallModel, makeNcpCallModel, fillToolPlaceholders, formatToolResult, _extractToolCalls, _parseToolBlocks, _findToolCalls, toolCount: () => agentTools.TOOLS.size };
