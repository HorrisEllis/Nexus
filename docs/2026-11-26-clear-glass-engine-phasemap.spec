# docs/2026-11-26-clear-glass-engine-phasemap.spec — ChatGPT fixed completely in Clear Glass; Electron kept current by a pipeline; ChatGPT (and
# any web model) as an engine of the model server; the duplicate Connections setting removed.
# author: james-brooks (the ideas and the direction are his; the coder wrote this origin from his words, 2026-11-26)
meta:
  status: "MAPPED 2026-11-26. Nothing built."
  james: >-
    "also electron in clearglass is outdated is that what is causing issues? if so, can you add a pipleline? look at guardian. what about making
    it an engine for the model server. chatgpt needs to be fixed. like completely. it loads the login page. i tried a new profile. now im testing
    snowflake. if that doesn't work, its clearglass. my bet is electron. also this setting in the settings is redundant."
  found: >-
    The coder's census, 2026-11-26: Electron 42.11.6 installed (package.json ^42.5.0). Clear Glass sets each profile's user agent itself
    (clear-glass/src/contexts/manager.js:60, :241, :253; google-signin.js swaps it for Google's sign-in). The coder's reading, unconfirmed: a user
    agent naming one Chrome while the engine's client hints (navigator.userAgentData, Sec-CH-UA) name Electron 42's Chromium is the mismatch a
    bot check reads, and a new profile keeps it, as he saw. ChatGPT's login is clear-glass/src/accounts/login-portal.js (chatgpt.com/auth/login),
    its chats chats/ports.js. The Connections page (Clear Glass settings) keeps its own copy of every system's port, which COS's registry holds.

phases:
  CGE1_why_chatgpt_shows_the_login_page:
    status: OPEN
    depends_on: []
    files: [clear-glass/src/contexts/fingerprint-check.eg, clear-glass/src/contexts/test/fingerprint-check.test.eg]
    does: >-
      A check Clear Glass runs on any page, deterministic: the user agent string, the client hints (brands and full version list), the engine's
      own Chromium version, and the platform, side by side; a mismatch between them is named with which one lies. Run on chatgpt.com in his
      profile, it says whether the login loop is the browser (mismatch, old engine) or the account, before anything is changed.
    examples:
      - 'mismatch({ ua_chrome: "131", hints_chrome: "146", engine: "146" }) == ["ua_chrome"]'
      - 'mismatch({ ua_chrome: "146", hints_chrome: "146", engine: "146" }) == []'
    proof: "the check run on chatgpt.com in his profile names the mismatch, or none; the fix follows what it names"
  CGE2_electron_kept_current_by_a_pipeline:
    status: OPEN
    depends_on: [CGE1_why_chatgpt_shows_the_login_page]
    files: [cos/pipeline/pipelines/electron-current.pipeline, guardian/tools/registry.json]
    does: >-
      A pipeline (Guardian's dependency work, as a tool row, TN4) that reads the newest stable Electron, upgrades Clear Glass on a branch, runs
      its own checks (the window opens, sign-in pages load, CGE1 says no mismatch), and lands only when they pass; every step a node, reversible.
    proof: "Electron moved to the current stable by the pipeline, with CGE1 clean on chatgpt.com"
  CGE3_web_models_as_engines:
    status: OPEN
    depends_on: [CGE1_why_chatgpt_shows_the_login_page, SR2_engines_beneath_the_supervisor]
    files: [inference/engines/web-chat.eg, clear-glass/src/chats/ports.js]
    does: >-
      ChatGPT (then any web chat Clear Glass drives) is an engine of the model server, beside llama-server: a job sent to it is typed into his
      signed-in chat by Clear Glass and the answer read back, so the ladder and Copilot's intent routing (CA5: "chatgpt=optimal-900tok-chunked")
      can ask it like any model, its limits and costs said.
    proof: "a build's gap asked of the ChatGPT engine is answered through Clear Glass and kept in the build's rows like a local model's"
    expanded_2026_11_26: >-
      His words, after ChatGPT's sign-in worked again: "only if it works. all of them." Every provider Clear Glass's login portal knows
      (claude, chatgpt, gemini, perplexity, mistral, deepseek, grok, meta: accounts/login-portal.js) is an engine, and each counts only
      once it works: a live probe (one short ask, answered and read back) passes before the ladder or Copilot may use it, and a provider
      whose probe fails is said as down with the reason, never guessed at.
  CGE4_one_place_for_the_ports:
    status: OPEN
    depends_on: []
    files: [clear-glass/src/settings/connections.js, cos/manager/registry.js]
    does: >-
      Clear Glass reads where each system lives from COS's system registry, by route; the Connections page with its own copy of every port
      is removed (his: "this setting in the settings is redundant"), with what it showed (reachable or not) moved to COS's systems list.
    proof: "a port changed in COS is the one Clear Glass uses, with no setting of its own"
  CGE5_sign_in_buttons_like_app_passwords:
    status: BUILT 0.60.890 (live run on his sign-ins open; see ADDENDUM 2026-12-11, built)
    depends_on: [CGE3_web_models_as_engines, TN4_tools_and_the_forge_are_data]
    files: [inference/providers.json, clear-glass/src/accounts/login-portal.js, cos/ui/models/index.html]
    james: '"with login to agent buttons in the model server like theyre app passwords that link straight to the login for the agents to login for guardian. like how the login with chatgpt, claude like its the login portals like app passwords but with the standard provider login" (2026-11-26)'
    does: >-
      In the model server's screen, one row per provider and account, like app passwords: its state (signed in, signed out, its probe's
      last answer) and a Sign in button that opens Clear Glass's login portal straight at that provider's standard login page. He signs in
      there as he normally would (nothing submits a form for him); the session is kept in the vault and shared, so Guardian's agents and the
      model server's engines use it. The providers and their login pages are rows (inference/providers.json), not a list in code (TN4).
    proof: "from the model server's screen he signs in to Claude by its button; the row turns signed in, its probe answers, and a Guardian agent's ask goes through that session"
  CGE6_the_true_identity_by_default:
    status: BUILT 2026-11-26 (slice a)
    depends_on: [CGE1_why_chatgpt_shows_the_login_page]
    files: [clear-glass/src/contexts/google-signin.js, clear-glass/src/contexts/manager.js, clear-glass/src/options/store.js]
    james: '"yes, show the true identity. with the option to change it at anytime." (2026-11-26, after Google refused the Firefox persona: "This browser or app may not be secure")'
    does: >-
      Clear Glass shows sites the engine itself (Chromium's UA, client hints and TLS) unless he picks the Firefox persona: options.identity.mode,
      'engine' by default, read live by each sign-in page and each new window. Slice a built: the option, sign-in pages unrewritten, new contexts
      on the engine's identity and Chromium's TLS. Open: the switch on his settings screen (it is an option row today, his preview first).
    proof: "Google's sign-in in Clear Glass with the default: no 'may not be secure'; the persona chosen: the old Firefox presentation"
  CGE7_privacy_without_a_lie:
    status: OPEN
    depends_on: [CGE6_the_true_identity_by_default]
    files: [clear-glass/src/net/compartment.js, clear-glass/src/tls/helper.js]
    james: '"can you fix the tls proxy? for privacy sake. like since it uses snowflake." (2026-11-26)'
    does: >-
      Privacy from the route, not the disguise: a private window goes over Snowflake (Tor) with the engine's own TLS, so the handshake, the
      headers and the page agree and nothing flags it; the TLS layer (cg-tls-helper) is kept only for the persona he picks and is never put in
      front of a sign-in. Each window says which it is (direct, Snowflake) and what a site can see.
    proof: "a private window over Snowflake loads Google and ChatGPT without a challenge loop, its exit not his IP"
  CGE8_logins_by_id_into_the_mesh_and_guardian:
    status: OPEN
    depends_on: [CGE5_sign_in_buttons_like_app_passwords, RQ2_one_ledger_by_id]
    files: [clear-glass/src/accounts/login-portal.js, guardian/lib/provider-routing.js, inference/providers.json]
    james: '"like you can have the logins for the providers hook into the agent mesh and into guardian? using the uuid or ids? add guardian to the model server, and into the intent routing." (2026-11-26)'
    does: >-
      Each provider sign-in has one id (the account's uuid, as the mesh already names it: mesh-<provider>-<id>); the agent mesh, Guardian's
      jobs and the model server's engine rows all name that id, so a job routed to "chatgpt" goes to that signed-in session and the id ledger
      (RQ2) ties the answer to it. Guardian is a provider of the model server (its jobs asked like an engine) and a target of Copilot's
      intent routing (CA5): an intent that wants a web model is sent through Guardian to the signed-in account by its id.
    proof: "an intent routed to ChatGPT goes Copilot -> model server -> Guardian -> the mesh tab of account <id>, and every hop names the same id"
order: "CGE1 first (it says what to fix); CGE2 if the engine is the cause; CGE3 after it, every provider proven by its probe; CGE5 with CGE3; CGE4 any time."

## ADDENDUM 2026-11-29 — Clear Glass as the model server's and Copilot's internet
# James, 2026-11-29: "also the model server can be integrated with clearglass to give it full internet access. like i want copilot to be able to
# execute tasks, use clearglass to index adn query sites like github, find images or what ever they are called for ui elements or anything we
# add as a search index tools for the search engine." The idea is his; the reading and the cut are the coder's.

addendum_2026_11_29_internet:
  stands_on: >-
    Read 2026-11-29 (reuse before build): Clear Glass already offers agents the web as tools, lib/agent-tools/tools/clear-glass/: browser,
    browser-automation, search-engine, dom-archaeology, net, macro, command-index, userscripts. The model server's tool door (POST /api/jobs/tools,
    discover mode, lib/agent-tools runToolLoop with offer/allowed) uses that same toolbox, so integrating is offering them at the door, through
    Clear Glass's drawbridge (its routes, never a require across the wall), not new tools.
  phases:
    CGE9_the_web_as_tools_for_every_model:
      depends_on: [CGE3_web_models_as_engines]
      files: [lib/agent-tools/tools/clear-glass/search-engine.js, lib/agent-tools/index.js]
      does: >-
        The model server's tool door and Copilot offer Clear Glass's web tools (open a page, read it, search, follow links, run a macro), each
        call going to Clear Glass's own routes. A search index is a tool like any other: GitHub (repos, code, issues), images and UI elements (icons,
        components, screenshots), and any index he adds later as a row, not code. Every call is a node on the run's canvas with the page it read.
      examples:
        - 'index_of("github") == { tool: "clear-glass.search-engine", site: "github.com" }'
        - 'index_of("ui images") == { tool: "clear-glass.search-engine", site: "images" }'
      proof: "Copilot asked to find a GitHub repo for a canvas library opens it through Clear Glass, reads its README, and answers with the link; the calls show on the canvas"

# ADDENDUM 2026-12-11 — CGE5 and CGE3 expanded: app logins through Clear Glass Lite, each login a model in the model server (his)
# James, 2026-12-11, first: "clearglass isn't meant to need the renderer. like the copilot chat settings for logins, lkke it was meant to be
# extremely light version of clearglass that doesnt need to run the entire engine. like you could also hook yourself in. like the login buttons are
# meant to be their then it opens the login for provider in clearglass light an d then adds to th model menu in the chat when sucessfully added."
# Then, uploading clear-glass-lite-6.zip and warp-ui_12.zip: "like app logins. opens/runs clearglass to login to add it the model server. so we can
# use it for copilot"
# What the uploads are (read whole, 2026-12-11): clear-glass-lite (Electron, 2,731 lines, Electron its only dependency): a login hub, one window and
# one persist: partition per account, an account counted signed in only once its partition holds a cookie for the provider's hosts, userscripts,
# guardian-lite (a local capture API). warp-ui (1,305 lines): the same logins plus the ask (login/automation/orchestrate.js: type once into the
# account's window, hidden when none is open, wait for the answer to settle, read it back; selectors lifted from Guardian's userscripts for ChatGPT
# and Gemini), and a contract builder. Both say they were not run live.
# The gap he named: AC18 slices a and a2 (docs/2026-11-13-one-place-for-accounts-phasemap.spec) put the lite hub and the ask inside full Clear Glass,
# so they need the whole engine ("requires: Clear Glass running"). That is kept (§0.3) and superseded as the road once this works.
# His decisions, 2026-12-11, asked with the options side by side:
#   - the helper: "Lite as-is, now" (his upload as the light helper at the edge, started by COS; an Emerge rebuild with a WebView2 door later). This
#     departs from his 2026-12-10 "emerge code only" by his own choice for now; the Emerge rebuild stays open.
#   - Claude: "Claude by page login too" (the coder said the supported route is an API key, and that driving claude.ai's page can break and may go
#     against its terms; his call, made knowing it).
#   - ChatGPT, Gemini, Perplexity by their pages: "Yes, my accounts, my risk" (the coder said their terms restrict automated use).
# Mapped, by his axioms: Clear Glass Lite lives at clear-glass/lite/ (Clear Glass's, §5.15), one engine process COS supervises (SR2, like each
# llama-server), asked by the model server through its route the way inference/engine/engine.eg asks an engine (/health; /logins; /login {provider}, which
# opens the provider's sign-in window for him; /ask {login, prompt}, which types in the account's own window, hidden when closed, and reads the
# answer back). The model server (inference) lists each signed-in login as a model (inference/models/models.eg, kind web), so Copilot's menu under the chat
# bar (SIGNED IN, already drawn from the web models) and RAID's routing get it with no change of their own. The model server's screen
# (cos/ui/models) shows one row per provider and account, like app passwords, with Sign in. Selectors for Claude and Perplexity are lifted from
# guardian/userscript-claude.js and userscript-perplexity.js, as warp-ui lifted ChatGPT's and Gemini's.
# Order: lite at clear-glass/lite with the engine face (backend) → the model server's web models (inference) → the route and command row → the
# screen; then the live sign-in and ask, on his machine.
# Proof: from the model server's screen he signs in to a provider by its button, its row turns signed in, it appears in Copilot's model menu, and
# a message to it comes back as that provider's answer; a closed window still answers (hidden); sign-out removes it from the menu.


# ADDENDUM 2026-12-11, built (0.60.890) — CGE5: Guardian stripped down into Lite's inference engine; plain text; in the background (his)
# James, 2026-12-11, after the plan above: "build it. but add the node anchor to the dom mutator to stabilize it" · "clearglass. cleardriver" ·
# then, mid-build: "no json! least amount of tokens. all cli based. make sure it runs in the background and uses what guardian used to. maybe we
# can strip guradian down to the smallest version to make into an inference engine".
# What changed from the plan above, by his newer words (§8.8): no JSON on the wire or in a settings file (the plan's /logins, /ask {login,prompt}
# became plain-text routes, the site table lives in the page code); the ask is Guardian's own (guardian/userscript-claude.js injectText, submit,
# startWatch, _replyText, _nexusAnchor), not warp-ui's orchestrate.js; Lite runs with no window (--background) and a CLI (cgl serve|models|ask|
# login|logout|rename). The coder's reading of "clearglass. cleardriver": Lite is Clear Glass's and its driver is this page ask, to confirm.
# Built:
#   clear-glass/lite/infer/page.js     the ask in the page: anchor first, then each provider's selectors; the old answer never taken; settled on
#                                      three equal reads, the page quiet 1.2 s and not answering; nothing found → the next click picks it
#   clear-glass/lite/infer/anchors.js  userData/anchors, one line per provider and role
#   clear-glass/lite/infer/engine.js   127.0.0.1:7712, plain text: /health /models /ask /progress /login /logout /rename
#   clear-glass/lite/main.js, cli.js, config.js (enginePort), interaction-contract.json, README.md, CLAUDE.md
#   inference/web/web.eg, web-call.eg, answer.eg (route.eg's answer reading moved, unchanged), route.eg (send_text, call_text), door.eg (web jobs,
#     /api/web/*), inference.eg (DOOR_SOURCES)
#   clear-glass/compartment.eg (process clear-glass-lite, on demand), raid/copilot/chat/server.js and index.html (through the model server)
# Proof: tests/modules/clear-glass-lite-infer.test.js 6/6; test-ai-logins 9/9 (AIL-06 expanded); inference/test/web.test.eg 6/6.
# Not done here, said: the door runs only on Windows (built, 448,512 B, not run); the cos/ui/models row (Copilot's ⚙ › Logins is the screen
# today); the live sign-in and ask on each provider, his.

# ADDENDUM 2026-12-11, expanded (0.60.891) — CGE5: the engine's drawbridge, .command nodes with events (his)
# James, 2026-12-11: ".command nodes... with events". Asked with four readings side by side (register them in Clear Glass's registry; the
# commands are node files the engine reads; events instead of polling; drawbridge hooks), and the format (Emerge box, or the current node
# envelope). His answers: "drawbridge is the crf-cie-eg of the relevant system" and "Current node envelope".
# Built: clear-glass/lite/nodes/command/cg.lite.{serve,health,models,ask,progress,login,logout,rename,ledger}.command (the registry and the
# contract, each with its emits); clear-glass/lite/infer/registry.js (reads them; the event gate; the ledger, plain text, append only);
# engine.js serves only declared routes and emits only listed events; GET /ledger, cgl ledger.
# The nodes sit in Lite's folder, not clear-glass/data/nodes/command: Lite runs alone (its CLAUDE.md rule 1), and the coder's reading is that
# Lite's drawbridge is its own; to confirm whether they should also be listed in Clear Glass's registry.
# Proof: tests/modules/clear-glass-lite-infer.test.js IN-07, IN-08 (8/8).

# ADDENDUM 2026-12-11, expanded again (0.60.892) — the drawbridge is inference.eg; every ask a .job, every answer a .response (his)
# James, 2026-12-11, after 0.60.891: "the core.eg file is the drawbridge" · "inference." · ".job .response. look at clearglass downlaod manager."
# The coder's reading, acted on: the web logins' drawbridge is the model server's core file, inference/drawbridge/drawbridge.eg (in hooks web_models,
# web_login, web_logout, web_rename, web_events, web_jobs, web_job), and Lite is the engine behind them, as llama-server is behind a local model.
# 0.60.891's .command nodes and their gate are archived (clear-glass/lite/_archive/2026-12-11-command-nodes, §0.3). Each ask is
# userData/jobs/<id>.job, rewritten as it moves; each answer userData/responses/<id>.response, raw, fsynced first (the source of truth, as
# clear-glass/src/downloads/artifact-chat-index.js); a job a restart left unfinished is marked interrupted; the ledger is the index and names
# the job; the model server's job id rides on both (&j=). Node envelope, no JSON. Proof: clear-glass-lite-infer IN-07..IN-10; web.test.eg 11/11.
#
# ADDENDUM 2026-12-11 (CGE7, mapped not built) — the web engine is the FULL Clear Glass, not Lite; keep login-as-a-model (his, §8.8 the newer wins)
# James, 2026-12-11, after Lite failed to read chatgpt.com's answer ("no reply found on chatgpt") while the full Clear Glass's Claude login
# answered, and he saw the real ChatGPT app answer fine: "why can't we just use the full copilot like this?" · "no hook in clearglass. the full
# one." · (shown ClearDriver/bookmarks/element-engine already exist) "cleardriver. element engine. macros. bookmark urls. what about hooking
# bookmarks into the cleardriver and element engine." · asked to confirm the rewire: "yes but keep the app login."
# The decision (reverses CGE5 0.60.890–892's "logins through Clear Glass Lite"): the model server's web path points at the FULL Clear Glass's
# AC18 door (clear-glass/src/ai/door.eg, served at :7702 /cli/ai/*), not Lite. Login-as-a-model is KEPT — that door already serves it. Lite's
# infer engine (clear-glass/lite/infer/, CGE5) is retired as the web engine, archived not deleted (§0.3). Why: the full Clear Glass already has
# the proven, configurable pipeline Lite reinvented and hardcoded — ClearDriver (clear-glass/src/driver/cleardriver.eg, BM2) routes a job to a
# bookmark by url+account with fallback, the element engine (page/element-gate.js, providers/selector-assign.js) fills/reads elements PICKED PER
# SITE (autofill.field.*, cleardriver.answer, cleardriver.busy — nothing hardcoded), and the seeded macro ("ask <provider>") pastes+sends. His
# 2026-12-06 words are already in cleardriver.eg's header: "we only load a bookmark by url and the system knows what to do"; "fallback routing
# from bookmarks alone"; "any site and element. Using the element engine and per site settings".
# The contract found (clear-glass/src/ipc/bridge.js:336, ai/door.eg, ai/logins.eg, ai/ask.eg), ready to build against, no re-discovery:
#   GET  :7702/cli/ai/models  -> { ok, models: [ { id:"web:<account>", label, provider, accountId, bookmark, macro } ] }
#   GET  :7702/cli/ai/logins  -> { ok, logins: [ { provider, name, url, askable, accounts:[{id,label,signedIn,bookmark,macro}] } ] }
#   POST :7702/cli/ai/ask     { model|accountId, prompt } -> { done: { ok, text, model, label } | { ok:false, why } }   (bridge _aiRun drives ask_start/ask_next to done; blocking, one call — no queue/poll)
#   POST :7702/cli/ai/login { provider, accountId? } · /logout { accountId } · /rename { accountId, label }
#   JSON both ways (CGE5's "no json!" was Lite's; the full door is JSON). Clear Glass (full) is woken by COS when a web model is asked, in place of clear-glass-lite.
# The build (CGE7), its files: inference/web/web.eg + web-call.eg (JSON + /cli/ai/*, port 7702, PROCESS "clear-glass"; models/answer parsers rewritten
#   from plain-text to JSON; web.eg's events/jobs drop — the full door has no ledger routes); inference/_archive/door.eg (/api/web/* -> /cli/ai/*; a web
#   model's ask is one blocking /cli/ai/ask, not the queue/poll loop); inference.eg (web_* hooks; web_events/web_jobs/web_job retired; W.PROCESS
#   "clear-glass"); clear-glass/lite kept, archived as the web engine (§0.3). Then rebuild door.exe (clean via the SR1 stop hook, 0.60.892) and deploy.
# Not code, his per site (so a login actually answers, same as Lite needed): the full Clear Glass running; the login signed in with its bookmark
# tagged "model" and a macro bound (login flow seeds it); cleardriver.allowed on for the site; and the ANSWER ELEMENT picked (cleardriver.answer)
# so ClearDriver knows where the reply is — this is the per-site element pick, his accounts. The coder's reading of "keep the app login" as "keep
# login-as-a-model, only swap the engine from Lite to the full Clear Glass" is to confirm.

# CGE6 (mapped, not built; his, 2026-12-11: "also using the adblocker. like in the raid chat. they neeed to be able to step into the copilot hat.
#   be used in the pipeline, emerge, etc")
#   depends_on: [CGE5_sign_in_buttons_like_app_passwords]
#   files: clear-glass/lite/main.js (the account windows' session), clear-glass/src/adblock/engine.js + lists.js (Clear Glass's adblocker, to be
#     reached, not copied, unless his Lite rule 1 says copy), inference/settings/settings.eg (INTENTS, intents.<hat>.first), inference/_archive/door.eg (pick: a
#     web:<id> as a hat's first), raid/copilot/chat/server.js (the hat), raid/pipeline (a step's model)
#   does: (a) the adblocker on every Lite account window, as in the RAID chat; (b) a web login can be a hat's model (copilot first; the
#     intent routing's first/then may name web:<id>), so Copilot's hat, the pipeline's steps and Emerge's builds ask it like any model.
#   to confirm with him: whether Lite carries its own copy of the adblocker (Lite runs alone) or asks Clear Glass's; whether "then: another model"
#     may route from a web login to a local one.
