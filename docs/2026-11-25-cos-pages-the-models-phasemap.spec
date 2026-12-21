# docs/2026-11-25-cos-pages-the-models-phasemap.spec — COS pages the models; RAID decides by signal to noise
# author: james-brooks (the direction and the calls are his; the map is the coder's, to his words)
origin: >-
  James, 2026-11-25: "we need the dynamic resource allaction. imagine if we had our own operating system we could make page or swapfiles." ·
  "raid signal to noise". Before them, the same day: "can we intelligently split between ssd, hdd, gpu and cpu?" · "Okay cos ui needs to be able
  to do that in the memory and storage settings." · 2026-11-24: "what about the cos superviser being a dns. or raid being a dns? also raid being
  a load balancer, resource manager, signal to noise can be way too many things".
found: >-
  The coder's census, 2026-11-25. The engine already holds both OS mechanisms: llama.cpp maps a model's file from disk (its weights page in from
  SSD or HDD as used: a page file), and its slot save/restore (--slot-save-path, the model server's slot_dir setting, "the rewind hook") writes a
  request's whole working context to a file and back (a swap file per request). COS already has the supervisor (start, stop, idle-stop, adopt,
  0.60.650-656) and the resource manager (cos/manager/resources.js: per compartment, a memory baseline with its sigma, pressure, acts RAID
  approves through lib/raid-port.js). Missing: VRAM measured at all; a decision of where each model lives; hibernate and wake. Evidence of the
  need, the same day: DeepSeek's engine held its memory two hours unused; free RAM 0.1 GB, the 3b's diagnosis past 15 minutes; RAID refused the
  resource manager's priority lowering of DeepSeek every 30 s (no evidence given), then approved a stop with evidence (RAM 1.6 to 5.0 GB).
decided: >-
  His: RAID decides by signal to noise; COS measures and acts. A demand or a pressure is signal when it is sustained and outside its baseline
  by its sigma, noise when it is a spike that passes; COS moves a model (wake, hibernate, place) only on signal, so it never thrashes. The rules
  are Emerge (his "no js"), the acts COS's existing doors.
axioms: "§5.9-§5.16 (COS measures and acts through its supervisor; RAID decides through its port; the model server declares its engines), §8.6 (resources.js, the supervisor, slot save, mmap reused, no second manager), §17.13 (the rules in Emerge)"

phases:
  PG1_measure_each_engine:
    status: OPEN
    depends_on: []
    files: [cos/manager/resources.js, inference/drawbridge/drawbridge.eg]
    does: >-
      Each model engine's memory measured: its RAM (resident, from its process), its VRAM (the engine's own report, or nvidia-smi per process),
      its queue (jobs waiting for it, from the bridge), and the machine's free RAM and VRAM; each a sample kept with its baseline and sigma, as
      resources.js already keeps RAM. Shown in COS › Resources under the model server's row.
    proof: "with the 3b and DeepSeek up, each engine's RAM and VRAM read and their baselines kept; one sample per minute, no second manager"
  PG2_raid_signal_to_noise:
    status: OPEN
    depends_on: [PG1_measure_each_engine]
    files: [cortex/raid/pager.eg, lib/raid-port.js]
    does: >-
      RAID's decision, in Emerge: from PG1's samples, each demand (a model waited for) and each pressure (free RAM or VRAM falling) is signal
      when sustained past its sigma for a window, noise otherwise; on signal it decides one act (wake a model, hibernate one, place one) with
      its evidence, the act COS's resource manager asks it for today (fail closed: no evidence, no act).
    proof: "a spike of demand for a minute: no act; a queue waiting on DeepSeek for five minutes while RAM is free: wake it; RAM under the floor for three samples with an idle engine: hibernate it; each decision with its evidence on RAID's ledger"
  PG3_hibernate_and_wake:
    status: OPEN
    depends_on: [PG1_measure_each_engine]
    files: [inference/drawbridge/drawbridge.eg, inference/server/server.eg, cos/manager/supervisor.js]
    does: >-
      A model hibernates: its slots saved to files (slot save, on D: per his tiering), its engine stopped by COS; it wakes: started by COS, its
      slots restored, every request's context exactly where it was. The swap file per request, the rewind he asked for (PC24) by the same act.
    proof: "a request mid-conversation on the 3b: hibernated, the engine gone and its memory freed; woken, the next answer follows on as if never stopped"
  PG4_place_and_admit:
    expanded_2026_12_06_one_model_on_the_card: >-
      James, 2026-12-06: "i need copilot working for the chat tunnel end point and the models working." Found: his card (GTX 1650, 4 GB) holds
      one 3b at a time; the llama 3b sat "Loading model" ten minutes beside the qwen 3b ("failed to fit params to free device memory"), so the
      chat's job waited on it. Slice a, built: inference's door, before waking a model, asks COS to stop the other engines that are up
      (inference/engine/engine.eg sleep, inference/_archive/door.eg). Proof: the qwen 3b stopped by COS, the llama 3b up, the chat's job complete. Not yet: the
      placement from his tiers and from what PG1 measures (a 7b, DeepSeek's experts in RAM), and RAID booking the model.
    status: OPEN
    depends_on: [PG2_raid_signal_to_noise, PG3_hibernate_and_wake]
    files: [inference/settings/settings.eg, inference/server/server.eg, cos/ui/models/page.js]
    does: >-
      Each model's placement from his tiers: layers on the GPU, MoE experts in RAM (--cpu-moe for DeepSeek), its working text at half size
      (-ctk/-ctv q8_0), its file on SSD or HDD; chosen from what PG1 measures and kept where it runs fastest (words a second, measured), every
      choice his to override in COS › Settings › Model server. Admission: a job whose model cannot fit now waits, said, until RAID wakes room.
    proof: "DeepSeek placed with its experts in RAM runs faster than with 8 layers on the GPU (measured); a job that cannot fit waits and runs once room is made, the PC never under its floor"
    expanded_2026_12_05_admitted_when_the_dag_is_made: >-
      James, 2026-12-05: "it only runs the model it needs. contract driven so the system can learn when it is needed when preacollating
      resources when it creates the dag and pre-req for the pipelin e" · "yeah raid should be in charge of that. dag and contract hub".
      Found first (the coder, 2026-12-05): the newest pipeline DAG (RQ2's run, 16 boxes, 12 wires) names no model and no resource on any step;
      the build step leaves the model to Idearium, which still asks the Ollama that is gone; a model was started that day by the coder through
      the supervisor's start route, outside any run, and failed on memory (COS's own service process holding 39 GB, 0.1 GB commit left).
      Adds, RAID in charge as the contract hub (AE_D8): when RAID makes a request's DAG and its prerequisites, each step that needs a model
      names it in its contract with what it is expected to take (RAM, VRAM, time), read from past runs of that step type; RAID admits the DAG
      against the machine before the run and books the room (pre-allocated, not grabbed when the step comes); as a step comes due COS wakes
      only its model (the supervisor's touch, by RAID's word) and idles it when no booked step still needs it; what each step really took is
      written back to the ledger beside what was expected, so the next DAG's booking is closer. No model runs that no contract asked for.
    proof_2026_12_05: "a DAG with one model step: its contract names the model and the expected RAM and VRAM; RAID's admission on its ledger before the run; the engine started only when that step began and stopped after; the step's real use written beside the expected; a second run's expectation moved toward the first run's real use"

  PG5_the_supervisor_through_raid:
    status: OPEN
    depends_on: []
    files: [cos/manager/supervisor.js, tests/modules/test-cos-supervisor.test.js]
    james: '"okay everything should be routing through raid." · "raid and the cos superviser" (2026-11-25); asked how, given RAID runs inside Cortex, which the supervisor restarts, he chose "Split by harm"'
    does: >-
      The supervisor's own acts go through RAID, split by harm (his choice). Acts that end something (an idle stop, ending a stray process)
      wait for RAID's yes, carrying their measured proof (how long idle against the line; which process, on which declared program, held by
      no one); refused, nothing is ended and the refusal is on the ledger, asked again only after a full idle period. Acts that restore (a wake
      on demand, a crash restart, an adoption) happen at once and are reported to RAID with the same kind of proof; a report RAID refuses
      holds the next repeat of that act on that system until RAID approves it. Cortex, where RAID runs, is never held: its restart never
      waits for RAID. In tests (no real processes) a fake RAID is given; with none and no real processes, acts go as before.
    axioms: "§5.9-§5.16 (COS acts, RAID decides), fail closed for harm, never for recovery of the decider itself"
    proof: "on his PC: an idle model engine's stop shows RAID's approval with its proof on the ledger; a fake RAID that refuses leaves it running; a refused restart report holds the next restart; Cortex restarts with RAID down"

