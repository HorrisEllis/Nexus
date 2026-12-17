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
