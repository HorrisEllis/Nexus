# raid/spec/2026-10-31-agent-control-phasemap.spec — the agents' control panel; each phase its folder; his agents for the Void and the Workshop;
# the Void on his toolkit; skip buttons. His asks; the census and cut are the coder's. Spec: idearium/spec/agent-control.spec.

origin: >-
  James, 2026-10-31: "can we have a full control panel for the agents intents, and everything they touch in idearium? in the repos specific
  setting." · "do it. also find the phases with the code tab. consolidating the ideas and notes tab, what if we put each phase is a
  pretermined folder/location of the target directory and also the idearium settings, so i can change the agemnts for the spacial void and
  spec workshop. like spacial void needs to be better, maybe use my framework. also its too back and fourth lke we are. I also want skip
  buttons which will autofill generic/default values in each step of the pipeline."

status: "MAPPED 2026-10-31. Nothing built."

found: >-
  The Code tab and Ideas+Notes are already mapped in his words of 2026-10-19 (raid/spec/2026-10-19-idearium-control-phasemap.spec): CT0–CT1 (the
  Code tab, fewer wider tabs), IM1 (Ideas and Notes as one), IM2 (promote to phase), IM3, PC1 (phase controls), TB1 (one toolbox) — all OPEN.
  The older Code tab map (docs/2026-10-05-code-tab-and-one-router-phasemap.spec, CT1–CT9) is DONE. This map adds only what is new and
  orders those beside it.

decisions:
  AC_D0_control_and_fewer_round_trips:
    chosen: "a per-repo control panel over agents' intents and what they touch; each phase its own target folder; his agent per page; skip buttons with marked defaults"
    by: "his, 2026-10-31 (origin)"
  AC_D1_my_framework_is_the_toolkit:
    chosen: "TO CONFIRM (the coder's reading): 'maybe use my framework' for the Spatial Void is his Innovation Toolkit (docs/innovation-toolkit.framework)"
    by: "the coder; the Void is his ideation page and the toolkit is his ideation method"

phases:
  AC1_intents_and_what_they_touched:
    status: OPEN
    depends_on: [AC_D0_control_and_fewer_round_trips]
    files: [idearium/repo/agent-control.js, idearium/api/index.js, tests/modules/test-agent-control.test.js, tests/modules/run-all.js]
    spec: idearium/spec/agent-control.spec
    blocks: [MOD-AC-INTENTS]
    does: "intents grouped from the existing records, with everything each touched"
    proof: "two prompts → two intents with their files and gate verdicts"
  AC2_the_controls:
    status: OPEN
    depends_on: [AC1_intents_and_what_they_touched]
    files: [idearium/repo/agent-controls.js, lib/repo-agent.js, idearium/api/index.js, tests/modules/test-agent-control.test.js]
    spec: idearium/spec/agent-control.spec
    blocks: [MOD-AC-CONTROLS]
    does: "pause, stop, allow and deny, approve writes, roll an intent back"
    proof: "a denied path refused; a paused intent idle; a rollback restores"
  AC3_the_panel:
    status: OPEN
    depends_on: [AC2_the_controls]
    files: [idearium/ui/js/agent-control.js, idearium/ui/js/repo-settings.js, idearium/cli/route-commands.js]
    spec: idearium/spec/agent-control.spec
    blocks: [MOD-AC-PANEL]
    does: "command rows and Settings › Agents › Control panel"
    proof: "driven in Clear Glass on a fixture repo"
  AC4_each_phase_its_folder:
    status: OPEN
    depends_on: [AC_D0_control_and_fewer_round_trips]
    files: [lib/phase-target.js, tests/modules/test-phase-target.test.js]
    spec: idearium/spec/agent-control.spec
    blocks: [MOD-AC-TARGET]
    does: "a phase's target folder; writes outside it refused unless named"
    proof: "inside passes, outside refused with why"
  AC5_his_agents_for_the_void_and_the_workshop:
    status: BUILT 0.60.335
    depends_on: [AC_D0_control_and_fewer_round_trips]
    files: [idearium/lib/page-agents.js, idearium/api/index.js, idearium/ui/settings.html, idearium/cli/route-commands.js, tests/modules/test-skip-and-page-agents.test.js]
    spec: idearium/spec/agent-control.spec
    blocks: [MOD-AC-PAGE-AGENTS]
    does: "an agent per page in Idearium's settings, tried first, fallback said"
    proof: "the Void asks his chosen agent; down → fallback said"
  AC6_the_void_on_his_toolkit:
    status: OPEN
    depends_on: [AC5_his_agents_for_the_void_and_the_workshop, AC_D1_my_framework_is_the_toolkit]
    files: [idearium/lib/void-toolkit.js, idearium/ui/void.html, tests/modules/test-void-toolkit.test.js]
    spec: idearium/spec/agent-control.spec
    blocks: [MOD-AC-VOID-TOOLKIT]
    does: "echoes follow his toolkit's methods, chosen by the sliders, each naming its method"
    proof: "outlier/unstable → an associative and a constraint method, both named"
  AC7_skip_buttons:
    status: BUILT 0.60.335
    depends_on: [AC_D0_control_and_fewer_round_trips]
    files: [idearium/lib/step-defaults.js, idearium/ui/js/workshop.js, idearium/ui/workshop.html, idearium/ui/void.html, idearium/api/index.js, idearium/cli/route-commands.js, loom/maps/idearium-codebase-map.js, tests/modules/test-skip-and-page-agents.test.js]
    spec: idearium/spec/agent-control.spec
    blocks: [MOD-AC-SKIP]
    does: "a skip on every pipeline step fills marked defaults"
    proof: "skip on an empty plan fills the template's, marked; his text untouched"