build_order: [PG5, PG1, PG2, PG3, PG4]

  PG6_the_hat_index_models_of_agents_any_model_wears_a:
    status: pending
    depends_on: []
    does: >
      His 2026-11-26: "i want a hat index which are models of agents. then i want each model to be able to wear any hat, like a drop down for selecting their hat." A hat is a node file in the model server's own data (inference/data/hats/<id>.hat): who the agent is, its purpose, its rules, its voice, the tools it may call, its gates, its sampling settings. The hat index lists them; each model in the model server has a hat picker; a call names model and hat, and the hat is applied as the call's system part and settings. Guardian's createJob hat suggestion and RAID's intent routing read the same index. Agnostic: a hat for any role.

  PG7_the_personality_editor_every_behaviour_of_a_hat_:
    status: pending
    depends_on: [PG6_the_hat_index_models_of_agents_any_model_wears_a]
    does: >
      His 2026-11-26: "i want a full behavorial personality editor." Every part of a hat editable on one screen (traits, tone, rules, refusals, examples of how it answers, the sampling settings), each change a new version (Versionium), and a test bench: the same question asked with the hat before and after, side by side, scored by three readers, so a change is measured, not guessed.

  PG8_data_stream_injection_nodes_live_data_put_into_a:
    status: pending
    depends_on: [PG6_the_hat_index_models_of_agents_any_model_wears_a]
    does: >
      His 2026-11-26: "data stream injection nodes." A node on the canvas that takes a stream (a system's events, a file, a page Clear Glass reads, the lattice, the ledger) and injects it into a model call's context at a named place, with a budget (how many tokens) and a filter; each injection recorded with the call, so what the model saw is replayable.

  PG9_the_highest_leverage_llama_server_features_upstr:
    status: pending
    depends_on: []
    does: >
      His 2026-11-26: "all the ollama hacks upstream with the highest leverage." The model server runs llama-server; its own features, each a setting per model with its effect measured: (1) grammar-constrained output (GBNF): the model can only write valid Emerge, so a small model stops failing on syntax; (2) speculative decoding: the 3b drafts, the 7b checks, faster with the same answers; (3) prompt and slot caching: a hat's fixed part is computed once and reused; (4) KV cache quantization (q8_0) and flash attention: more context in the same memory; (5) parallel slots: several calls at once on one loaded model; (6) logit bias and stop sequences per hat. Measured with the benchmark per model (time, tokens per second, pass rate) before and after each.

# ── ADDENDUM 2026-12-06 (0.60.764) — a router, not a ladder (his) ──
# James: "okay, needs to load another model no reason to get stuck like that" · "should be a router not a ladder" · "what the fuck is a door? like constraints, errors, etc is not an answer. nexus figures it out"
# inference/_archive/door.eg reroute: a job whose model hits its wall (not woken, no answer in its wake time, refused) is sent on by the intent's
# `then` (settings.eg; default now "another model"): a model already up first, else the smallest not yet tried; each one passed over kept on
# the job. Shown live 2026-12-06: the 7b did not load (0.3 GB free) and the job went on without failing the build. Open: he said "always 3b";
# the plan took the 7b on the second retry. Next, his: autocorrect that blocks syntax that cannot go together, and learning the relations.

# ── ADDENDUM 2026-12-06 (0.60.768) — PG4: an ask that stops moving for 60 s is unloaded, reloaded and asked again (his) ──
# James, 2026-12-06: "need a timeout for building in copilot when not moving for for 60 seconds, it unloads and reloads the model and
# reinjects the gates content." inference/engine/engine.eg progress(port): the tokens an engine has read and written so far (llama-server's GET
# /slots: n_prompt_tokens_processed and next_token.n_decoded), -1 when it does not say. inference/_archive/door.eg: a running ask is checked every 5 s;
# moving is that number changing (or bytes arriving), not the clock. Unmoved for STALL_MS (60 s), reload(): the ask is closed, the engine put
# to sleep through COS, woken again after 4 s (running → reloading → waking), and the same messages asked again (the gate's content is in
# them: a step's refusal reasons ride in its words). After RELOADS (2) it is routed on (reroute, the intent's then). An engine that does not
# report progress is measured from the ask. Loading is not counted (waking keeps WAKE_MS, 3 minutes: the 7b takes about 187 s to load).
# Checked: door.eg compiles native (emerge.exe, 539 KB, kept as inference/data/bin/door.next.exe). Not yet live: the running door must be
# stopped in COS (its page only: a stop with no cockpit origin is refused) before door.exe is replaced.

# ── ADDENDUM 2026-12-16 — hats made, edited and managed in inference; a hat on top of the brain, or with a brain of its own (his) ──
# James, 2026-12-16, verbatim: "i want in inference to be able to edit, manage, create personalities as hats. which could be the brain or the hat
# goes on top". Earlier, his: "personalities are also hats using the hat forge, and a model per model" (2026-08-23) · "copilot should be a hat"
# (2026-09-19) · "no. hats are agnostic." · "like a hat is a compartment" (2026-11-30) · PG6 and PG7's words (2026-11-26).
# Expands PG6 and PG7; nothing new is invented beside them. MAPPED, not built.
# What exists: 247 hats as node files in Guardian (guardian/data/nodes/hat/*.hat), 240 of them made one per repository and 7 named (the auditor, builder,
#   Clear Glass operator, diagnostician, librarian, officiator, Clear Glass); lib/hat-forge.js makes them (JavaScript: agent, tools, persona
#   words, model, responsibilities); cortex/personas.js holds three more as plain words. inference has no hat store: its "hats" are only the names
#   of its intents (inference/settings/settings.eg), which choose a model and nothing else. So a hat worn in inference today changes no behaviour.
hats_addendum_2026_12_16:
  PG6a_the_hats_in_inference:
    depends_on: []
    files: [inference/hats/hats.eg, inference/hats/test/hats.test.eg]
    does: >-
      The store PG6 names (inference/data/hats/<id>.hat), in Emerge: make, read, change, copy, put away and bring back. A hat holds: who it is, what
      it is for, how it speaks, its rules, examples of how it answers, its tools, its .framework, its model or any, its settings, and its brain
      (PG6c). Every change is a new version with the old one kept. Put away is never deleted (§0.3).
    proof: "a hat made, changed twice, taken back to its first version, put away and brought back, each read from disk after a restart"
  PG6b_the_ones_he_has:
    depends_on: [PG6a_the_hats_in_inference]
    files: [inference/hats/bring-in.eg, inference/hats/test/bring-in.test.eg]
    does: >-
      The 7 named hats and the 3 personas brought in, the originals untouched until their readers are moved. The 240 repository hats are not
      copied: they are one hat worn in 240 places, so one project hat that takes the repository as its context replaces them in the list.
    proof: "every field of the 7 and the 3 found in the new hat, or said to have no place"
  PG6c_on_top_or_its_own_brain:
    depends_on: [PG6a_the_hats_in_inference]
    files: [inference/hats/wear.eg, inference/hats/test/wear.test.eg]
    does: >-
      His "could be the brain or the hat goes on top", as one choice on each hat:
        on top ......... the hat changes how Em speaks, what it attends to, its tools and steps. The brain under it is the one shared brain. What it
                         learns while worn goes to that brain, marked with the hat it was wearing.
        its own brain .. the hat carries a brain of its own (the brain map's AB1, AB2): its own mental models and lessons, apart from the shared one.
      The coder's default: on top, with a small memory of its own nested in the shared brain (his "each hat has a ledger"), opened only when that hat
      is worn. Its own brain is for a hat that must be kept apart: a client, a character, an experiment. A hat can be changed from one to the
      other; what it learned moves with it.
    proof: "the same question in two hats on top: two voices, the same facts; in a hat with its own brain, a fact taught to the shared one is not known"
  PG7a_the_editor:
    depends_on: [PG6a_the_hats_in_inference]
    files: [inference/hats/editor.eg]
    does: >-
      The hats on the canvas as things he edits directly: no form beside them. Make one from nothing, from a copy, or by saying who it should be in
      his own words. Beside it the try-out PG7 asks for: one question, answered by the hat before and after the change. Any model wears any hat.
    proof: "in Clear Glass: a hat made, changed on itself, tried, worn by two models, put away"
# What a hat may never change: the part that keeps Em honest. Evidence, saying "I don't know", its confidence, the adversarial check, his yes before
#   anything outside a compartment. A hat can be blunt, gentle, funny or strange; it cannot be told to be sure when it is not.
# Hostile, the coder's: HT1 many rules in a hat fill a small model's window: the hat folds like the rest of the brain, and its size is shown while
#   it is edited. · HT2 a hat that sounds sure reads as right: the try-out scores what it got right apart from how it sounds. · HT3 a hat of a real
#   person is a likeness of them: kept to himself, never shown to others as that person. · HT4 two stores of hats drift: Guardian's readers move to
#   this one (PG6's "read the same index"), then the old one is put away.
# Order: PG6a, PG6c, PG7a, then PG6b. Open, his: the default above (on top, with its own small memory).

# ── ADDENDUM 2026-12-16 (b) — PG6a BUILT (his: "Build the hat store") ──
# inference/hats/hats.eg: make, read, list, change, copy, versions, back_to, put_away, bring_back. Each hat is inference/data/hats/<id>.hat; each change
# a whole new version in inference/data/hats/versions/<id>/, written and read back equal before the hat itself; none is ever changed or removed. Going
# back is itself a new version, so it can be undone. An id is made from the first name and stays when the name changes. A hat holds only known
# fields: one that tries to carry anything else (an "honesty" switch) is refused. Its default brain is "on top".
# Reached by one hook on inference's drawbridge: eg run inference/cli/cli.eg hats '{"do":"make","hat":{"name":"…"}}' (inference.eg hats).
# Proved: inference/hats/test/hats.test.eg 17 of 17 native, and 3 of 3 run again as a restart; the same through cli.eg by the interpreter, in an empty
# folder; the door builds with it, 53 jobs through it on :3997 (50 held, 3 in the training ledger); door 6/6, settings 5/5, models 4/4.
# Not yet: wearing a hat (PG6c): nothing a model says changes by one until then. The editor (PG7a). The 7 and the 3 brought in (PG6b). Versions are the
# store's own; PG7's "each change a new version (Versionium)" is not wired. No hat has been made in his own inference/data yet.

# ── ADDENDUM 2026-12-16 (c) — the engine is a core file COS supervises; a job can be cancelled; why em did not answer (his) ──
# James Brooks, 2026-12-16, verbatim: "the llama.exe needs to be a core file, and hooks into the cos superviser or raid. superviser or
#   orchastrator?" · "needs a cancel."
# Why em did not answer (measured 2026-12-16): the running door (:3749) still held the model list it read at startup — DeepSeek present (removed
#   from the store this day) and em:0.6b absent (added 16:36). The picker reads the store live, so em could be PICKED; the door that runs models had
#   a stale list, so "hello em" made no job and hung on "Thinking…". The fix is a restart of the model server so it re-reads the store. OPEN, his:
#   the door should re-read the store without a full restart (a reload hook), so adding or removing a model is live.
# PG10_engine_is_a_core_file (coder's reading of his words, his to correct):
#   COS is the SUPERVISOR, RAID the ORCHESTRATOR (CLAUDE.md, sovereignty). So the split for llama-server.exe:
#     COS (supervisor) owns the PROCESS: start, stop, cancel, ports, memory and cores (cos/manager/allocate.eg already sets a model's ctx/slots/
#       memory when it starts). The engine binary becomes a core file — an engine kind the core starts — that inference declares to COS
#       (inference.cos already declares the engines), not a path spawned by hand.
#     RAID (orchestrator) decides WHEN it is called and by which hat/intent, and routes the request (the hub, the event bus).
#   So: the engine process hooks into COS; the request routing into RAID. The model as a mind is RAID's; the model as a running process is COS's.
# PG11_cancel (his "needs a cancel"): a cancel for an in-flight ask — stop the job, stop the engine's current generation, free it, mark the job
#   cancelled (not failed). In the door (a .job on disk, inference/_archive/door.eg + jobs.eg) and as a cancel button on the chat and the pipeline. It is
#   also the escape from a hang like today's. depends_on: [], files: [inference/_archive/door.eg, inference/jobs/jobs.eg, the chat UI]. MAPPED, not built.

# ── ADDENDUM 2026-12-16 (d) — inference becomes a sovereign core: no door.exe, llama.exe replaced, read-all of Nexus + Clear Glass (his) ──
# James Brooks, 2026-12-16, verbatim: "can we replace the llama.exe. remove the door.exe make the core for inference. it can either be made with
#   egx.exe or we hook the core into the cos service." · "also has the ability to use all of clearglass. read any files, or anythign in nexus read
#   only."
# This is sovereignty (CLAUDE.md 2026-12-09: "stop using a server and start calling through each systems core, using the interaction contract for
#   direct calling") reaching inference, and it layers straight onto ADDENDUM (c): the engine is COS's process, the request RAID's to route.
# The coder's reading, his to correct:
#   PG12_no_door  Remove door.exe. inference.eg is already the drawbridge (CGE5, his "the core.eg file is the drawbridge"); COS and RAID call
#                 inference's core directly through it (a .job in, a .response out), no HTTP door between systems. The one place that still needs an
#                 HTTP surface is the web chat (copilot.anonymousservers.info): it hooks to inference's core THROUGH the COS service, not a door of
#                 inference's own. depends_on: the pipeline-in-COS and drawbridge work.
#   PG13_egx_or_cos  His either/or — the coder's reading is BOTH, because a sovereign system "runs independently … COS supervises" (CLAUDE.md): build
#                 inference's core as its own native executable from Emerge's default core (emerge.exe native build; "egx.exe" read as the native/EGX
#                 build — HIS to confirm which he means), so it runs alone; and COS supervises it as a service (hooks it into the COS service). Not one
#                 or the other: a core that can stand alone AND is supervised. RESOLVED 2026-12-16, his: "egx its the application framework for emerge" —
#                 so inference's core and the copilot chat are built AS EGX applications on Emerge. EGX is the app/UI build layer, not a compute engine:
#                 it builds the chat and the core-as-an-app; it does NOT run the model's math (that is PG14).
#   PG14_replace_llama  Replace llama-server.exe (a borrowed standard — flag it, Emerge is his). Full replacement = GGUF transformer inference written
#                 in Emerge's core: very large, a long horizon (his hardware aside). The coder's staged reading: (1) now — keep llama-server as a
#                 PLUGIN engine but drive it from inference's core, not a hand-spawned process (it is already meant to be a plugin, inference/models/models.eg);
#                 (2) later — an Emerge-native engine kind behind the same core, llama-server retired when it matches. Measured against llama-server each
#                 step (§11.5). OPEN, his: is a from-scratch Emerge engine in scope now, or the staged path?
#                 "VERY BIG" DEFINED (his 2026-12-16 "define very big? big in hard drive storage or ram?"): neither disk nor RAM — the model files are
#                 the SAME size whatever engine runs them, and the RAM to run a model is the same (the engine binary itself is small). Big = ENGINEERING:
#                 llama.cpp is ~100k+ lines of C++/CUDA built over years; the hard part is the forward pass (matrix math) running FAST on the GPU (CUDA
#                 kernels). Reading the GGUF, tokenizing and sampling are moderate and doable in Emerge; matching llama.cpp's GPU speed is the very big
#                 part. CPU runs a 0.6B slowly, 3B+ painfully. EGX does not help here (his: "egx its the application framework for emerge") — EGX builds
#                 the app/UI/core, not the model's math.
#                 THREE PATHS (his dialectic, 2026-12-16 "modding llama.exe?"; §1.7 think dialectically):
#                   A keep as a plugin, drive from the core — no C++, use only what llama-server's API already gives (cancel, streaming, grammar,
#                     logprobs). Least effort. Now.
#                   B MOD llama.cpp — it is open source (MIT), so a fork is allowed: add the hooks Nexus needs that the API cannot give (events into the
#                     rewind engine/flight recorder, his "hook into the rewind engine"; a KV-cache snapshot for mid-generation rewind; per-step logits for
#                     confidence). Middle effort — C++/CUDA, the CUDA build toolchain to rebuild with GPU, and a fork to re-merge on each upstream update.
#                     Still a borrowed base in a borrowed language (flag it). Worth it ONLY for what A's API cannot reach (§8.6 reuse before build).
#                   C replace with an Emerge engine — the "very big" one above.
#                 The coder's read: A now; B only for the specific gap the API cannot cover (likely the rewind/KV snapshot); C the long horizon. Each
#                 measured against llama-server (§11.5). OPEN, his: which path, and is the rewind hook the first reason to touch B?
#                 D — PIECE BY PIECE UNTIL WE OWN IT (his, 2026-12-16 "what if we replace piece by piece until we own it?"). The synthesis of A/B/C and
#                   the resolution of "very big": the strangler path. llama-server keeps running the WHOLE engine; one piece at a time is rewritten in
#                   Emerge, run beside llama on the same input, and trusted only when it matches (hostile data, §11.5); a proven piece becomes a crystal
#                   (EQ1). It is never blocked — the un-owned pieces still call llama — and Nexus owns more each step. This IS §3.5 (smallest unit first,
#                   each a new file) and his compounding method, applied to the engine; it fits "one primitive at a time, one line, one word" (2026-11-20).
#                   The pieces, easiest/safest to hardest (the order to own them):
#                     1 GGUF reader — parse the weights/metadata file. No math. Pure win, and it owns the file format first (Emerge is his).
#                     2 tokenizer — text <-> tokens (BPE). Deterministic.
#                     3 sampler — pick the next token from the logits (temperature, top-k, top-p, grammar). Deterministic.
#                     4 the small math ops — embedding lookup, RMSNorm, RoPE, softmax. Small, checked against llama's output layer by layer.
#                     5 attention + the KV cache (the model's working memory) — bigger, and where the rewind snapshot (B) would live.
#                     6 the matmul — the raw matrix math, FAST on the GPU. Last and hardest; until Emerge does fast GPU math, keep calling just this one
#                       op from llama (or a GPU math library) while owning everything around it.
#                   So most of the engine (1-5, the orchestration) is ownable early and feasibly; the GPU matmul (6) stays borrowed longest, swapped last.
#                   CHOSEN PATH (his): D. The coder's entry point, his to confirm: piece 1 (the GGUF reader) first. Order note: this is its own track, after
#                   the current focus (Emerge done -> COS stable -> pipeline, CLAUDE.md); queued, not started, unless he moves it up.
#                   Framework thread (conceptual until a piece ships): strangler-fig / bottom-up compounding carried onto an ML inference engine
#                   (docs/FRAMEWORK-THREADS.md when piece 1 starts).
#                   EXPERTS ARE BEATABLE — grounded (his 2026-12-16 "we beat flac in a couple of days, experts aren't a unreachable bar"): EMG33, his own
#                   lossless format, beat FLAC and WavPack at their strongest on 27 of 27 recordings, in days (docs/PROOF-OF-COMPETENCY.md 2026-12-12,
#                   0.60.897). So the coder's earlier "very big / wall" framing is corrected: experts ARE beatable, fast — on the IDEAS axis. The nuance,
#                   from his OWN EMG33 result: it won on SIZE (the algorithm) and was SLOWER to decode than FLAC (the raw-speed axis). Same split expected
#                   for the engine: Nexus can win on the ideas axes (determinism, confidence, rewind, owning the format, the Neurodaptive loop).
#                   On raw GPU throughput (the matmul, piece 6): FACT, measured today — llama.cpp is faster than anything Emerge has now. NOT a fact — that
#                   it will always be faster, or that it cannot be beaten. His correction, 2026-12-16: "not claiming the future for a fact, but certaintly
#                   not going to be stopped by that bullshit logic." So the coder's earlier "come last / the hard wall" is wrong as a ceiling and is
#                   removed: the throughput gap is an OPEN prediction to attack and measure, not a limit to accept (EMG33 beat FLAC on an axis the field
#                   also thought locked). The matmul going last is ONLY a don't-get-blocked strategy (keep a working engine while learning the system), and
#                   the order is HIS to override — he may want the matmul attacked earlier, since that is where ownership matters most. Measure, let the
#                   numbers decide; assume neither win nor loss.
#                   MATMUL, THE IDEAS AXIS (his 2026-12-16 "like a dht? or a graph", after showing RIPPLE — his lossless image format matching JPEG XL Max/WebP
#                   Lossless Max, 40/40 exact): piece 6 need not be brute dense multiply (the experts' tuned path). Two ideas-axis attacks, his, to
#                   TEST not assume: (a) TRANSFORM domain (DHT/FFT/Winograd) — transform the numbers to a space where the work is cheaper, do less, transform
#                   back (proven for convolution; crossover for LLM matrix shapes to be measured, not assumed a win); (b) GRAPH/STRUCTURE — the model is
#                   already a compute graph; SKIP multiplies by exploiting sparsity, pruning and mixture-of-experts routing (wake only the needed part),
#                   fitting his reference-nodes/nonlinear idea. The point: brute GPU multiply is ONE method, the one the experts optimized; a transform or a
#                   graph can sidestep their advantage as RIPPLE sidestepped PNG. Measured when reached. Grounds further: RIPPLE (images) + EMG33 (audio).
#                   TOKENIZER (his "we have a tokenizer — text <-> tokens. in lib"): checked lib 2026-12-16 — the "token" code found is other kinds
#                   (lib/economy/tokens.js accounting; lib/code-intel/*, lib/chunk-service.js text/code splitting), NOT the model's BPE tokenizer. The
#                   model's real tokenizer today is inside llama (vocab + merges from the GGUF; the HF download also has merges.txt). So piece 2 reuses the
#                   vocab+merges that piece 1 (the GGUF reader) exposes. OPEN, his: which lib file did he mean, or is the GGUF's own vocab the source?
#                   END STATE (his "we hook in all the model features, in the end. neurodaptive"): path D finishes with every engine feature owned and
#                   wired into the Neurodaptive loop (rewind, confidence/gaps, the training ledger OL10, per-step inspection) — not llama's features
#                   behind glass, but Nexus's own, each a node, each editable.
#   PG15_read_all  em (through its hat) may USE all of Clear Glass (its engines: browser, render, downloads) and READ any file in Nexus — read-only.
#                 Writes still go the gated way (proposals, his yes). Maps to the hat's tool scope (PG6/PG7, hat-forge toolScope) + Clear Glass's
#                 engines, as a read-only capability set. The read-only boundary is the safety line, not a suggestion. depends_on: [PG6a_the_hats_in_inference].
# All MAPPED 2026-12-16, nothing built. These sit above PG6a (hats) and DK4 (clear-done) built today.
#   PG14 D, his 2026-12-16: "lets work on llama. piece by piece" — path D begins, piece 1 (the GGUF reader) first; he quoted it back: "1. GGUF
#                 reader: reads the model file's header, its settings and its weight table. No math. This is first."
#                 On piece 6, his: "Matrix multiply on the GPU ... we might of replaced it with somethign else." Read with inference/spec/adaptive-
#                 brain-mental-model.spec ADDENDUM (j) (his: "its to replace the math matrix"): the something else is the brain's meaning web (the
#                 relational field, BR4 Speak, signal spreading through the lattice), not llama's matmul owned. That spec does NOT yet claim it replaces
#                 the matrices inside a trained model (Em is trained as matrices) and BR5 keeps "the lattice measured against a full matrix" open. So
#                 piece 6 is no longer "own the GPU matmul" but "measure the meaning web against the matrix and keep the winner" (his "might": open).
#                 Pieces 1-5 stand: they are what reads and runs a trained model file until then, and piece 1 is what any measure needs first.
#                 Piece 1 proof: on em:0.6b's file (inference/data/models/blobs, 639 MB), every key and every tensor (name, shape, type, offset) equals
#                 what llama-server reads from the same file. GGUF is llama.cpp's format (a borrowed standard, flagged: Emerge is his); the reader
#                 owns reading it, not the format.
#                 Named (his, 2026-12-16, in order): "this core is for llama not the inference. inference is what manages the engine." · "no its not
#                 llama. its ours" · "its em". So the engine is its own core, em (Nexus/em, made by core.exe new from Emerge's default core, kind
#                 engine), apart from inference; inference manages it (starts it, asks it), it does not hold it.
#   PG14 D piece 1 BUILT 2026-12-16: em/gguf/gguf.eg (the reader: header, settings with every value type, weight table, alignment, check, type
#                 counts, weights_bytes). Proof em/test/gguf.test.eg, 5 of 5, against llama-tokenize.exe -lv 5 on the same file (em:0.6b, Qwen3 0.6B
#                 Q8_0): version 3; 28 settings in llama's order with llama's values (rope.freq_base 1000000, rms eps 1e-6 as f32, add_bos false);
#                 151,936 tokens ("!" first), 151,936 token types (i32), 151,387 merges ("Ġ Ġ" first); 310 tensors, 113 f32 and 197 q8_0; each on
#                 its 32-byte alignment, none overlapping; header 5,951,136 + weights 633,495,552 = the file's 639,446,688 bytes, to the byte.
#                 Found: llama's "file size = 604.15 MiB" is the weights' bytes, not the file's (the first test expected the file and failed).
#                 Broke and fixed: three whole reads of the 639 MB file in one test program ran out of memory (exit 139 on the third); the test now
#                 reads once. Cold from disk a read took about 2 minutes; warm, the whole test 1.9 s.
#                 OPEN: (a) Emerge reads only whole files (read_bytes): the settings are the first 5.9 MB of 639 MB. A read of part of a file is
#                 Emerge's to add (spec → core, deepest change), not em's. (b) core bundle not run on em: it would write test/test.eg (the test
#                 folder issue named in inference/spec/adaptive-brain-mental-model.spec). (c) Only em:0.6b read; the other four models not yet.
#                 Next: piece 2, the tokenizer, from these tokens and merges, checked token for token against llama-tokenize.exe.
#   PG14 D, his 2026-12-16: "use my framework for all of that. see what you can do" — the open gaps of piece 1 and the next pieces run through
#                 docs/innovation-toolkit.framework (by hand: lens.eg asks a model through the door, and the door is gone):
#                 §2 end state: em answers on his PC, every piece owned, token for token with llama until the meaning web is measured. Invariants:
#                   the model file's bytes; llama as the oracle (same input, same output); his piece order; no JS; the deepest change; spec first.
#                 §3/§4 to bedrock, measured: the six model files are 0.64, 1.93, 1.93, 2.24, 4.68 and 10.37 GB; this PC 16 GB (4.9 free when
#                   measured); Emerge's read_bytes reads a file whole and holds it twice (rt_read_all's buffer, then a copy: rt.eg rt_b_read_bytes).
#                 Lenses: tension: 5.9 MB wanted, 639 MB to 10.4 GB read. negative space: no read of part of a file, which is what llama does
#                   (mmap). inverse: the gap is gone when em reads only the bytes it asks for. shadow: inference cannot list a big model's settings,
#                   and em cannot hold a 7B to run it. interstitial: gaps G1 (whole read), G3 (other models), G6 (2 min cold read) are one cluster.
#                 PREDICTION, registered before any test: with today's read_bytes the 10.37 GB file's settings cannot be read on 16 GB (two copies,
#                   20.7 GB); the 4.68 GB file likely not either. Not run: a deliberate out-of-memory on his PC would take his running programs with it.
#                 §6 leverage: G1 is at the bottom layer (Emerge), closes G1, G3 and G6, and the matmul pieces need it too; the tokenizer (piece 2)
#                   is unblocked for em:0.6b but closes one gap. So G1 first, then piece 2. §10 hostile: the compiler is shared by every session, and
#                   another session has uncommitted work in Emerge's core today: a rebuild that fails breaks every build. So the slope is kept below
#                   instability: G1 is built and proven in a copy of Emerge (scratch), the live emerge.exe untouched until he says swap it in.
#                 G1 as built: no new name (§16.8, his names only): read_bytes(path) keeps its meaning; read_bytes(path, from, count) reads only those
#                   bytes, straight into the result, no second copy. Windows: lseek mapped to SetFilePointerEx in rt_win.eg (KERNEL32 only, E4).
#                   Proof: the compiler reaches its fixed point (built by itself, the same bytes), its own tests pass, em/gguf reads every model's
#                   settings with only the bytes asked for, the 10.37 GB one included, and em's 5 checks still pass.
#   G1 BUILT 2026-12-16, in a copy of Emerge (scratch), the live compiler untouched: read_bytes(path, from, count) (rt.eg rt_read_part; rt_win.eg
#                 win_seek, lseek → SetFilePointerEx; codegen.eg arity 1-3; check_env_text.eg arity [1,3]); carried by carry.exe (84 pieces).
#                 Proof: the fixed point (stage1 built by the live compiler; stage2 == stage3, 2,628,096 bytes). Emerge's 38 tests, built by the
#                 live compiler and by the new one: 38 of 38 the same result (30 pass whole; 8 fail the same under both: cwd-relative paths in
#                 self, units, math, and failures already in the JS converter's and coding's tests; not this change's). em/test/gguf.test.eg 7 of 7:
#                 all six model files read by one 8 MB ask each (headers 4.0 to 7.8 MB): qwen3 310, qwen2 434, qwen2 434, qwen2 339, llama 256,
#                 deepseek2 404 tensors; DeepSeek's 10,367,958,976-byte file included; each weight table ends at its file's end to the byte. 4.2 s.
#                 The registered prediction (the whole read cannot do the 10.4 GB file) was not run; the new read makes it moot.
#                 OPEN (his): swap it in. The live emerge.exe, carried.eg and the Linux emerge are Emerge's (Projects/1-Active/Emerge, which has
#                 another's uncommitted work in core/ today); then Nexus's emerge copy (scripts/emerge-lock.js) and Emergence's pinned compiler
#                 re-pin (the ripple order). Until then em's test builds only with the scratch compiler.
#   His, 2026-12-16: "well, make sure you break it up. Make sure you break it up just like the core, if possible. I'm not sure what our
#                 limitations are on that." Measured before breaking (the coder's reading of "it": em's reader, and the read_bytes change):
#                 (a) em/gguf CAN be broken up whole, as inference/brain/know is: em/gguf/gguf.eg the component (component Gguf: its hooks, state,
#                     constraints), each primitive a folder of one file per function, its numbers in that primitive's settings.eg, each primitive's
#                     bundle file written by core bundle. The primitive names are the coder's, his to rename (§16.8): bytes (a number from its
#                     bytes), header (the settings and the weight table read), weights (the table checked).
#                 (b) Emerge's runtime CANNOT be broken up today: rt.eg (3,926 lines, 309 functions) and rt_win.eg (1,243, 74) are each one piece
#                     in kinds/core/emerge.eg (field rt / rt_win, one `from` file each), compiled in raw mode with globals whose order matters.
#                     One file per function there needs carry.eg to join a folder into one piece, in an order it can prove: a change to the
#                     compiler itself, mapped here as its own step (G1b), not done inside G1. G1's new functions (rt_read_part, win_seek) stay
#                     in rt.eg and rt_win.eg until then.
#                 (c) core bundle joins a test folder too (inference/spec/adaptive-brain-mental-model.spec names it): bundle is run on em/gguf,
#                     not on em/, until the core maker leaves tests out (Emerge's to change, G1c).
#   His, 2026-12-16: "a core is a bundle of its components, each component a bundle of its primitives, pritimves a bundle of its funcations."
#   (a) BUILT 2026-12-16: em/em.eg (the core) → gguf/gguf.eg (component Gguf: hook read, state, two hard constraints, out header) → primitives
#                 bytes/ (u8 u16 u32 u64 i8 i16 i32 i64 f32 f64), weights/ (settings aligned weight_type tensor_bytes weights_bytes type_counts
#                 sort_by_offset check), header/ (settings need type_name str_at value_at read_bytes_of read setting): 27 function files, every
#                 number in its primitive's settings.eg. Layered: bytes and weights use nothing of em's; header uses both. Every bundle file
#                 (bytes.eg, weights.eg, header.eg, gguf.eg's and em.eg's in-it) written by core.exe bundle, none by hand. em.eg was bundled with
#                 em/test set aside for the moment, so no test/test.eg was written ((c), until G1c).
#                 Proof: em/test/gguf.test.eg 7 of 7 again, through the primitives (header H, weights W) and with the component compiled in.
#                 Time, warm, two runs each: split 2.8 and 3.3 s, one file 3.2 and 2.6 s: no cost measured (the first split run, 7.0 s, was cold).
#   His, 2026-12-16, on how em runs: "eg would be more effecient right. use my frameowkr to first principles" · "dont we have a emerge.exe
#                 running?" · "like the service is meant to be emerge.exer". Found: the Windows service COS (AUTO_START, STOPPED when read) is
#                 already Emerge's: D:\Emergence\Nexus\emerge\data\services\COS.exe, the Emerge service manager (CA9 b/c, docs/2026-11-02-cos-the-
#                 application-phasemap.spec), running the box file cos/app/service-host/cos.service.eg; its run box still starts node (lib/nexus/
#                 autopilot.js), which his 2026-11-18 words keep only "until emerge.exe is doned" (cos/manager/supervisor.js MG15). No emerge.exe
#                 process ran when asked; five node processes did. The coder's reading, his to confirm: em (and inference.eg) run from that service
#                 as .eg, each compiled once into a hashed cache copy (as emerge/data/kinds-cache does) and rebuilt when a file changes; no em.exe
#                 handled by anyone. First principles (T31's method): a processor runs only machine code; interpreted Emerge measured 19x slower
#                 than native (docs/BENCHMARKS.md:89, the compiler) and is JavaScript; so the .eg is the source and the cache is how it runs fast.
#   PG14 D piece 2, his 2026-12-17: "can we continue replacing the next piece of llama.exe". Piece 2 is the tokenizer (his order above: "2 tokenizer —
#                 text <-> tokens (BPE). Deterministic."). Spec first (his rule); MAPPED here, then built.
#                 Found first: em's test still read inference/data/models; the store moved to inference/inference.database/models (another session's
#                 move): two paths changed in em/test/gguf.test.eg, 7 of 7 again. read_bytes(path, from, count) is now in the live compiler (G1 swapped in).
#                 His toolkit, by the coder:
#                   end state: em turns text into token ids and ids back into text exactly as llama does on the same model file, so llama-tokenize is no
#                     longer needed by anything. Invariants: llama as the oracle (same text, same ids); the model file's own vocabulary and merges, nothing
#                     downloaded; no JS; every number and table in a settings file.
#                   gap: piece 1 reads 151,936 tokens, their types and 151,387 merges; nothing uses them.
#                   constraints to bedrock: (1) byte-level BPE (tokenizer.ggml.model "gpt2"): each byte as a printable character (the GPT-2 byte map), then
#                     the merges by rank, lowest first; (2) the text is cut into words first by the "qwen2" pre-tokenizer (tokenizer.ggml.pre), llama's regex:
#                     contractions | [^\r\n\p{L}\p{N}]?\p{L}+ | \p{N} | ?[^\s\p{L}\p{N}]+[\r\n]* | \s*[\r\n]+ | \s+(?!\S) | \s+; (3) special tokens (token
#                     type 3 control, 4 user-defined) are found whole in the text before cutting, as llama does by default (<|im_start|> is 151644, measured);
#                     (4) no BOS is added (add_bos_token false, measured in piece 1).
#                   lenses on the gap: negative space: Emerge has no Unicode character kinds (\p{L}, \p{N}, \s): the cut needs them. inverse: the gap closes
#                     when every character's kind is known. tension: exact for ASCII is easy; exact for every script needs Unicode's tables.
#                   leverage: the kinds are a table of ranges (data, em/token's settings, his to change), ASCII exact and every other character a letter
#                     unless a range says punctuation, symbol, mark, number or space. Emerge knowing Unicode kinds itself is the deeper home (G2, Emerge's,
#                     mapped, not done here: the compiler is shared and a swap is his yes).
#                   hostile: T1 the ranges will be wrong somewhere: the proof measures it against llama on texts in many scripts and says every one that
#                     differs, never hides it; T2 151k merges and 152k tokens as maps may be slow or large: time and size measured; T3 decode must give back
#                     the exact bytes, broken UTF-8 included (a token can hold half a character).
#                 Parts (one file per function, as em/gguf): em/token/token.eg (component Token: encode, decode), primitives: chars/ (a character's code,
#                   the code as a character, its kind from the ranges), bytemap/ (byte -> character and back), split/ (the qwen2 cut), bpe/ (merge by rank),
#                   vocab/ (token -> id, id -> token, merges -> rank, the special tokens), all read from piece 1's header; settings.eg per primitive.
#                 Proof: em/test/token.test.eg against ids llama-tokenize.exe (b12716) gave for the same texts on em:0.6b's file, recorded with the command
#                   in em/test/token/: every text token for token; decode(encode(text)) == text for every text; time to load and to encode.
#                 PREDICTION, registered before the first run: ASCII texts all equal; of the non-ASCII texts, at least one differs on the first run.
#   PG14 D piece 2 BUILT 2026-12-17: em/token (component Token: encode, decode; primitives chars, bytemap, vocab, split, bpe, text; 14 function files, the
#                 kinds of characters as ranges in chars/settings.eg). em.eg holds it beside gguf. Bundle files written by hand in core bundle's form (core.exe
#                 has no bundle command today: new, adopt, build, live, encoder, contract, expand).
#                 Proof: em/test/token.test.eg 2 of 2: the byte map (256 back to themselves, Ġ a space, Ċ a newline); 19 of 19 texts token for token as llama
#                   (about 11,600 tokens: English with contractions, numbers, runs of spaces and tabs, Emerge code, the chat's special tokens, accents, Chinese
#                   and Japanese, emoji, Cyrillic and Arabic, CRLF, punctuation runs, trailing spaces, superscripts and fractions, his framework file whole,
#                   lens.eg, 20 KB of lib/version.js, Greek Hindi Thai Korean Hebrew with a combining accent, a joined family emoji, fullwidth, maths, NBSP and
#                   a line separator, upper-case contractions); 19 of 19 decoded back to their exact bytes. Times: header 0.4 s, tables 0.11 s, all 19 encoded
#                   in 124 ms. em/test/gguf.test.eg 7 of 7 unchanged.
#                 PREDICTION WRONG: "at least one non-ASCII text differs on the first run": all 14 first texts were equal. The one difference found after (lens.eg,
#                   token 336) was the oracle's: llama-tokenize turns a written \n into a newline unless --no-escape; every .ids was recorded again with it (only
#                   16 changed) and the test's header says so.
#                 Not claimed: the character ranges are right for every character. They match llama on every character tried; Unicode's own tables (G2, Emerge's)
#                   are where the full answer lives. Not yet: only byte-level BPE (gpt2) with the qwen2 cut: the other four models' tokenizers (llama3's cut,
#                   DeepSeek's) are not read; the hooks load the tables on every ask (0.5 s), not held; em is not built as a core (G1c, its test folder);
#                   inference still asks llama-server, which tokenizes for itself: nothing uses em's tokens yet. Next: piece 3, the sampler.
#   PG14 D piece 2, his 2026-12-17: "nothing hardcoded?" — no, it was not: the byte map's ranges, the ASCII kinds, the tokenizer accepted (gpt2) and the
#                 special token types (3, 4), and the cut's contractions and its one number each sat in code. Moved, the same day: bytemap/settings.eg (keep,
#                 after, bytes); chars/settings.eg (every range, ASCII too, and otherwise); vocab/settings.eg (models, special_types); split/settings.eg (each cut
#                 by its name: quote, contractions, numbers) with split/rules.eg refusing a cut not named there. token.test.eg 19 of 19 again, 138 ms.
#   PG14 D piece 3, his 2026-12-17: "Start the sampler" · "nothing hardcoded?" — the sampler: the next token picked from the model's numbers for each token
#                 (logits). Spec first; MAPPED here, then built.
#                 His toolkit, by the coder:
#                   end state: em picks the next token from the logits exactly as llama-server does with the same settings, so llama's sampler is not needed.
#                     Invariants: llama as the oracle; every number and the order of the steps in em's settings, his to change, none in code (his question,
#                     the same day); a step em does not have is refused when switched on, never passed over quietly.
#                   gap: no part of em takes logits; llama-server's chain does (b12716, read from llama-server --help): penalties; dry; top_n_sigma; top_k;
#                     typ_p; top_p; min_p; xtc; temperature, then the draw. Defaults: repeat_last_n 64, repeat_penalty 1.0, presence 0, frequency 0, dry
#                     multiplier 0, top_n_sigma -1, top_k 40, typical 1.0, top_p 0.95, min_p 0.05, xtc probability 0, temperature 0.8, seed -1 (random).
#                   constraints to bedrock: each step is a rule over a list of (token, logit); the draw is a random number turned into a token. Without em's
#                     forward pass (pieces 4-6) the logits come from llama, so the proof is: llama's numbers before its chain in, llama's after out.
#                   lenses: negative space: llama-server gives no raw logits, only probabilities: n_probs (before its chain: the softmax of every logit) and
#                     post_sampling_probs (after it). Inverse: the logarithm of a probability is a logit up to one shared number, which no step depends on.
#                     tension: the steps are exact arithmetic; the draw depends on llama's random number generator and its C++ library, a borrowed standard
#                     (flagged: Emerge is his).
#                   leverage: slice (a) now: penalties, top_k, top_p, min_p, temperature, the probabilities, and the greedy pick (temperature 0), each a function
#                     file, the order and every number in settings; typical, dry, xtc and top_n_sigma are in the settings, off as llama's defaults, and refused
#                     if switched on until built. The history the penalties read is the prompt's last repeat_last_n tokens, by em's own tokenizer (piece 2).
#                     Slice (b) after: the draw with a seed (llama's generator), measured token for token over many seeds.
#                   hostile: S1 the oracle's lists hold only the top 100 tokens: top_k at most 100 keeps the comparison whole; S2 floats: compared within 1e-5;
#                     S3 whether llama's server feeds the prompt into the penalties' history is not known: measured, said either way; S4 the CPU only (the card
#                     drops em's engine, measured 2026-12-16).
#                 Parts: em/sample/sample.eg (component Sample: pick), primitives: steps/ (penalties, top_k, top_p, min_p, temperature, softmax, greedy), chain/
#                   (the steps in the settings' order), each with settings.eg.
#                 Proof: em/test/sample.test.eg against llama-server b12716 on em:0.6b (CPU), recorded in em/test/sample/: for 3 prompts and 6 settings each,
#                   the tokens kept and their probabilities after the chain equal llama's within 1e-5; with temperature 0 the token picked equals llama's.
#                 PREDICTION, registered first: the kept tokens are equal in every case; at least one case's probabilities differ beyond 1e-5 on the first run.
#   PG14 D piece 3 slice (a) BUILT 2026-12-17: em/sample (component Sample: pick), primitives steps/ (penalties, top_k, top_p, min_p, temperature, softmax,
#                 sorted: a merge sort, no order of the language's assumed) and chain/ (run in the settings' order; chosen: the settings with changes, a name not
#                 among them refused; settings.eg: the order, which steps are built, every number llama-server uses by default, and each unbuilt step's off
#                 number). exp and ln are Emerge's own (<emerge>/math.eg, fdlibm, already flagged there as a borrowed standard). em.eg holds gguf, sample, token.
#                 Proof: em/test/sample.test.eg 2 of 2: llama's defaults, an unknown setting refused, xtc switched on refused by name; 3 prompts (a story, a prompt
#                   repeating "the cat sat on the mat", the chat's special tokens) x 7 cases (defaults; top_k alone; top_p 0.5; temperature 0.5 with min_p; strong
#                   penalties E; temperature 0; penalties G): 20 of 20 the same as llama, the tokens kept in order and each probability within 1e-5, temperature 0
#                   llama's own token. The penalties' history is the prompt, tokenized by em's own piece 2 (S3 answered: llama counts the prompt).
#                 FOUND, the coder's own error: the lens reading in this piece's spec ("no step depends on the one shared number") was WRONG for the repeat penalty,
#                   which divides a logit above 0 and multiplies one below. First run 17 of 18: case E on the repeated prompt kept 1 token where llama kept 12.
#                   llama-server gives no raw logits, so that number (the log of the sum) is fitted once per prompt from case E (p2: 23.861; " mat"'s real logit
#                   +23.86) and case G, recorded after and never fitted to, is the proof. On p1 and p3 neither E nor G kept a token the prompt holds, so the
#                   penalty's arithmetic is proven on p2 only. When em runs its own forward pass (pieces 4-6) it has the real logits and nothing is fitted.
#                 PREDICTION: "kept tokens equal in every case" held except the case above (from the error, not em's steps); "at least one case's probabilities
#                   differ beyond 1e-5 on the first run": WRONG, none did.
#                 Not yet: slice (b) the draw with a seed (llama's generator, its C++ library's distribution: a borrowed standard, to be flagged and matched or
#                   replaced, his call); dry, top_n_sigma, typical, xtc, mirostat, dynamic temperature, logit bias, grammar: in the settings as off, refused if on.
#                   The hook picks only when one token is left (temperature 0); nothing in inference asks em to sample yet.
#   PG14 D, his 2026-12-17, verbatim, in order: "dht? to make a map?" · "what if we map rewind to deterministic maps to code?" · "build warp 2 into llamas core?" ·
#                 "like instead of generating, chooses how far back it can move in itsown history? oh my god, we have to do that right?" · "like a full core for
#                 the model, same one as raid with a database". MAPPED here first (his rule), nothing built yet. The coder's reading of each, his to correct:
#   RW1 the draw is a map: each roll is hash(seed, step), looked up, not stepped through (his "dht? to make a map?", read as a hash map of draws; the other
#                 reading, the Discrete Hartley Transform, stays piece 6's idea). Its own generator, em's; the seed and the hash named in chain/settings.eg.
#                 Replaces piece 3 slice (b)'s choice: llama's Mersenne Twister kept only as a cross-check while llama is the oracle. Proven by statistics
#                 (each token drawn as often as its probability says, over many seeds) and by the same step giving the same roll every time.
#   RW2 every step is a link in WARP 2: em was made from Emerge's default core with cause on, the same core as RAID (raid.eg + raid.database; em.eg + em.database,
#                 found 2026-12-17), whose causes table is WARP 2. Not built in again: em's history is a table of its own in em.database (declared in em.eg tables),
#                 each generation step appended with lang/core/warp.eg's append, its cause the step before: the candidates kept, the one picked, the roll's place.
#                 code -> token (piece 2 knows each token's bytes) -> step -> roll (RW1). verify proves no step altered; since gives everything after a step.
#   RW3 em runs as a core: G1c (core build takes in the test folder and fails) is Emerge's to fix, for every core, then em built and run as RAID is.
#   RW4 rewind instead of generate (his "instead of generating, chooses how far back it can move in its own history"): when what it wrote fails (the compiler
#                 marks a line, a check fails, a lens finds a gap), em does not write more on top. It reads its own history back from the failure and chooses
#                 how far to go back: the step with the most leverage (his equation: tension, the top candidates close; weight, how much was written on it;
#                 slope), branches there with the next candidate or a changed setting (fluent Emerge on), and runs forward. The original chain stays; a branch
#                 is a new chain from that step's hash. Each rewind, what failed and what fixed it, is a lesson for the training ledger (OL10).
#                 Borrowed, said: searching back to an earlier choice is known as backtracking (beam search and tree search are its relatives). His: the
#                 model choosing the point from its own hashed causal history by his leverage equation, the lenses on the failure, and keeping every branch.
#                 Can begin before pieces 4-6: llama-server continues from any prefix, so a rewind is the text cut back to that step's token and asked again,
#                 with em's sampler picking from llama's numbers (n_probs). Exact only when em does its own forward pass (llama on the card is not bit-for-bit).
#                 Under every hat (AB4, AB32): it chooses where to go back; it never changes the checks that judge it.
#   Order (the coder's, his to change): RW1, RW2, RW3, RW4 (first with llama continuing a prefix), then fluent Emerge as a sampler step (the grammar from
#                 Emerge's own compiler) so the branch it takes can only be valid Emerge.
#   Hostile, the coder's: RH1 going back has no end: a limit of rewinds per ask, in settings; RH2 the leverage picks a step from numbers the model gave, which
#                 can be wrong together: the lenses and the compiler, not the model, say what failed; RH3 each step's kept list is stored: measured per
#                 thousand tokens before deciding how much is kept; RH4 a prefix asked again on the card may not give the same numbers: the branch says so.
#   RW5 his 2026-12-17, verbatim: "branching, pipelines, what ifs, reflection engine. nothing would ever be losr". Nothing new: the one chain (RW2) is what each
#                 of these already mapped needs, down to each token: branching (LAB6, "the change is a branch; the original stays"), pipelines (inference/spec/
#                 adaptive-brain-mental-model.spec AB16, every thought a step on disk), what-ifs (AB18: a what-if becomes a real branch run from a step, what em
#                 WOULD do, still not what is true of the world, H22), the reflection engine (AB17: em reads its own chain: where it was unsure, which branch won).
#                 Nothing lost: WARP 2 only appends; a branch never writes over its parent (his §0.3). Its cost: it grows for ever, so the core's folding
#                 (snapshot, keep, world files folded) and a backup off D: (AB23) are part of it; rolls cost nothing to keep (RW1), kept lists are measured (RH3).
#   RW6 his 2026-12-17, verbatim: "and the fucking attention drift problem that ai has". The coder's reading, his to correct: over a long answer a model's
#                 attention to the ask thins out, and it wanders from what was asked without knowing. On the chain (RW2) it is met four ways, none new:
#                 (a) pinned: the ask is the chain's first entry; every step's cause leads back to it, so the goal cannot be lost, only ignored;
#                 (b) judged from outside: at each check (a finished line, a block, a thought) the brain's Judge, the lenses and the compiler compare what was
#                     written with the first entry, never the model judging itself (RH2);
#                 (c) rewound to where it began: drift found is rewound (RW4) to the first step that left the ask, not patched at the end;
#                 (d) the window built, not piled up: em holds the context (piece 5, the KV cache), so each step's window is the pinned ask plus the steps that
#                     matter, rebuilt from the chain, never the whole history growing until the ask is far away.
#                 MEASURED, not assumed, once em does his own attention (piece 6): the share of each step's attention that falls on the ask's tokens, a number
#                 per step with sigma and delta (the core's measure): drift seen as it begins, and a threshold for it in settings.
#                 Said plainly: (a)-(c) work with llama underneath; (d) and the measuring need pieces 5-6. A 0.6b model drifts within a short answer: the
#                 checks are what hold it, not the model.
#   RW7 his 2026-12-17, verbatim: "that would make context windows redundant". The coder's reading, his to correct: the window stops being memory. Memory is the
#                 chain in em.database (RW2), unbounded and exact; the window becomes a working view built for each step (RW6 d). What stays: the model still
#                 looks at a bounded number of tokens at once (em:0.6b was trained to a set length, read from its own file by piece 1), and each token put in
#                 the view costs maths. The new risk it trades in: what is left out of the view the model cannot see; so what was chosen and why is itself a
#                 step in the chain, judged and rewound like any other (a missed piece found later is a rewind to the step that chose the view).
#                 Borrowed, said: fetching what matters into a prompt is retrieval (RAG); llama shifts its cache to slide a window. His: the view chosen
#                 from the model's own hashed causal history, pinned to the ask, judged from outside, rewound when it missed.
#                 MEASURE before claiming: the same long task with the whole history piled in against the built view, both judged the same way.
#   RW1 BUILD SPEC 2026-12-17 (his: "okay so lets build this. think how fast he would learn"). Before code:
#                 parts: em/sample/steps/roll.eg roll(seed, step, s): the first roll_bytes bytes of the named hash over "<seed>\n<step>", read high byte first, over
#                   256^roll_bytes: a number at least 0 and below 1. steps/draw.eg draw(kept, r): the kept (highest first, as run gives them) walked, adding
#                   each p, until the sum passes r; a sum short of r by rounding gives the last. chain/pick.eg pick(c, history, s, step): run, then the roll and
#                   the draw; seed -1 is the clock's now_ms at the ask, and the seed used is given back, so a seeded-by-clock pick replays too.
#                 settings (chain/settings.eg): draw_hash "sha256" (a borrowed standard, said: Emerge's built-in SHA-256, FIPS 180-4, fixed and public; any
#                   other name refused), roll_bytes 6 (48 bits: below the 53 a number holds exactly). seed stays -1 by default, as llama's.
#                 component Sample: pick gains step and seed (optional); kept_of gains picked, roll, seed. One token left picks it with no roll.
#                 proof (em/test/sample.test.eg, added): R1 the same seed and step give the same roll and token every time, 200 steps; a seed changed changes
#                   the rolls; R2 20,000 draws over p1 case A's kept list (12 tokens, em's own, equal to llama's): each token drawn within 4 sigma of 20,000 x p,
#                   and chi-square under 31.26 (11 degrees, the 0.1% line); R3 seed -1 gives back the clock's seed, and that seed replays the same token;
#                   R4 a hash not named sha256 refused by name.
#                 PREDICTION: R1-R4 pass on the first run; 20,000 draws take under 5 s.
#                 Not: llama's Mersenne Twister (a cross-check only, if he wants it); the chain links (RW2).
#   RW1 BUILT 2026-12-17: em/sample/steps/roll.eg, steps/draw.eg, chain/pick.eg; chain/settings.eg draw_hash "sha256", roll_bytes 6; component Sample 1.1.0, pick
#                 takes step, gives picked, roll, seed. The clock is Emerge's own now_ms (found in the native compiler 2026-12-17).
#                 Proof: em/test/sample.test.eg 5 of 5 (token 2 of 2, gguf 7 of 7 again): R1 200 of 200 steps replayed the same roll and token, 200 of 200 rolled
#                   otherwise under another seed; R2 20,000 draws over the 11 tokens case A keeps: none beyond 4 sigma, chi-square 7.3 against the 0.1% line
#                   29.59 (10 degrees); R3 seed -1 gave back the clock's seed and it replayed; R4 md5 refused by name.
#                 PREDICTION "R1-R4 pass on the first run": WRONG twice, both the coder's. (1) the test re-read llama's file for every one of 20,000 draws and
#                   died after 44 s; it now draws from the kept list once read (1.7 s for the whole file). (2) the spec said case A keeps 12: it keeps 11. The
#                   earlier count took one "prob" too many (the same slip already fixed for case G); the line is 29.59 for 10 degrees, not 31.26 for 11. The test
#                   now takes the count from llama's own file. "under 5 s": held.
#                 Next: RW2, each pick appended to em's history chain (WARP 2) in em.database.
#   RW2 BUILD SPEC 2026-12-17 (his: "Next is RW2" · "imagine, all code he writes \reusable." · "sigma and delta."). FOUND before code: (1) em builds as a core
#                 now (core.exe build: built inference/models/em/em.exe); G1c's test-folder failure no longer happens. What stopped it was the coder's: token.eg
#                 used ../gguf/header inside the block the core writes from the folder; moved below it. (2) the core's own ledger is already WARP 2: each entry
#                 seq, prev, hash, and an ask carries its cause (the ask file's cause field), folded into the causes and effects tables. (3) the core already
#                 has whatif (core.eg ready: the word whatif). (4) opening em.exe ran em as a core and its database grew 13 -> 92 ledger entries (the core's own
#                 opening; the database before kept in build/em.database.before).
#                 So RW2 builds NO chain of its own (deepest layer: the core's): each pick is an ask Sample.pick whose cause is the pick before it (the first's
#                 is the ask that began the answer); the ledger links them, hashed.
#                 sigma and delta (his): Sample's state gains the numbers of each pick, so the core's measure (on in em.eg) learns them and the deviations
#                 table holds sigma and delta of each at every pick: p (the picked token's probability: how sure), margin (the first kept's p less the
#                 second's: tension, RW4 and his tension lens), kept (how many were left). Nothing measured by new code.
#                 hook types: the core's check says a plain number is num: step and seed num, kept_of's picked, roll, seed, step num.
#                 proof (em/test/history.test.eg, a copy of em with its own uuid in build/, never his folder): H1 three picks asked in a row, each naming the
#                   one before as cause: three transitions in events, each one's cause the one before; H2 the ledger chains (each prev the hash before it);
#                   H3 one entry changed on disk: the chain no longer holds, found at that entry; H4 the deviations table holds sigma and delta of p, margin
#                   and kept; H5 the same three asks again with the same seed give the same picks (RW1 through the core).
#                 PREDICTION: H1, H2, H5 pass first run; H3 needs the coder to find how the core checks its ledger (it may not on open: if not, it is said,
#                   not built here); H4 passes.
#                 Reuse (his "all code he writes reusable"): mapped, not built: a crystal is code whose chain shows it passed the compiler and the lenses;
#                   its sigma and delta over each reuse say whether it stays steady. After RW4.
#   RW8 his 2026-12-17, verbatim: "what if we give him a index, dictionary, maps, examples, pattern engine, end state first reasoning, bidirectional causal
#                 chainign". Mapped, nothing built; what each already is (found 2026-12-17), the coder's reading, his to correct:
#                 index: his database's tables, each a row per thing by id (cie/core/database/tables.eg) · dictionary: the model's own vocabulary (piece 2
#                   reads it) and Emerge's own words (the compiler's); what a word MEANS to him is his brain's Know (known.database) · maps: the specs and
#                   the core's own maps (relationships, wires, causes tables) · examples: crystals (RW2 reuse: code his chain shows passed the compiler
#                   and the lenses) · pattern engine: EXISTS, mapped in inference/spec/adaptive-brain-mental-model.spec (intelligence/index.js, Copilot's
#                   crystallised patterns, lib/pattern-leverage.js); to be pointed at his chain, not built again (the coder said "new" in chat: wrong) ·
#                   end state first: the pinned ask (RW6 a) as the end to reach; work back along the chain from what must be true there; his framework's
#                   priming step already asks for it · bidirectional causal chaining: EXISTS in the core: trace(id) back to what began an event, effects(id)
#                   forward to all it caused (cie/core/core.eg 784, 793), over the causes and effects tables (WARP 2).
#                 So the new work is joining, not making: each one a thing the brain can ask (AB: Reach) and the window (RW7) can draw from.
#   RW9 his 2026-12-17, verbatim: "hypothosis engine, ring buffer". Mapped, nothing built; what each already is (found 2026-12-17), the coder's reading:
#                 hypothesis engine: EXISTS as a mapped part: inference/spec/adaptive-brain-mental-model.spec line 157 ("goes to the hypothesis engine (LAB8),
#                   its prediction written first"). On the chain: a branch or what-if is a hypothesis ("this token here gives valid code"), its prediction
#                   written in the chain first, run with the core's own whatif, judged by the compiler and the lenses, the outcome linked to the claim.
#                   His own method (prediction first, measured, wrong said) is how em tests himself.
#                 ring buffer: his, 2026-09-29 (docs/2026-09-29-nex-node-store-phasemap.spec 17: "lattice, graphs, ring buffers. its all meant to be node
#                   types"). On em: the working view (RW7) is a ring over the chain: the last N steps held, the oldest giving way, nothing lost because the
#                   chain behind keeps all. The core already keeps a rolling window (em.eg window 200, keep 200, snapshot 1000): measured whether it serves
#                   as the ring before any ring is made.
#   RW2 BUILT 2026-12-17: no chain of em's own: each pick an ask Sample.pick through the core, whose ledger is WARP 2. Sample 1.1.0: state p, margin, kept (the
#                 core's measure learns their sigma and delta); hook numbers num. token.eg's use of ../gguf/header moved out of the block the core writes. em
#                 builds as a core (inference/models/em/em.exe).
#                 Proof: em/test/history.test.eg 4 of 4, on a copy in build/ (removed after): H1 three picks em.15/16, em.22/23, em.29/30, each transition caused by
#                   the pick event before it, the first by the ask; picked 100 500 100; H5 the same asks again: 100 500 100; H2 52 entries, 51 of 51 follow the
#                   one before, hashed; H4 p, margin and kept all learned, 8 sigmas with a value; H3 one picked token changed on disk: the core refused to open
#                   ("entry 16 was changed after it was written"). sample 5/5, token 2/2, gguf 7/7 again.
#                 PREDICTION: H1, H2, H4, H5 first run: WRONG, the test's own reading of the database failed first (a function building text from read_file in
#                   a loop gave a list: not chased, the coder's test rewritten to join; the database folds into em.database.eg, which the test first missed);
#                   H3 "may need finding": the core already does it, on every open.
#                 His database: opening em.exe once (the coder, 2026-12-17) ran the core and grew it 13 -> 92 entries; the one before is in build/em.database.before.
#   RW10 his 2026-12-17, verbatim: "what can this do? imagine em coding, understanding me, like he uses his own hash chaiin as referntial memory, mental
#                 models that link to hashes". The coder's reading: the brain's mental models (Know, known.database) cite chain entries by hash, never by
#                 copied text: a model of James ("he means X by Y") holds the hashes of the asks and corrections it was learned from; a model of the code
#                 holds the hashes of the steps that wrote it and the checks that passed it. Recall is the hash followed (trace/effects), so what is
#                 remembered is what happened, checked on every open. A model whose sources are later contradicted is found by following its hashes.
#                 Not built; after DC1. Measure, not promise: the same asks with and without the linked models, judged the same way.
#   RW11 his 2026-12-17, verbatim: "it would learn from every failure, every branch, imagine taking note of the lesson, rewinding then choosing the correct
#                 way,". The loop, in order: a failure judged from outside (RH2) -> the lesson noted first (what failed, the step it began at, by hash) -> rewind
#                 (DC1) -> the branch taken with the lesson in view -> the outcome linked to the lesson (kept or wrong, said). Lessons go to the brain's Know at
#                 once and to the training ledger (OL10). Built on DC1, then RW4.
#   RW12 his 2026-12-17: "give him the leverage formulawhat if he used ripple?" · "think he could iterate over and over, plan parts of anything, build part
#                 by part from memory. complex reasoning reduces drasticall". His leverage built at last, in the model core (emerge/core/model/back/,
#                 emerge/spec/core.spec.eg ADDENDUM (h)): tension 1 - margin, weight the ripple (the core's effects of a pick), slope the fall in p. It
#                 chooses where to go back to. "Complex reasoning reduces": a prediction, measured as RW6-RW7 say (the same multi-part task with and
#                 without the chain, judged the same way).
#   PRODUCT 2026-12-17: all of em and the model core as one product spec: docs/2026-12-17-em-model-core.spec.eg (his: "can you spec all of this, incase it could become a product?"). Compiled by Emerge's spec compiler: ok, 23 nodes, 31 relational fields, nothing missing or weaker.
#   PG14 D piece 4 SPEC 2026-12-17 (his: "after that spec do the math. get it done them em from the core"). Before code. Pieces 4-6 together are the
#                 forward pass (the product spec's part forward): token ids in, the model's numbers for the next token out.
#                 parts (em/forward/, each primitive a folder, one function a file, every number from the file's own settings or forward/settings.eg):
#                   q8_0: a block of 32 numbers, a 16-bit scale then 32 signed bytes, each number scale x byte (the half-float read by Emerge's own f64
#                   primitives); embed: a token's row of token_embd; rms_norm: x / sqrt(mean(x^2) + eps) x weight, eps from the file; rope: the rotation by
#                   position, base from the file (qwen3: neox order, said when read); softmax (the sampler's); silu; matvec: a weight matrix times a
#                   vector, row by row from its Q8_0 blocks (piece 6 on the processor: slow, his own). Then piece 5: attention with q/k norms (qwen3),
#                   grouped heads, the cache of each position's k and v; then the 28 layers and the output.
#                 ORACLE, found 2026-12-17: this llama build has no tool that dumps a layer's numbers (no llama-eval-callback). What llama-server gives:
#                   the final numbers (n_probs top log-probabilities) and, run with --embeddings --pooling none, each token's last hidden state after the
#                   output norm. So: each op proven by its own law (q8_0 against hand-decoded blocks; rms_norm's output has mean square 1 before its
#                   weight; rope keeps length; softmax sums to 1), and the whole against llama's last hidden state and top 100 within a tolerance said.
#                   A layer that differs cannot be pointed at from llama's side: the coder bisects by switching parts. The other way, his call: llama.cpp's
#                   eval-callback tool (a download, borrowed) dumps every layer: per-layer proof.
#                 PREDICTION: q8_0, embed, rms_norm, rope, silu proven by their laws first run; the whole first differs from llama beyond tolerance
#                   (a rope order or a norm placement), found by bisecting; one token through 28 layers on the processor takes seconds, not milliseconds.
#   EM FROM THE MODEL CORE, SPEC 2026-12-17 (his: "then em from the core"). Before code. em keeps his name, uuid and database (his history is his); his
#                 em.eg takes the model core's shape: its slots (idea, spec, ui, weights, tokens, forward) and its sample. His parts move into the slots by
#                 name, nothing rewritten: gguf/ -> weights/ (component Gguf), token/ -> tokens/ (component Token), forward/ stays forward/ (component
#                 Forward); sample/ becomes the model core's own copy (id model.sample: one sampler for every model, proven the same). Every use of the
#                 old folder names (the tests, token's use of the header, forward's) follows the move.
#                 Forward hands Sample the highest `candidates` (forward/settings.eg, 1000) of the 151,936 numbers, never all: the chain would hold the
#                 whole vocabulary at every step. Safe while the sampler's top_k is on and below it (llama's 40); top_k 0 with more than `candidates`
#                 kept is said as a gap, not passed over.
#                 proof: em builds as a core with its slots filled (weights, tokens, forward); every em suite passes again (gguf, token, sample, history,
#                 rewind, forward); em asked Forward.next on a prompt gives Sample's candidates.
#   PG14 D PIECES 4-6 BUILT 2026-12-17 (his: "after that spec do the math" · "final results first, then get it done"). inference/models/em/forward/:
#                 ops (half, f32, to_half, quantize, rms_norm, rope, silu), tensors (tensor, vector, row, matmul: Q8_0 rows read 4096 at a time), layer
#                 (attention with q/k norms, rope, grouped heads, causal; ffn; block), run (shape from the file's own settings, hidden, logits tied to
#                 token_embd), settings.eg, component Forward (em.forward). No number in the code: sizes from the model file, the rest in settings.eg.
#                 MEASURED against llama-server b12716, processor only (test/forward.test.eg, oracle in test/forward/):
#                   ops by their laws: pass. f1 "The capital of France is": first token the same (" Paris" 12095; llama -0.457, em -0.431).
#                   f2 "def add(a, b):\n    return": first the same (" a" 264, -0.001 both). Hidden state worst 0.91 of 58.8 (f1), 1.83 of 77.3 (f2).
#                   Top 10 in llama's order: 7 of 10 (f1), 6 of 10 (f2). Log-prob worst over llama's top 10: 0.124 (f1), 0.301 (f2).
#                 PREDICTION WRONG, said: "ops pass by their laws first run, the whole differs first": ops passed (after one wrong expected value in
#                   the test itself, half(0,53) is 0.3125); the whole did differ first (hidden worst 18.9) and was brought to 0.91 by llama's own
#                   numerics, as settings (numerics: activations "q8_0", attention "f16"; borrowed behaviour, matched on purpose while llama is the
#                   oracle; "f64" is exact). The bar set before the run (top 10 in order, within 0.1) FAILED and stays open, not loosened: the check
#                   kept is the first token. Remaining gap read as llama's exact op order (its threaded sums, its f16 softmax path), not measured yet.
#                 Speed: 7 s a layer, 3.2 min for 5 tokens, 4.4 min for 8 (llama: well under a second). Memory: 9.5 GB and a crash, then 150 MB flat
#                   with Emerge's own regions (a region per row in matmul, per layer in hidden; rt.eg 2026-12-02).
#   EM FROM THE MODEL CORE BUILT 2026-12-17. em.eg has the model core's slots; gguf/ -> weights/ (its inner weights/ -> table/), token/ -> tokens/,
#                 forward/ in (its inner weights/ -> tensors/: a folder named like a slot inside another bundle confused the names). CORRECTION to the
#                 spec above: sample keeps id em.sample, not model.sample: its text is the model core's word for word, but his database's history is
#                 his and rewind puts components back by id. idea, spec, ui stay open (the core says open_slots). Suites: gguf 7/7, token 2/2, sample
#                 5/5, history 4/4, rewind 3/3 (2/3 once: the flake already open). em.exe asked Forward.next on a copy (build/probe/em-ask): Forward ran,
#                 5 tokens; its candidates went unrouted: nothing yet takes Forward's out into Sample.pick. OPEN: that route; the bar above; speed.
#                 FOUND, open: a core compiled from inside its own folder (emerge.exe model.eg) fails "database.write: no such function"; from the
#                 Nexus root it builds. The default and model cores the same: a compiler path fault (dirname of a bare file name), not theirs.
#   FORWARD INTO SAMPLE, SPEC 2026-12-17 (his: "Connect them"; and "nothing hardcoded right?"). Before code. em.eg gets one wire, the core's own
#                 relation: wire forward.Forward.candidates -> sample.Sample.pick. Forward's out takes Sample's in shape, word for word: { candidates,
#                 history, changes, step }: history the ids it was given (what the penalties look back over), changes and step passed through from the
#                 ask when given (the dice's seed and step), else {} and the count of ids. One ask, Forward.next, then gives a pick, its own event caused
#                 by Forward's, in em's chain.
#                 Hardcoded, found 2026-12-17: attention began its largest score at -1e12 and -1e9. Gone, not moved: each starts at the first score.
#                 proof: em.exe Forward.next on a copy, changes { top_k: 1 }: events transition Forward then transition Sample, none unrouted; Sample
#                 picks llama's first word (" Paris", 12095). Then with llama's defaults and seed 42: a pick, said with its p. Suites unchanged.
#                 FOUND 2026-12-17, fixed at its layer: the native compiler took a wire end only for a component in the same file; em's are in their own
#                 files (forward.Forward, sample.Sample: "no such name in that module"). lang/native/lower.eg end_: a wire end <module>.<Component>.<hook>,
#                 the module one this file uses, is that component by its name, as a same-file one is. proof: the compiler rebuilt reproduces itself
#                 (stage 1 = stage 2); em builds with the wire; the ask above.
#   EM SPEED, SPEC 2026-12-17 (his: "okay fix the speed. if you can?", after em took ~25 min a word in the chat). Before code.
#                 MEASURED: em's matmul, layer 0 ffn_up (1024 x 3072, Q8_0), 1 token: 501 ms for 3.1M multiply-adds (160 ns each); 16 tokens: 4.4 s
#                   for 50M (88 ns each). A word costs every token of the conversation again: 16 tokens x 28 layers x ~15M, ~7 billion, plus 155M for
#                   the logits.
#                 Two causes, each at its own layer:
#                 (1) DEEPEST: Emerge has no way to multiply a row of small numbers without each step being a tagged list read, a bounds check and an
#                   overflow check. The same gap the audio engine met (the float buffer, rt.eg 2026-12-12: "which every kernel will want"). Emerge gets
#                   one builtin, by the float buffer's pattern (rt.eg rt_b_*, codegen.eg's table): q8_dot(w, at, xq, xd, blocks) → the sum over
#                   `blocks` Q8_0 blocks of w from byte `at` (each a 16-bit scale then 32 signed bytes) against an activation already in Q8_0 (xq its
#                   signed bytes, xd a float buffer of its block scales): acc + (scale_w x xd[j]) x whole_sum_j, in that order, from 0, so the numbers
#                   are em's to the last bit. em's matmul (the q8_0 activation path) puts each vector in bytes once and asks q8_dot per row; the f64
#                   path stays as it is.
#                 (2) em asks the whole conversation again for each word. The cache the spec above named (each position's k and v), its own slice
#                   after (1) is measured: em keeps a conversation's k and v so a word costs one token, not all.
#                 PREDICTION: (1) 10-30x on the matmul, numbers identical; (2) a word costs one token's pass (~1/16 of now for this prompt).
#                 proof (1): the bench's numbers identical bit for bit, old path vs q8_dot, every row, 1 and 16 tokens; its time; the compiler rebuilt
#                   reproduces itself; em's forward suite as before; em's pick for "Connect them" still 12095, its time said.
#                 OPEN, said: q8_dot is in Nexus's Emerge (em builds only with it); Projects/1-Active/Emerge does not have it until the two are one.
#   EM SPEED (1) BUILT 2026-12-17: rt.eg rt_b_q8_dot (+ rt_q8_half), codegen.eg's table q8_dot 6 args; carried.eg again (only rt.eg's piece
#                 changed). Compiler rebuilt reproduces itself (7c00eff6af569a08...), installed in Nexus's Emerge with core.exe (da8b2769c7b6dd4b...).
#                 Bench, layer 0 ffn_up: 1 token old 597 ms, q8_dot 33 ms (18x); 16 tokens 4007 ms → 401 ms (10x); numbers that differ 0 of 3072 and
#                 0 of 49152. em's forward/tensors/matmul.eg: the q8_0 path is q8_dot (each vector in bytes once); the f64 path as it was.
#   EM SPEED (2), SPEC 2026-12-17 (the cache piece 5 named). Before code. Attention is causal and every matmul row is per token, so a token's k and v
#                 never depend on a later one: kept, they give the same numbers, not near ones.
#                 forward/run/hidden.eg: hidden_from(path, g, ids, s, layers, past) → { hs (the new tokens' last states), cache }: past { ids, buf }
#                 holds the first P tokens' k and v (normed, turned, held as settings say); only ids P.. go through the layers. hidden(...) is
#                 hidden_from(..., null).hs, so every test reads the same. The cache is one float buffer (Emerge's floats: a region never walks it),
#                 [layer][k, v][token][kv head][number]. attention writes the new tokens' k and v into it and reads every earlier one from it.
#                 Forward.next keeps the cache between asks beside em, in <em>/.kv/ (a dot folder: no part of em): its ids, and a key (the model
#                 file, settings' numerics, em.exe's own time) that a change to any of them breaks. A cache is used only when its ids begin x.ids
#                 and its key is the same; else from nothing. The same ids again: the last token is gone through again (its state is not kept).
#                 PREDICTION: word 2 on of a reply costs one token's pass (+ the logits), not the conversation's.
#                 proof: the same pick and the same candidates (every id and logit) with the cache as without, on two words; the times said.
#   EM SPEED (2) BUILT 2026-12-17: forward/run/hidden_from.eg, cache_of.eg, keep.eg, kept_dir.eg; hidden.eg is hidden_from(..., null).hs; attention and block
#                 take the cache (one float buffer); Forward.next keeps it in <em>/.kv and says state.kept. MEASURED: 17 tokens from nothing 123,243 ms; from 16 kept
#                 7,327 ms; last state 0 of 1024 differ, logits 0 of 151,936, the cache's numbers 0. Forward suite 2/2, its numbers as before (hidden worst
#                 0.9107..., top 10 7 and 6 of 10). His toolkit on what is left: docs/FRAMEWORK-THREADS.md T33 (L1 measure, L2 ripple, L3 reuse, L4 less, L5 cores).
#   EM SPEED L1, SPEC 2026-12-17 (his: "Yes, L1 first"; T33 L1). Before code. em says where its time goes, by its own instrument: Forward's state gets
#                 one number for each part of an ask, in ms: header (the model file's header read), cache_in (the kept cache found, read and copied), embed
#                 (the new tokens' rows), attention and ffn (summed over the 28 layers), norm (the output norm), logits, select (the highest candidates
#                 kept), cache_out (the cache written). ms stays the whole. The core's transition measures every number of a state it sets (MOD-SIGMA-
#                 DELTA, learned: each against its own past), so each part gets its sigma and delta with nothing more. No number em makes changes.
#                 Timed where the work is: hidden_from times embed, attention, ffn (block says its two halves), norm; Forward the rest.
#                 proof: em's own Forward.next asked on his chat turn ("Who are you?", 16 tokens) and then word after word (from the cache): the parts
#                 add up to ms within a few ms; after enough asks the parts are measured (measured: true) with sigma and delta in em's chain. The pick
#                 the same as before the change. T33's prediction checked: the matmuls and logits ~80% of a word.
#   EM SPEED L1 BUILT 2026-12-17: Forward's state has header, cache_in, embed, attention, ffn, norm, logits, select, cache_out (ms); block says its two halves,
#                 hidden_from sums them. em asked on his turn "Who are you?" (16 tokens), 10 words, one em at a time, in em's own database: it said "I'm an AI
#                 assistant designed to help with various" (Token.decode, em's own). Word 1 from nothing: 142,350 ms. Words 2-10, each, in ms (Forward 13.2-14.6 s,
#                 the process ~0.6 s more: the core opening, writing, Sample): attention 3,566-5,211 (~28%) · ffn 3,983-4,627 (~32%) · logits 2,463-2,662 (~19%) ·
#                 select 943-1,484 (~10%) · header 398-660 (~4%) · cache_in 77-176, growing a word at a time · cache_out 4-17 · embed, norm 0-2.
#                 The core's own measure after 10 asks (learned, em.284): cache_in delta 24 (past its band: the cache copied grows with the conversation),
#                 select sigma 2.14, logits delta 51, ffn sigma -1.02, attention sigma -0.78. Its instrument named the growing cost before anyone did.
#                 T33 PREDICTION WRONG, said: "matmuls and logits ~80%". Counted from q8_dot's measured 10.6 ns a multiply-add: ffn's matmuls ~2.8 s of its 4.3,
#                 attention's ~1.9 s of 3.7, the logits ~1.6 s of 2.6: matmuls ~6.3 s of 13.4, ~47%. The other half is Emerge-level work around them: rope,
#                 norms and 16-bit rounding per number, the online softmax read through float_get, silu and Q8_0 per vector, 151,936 maps made and sorted to
#                 keep 1000 (select), the header read each ask. So L2 alone cannot reach the end state; L4 (less) is as large, and select is its cheapest piece.
#                 FIXED on the way: tokens/tokens.eg out text_of size: int → num (Token.decode refused its own answer: "a plain number is num").
#                 FOUND, open (T33): em's chain forked twice, both times during core.exe build, each from the head the build before had left (209, then 225),
#                 while asks had written past it. Made one chain each time (his "Yes, like inference"): the forks kept whole in
#                 build/em.ledger.fork-2026-12-17.eg; em's database before, at build/em.database.before-2026-12-17. em.exe "is" alone writes nothing (tried).
#                 Where the build takes the old head from is not found yet.
#   INFERENCE ON THE MERGED CORE, SPEC 2026-12-18 (his: "Rebuild inference"; Emerge core.spec.eg CM1). Before code. Rehearsed on a copy first.
#                 (a) brain/know/model/weigh.eg asks the encoder by its name, <field>/wave.eg, not by the folder the brain's own copy stood in: a core built
#                 takes the encoder out of the cores in it ("only the core needs the encore"), so a path into one breaks. (b) inference's chain had forked at
#                 14:21 on 2026-12-18, when the PC started: entries 21561-21564 are there twice. The branch that leads to the newest entry is kept, the other
#                 four kept whole in build/inference.ledger.fork-2026-12-18.eg, as the day before. (c) inference holds em, guardian and the brain from now on:
#                 their asks go through it while it runs (OA1). KNOWN, not built (IC2): an ask longer than 3 s is done and kept, but the one who asked is not told.
#                 proof: one program, its marks on the four databases; a second refused; an ask through COS's hook answered by a 3b; the chain whole.
#   INFERENCE ON THE MERGED CORE BUILT 2026-12-18 15:45: stopped and started through COS, about 20 s down. One program; its marks on inference, em, the brain and
#                 guardian; a second copy refused ("inference is running already"); no number twice in the three chains. Asked through COS's ask hook: the
#                 3b coder answered, 44 s from asleep. In the rehearsal: em asked while inference ran went into the one chain (em.337), the brain too.
#                 Not tried live: an ask of em or the brain (it would write in their chains), and a start of the PC, where the fork came from.

# ── ADDENDUM 2026-12-19 — the agent tools measured; the forges in inference; every model on the brain core (his) ──
# James Brooks, 2026-12-19, verbatim: "can you look at all the agent tools and make sure they are available and working for the agents. maybe in
#   inference add a tool forge, hat forge which would be a personality, tasks and responsibilities, editor. like i want all models able to use the
#   brain core" · "it should not take that long".
# His framework:
#   End state: any model (em, the 3bs, a Clear Glass login) wears a hat (who it is, how it speaks, its tasks, its responsibilities, its tools) made and
#     edited in one place, thinks over the one brain core, and is offered only tools that work; each tool's record shows on his screen.
#   Have: the hat store in inference (PG6a, inference/hats/hats.eg) and look.eg (BR10); lib/hat-forge.js (2026-08-13, his "a command to make new
#     hats", the live store every repo agent in Idearium wears, jaa table forged_hats); lib/tool-forge.js (2026-08-09, his "give co-pilot the ability
#     to make its own tools": composition, not code); 134 tools in inference/agent-tools, one door (index.js executeTool) that records every call's
#     outcome (event_log tool_output) and every failure (fault_log); the code dock's Tools panel lists them.
#   Gap: (a) the hat holds no tasks and no responsibilities (capability); (b) no model wears a hat yet: PG6c not built (capability); (c) two hat
#     stores (HT4: the readers move to inference's, then the old is put away; PG6b brings the 7 and 3 in); (d) the tools are offered whether or not
#     their system answers (constraint); (e) no editor (PG7a).
#   Before the cause, measured 2026-12-19 from every event_log and fault_log row (214 files): of 134 tools, 82 ran ok at least once; 35 only ever
#     failed. The failures' causes: the tool points at a system retired or not started by the one supervisor: Ollama :11434 (ollama_generate; inference
#     replaced it), the old UI :3000 (ui_nerve, ui_spotlight), the orchestrator :9000 (synthesize), Loom's schema (nexus_map; loom.card, loom.read,
#     loom.test), Guardian :7820 (account_manage, ncp_status, guardian.build), Versionium :3754 (versionium_history, versionium.history), Clear Glass
#     :7702 (clear_glass_net and the browser tools' settings), diagnostic :7825 (diagnose, nexus_heal, nexus_intelligence; diagnostic gives up, code 1);
#     cortex recall timing out (query_recall 31, query_movement); the rest were asked with the wrong arguments (run_chain, rewind_replay, move_data).
#     So the tools mostly work; what is broken is what they stand on (C1: one supervisor; the systems it does not start).
#   Downstream: a 3b offered a dead tool spends its steps on it (the fault rows show repeated tries); a hat no model wears changes nothing.
#   Slope: the hat's tasks and responsibilities (two fields) and wearing it (PG6c) reach every model; the tools' targets are fixed where they stand.
# Pieces, in order:
#   PG6d the hat's tasks and responsibilities: two fields, each a list of words, beside who (its personality with voice), purpose, rules, tools.
#        Proof: hats.test.eg passes with a hat made with both, changed, and read back.
#   PG6c (mapped) wearing: any model's ask through inference carries the worn hat (who, voice, tasks, responsibilities, rules) and the brain under it;
#        on top of the one brain by default. This is "all models able to use the brain core". Live once inference is rebuilt (C2).
#   PG16 each tool is offered only when what it stands on answers; its record (ran ok, failed, the last why, from event_log and fault_log) on its
#        row in the code dock's Tools panel. Retired targets re-pointed: ollama_generate to inference; synthesize, nexus_map and loom.* to what
#        replaced the orchestrator and Loom, or put away.
#   PG17 the tool forge into inference beside the hats: lib/tool-forge.js's composition (a tool names something already callable) in Emerge.
#   PG6b and HT4: the repo hats (lib/hat-forge.js forged_hats) read from inference's store; then the old store put away.
#   PG7a the editor: hats edited on the canvas, any model wearing any hat.
# PG6d BUILT 2026-12-19: inference/hats/hats.eg: tasks and responsibilities, each a list of words, beside who and voice (its personality); a hat kept
#   before has both as the empty list when read. Proved: hats.test.eg 23 of 23 (HS-27, HS-28 new), then 3 of 3 run again as the restart, by Emerge's
#   interpreter (emerge/emerge/lang/eg.js, the runner the lifeline's hats hook uses) in an empty folder; no native emerge.exe found on this machine.
#   NOT on his screen yet: no surface shows inference's hats (PG7a, the editor), and no model wears one (PG6c). Next by slope: PG6c, then PG16.
# PG16 SPEC 2026-12-19 (his "make sure they are available and working for the agents" · "but get the rest done first"), smallest pieces first:
#   PG16a diagnostic starts without Loom: Loom's driver loaded where its one use is (the wire scan, which already says "loom unavailable"), not on
#         start. Downstream: :7825 answers; diagnose, nexus_heal and nexus_intelligence (3 of the 35) have their system. Proof: diagnostic running
#         under cos-core, :7825 answering, the three tools run through the agent's door.
#   PG16b the catalog marks each tool with what it stands on and whether that answers now; the agent is offered only tools whose system answers,
#         the rest listed apart with why (the code dock's Tools panel shows both).
#   PG16c the tools on retired systems re-pointed or put away: ollama_generate to inference; synthesize (orchestrator), nexus_map and loom.* (Loom),
#         ui_nerve and ui_spotlight (:3000).
# PG6c (a) SPEC 2026-12-19 (his "like i want all models able to use the brain core" · "like his values should hook into the settings, personality
#   and hat forge" · "nothing is hardcoded so its easy to adjust"): inference/hats/wear.eg, wear(hat, messages, ask, home): the hat's own fields said
#   as the system words (its name and who, what it is for, how it speaks, its tasks, what it answers for, its rules, its examples), merged into a system
#   message the ask already has, else put first; its settings (his values: temperature, max_tokens, any other) fill what the ask leaves open, the
#   ask's own win; its model when the ask names none; a hat put away is not worn. The words it says them with are settings (wear.settings in the
#   hats' home, one line each "name = value", as brain.settings), nothing in the code. Reached two ways: the hats hook (do: "wear"), live now through
#   cli.eg; and inference's ask (ask.hat = an id), any model, live once inference is rebuilt (C2). Size of the words returned (HT1).
#   Not in (a): what the brain under the hat adds to the ask (on top: the shared brain's recall) and what it learns marked with the hat: PG6c (b).
#   Proof: wear.test.eg by the interpreter in an empty folder.
# PG16a BUILT 2026-12-19: diagnostic/nexus-diagnostic.js loads Loom's driver inside the wire scan only (one line moved). Measured: diagnostic runs
#   under the one supervisor (cos-core 1960), :7825 answers; through the agent's door diagnose ran ok (3.6 s) and nexus_heal list ran ok; the wire
#   scan says "loom unavailable", as written. nexus_intelligence still fails: it calls Intelligence on :3753 as a server, and Intelligence is a
#   module of RAID by his 12-16 word (raid/core/systems.eg): PG16c.
# PG6c (a) BUILT 2026-12-19: inference/hats/wear.eg; hats.eg ask do "wear"; drawbridge.eg ask takes hat (model, max_tokens, temperature from the
#   hat where the ask gives none). Proved: wear.test.eg 8 of 8 and hats.test.eg 23 of 23 by the interpreter in empty folders; drawbridge.eg checks
#   ok; em's own hat (inference/inference.database/hats/em.hat, made 12-17) worn through the live hats hook says his personality first.
#   Found: em's values are his sampler's numbers (inference/models/em/sample/chain/settings.eg: temperature 0.8, top_k 40, top_p 0.95, min_p 0.05,
#   penalties); his hat's settings are empty. The ask through inference passes only temperature and max_tokens to a model (engine.ask): the rest of
#   a hat's values reach no model yet. Live for every model once inference is rebuilt (C2).
# PG16b (a) SPEC 2026-12-19: each tool's record kept at the one door every call passes (inference/agent-tools/index.js executeTool): one row per tool
#   in jaa table tool_record (name, ok, failed, last, at, why), upserted after each call; a tool with no row yet takes its failures from fault_log
#   (232 KB; the event log is 62 MB, too heavy to read per list). The list (inference/tool-runtime /api/tools/list) carries record on each tool; the
#   code dock's Tools panel marks each button: worked last, failed last with the why, or never called. Offering only the tools whose system answers
#   is PG16b (b), after each tool names what it stands on.

# ── ONE UNIT PER FILE 2026-12-20 (his: "can you make sure its one file per unit"; 12-19: "remember one unit per file") ──
# The shape is the supervisor's (cos/supervisor/decide/, asks/): a folder named for what its units serve, one function a file, each with one header
#   line; the folder's own file only says what is in it. inference/hats/hats.eg stays the one door its callers use (the drawbridge's HT.ask, the
#   tests' H.make, H.read ...), saying nothing but its units:
#   hats/hat/ ...... what a hat is: empty (its fields), id_of, is_id, text_or_null, all_text, wrong, no
#   hats/kept/ ..... where and how it is kept: home, old, file_of, version_file, load, write, folders, numbers, keep
#   hats/do/ ....... what is done to one: read, make, list, change, copy, versions, back_to, put_away, bring_back, ask
#   hats/wear/ ..... wearing one (PG6c): own (the words, his to change in wear.settings), words, listed, said_as, said, either, wear
#   hats/look.eg ... already one unit (BR10).
# The JS units added 12-19 move out of the big files into their own, in folders named for them, until PG17 carries them into Emerge:
#   inference/agent-tools/tool-record/keep.js and read.js (the door and the list call them); ui/js/code-dock/tool-record.js (one record, three
#   representations: the mark, the words on hover, a group's count; his "different representations of the same files").
# Proof: the same tests pass unchanged (hats 23, wear 8), the live hook wears em's hat, the Tools panel shows the marks.
# ONE UNIT PER FILE BUILT 2026-12-20: inference/hats/ is hats.eg (only its units named) + hat/ 7, kept/ 9, do/ 10, wear/ 7, look.eg: one function a
#   file, each with its header line. The old wear.eg is gone (its units in wear/). JS: inference/agent-tools/tool-record/keep.js and read.js (the door
#   and the list call them, one line each); idearium/ui/js/code-dock/tool-record.js (loaded before code-dock.js). Proved: hats.test.eg 23 of 23 and 3
#   of 3 as the restart, wear.test.eg 8 of 8, the same tests unchanged; drawbridge.eg checks ok; em's hat worn through the live hook ("em version 1");
#   Idearium under the service's cos-core (today 6328, parent the service 5384), the Tools panel on his screen: read_file ✓, diagnose ✓,
#   nexus_intelligence ✗ (red), each group's count of ✓, ✗ and ! in its header.
# THE HATS A SLOTTED CORE (2026-12-20, spec and BUILT) moved 2026-12-20 to the hats core's own spec slot: inference/hats/spec/hats.spec.eg.
