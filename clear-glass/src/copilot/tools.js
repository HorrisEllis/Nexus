'use strict';
/**
 * src/copilot/tools.js — Co-pilot Tool Registry
 * UUID: cg-copilot-tools-v1-0000-0000-000000000022
 *
 * Every Clear Glass capability the co-pilot can invoke, declared as tools.
 * The co-pilot system prompt includes this registry so it knows what it can do.
 * Tool calls arrive as ```driver blocks or ```tool blocks in the response.
 * The bridge parses them and dispatches via the SISO bus.
 *
 * Tools are grouped by category:
 *   browser   — navigation, screenshots, DOM
 *   guardian  — dispatch jobs, check providers, SEAM sessions
 *   cortex    — memory, gaps, CFR, RAID
 *   agent     — context switching, fingerprints, mesh
 *   session   — bookmarks, rewind, cookies
 *   system    — diagnostics, URL listeners, options
 */

const TOOLS = [
  // ── The interaction field (0.39.279) — see the page as numbered x/y/z targets, then act on a number ──
  { name: 'field',            cat: 'field',    desc: 'Map the page: every clickable/typable thing numbered, with centre (x,y) and z (0 = on top; >0 = covered). overlay:true draws the numbers', params: { overlay: 'boolean?', offscreen: 'boolean?' } },
  { name: 'pointer',          cat: 'field',    desc: 'Act on field target n (or x,y): do click|double|right|move|scroll|type (text), via native|eros (human-paced ErosmancerOS input)', params: { n: 'number?', x: 'number?', y: 'number?', do: 'string?', text: 'string?', via: 'string?' } },
  { name: 'at',               cat: 'field',    desc: 'What is under a point, top layer first', params: { x: 'number', y: 'number' } },
  { name: 'spotlight',        cat: 'field',    desc: 'Show James what you are looking at: a ring + label on target n / selector / x,y,w,h (off:true clears)', params: { n: 'number?', selector: 'string?', label: 'string?' } },
  { name: 'fieldOff',         cat: 'field',    desc: 'Remove the drawn field and spotlight', params: {} },
  // ── The page map (0.60.175) — the page as blocks, chunks and a map that learns per site; intent → the block to act on ──
  { name: 'pageMap',          cat: 'page',     desc: 'Map the page: regions, forms (fields, required, submit), actions, headings as short lines; what changed since the last visit to this kind of page', params: { maxBlocks: 'number?' } },
  { name: 'pageFind',         cat: 'page',     desc: 'Intent → the blocks to act on, ranked, each with selector, address, centre (cx,cy) and why (words, kind, covered, stable, worked before)', params: { intent: 'string', fresh: 'boolean?' } },
  { name: 'pageOutcome',      cat: 'page',     desc: 'Tell the map what happened when you acted on a pageFind target (ok true/false) — it learns per site', params: { intent: 'string', id: 'string', ok: 'boolean' } },
  { name: 'pageChunks',       cat: 'page',     desc: 'The page as chunks of text by section (or only the chunks a query hits) — for reading, analysing, reverse engineering', params: { query: 'string?', maxChars: 'number?' } },
  { name: 'pageScrape',       cat: 'page',     desc: 'The whole page as markdown by section (format md) or blocks + chunks + map (format json)', params: { format: 'string?' } },
  // ── Browser ────────────────────────────────────────────────────────────
  { name: 'navigate',         cat: 'browser',  desc: 'Navigate to URL', params: { url: 'string', agentId: 'string?' } },
  { name: 'click',            cat: 'browser',  desc: 'Click element by selector or coords', params: { selector: 'string?', x: 'number?', y: 'number?' } },
  { name: 'type',             cat: 'browser',  desc: 'Type text into element', params: { selector: 'string', text: 'string', clearFirst: 'boolean?' } },
  { name: 'scroll',           cat: 'browser',  desc: 'Scroll page', params: { deltaY: 'number?' } },
  { name: 'screenshot',       cat: 'browser',  desc: 'Take screenshot of current page', params: {} },
  { name: 'eval',             cat: 'browser',  desc: 'Execute JS in page context', params: { code: 'string' } },
  { name: 'waitFor',          cat: 'browser',  desc: 'Wait for selector to appear', params: { selector: 'string', timeout: 'number?' } },
  { name: 'back',             cat: 'browser',  desc: 'Navigate back', params: {} },
  { name: 'forward',          cat: 'browser',  desc: 'Navigate forward', params: {} },
  { name: 'reload',           cat: 'browser',  desc: 'Reload current page', params: {} },
  { name: 'getUrl',           cat: 'browser',  desc: 'Get current page URL', params: {} },
  { name: 'getTitle',         cat: 'browser',  desc: 'Get current page title', params: {} },
  { name: 'inject',           cat: 'browser',  desc: 'Inject JS script persistently into page', params: { code: 'string', persistent: 'boolean?' } },
  { name: 'picker.enable',    cat: 'browser',  desc: 'Enable visual element picker overlay', params: {} },
  { name: 'picker.disable',   cat: 'browser',  desc: 'Disable element picker', params: {} },
  { name: 'record.start',     cat: 'browser',  desc: 'Start recording user actions for replay', params: {} },
  { name: 'record.stop',      cat: 'browser',  desc: 'Stop recording, return action sequence', params: {} },
  // 0.39.272 — read the page, and the form actions typing alone could not do. Results come back to you.
  { name: 'readPage',         cat: 'browser',  desc: 'What is on the page: text, headings, links, every form field (label + selector), every button', params: { maxText: 'number?' } },
  // 0.60.49 SP1 — the semantic tree: what a page IS, by role and name, stable when its classes change
  { name: 'readTree',         cat: 'browser',  desc: 'The page as a semantic tree: landmarks, headings, messages and everything actionable, each with an address like main › form › button "Send"', params: { maxNodes: 'number?' } },
  { name: 'resolve',          cat: 'browser',  desc: 'A semantic address (from readTree) → the selector click/type/setValue take', params: { address: 'string' } },
  { name: 'state',            cat: 'browser',  desc: 'Everything Clear Glass is doing: open tabs with url/title, providers, accounts, autofill profiles, macros, userscripts', params: {} },
  { name: 'setValue',         cat: 'browser',  desc: 'Set a field\'s whole value at once (long answers; React/Vue inputs register it)', params: { selector: 'string', value: 'string' } },
  { name: 'select',           cat: 'browser',  desc: 'Choose a <select> option by value or visible text', params: { selector: 'string', value: 'string?', text: 'string?' } },
  { name: 'check',            cat: 'browser',  desc: 'Set a checkbox/radio to a definite state', params: { selector: 'string', checked: 'boolean?' } },
  { name: 'upload',           cat: 'browser',  desc: 'Put file(s) from this machine into a file input (resume, portfolio)', params: { selector: 'string', paths: 'string[]' } },
  { name: 'pressKey',         cat: 'browser',  desc: 'Press a key (Enter, Tab, Escape...)', params: { key: 'string', modifiers: 'string[]?' } },

  // ── DOM ────────────────────────────────────────────────────────────────
  { name: 'dom.query',        cat: 'dom',      desc: 'Query live DOM tree by selector or get full tree', params: { selector: 'string?', tree: 'boolean?' } },
  { name: 'dom.mutate',       cat: 'dom',      desc: 'Mutate DOM node — value, text, html, style, attrs, remove. via:"eros" TYPES the value through ErosmancerOS like a person (at the account\'s pace) instead of setting it', params: { selector: 'string', mutation: 'object', via: 'string?' } },
  { name: 'dom.pick',         cat: 'dom',      desc: 'Register picked element as named hook', params: { selector: 'string', name: 'string?' } },
  { name: 'dom.tokens',       cat: 'dom',      desc: 'Scan page for LLM API patterns and token usage', params: {} },
  { name: 'dom.highlight',    cat: 'dom',      desc: 'Highlight elements matching selector', params: { selector: 'string', color: 'string?' } },

  // ── Guardian ───────────────────────────────────────────────────────────
  { name: 'guardian.dispatch', cat: 'guardian', desc: 'Dispatch a job to Guardian for a specific provider', params: { provider: 'string', prompt: 'string', sessionId: 'string?' } },
  { name: 'guardian.providers',cat: 'guardian', desc: 'Get status of all NCP provider connections', params: {} },
  { name: 'guardian.jobs',     cat: 'guardian', desc: 'List recent Guardian jobs', params: { status: 'string?' } },
  { name: 'guardian.seam',     cat: 'guardian', desc: 'Get SEAM session status and queue', params: {} },
  { name: 'guardian.gaps',     cat: 'guardian', desc: 'Get open gaps detected by Guardian', params: {} },
  { name: 'guardian.health',   cat: 'guardian', desc: 'Guardian health and provider status', params: {} },
  { name: 'provider.start',   cat: 'guardian', desc: 'Start NCP provider tab (Claude, ChatGPT, Gemini, Perplexity)', params: { providerId: 'string', show: 'boolean?' } },
  { name: 'provider.stop',    cat: 'guardian', desc: 'Stop NCP provider tab', params: { providerId: 'string' } },
  { name: 'provider.list',    cat: 'guardian', desc: 'List all providers and their hosted status', params: {} },

  // ── Cortex ─────────────────────────────────────────────────────────────
  { name: 'cortex.memory',    cat: 'cortex',   desc: 'Search or browse Cortex memory', params: { query: 'string?', table: 'string?' } },
  { name: 'cortex.gaps',      cat: 'cortex',   desc: 'List open gaps in Cortex', params: { severity: 'string?' } },
  { name: 'cortex.cfr',       cat: 'cortex',   desc: 'Get CFR field health and causal graph', params: {} },
  { name: 'cortex.raid',      cat: 'cortex',   desc: 'Get RAID routing health and agent weights', params: {} },
  { name: 'cortex.event',     cat: 'cortex',   desc: 'Write event to Cortex event log', params: { type: 'string', payload: 'object' } },

  // ── Agent contexts ─────────────────────────────────────────────────────
  { name: 'context.create',   cat: 'agent',    desc: 'Create new isolated agent context with fingerprint', params: { agentId: 'string?', url: 'string?' } },
  { name: 'context.switch',   cat: 'agent',    desc: 'Switch to a different agent context', params: { agentId: 'string' } },
  { name: 'context.list',     cat: 'agent',    desc: 'List all agent contexts and their health', params: {} },
  { name: 'context.fp.switch',cat: 'agent',    desc: 'Switch fingerprint mode for agent (firefox|chrome|safari)', params: { agentId: 'string', mode: 'string' } },
  { name: 'mesh.spawn',       cat: 'agent',    desc: 'Spawn free AI agent (claude|chatgpt|gemini|perplexity|mistral)', params: { agentKey: 'string' } },
  { name: 'mesh.route',       cat: 'agent',    desc: 'Route prompt to healthiest available agent (uses agent-router\'s real intent map for ordering)', params: { prompt: 'string', preferAgent: 'string?', intent: 'string?' } },
  { name: 'mesh.send',        cat: 'agent',    desc: 'Send prompt to specific mesh agent', params: { agentKey: 'string', prompt: 'string', contextId: 'string?', useEros: 'boolean?' } },
  // §GAP-FIXED 2026-08-29 — mesh.enqueue has had a real, working gate
  // (src/gates/index.js's meshEnqueueGate) and a real IPC channel
  // (mesh:enqueue) since before this tools registry existed — checked
  // both directly. It was simply never added here, so the co-pilot
  // itself never knew "queue this for later, don't block on it" was an
  // option distinct from route/send; it could only see two of the three
  // real ways to hand work to the mesh.
  { name: 'mesh.enqueue',     cat: 'agent',    desc: 'Queue a task for the mesh to process serially (does not block — task runs via route() when its turn comes)', params: { prompt: 'string', preferAgent: 'string?', fallbackOrder: 'string[]?' } },

  // ── Session ────────────────────────────────────────────────────────────
  { name: 'bookmarks.add',    cat: 'session',  desc: 'Bookmark the current page or a URL', params: { url: 'string?', title: 'string?', tags: 'string[]?' } },
  { name: 'bookmarks.remove', cat: 'session',  desc: 'Remove bookmark by URL or ID', params: { url: 'string?', id: 'string?' } },
  { name: 'bookmarks.list',   cat: 'session',  desc: 'List bookmarks, optionally filtered', params: { tag: 'string?', query: 'string?' } },
  { name: 'bookmarks.open',   cat: 'session',  desc: 'Navigate to a bookmarked URL by title or URL', params: { query: 'string' } },
  { name: 'rewind.snapshot',  cat: 'session',  desc: 'Take a rewind snapshot of current state', params: { label: 'string?' } },
  { name: 'rewind.list',      cat: 'session',  desc: 'List rewind snapshots for current agent', params: { limit: 'number?' } },
  { name: 'rewind.restore',   cat: 'session',  desc: 'Restore to a previous snapshot', params: { steps: 'number?', snapshotId: 'string?' } },
  { name: 'cookies.save',     cat: 'session',  desc: 'Save current cookies to vault', params: { accountId: 'string', domain: 'string?' } },
  { name: 'cookies.restore',  cat: 'session',  desc: 'Restore cookies from vault', params: { accountId: 'string' } },
  { name: 'cookies.health',   cat: 'session',  desc: 'Check token validity of current session cookies', params: {} },

  // ── URL listeners ──────────────────────────────────────────────────────
  { name: 'url.listen',       cat: 'system',   desc: 'Add URL pattern listener that fires a NEXUS hook', params: { pattern: 'string', hook: 'string', capture: 'string[]?' } },
  { name: 'url.listen.remove',cat: 'system',   desc: 'Remove URL listener by ID', params: { listenerId: 'string' } },
  { name: 'url.listen.list',  cat: 'system',   desc: 'List active URL listeners', params: {} },

  // ── Network ────────────────────────────────────────────────────────────
  { name: 'network.block',    cat: 'system',   desc: 'Block URL patterns from loading', params: { patterns: 'string[]' } },
  { name: 'network.intercept',cat: 'system',   desc: 'Intercept and log requests matching patterns', params: { patterns: 'string[]' } },
  { name: 'storage.get',      cat: 'browser',  desc: 'Get localStorage/sessionStorage value', params: { key: 'string?', type: 'string?' } },
  { name: 'storage.set',      cat: 'browser',  desc: 'Set localStorage value', params: { key: 'string', value: 'string' } },

  // ── Diagnostics ────────────────────────────────────────────────────────
  { name: 'diag.nexus',       cat: 'system',   desc: 'Run NEXUS home UI audit (navigate, assert, screenshot)', params: { nexusUrl: 'string?' } },
  { name: 'diag.page',        cat: 'system',   desc: 'Run page audit (broken images, JS errors, performance)', params: { url: 'string?' } },
  { name: 'diag.run',         cat: 'system',   desc: 'Run custom diagnostic steps', params: { steps: 'object[]', label: 'string?' } },

  // ── Window / UI ────────────────────────────────────────────────────────
  { name: 'window.open',      cat: 'system',   desc: 'Open agent window', params: { agentId: 'string?', url: 'string?' } },
  { name: 'window.close',     cat: 'system',   desc: 'Close agent window (hides to tray)', params: { agentId: 'string?' } },
  { name: 'window.hide',      cat: 'system',   desc: 'Hide window to tray', params: { agentId: 'string?' } },
  { name: 'options.set',      cat: 'system',   desc: 'Set a Clear Glass option', params: { key: 'string', value: 'any' } },
  { name: 'options.get',      cat: 'system',   desc: 'Get current Clear Glass options', params: {} },

  // ── Userscripts ────────────────────────────────────────────────────────
  { name: 'userscript.list',  cat: 'system',   desc: 'List all installed userscripts', params: { agentId: 'string?' } },
  { name: 'userscript.inject',cat: 'system',   desc: 'Inject a userscript into an agent tab', params: { agentId: 'string', scriptId: 'string' } },
  { name: 'userscript.toggle',cat: 'system',   desc: 'Enable or disable a userscript', params: { scriptId: 'string', enabled: 'boolean' } },

  // ── NEXUS (0.39.272) — the memory atlas and the opportunity pipeline, run through copilot's tool gate ─────────
  { name: 'context.directory', cat: 'nexus',   desc: 'Every memory system and graph NEXUS has, with row counts and how to query each', params: {} },
  { name: 'context.search',   cat: 'nexus',    desc: 'Search every memory system and graph at once; hits cite their source', params: { query: 'string', sources: 'string[]?', limit: 'number?' } },
  { name: 'opportunity.status', cat: 'nexus',  desc: 'Job/freelance pipeline: counts per stage, what needs you', params: {} },
  { name: 'opportunity.cycle', cat: 'nexus',   desc: 'Fetch job sources, score against the profile, shortlist, draft the top ones', params: { draft: 'number?' } },
  { name: 'opportunity.list', cat: 'nexus',    desc: 'List opportunities by stage', params: { stage: 'string?', limit: 'number?' } },
  { name: 'opportunity.capture', cat: 'nexus', desc: 'Capture the job/gig on the current page into the pipeline', params: { agentId: 'string?' } },
  // JA6 0.60.838 — James, 2026-12-07: "linkedin. indeed. upwork." · "my mentor said to find what people are selling and learn it"
  { name: 'opportunity.boards', cat: 'nexus',  desc: 'The job boards James bookmarked (tag "jobs"): navigate to each, open each listing on it, opportunity.capture it. Read pages in his session only; never submit', params: { tag: 'string?' } },
  { name: 'opportunity.sells', cat: 'nexus',   desc: 'What sells across every listing captured: each service, how many listings, their kinds and prices (lowest, middle, highest)', params: { least: 'number?', kind: 'string?' } },
  // §GA1 0.60.161 — James: "need help with the autofill for fiverr." / "yes." Fill the Fiverr GIG EDITOR open in the current tab.
  // This is the tool for "fill this in for me" on a gig-creation page — NOT opportunity.prepare (that fills job applications).
  { name: 'autofill.gig',     cat: 'nexus',    desc: 'Fill the Fiverr gig editor open in this tab. Uses the gig already written; if none, writes one from the active Fiverr profile and your one-line offer, then fills. Never saves or publishes. Give `offer` (one line of what the gig offers) when no gig is written yet.', params: { offer: 'string?', profileId: 'string?', minConfidence: 'string?', agentId: 'string?' } },
  { name: 'autofill.learn',   cat: 'nexus',    desc: 'Teach the autofill a field it missed on a job-application page: map a field (its key — a label/name/id) to a fieldType (e.g. github, linkedin, email). Saved per-site, so it fills on this site every time after. `fieldKey` is the field\'s label/name/id; `fieldType` is what goes there.', params: { fieldKey: 'string', fieldType: 'string', url: 'string?', agentId: 'string?' } },
  // §JA3 0.60.230 — James: "if he doesn't understand, have the element picker popup for me to select the element for him."
  { name: 'autofill.pick',    cat: 'nexus',    desc: 'When a fill left a field type unplaced (the fill result\'s needsPick.unplaced), pop the element picker in this tab so the person clicks the box for it. The pick is checked, saved per-site, and the page is filled again. Waits for the person (up to 5 min). `fieldType` is what goes there (e.g. github, linkedin).', params: { fieldType: 'string', profileId: 'string?', label: 'string?', agentId: 'string?' } },
  { name: 'autofill.takeback', cat: 'nexus',  desc: 'Update the autofill gig from what he typed on Fiverr\'s Scope & Pricing page: names, descriptions, delivery days, revisions, prices, read off the page and written into the last gig. Unset fields (SELECT, blank) are left alone. dryRun:true says the changes without keeping them.', params: { dryRun: 'boolean?', agentId: 'string?' } },
  { name: 'autofill.learned', cat: 'nexus',    desc: 'The fields the autofill has been taught, per site: [{ origin, fieldKey, fieldType }]. Give `url` for one site.', params: { url: 'string?' } },
  { name: 'autofill.forget',  cat: 'nexus',    desc: 'Forget one taught field on one site (the next fill asks again). `fieldKey` as autofill.learned lists it.', params: { url: 'string', fieldKey: 'string' } },
  // §AT2 0.60.256 — James, 2026-10-26: "i want to be able to import and export the data."
  { name: 'autofill.export',  cat: 'nexus',    desc: 'The autofill data as one .autofill file (YAML text): his profiles, the fields learned per site, the last gig. Returns { text, filename, counts }; nothing is saved by itself.', params: {} },
  { name: 'autofill.import',  cat: 'nexus',    desc: 'Merge an .autofill file\'s text in: a profile is replaced only by a newer copy, learned fields set, the gig taken; what it replaces is kept, and autofill.import with undo:true puts it back. Ask him first.', params: { text: 'the .autofill file\'s contents', undo: 'true to undo the last import instead' } },
  // §AD3 0.60.251 — James, 2026-10-25: "need clearglass' fiverr, job application automation, autofill and macros working fully,
  // including with the agents and copilot." The general application fill, macros and the rest of the pipeline, by name.
  { name: 'autofill.profiles', cat: 'nexus',   desc: 'The autofill profiles (id, label) — the identity a fill types in', params: {} },
  { name: 'autofill.detect',  cat: 'nexus',    desc: 'Preview a job-application / form fill in this tab: which field gets what, how confident, and needsPick (what no field took). Touches nothing.', params: { profileId: 'string?', agentId: 'string?' } },
  { name: 'autofill.fill',    cat: 'nexus',    desc: 'Fill the job application / form open in this tab from an autofill profile (and what was taught for this site). Sets values only, never submits. Returns filled, skipped and needsPick.unplaced — for each, autofill.pick.', params: { profileId: 'string?', minConfidence: 'string?', vars: 'object?', agentId: 'string?' } },
  { name: 'macro.list',       cat: 'nexus',    desc: 'The saved macros (name, urlPattern, steps, params)', params: {} },
  { name: 'macro.get',        cat: 'nexus',    desc: 'One macro with its steps and params', params: { name: 'string' } },
  { name: 'macro.run',        cat: 'nexus',    desc: 'Replay a macro in this tab (checks its urlPattern, snapshots first, stops at the first failed step). Give its {{params}}.', params: { name: 'string', params: 'object?', agentId: 'string?' } },
  { name: 'macro.create',     cat: 'nexus',    desc: 'Save a macro: steps [{action, data}] (browser_action names), urlPattern, params (names of its {{placeholders}})', params: { name: 'string', steps: 'object[]', urlPattern: 'string?', params: 'string[]?', description: 'string?' } },
  { name: 'macro.delete',     cat: 'nexus',    desc: 'Delete a macro by name (its history row is kept)', params: { name: 'string' } },
  { name: 'macro.record.start', cat: 'nexus',  desc: 'Start recording what the person does in this tab as a macro (a .macro node from the first second)', params: { name: 'string?', agentId: 'string?' } },
  { name: 'macro.record.status', cat: 'nexus', desc: 'Is this tab recording, and how many steps so far', params: { agentId: 'string?' } },
  { name: 'macro.record.stop', cat: 'nexus',   desc: 'Stop recording: returns the steps (passwords become a {{password}} param) — then macro.create saves it', params: { agentId: 'string?' } },
  { name: 'opportunity.show', cat: 'nexus',    desc: 'One opportunity: the post, its score, drafts, stage history', params: { id: 'string' } },
  { name: 'opportunity.draft', cat: 'nexus',   desc: 'Draft the cover letter / proposal / answers for one opportunity (a draft only — James approves)', params: { id: 'string', kind: 'string?' } },
  { name: 'opportunity.prepare_reply', cat: 'nexus', desc: 'A Fiverr/Upwork lead: open its message and type the approved reply into the box — stops at READY, never sends', params: { id: 'string', kind: 'string?' } },
  { name: 'opportunity.submit', cat: 'nexus',  desc: 'Submit a READY application (refused for agents unless his policy allows it; ToS platforms need his acknowledgement)', params: { id: 'string' } },
  { name: 'opportunity.followups', cat: 'nexus', desc: 'Submitted applications past their follow-up day, each with a drafted follow-up', params: {} },
  // §UP4 0.60.252 — James: "can we make a tool for the copilot (remmber copilot is meant to be a hat.) like a update tool using github?"
  { name: 'update.check',     cat: 'nexus',    desc: 'Is there a newer Nexus on GitHub: this version vs GitHub\'s, each release in between with James\'s words, what it changes. Show it to him.', params: {} },
  { name: 'update.apply',     cat: 'nexus',    desc: 'Bring in the newer Nexus (fast-forward, his data files set aside first). Only with confirm:true after he said yes. Never restart — say what to restart.', params: { confirm: 'boolean' } },
  { name: 'update.rollback',  cat: 'nexus',    desc: 'Undo the last update. Only with confirm:true after he said yes.', params: { confirm: 'boolean' } },
  { name: 'update.history',   cat: 'nexus',    desc: 'Every update and rollback this install made', params: {} },
  // §ER2 0.60.253 — James: "can you hook erosmanceros into snowflake, accounts manager, and the dom mutator."
  { name: 'eros.open',        cat: 'browser',  desc: 'Open a page for ErosmancerOS to drive (human-paced input): via snowflake (through the Snowflake transport), account (signed in as accountId, at its pace) or plain. Returns the agentId to act on.', params: { url: 'string', via: 'string?', accountId: 'string?' } },
  { name: 'eros.tabs',        cat: 'browser',  desc: 'ErosmancerOS\'s tabs, each with the Clear Glass agent it is and its pace', params: {} },
  { name: 'opportunity.prepare', cat: 'nexus', desc: 'Open the application page and fill it (autofill + answer bank + drafts) — stopsbefore submit', params: { id: 'string' } },
];

