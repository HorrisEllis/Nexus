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
    files: [cos/manager/resources.js, inference/inference.eg]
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
    files: [inference/inference.eg, inference/server.eg, cos/manager/supervisor.js]
    does: >-
      A model hibernates: its slots saved to files (slot save, on D: per his tiering), its engine stopped by COS; it wakes: started by COS, its
      slots restored, every request's context exactly where it was. The swap file per request, the rewind he asked for (PC24) by the same act.
    proof: "a request mid-conversation on the 3b: hibernated, the engine gone and its memory freed; woken, the next answer follows on as if never stopped"
  PG4_place_and_admit:
    expanded_2026_12_06_one_model_on_the_card: >-
      James, 2026-12-06: "i need copilot working for the chat tunnel end point and the models working." Found: his card (GTX 1650, 4 GB) holds
      one 3b at a time; the llama 3b sat "Loading model" ten minutes beside the qwen 3b ("failed to fit params to free device memory"), so the
      chat's job waited on it. Slice a, built: inference's door, before waking a model, asks COS to stop the other engines that are up
      (inference/engine.eg sleep, inference/door.eg). Proof: the qwen 3b stopped by COS, the llama 3b up, the chat's job complete. Not yet: the
      placement from his tiers and from what PG1 measures (a 7b, DeepSeek's experts in RAM), and RAID booking the model.
    status: OPEN
    depends_on: [PG2_raid_signal_to_noise, PG3_hibernate_and_wake]
    files: [inference/settings.eg, inference/server.eg, cos/ui/models/page.js]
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
# inference/door.eg reroute: a job whose model hits its wall (not woken, no answer in its wake time, refused) is sent on by the intent's
# `then` (settings.eg; default now "another model"): a model already up first, else the smallest not yet tried; each one passed over kept on
# the job. Shown live 2026-12-06: the 7b did not load (0.3 GB free) and the job went on without failing the build. Open: he said "always 3b";
# the plan took the 7b on the second retry. Next, his: autocorrect that blocks syntax that cannot go together, and learning the relations.

# ── ADDENDUM 2026-12-06 (0.60.768) — PG4: an ask that stops moving for 60 s is unloaded, reloaded and asked again (his) ──
# James, 2026-12-06: "need a timeout for building in copilot when not moving for for 60 seconds, it unloads and reloads the model and
# reinjects the gates content." inference/engine.eg progress(port): the tokens an engine has read and written so far (llama-server's GET
# /slots: n_prompt_tokens_processed and next_token.n_decoded), -1 when it does not say. inference/door.eg: a running ask is checked every 5 s;
# moving is that number changing (or bytes arriving), not the clock. Unmoved for STALL_MS (60 s), reload(): the ask is closed, the engine put
# to sleep through COS, woken again after 4 s (running → reloading → waking), and the same messages asked again (the gate's content is in
# them: a step's refusal reasons ride in its words). After RELOADS (2) it is routed on (reroute, the intent's then). An engine that does not
# report progress is measured from the ask. Loading is not counted (waking keeps WAKE_MS, 3 minutes: the 7b takes about 187 s to load).
# Checked: door.eg compiles native (emerge.exe, 539 KB, kept as inference/data/bin/door.next.exe). Not yet live: the running door must be
# stopped in COS (its page only: a stop with no cockpit origin is refused) before door.exe is replaced.