order: >-
  AC7 (skip buttons) and AC5 (his agents) first: small, and they cut the back and forth at once. Then AC1 → AC2 → AC3 (the panel), AC4, AC6
  after his confirm. Beside it, from 2026-10-19: IM1 (Ideas and Notes as one), CT0 → CT1 (the Code tab).

# ── ADDENDUM 2026-10-31 — AC7 and AC5 built (0.60.335) ──────────────────────────────────────────────────────────────────────────────
# AC7: idearium/lib/step-defaults.js; POST /api/workshop/:id/skip; the Workshop's SKIP button (every empty section, marked "(default)", his
# text untouched); the pipeline's plan step skips to the no-agent plan. The Void's slider skip (void.sliders) is in the module, its button
# with AC6 (the Void's rebuild). AC5: idearium/lib/page-agents.js; GET/POST /api/settings/page-agents; _agentAsk puts his choice first,
# the router's next after it; the "Page agents" card on Settings › Routing & fallback; rows page-agents, workshop skip.
# Proof: tests/modules/test-skip-and-page-agents.test.js 4/4. Not yet driven in Clear Glass (said): the screens are checked by PA-02's wiring.

# AC5 ADDENDUM 2026-12-19: copilot and the Clear Glass logins as his page agents. His words: "can you make it a hat, or brain core. or an engine for inference?
#   like the chat in raid. it had a sign in for clearglass light that added them as models" · "yes and link it to idearium to be able to utilize copilot and
#   the clearglass models".
#   End state: Settings › Page agents offers copilot and each Clear Glass login by name; the Spatial Void and the Spec Workshop are answered by the one he picks,
#     through inference, and the reply says which.
#   Have: the engine (CGE5, inference/web/web.eg: each Lite login is web:<id>; inference/tasks/tasks.eg sends a web job to Lite and wakes Lite through COS);
#     copilot in Idearium's own process (CR2: http://inference → inference/tool-runtime → lifeline.askInference → the drawbridge's ask); this card (AC5);
#     the site words (PL13, raid/sites/sites.eg).
#   Gap: (1) constraint, an old rule: lib/repo-agent.js routeFor sends "copilot" and any provider it does not know to Guardian, so a page set to copilot
#     never reaches inference, and a login has no road at all. (2) map: the card's list is seven names written in the page; the logins are never read.
#     (3) capability, found live: inference's core is held by an inference.exe started 07:15 whose parent is gone; 0 ms of CPU in 10 s; a second start says
#     "inference is running already" and exits 1, so both supervisors gave up on it. No job is answered by anyone. (4) his: raid/data/sites.txt does not
#     exist, so every site is off and a web ask is refused by name.
#   Before the cause: (3) first: nothing answers until that copy is stopped (his: the coder stops only what it started). Then (1).
#   Downstream: whatever names copilot (a page, a dispatch) asks inference's own model, as "auto" does; "web" asks inference with the login as the model.
#   Smallest: (a) routeFor: copilot → inference's default (as auto); web → inference, the model being web:<id>. (b) lifeline.webModels(): the drawbridge's
#     web_models hook (Lite's GET /models). (c) GET /api/settings/page-agents also gives the logins and why there are none; POST takes "web".
#     (d) the card lists each login as "Clear Glass · <provider> · <label>", saved as { provider: web, model: web:<id> }.
#   Attack: Lite down: no logins listed, the card says why, a saved login is kept by its id. A site off: the reply says "every web login is off" with the
#     words that turn it on. Guardian's own providers stay where they were for anything that is not a page set to a login.
#   Proof: the card on his screen listing the logins; the Spec Workshop answered by the login he chose (after (3) and (4), his).
#   BUILT 2026-12-19 (a), (c), (d); (b) written and not able to run. routeFor: copilot asks inference's own model, web asks inference with the login as the model
#     (lib/repo-agent.js). GET /api/settings/page-agents gives web { ok, logins, why }; POST takes copilot and web. The card lists each login as a choice and saves
#     it as { provider: web, model: web:<id> }; with none, it says why. Seen on his screen (Settings › Routing & fallback › Page agents), Idearium restarted 09:01.
#   FOUND building (b): no caller outside inference's own core can run a drawbridge hook that opens a socket. lifeline runs cli.eg under the interpreter
#     ("net_open: sockets are native only (emerge.exe); this program was run by the interpreter"); the native compiler refuses cli.eg ("send to an instance's
#     hook is not in the native subset yet"); inference.exe Inference.web_models answers but its out goes unrouted. So web_models, web_login, web_logout,
#     web_events and web_jobs cannot be asked from Idearium or COS today; ask and job can (they only write and read files).
#   Smallest next, not built: the core keeps Lite's list as data (its beat, when Lite answers, writes the logins into inference.database), read by any caller.
#     That needs inference.exe rebuilt, which waits on the held copy (gap 3) being stopped.