// Build tool registry by name for fast lookup
const BY_NAME = Object.fromEntries(TOOLS.map(t => [t.name, t]));

// Build system prompt section
function buildToolsPrompt() {
  const bycat = {};
  for (const t of TOOLS) {
    if (!bycat[t.cat]) bycat[t.cat] = [];
    bycat[t.cat].push(t);
  }

  let out = '## Available Tools\n';
  out += 'Issue tool calls as ```driver JSON blocks. Multiple calls allowed per response.\n\n';
  out += '```driver\n{ "action": "navigate", "url": "https://example.com" }\n```\n\n';
  out += '```driver\n{ "action": "guardian.dispatch", "provider": "claude", "prompt": "Write a test" }\n```\n\n';
  out += 'Every result comes back to you in the next message. Read before you act: readPage, then setValue/select/check by the selectors it gave you.\n';
  out += 'Any NEXUS agent tool can also be called as a ```tool block: {"name": "<tool name>", "arguments": {...}}.\n\n';

  for (const [cat, tools] of Object.entries(bycat)) {
    out += `### ${cat.charAt(0).toUpperCase() + cat.slice(1)}\n`;
    for (const t of tools) {
      const params = Object.entries(t.params).map(([k, v]) => `${k}: ${v}`).join(', ');
      out += `- **${t.name}** — ${t.desc}${params ? ` (${params})` : ''}\n`;
    }
    out += '\n';
  }
  return out;
}

/**
 * buildCompactToolsPrompt() — §0.39.278. The layered surface: Clear Glass's own actions by name only (one line per
 * category), and the two layer tools for everything else. The full list above is ~7.9k characters — too much for the
 * local 3B model on every turn; a model that needs an action's parameters asks for readPage / the category instead.
 */
function buildCompactToolsPrompt() {
  const bycat = {};
  for (const t of TOOLS) (bycat[t.cat] = bycat[t.cat] || []).push(t.name);
  let out = '## Tools\nClear Glass actions (```driver {"action":"<name>", ...}```):\n';
  for (const [cat, names] of Object.entries(bycat)) out += `- ${cat}: ${names.join(', ')}\n`;
  out += '\nEvery other NEXUS tool, as layers (```tool {"name":"…","arguments":{…}}```):\n';
  out += '1. nexus.tools.tool — the categories of tools (id, count)\n';
  out += '2. nexus.tools_expand.tool {"category":"<id>"} — that category\'s tools with their parameters\n';
  out += '3. call the tool by its name\n';
  return out;
}

module.exports = { TOOLS, BY_NAME, buildToolsPrompt, buildCompactToolsPrompt };
