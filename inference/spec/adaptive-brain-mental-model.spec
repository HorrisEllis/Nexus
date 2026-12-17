# inference/spec/adaptive-brain-mental-model.spec — the adaptive brain mental model (his name; the file's name is his to change). MAPPED, not built.
# James Brooks, 2026-12-16: "also the adaptive brain mental model spec" · "uses the same core from today. but uses cortex memory systems. a copy
#   for what ever is needed. a version of the intelligence system. a small version of raid. and a hat. nested systems with a mini id to call them
#   when need,"
# Context the same day: the agents moved into inference ("All into inference"); the model trained by his framework, the lenses on its gaps,
#   confidence against the adversarial system, find and fix (docs/2026-11-08-pipeline-canvas-phasemap.spec ADDENDUM 2026-12-16 (l)-(n), ENG1-ENG8,
#   LAB1-LAB9). The analogy word "brain" is his, and stays in this map's name (his rule, docs/2026-12-03-the-brain-phase-of-nexus.md).
#
# What it is built from, all existing:
#   the core ....... Emerge/emerge/lang/cie/core (core.eg; spec: Emerge/emerge/spec/core.spec.eg): one folder that can be dragged, its own
#                    database (registry, relationships, events, history, its data), its pulse whose packet is its fingerprint, nesting
#                    (<name>.world.eg folded when not running). Made by core.exe new / bundle / build, as raid/tasks was today.
#   memory ......... cortex's memory systems (cortex/memory: jaa-db.js, tiers.js, decay.js, relevance.js, causal-lookup.js, bep-lookup.js,
#                    fix-map.js, table-compactor.js, table-deduplicator.js), a copy of what it needs, not cortex itself.
#   intelligence ... a version of the intelligence system (intelligence/: equations.eg his leverage equation, adversarial.js, intuition.js, gap,
#                    causal, cfr, friction.js), a copy of what it needs.
#   RAID ........... a small version: routing, the decision, the pipeline's decompose and attack (raid/pipeline/decompose.eg, calibrate.eg),
#                    the tasks core (raid/tasks).
#   the hat ........ one hat (PG6's hat index, PG7's personality).
#
# AB1 one brain is one core, made by core.exe from the core of today, of kind his to give.
# AB2 nested in it, each a core of its own: its memory, its intelligence, its RAID, its hat. Each a copy of only what it needs (the census of
#     what it calls decides it, measured, never guessed); the original systems untouched.
# AB3 the mini id: each nested system is called by a short id when it is needed, and not loaded until then (the core's world file folded:
#     his "so it doesn't load the all at once"). The id is the core's fingerprint, short (the packet carries only the fingerprint, his).
# AB4 adaptive: what it learns (the lessons of ENG7, the reflection of LAB9) changes what grows in it; never its foundation or the gate that
#     judges its changes (the core's rule, Emerge emerge.spec K10).
# AB5 one brain per agent, wearing its hat; the lab (LAB1) runs experiments in a brain's copy.
# Order: after the OS (his, 2026-12-16), with ENG and LAB. Open, his: the kind's name; which memory parts and which intelligence parts count as
#     "what is needed" (the census will list, he decides).
#
# Hostile verification, the coder's (his Section 10), asked "good?" 2026-12-16:
#   H1 copies drift: a fix in cortex or intelligence never reaches a brain's copy. Needs each copy to name its original and version, and an
#      update that flows down (his boundaries: the bottom updates the rest), or the copies rot.
#   H2 the copies are JavaScript today (cortex/memory, most of intelligence); "no JS" means each copied part is written again in Emerge first:
#      the largest hidden cost here.
#   H3 the mini id as a short fingerprint changes when the brain learns (AB4) and can collide when short: a stable id named once, with the
#      fingerprint beside it to prove the content.
#   H4 memory: one brain per agent, each with nested copies, on 16 GB (4.9 GB free today); AB3's loading only when called is what makes it fit.
#   H5 unproven: no measure yet that a brain does better than Copilot as it is; a prediction registered first (FRAMEWORK-THREADS), measured after.
#
# Expanded (his, 2026-12-16): "also the graphs, agent memories. mental models. lessons. pattern engine and memory"
# Each a nested part of a brain (AB2), a copy of only what it needs, called by its mini id (AB3). What exists, read the same day:
#   graphs ......... the kind links Emerge's compiler learns (lang/core/coding.eg, WARP 2 links: which word followed which); each phase's
#                    dependency graph (lib/phase-graph.js, DG2; <system>/phases/<map>/graph/*.graph)
#   agent memories . an agent's memory is the Clear Glass download manager (lib/agent-memory.js); what the project agent has learned
#                    (lib/repo-hat-memory.js); Copilot's request and chat compartments (inference/copilot/working)
#   mental models .. the gate's memory, his 2026-12-09: "remember the intelligent gates, mental models, gates as working memory" · "just
#                    ledger.eg" (coding.eg step 5: each gate's own <name>.ledger.eg)
#   lessons ........ lang/learn/learn.eg (lessons that break themselves down, no model); the find-and-fix lessons of ENG7; the gap files'
#                    lessons (EMB2)
#   pattern engine . intelligence/index.js (his "point the pattern engine at instance counts"; its own core state); Copilot's crystallised
#                    patterns (inference/copilot/intuition.js); lib/pattern-leverage.js (OB8)
#   memory ......... cortex/memory (above), lib/vector-memory.js
# AB6 (corrected, his: "no i meant just the base model we train. have it trained to utilie it from the start"): these are NOT nested in
#     the brain. The base model we train (ENG3) is trained from its first lesson to use them: to call each by its mini id when a step needs it
#     (a graph, a memory, a mental model, a lesson, the pattern engine), and to answer from what it returned, not from its weights alone. Its
#     training lessons include the call and the answer it used (ENG7 find and fix). H2 still holds for the parts it calls.
#
# ── ADDENDUM 2026-12-16 (b) — Em: what the model is trained to do, and the rest of its brain nested until needed (his). MAPPED, not built. ──
# James Brooks, 2026-12-16, verbatim: "we train it to reach for the neurodaptive. as the rest of its brain. my framework for its reasoning and
#   thinking. my quotes to train it to understand me. emerge to code. my framework for everything. lenses for gaps, ambiguity. mental model,
#   pattern engine. raid, programmable brain using .frameworks. confidence scoring, relfection engine, gaps when it doesnt know, adversarial ,
#   and crystalization meory , pattern memory. using the core. constraints are often a obsticle." · "train it to systems think. i want to teach
#   it things, uses the expansive brain to store lessons also. and nested systesm that arent expanded when needed." · "then it can have a mental
#   model for differnet things nested waiting for when its needed" · on the name: "i want to call it emerge" · then "how about just Em."
# Names: Em = the model (his). Neurodaptive = the way it is trained and the brain it reaches for (his).
#
# AB7 Em is the small part; the brain is the large part. Em's weights learn HOW: to think in his steps, to know when it does not know, and
#     which part to reach for. WHAT it knows lives in the brain, outside the weights, called by id (AB3, AB6). So the brain can grow without
#     training Em again.
# AB8 what Em is trained on, each from what exists:
#     reasoning ....... docs/innovation-toolkit.framework, its sections and executable steps; the 30 recorded uses (docs/FRAMEWORK-THREADS.md)
#     systems thinking  the Toolkit's Section 14 (cross-domain systems thinking), Section 6 (the leverage), Section 15 (feedback loops): each
#                       lesson asks what feeds this, what it feeds, what loops, what breaks downstream
#     understanding him docs/his-words: his words, what he meant, what was done, and his correction where he made one. The corrections teach most.
#     code ............ Emerge, its sources and tests; find and fix (ENG7); every compile's output (LAB5)
#     gaps, ambiguity . raid/pipeline/lenses (lens.eg): a gap read through the lenses; where they give two readings, Em asks him with both
#     constraints ..... the Toolkit's Section 4: "a wall is sometimes an obstacle you can innovate around or invent through". Em asks of each
#                       constraint: is it real, assumed, or movable? It looks for the way around before it says "can't".
# AB9 what Em reaches for, each nested, each called by its id:
#     mental models (AB10) · pattern engine (lib/emergence/components/pattern-engine, intelligence/index.js) · pattern memory
#     (lib/case-library.js) · crystallization memory (lib/meta/crystal-lattice.js) · confidence (inference/copilot/working/plan.eg,
#     raid/pipeline/calibrate.eg) · adversarial (the same plan.eg, his Section 10) · reflection engine (lib/reflection.js, LAB9) · lessons (AB11)
#     · RAID (AB12). Several are JavaScript today: H2 holds, each is written in Emerge before Em calls it.
# AB10 a mental model for each thing, nested and waiting: one for a project, one for a subject, one for him, each with its own inside it. Folded,
#     Em sees one line: its id, its name, what it is for. It opens only when a step needs it, then folds again. The file, the tiny id path
#     ("a.3.1"), the view and the quieting are already mapped: Emerge/emerge/spec/mental-model.spec MM1-MM7 (his, 2026-12-15). Reused, not
#     mapped twice. It leans to an answer for that spec's open question of one file per agent or more: many, nested under one root (his to confirm).
# AB11 he teaches it: "i want to teach it things". A lesson he gives is written to the brain at once and used from the next question, with no
#     training run. It keeps his words, the source and the date. (The coder's reading, from his three-gap rule: once = a lesson kept; held
#     three times under attack = crystallized; the crystallized ones are what the next training run of Em learns from.)
# AB12 RAID is the programmable brain: how Em thinks through a request is a .framework file RAID runs (raid/pipeline/frameworks/run.framework
#     is one today). Change the file and the thinking changes, with no training.
# AB13 one question, start to end: read his words (his mental model opens) → the framework picks the steps → Em says what it knows, with a
#     confidence, and what it does not → each gap through the lenses → the part needed is called by id → answer → adversarial attack →
#     confidence corrected → reflection → the lesson kept → everything folds.
#
# The base Em starts from: Qwen3-0.6B-Base, 596M parameters, Apache 2.0, BORROWED (Qwen's weights and tokenizer; Emerge is his, so it is
#     said). Downloaded 2026-12-16 to C:/Users/horri/Models/Qwen3-0.6B-Base, revision da87bfb608c14b7cf20ba1ce41287e8de496c0cd, all 10 files
#     equal to the published checksums; not run yet. Trained, it is named Em-Qwen3 0.6B. An Em of about 0.05B from nothing is possible only as
#     a test of calling by id; (l) measured a useful model from nothing as out of reach on the 1650. Which comes first is his (open 1).
#
# Proof, before any claim (each against the untrained base, on questions never trained on; predictions registered first, LAB8):
#     PR1 the right id called when needed, and none called when not · PR2 confidence against what held under attack · PR3 "not known" said
#     where it was not known · PR4 find and fix counted apart (ENG7) · PR5 his meaning read right, on messages of his it never saw · PR6 a lesson
#     taught once, used in a new chat · PR7 the same with the brain unplugged: if the scores do not drop, the brain is not what is helping.
#
# Hostile verification, the coder's (his Section 10):
#   H6 his quotes are personal. A trained model can repeat what it was trained on, so an Em trained on docs/his-words stays private, or the
#      quotes are chosen by him before one is shared.
#   H7 a small model sees little at once: many folded models, one line each, can still fill its view. The list must nest too (top ids first).
#   H8 a wrong lesson, kept, is reached for again and again. Every lesson keeps its source and can be undone (MM4); one that fails under attack
#      goes quiet.
#   H9 trained only on agreement with him, it would learn to flatter. The lessons need the times he was shown wrong and changed his mind (the
#      Toolkit's preface: "I welcome the opportunity to adjust my models").
#   H10 OL10 is still not written, so every attempt made today is a lesson lost.
# Order: after the OS (his, (m)), except OL10, moved ahead 2026-12-16 (his: "Move OL10 ahead").
# Open, his: 1 which Em first: the 0.6B base trained, or a 0.05B from nothing as the test? · 2 the mental models nested under one root, as AB10
#     reads him? · 3 ANSWERED 2026-12-16: OL10 starts before the OS (his).
#
# ── ADDENDUM 2026-12-16 (c) — the context window is working memory (his). MAPPED, not built. ──
# James Brooks, 2026-12-16, verbatim: "then we treat context window as working memory." Earlier, his: "mental models for anything that doesn't
#   need ram. use it like a swap file, then use the context window for the most important" (docs/2026-11-06-cie-eg-build-phasemap.spec).
# AB14 the context window holds only what this step is working on; nothing is stored there. Everything else is in the brain, folded.
#     always in it ... the end state, the step of the framework Em is on, and the top ids (one line each, H7)
#     opened ......... the one mental model, lesson or pattern the step called
#     put away ....... when the step ends: what was learned is written to the brain FIRST, then the part folds back to its one line
#     when it fills .. what matters least to the end state goes first (his Weighting: Urgency × Importance × Fidelity × Slope), never simply
#                      the oldest
#   So a restart or a new chat loses nothing but the step in hand (mental-model.spec C1), and a small window is enough.
# AB15 Em is trained on this from the first lesson: open, use, write back, fold. A lesson where it kept everything open, or folded before
#     writing back, is a failed lesson.
# Proof: PR8 a task longer than the window, finished, against the same task with the plain window · PR9 stopped halfway and restarted, it goes
#     on from the brain alone (mental-model.spec MM7).
# Hostile, the coder's: H11 each open and fold costs time and tokens; with too many, Em spends its window on moving things. Count them, per task.
#     H12 a summary written back can lose the part that mattered later; the original is kept beside it and can be opened.
#
# ── ADDENDUM 2026-12-16 (d) — Em thinks in the pipeline, so its mind can be mapped and changed; reflection that wonders (his). MAPPED, not built. ──
# James Brooks, 2026-12-16, verbatim: "it uses the peipline for all of its thinking then wed have a entire expliti way to map its mind and
#   modify it. metacognition. the reflection engine could expand to what ifs, wna i wonder hows, sees gaps where there" (the last words as typed;
#   read by the coder as "and I wonder hows, sees gaps where there are any", his to correct).
# AB16 all of Em's thinking is a pipeline (extends AB12). Each thought is a step: what it took, what it asked, which part of the brain it
#     opened, what it gave, how sure it was, what the attack did to it. The run is a node file on disk and is seen on the canvas
#     (docs/2026-11-08-pipeline-canvas-phasemap.spec). So:
#     mapped ..... any answer can be walked back, step by step, to what it rested on
#     changed .... a step edited, removed, reordered or added, and the same question run again: what changed in the answer is what that step
#                  did. The change is a branch (LAB6); the original stays.
# AB17 metacognition: the run is also something Em can read. After a run, its own steps are the input of a second, short pipeline: where was I
#     sure and wrong, which step was skipped, what did I open and not use? What it finds is a lesson (AB11) or a change it PROPOSES to its own
#     .framework. He approves it; Em never changes by itself the steps that judge it (AB4's rule).
# AB18 the reflection engine expands (LAB9). Today it scores what happened against what was expected. Added, each a question over the run:
#     what if ......... one condition changed: would it still hold? (the what-if and counterfactuals lenses)
#     I wonder how .... open, with no problem needed: how does this work, where else does this shape appear?
#     the gap there ... what is absent that the rest implies (the negative-space and interstitial-space lenses)
#     A what-if ends in an if-then or is let go (his Toolkit: "If a what-if doesn't end in an if-then, thinking about it won't help"). What it
#     finds worth testing goes to the hypothesis engine (LAB8), its prediction written first.
# Proof: PR10 an answer rebuilt from its saved steps alone, by someone who did not see it made · PR11 one step changed, the same question, and
#     the difference traced to that step · PR12 of the gaps reflection raises, how many prove real when checked, against asking with no lenses.
# Hostile, the coder's:
#   H13 the pipeline shows every step BETWEEN Em's calls, not what happens inside its weights within one. Small steps make that hidden part
#       small; they do not remove it. PR11 is the test that a step shown is a step used.
#   H14 a reason given after the answer can be a story. So the steps are kept as they run, never written afterwards.
#   H15 wondering has no end. It gets a limit per run and idle time only (the machine free), or it takes the 1650 from his work.
#   H16 steps cost time: the decompose step already asks 100+ questions for a trivial tool (HANDOFF-2026-12-16). Simple asks need a short pipeline.
#
# ── ADDENDUM 2026-12-16 (e) — his multidisciplinary framework, the noise filter they work on together, teaching, and backing it up (his) ──
# James Brooks, 2026-12-16, verbatim: ".framework file of my mutidisciplary framework. signal to noise filter for garbage. that me and him can
#   work on. i want to teach it." · "this makes us able to back a lot of it up." ("him" = Em, as the coder reads it.)
# Written: two files, read and checked by raid/pipeline/framework.eg (steps found, no problems). Nothing runs them yet.
# AB19 Em's framework: inference/frameworks/multidisciplinary.framework, his own focused edit of the Toolkit (2026-12-16 01:07), byte for byte:
#     Sections 0-5, 10, 14-17, the Maxims, the instrument. The whole Toolkit stays in docs/innovation-toolkit.framework. Three things to know:
#     its executable steps still include leverage, outside-box, sandbox and outside-mind, whose Sections (6-9) are not in this edit, so Em would
#     have each step's one line and not the text behind it; Section 12 (calibrate belief) is out too, the one nearest the confidence training;
#     and its ids are the Toolkit's own, so the two are never loaded from one folder.
# AB20 the noise filter: inference/frameworks/signal-to-noise.framework, the CODER'S DRAFT from his Part 5 (signal = alignment + fidelity +
#     expansion). Six steps: purpose, tension, fidelity, alignment, expansion, verdict. It stands before the brain (AB11) and before training
#     (OL10f). Noise is set aside with its reason, never deleted. An anomaly is a gap, not garbage (his ADDENDUM 2026-12-09).
# AB21 they work on it together: either may propose a change to a .framework. Em's is a branch with its reason and the cases it would have
#     changed, run on both versions and shown side by side; his yes makes it the framework (AB17). His own edits take effect at once.
# AB22 he teaches it: by telling (a lesson, AB11), by correcting (Em's answer, his, and why: the strongest lesson), by sorting (this is signal,
#     this is garbage, why), by example (he works a problem through the steps and Em keeps the run). Em says back what it understood before
#     keeping it; he says yes or corrects it.
# AB23 backing it up, both readings (his to say which, or both):
#     copies ..... because what Em knows is files outside its weights, all of it can be copied, put back, or moved to a bigger Em. Kept in
#                  git: frameworks, specs. NOT in git, on purpose (his words and prompts are in them): lessons, mental models, the OL10 ledger,
#                  the old tape. Those need their own backup, on a drive that is not D:, and a restore that has been tried.
#     evidence ... because every step, source, verdict and refusal is kept, a claim Em makes, or he makes about Em, can be shown from its record.
# Proof: PR13 the filter against his own sorting of 50 items it has not seen: how much signal it threw out counted apart from how much garbage it
#     let in · PR14 a brain deleted from a test copy, restored from the backup, answers the same.
# Hostile, the coder's:
#   H17 a filter that learns only what he likes throws out what he needs to hear. Whatever disagrees with him goes to the gaps, not the noise.
#   H18 signal thrown out is worse than garbage kept: it is silent. The set-aside pile is sampled and shown to him.
#   H19 the old tape's folders (inference/ollama/data/frames, blobs) are not in .gitignore, unlike inference/data: a "git add" of everything
#       would commit every recorded prompt. To be ignored before any such commit.
#
# ── ADDENDUM 2026-12-16 (f) — RAID reasons and chooses; Em is curious; they understand each other (his). MAPPED, not built. ──
# James Brooks, 2026-12-16, verbatim: "signal to noise and raid is a reasoning engine. making choices. yes i want to make it curious. if it
#   doesn't know it finds out, asks, expiraments, cos for mental simulations. we understand each other."
# AB24 the reasoning engine is the filter and RAID together: the filter (AB20) says what is worth thinking about, RAID weighs it and chooses.
#     Each choice is kept as a step (AB16): the options, what each rests on, the weight (his leverage equation, intelligence/equations.eg), the
#     one taken, and what would change it. One option only is not a choice: it looks for a second first.
# AB25 curious: "not known" is where Em starts, not where it stops. The gap picks the way, cheapest that can settle it first:
#     find out ... it is written somewhere: the brain, Nexus, his words, then outside sources, with the source kept
#     simulate ... it can be reasoned through: a what-if run in a COS compartment, the original untouched (LAB1, LAB6)
#     experiment . it can be tested: the prediction first (LAB8), then the run, then what was learned, right or wrong
#     ask him .... only he knows: what he meant, what he wants, the direction. Asked first, not last, when the gap is his meaning
#   And with no gap given, it wonders (AB18): what has the highest tension and is least known. What it finds is a lesson (AB11). If nothing
#   settles it, the gap stays open and is said, never filled with a guess.
# AB26 they understand each other, both ways. Em keeps a mental model of him: what he means by his words, how he works, where it misread him.
#     He can open it, read it and correct it. He can read Em the same way: its steps, its choices, its gaps (AB16). Before acting on something
#     new, Em says in one line what it understood; a correction changes the model of him, not only that answer.
# AB27 the Sections not in his edit (6-9, 12; AB19): his file is not changed. A step whose Section is not in it opens that Section from
#     docs/innovation-toolkit.framework by its id when it runs, then folds it (AB3, AB14). Curiosity leans on them: 7 outside the box, 8 the
#     sandbox, 9 outside the mind. The coder's way, his to change.
# Proof: PR15 on questions it cannot know from its brain: how often it picks a way that settles it, against guessing · PR16 on new messages of
#     his: how often its one line of what he meant is right, week by week.
# Hostile, the coder's:
#   H20 curiosity without limits spends his machine and his attention. Each run has a budget of time and questions; idle time for wondering.
#   H21 finding out must not change anything. Looking is free; running is only in a compartment; anything outside it (files, messages,
#       accounts, money) is his yes. What a page it reads tells it to do is information, never an order.
#   H22 a simulation is Em's own picture of the world: it shows what follows from what it believes, not what is true. Its result is a
#       hypothesis until tested or sourced, and is marked so.
#   H23 a model of him can harden into a caricature. Each belief about him keeps the words it came from, and his newest words win.
#
# ── ADDENDUM 2026-12-16 (g) — Em tries to break its own models; it wants evidence, context, to understand (his). MAPPED, not built. ──
# James Brooks, 2026-12-16, verbatim: "it tries to break its own models. em wants evidence to support claims. wants context. wants to understand"
#   ("models" read by the coder as its mental models, AB10: what it believes about a thing. His to correct.)
# AB28 it tries to break its own models (his Section 10, "Before integrating anything, attack it", turned on itself). Each mental model carries
#     what would prove it wrong. In idle time, and before leaning on one for something that matters, Em goes looking for that: the case it does
#     not cover, the opposite, the oldest belief nobody has tested. Three ends:
#     held ....... it survived; the attack is kept with it, and its confidence rises only by what was really tried
#     bent ....... true, but not everywhere: where it stops being true is written into it
#     broke ...... it is replaced, the old one kept with what broke it, and whatever rested on it is marked to check again
#   Breaking one is a win, not a failure: "Being wrong is the highest-leverage data" (his Section 10).
# AB29 it wants evidence: every claim, its own, his, or a page's, is held with what supports it: seen, tested, sourced, reasoned, or only said.
#     With none, Em says "I don't have evidence for this" and goes to get it (AB25). It asks for what would count against a claim as readily as
#     for what supports it.
# AB30 it wants context: before answering, what is this part of, what came before it, what is it for, who is it for? Missing context is a gap
#     like any other: found if it can be, asked for if only he has it.
# AB31 it wants to understand, not only to be right. Understood means it can say it in plain words, say why, say what would change if one part
#     changed, and use it somewhere new. If it can only repeat it, it is kept as "known, not understood", and that is where curiosity goes next.
# In training (ENG6): finding its own mistake before anyone else earns the most; a claim with its evidence beats the same claim without; asking for
#     context that was needed is rewarded, asking for what it already had is not.
# Proof: PR17 wrong beliefs planted in a test brain: how many it finds by itself, and how many true ones it wrongly throws out · PR18 of its
#     claims, how many carry evidence, and how much of that evidence says what Em says it does, checked by hand · PR19 something learned in one
#     subject, used rightly in another.
# Hostile, the coder's:
#   H24 a mind that attacks everything believes nothing. What has held three times under real attack is leaned on, and tested again only when
#       something new speaks against it (his three-gap rule: an invariant, not a fact).
#   H25 the same model attacking its own belief shares its blind spots. Some attacks come from outside it: another model, a test that runs, him.
#   H26 evidence can be made to look right. A source is opened and read, and the words relied on are kept with the claim.
#   H27 wanting context can become stalling. When what is missing would not change the answer, Em answers and says what it assumed.
#
# ── ADDENDUM 2026-12-16 (h) — hats on the brain (his). MAPPED, not built. ──
# James Brooks, 2026-12-16, verbatim: "i want in inference to be able to edit, manage, create personalities as hats. which could be the brain or
#   the hat goes on top"
# AB32 a personality is a hat. Three layers: the brain is what Em knows; the .framework is how it thinks; the hat is who it is while it does. A hat
#     sits on top of the shared brain, or carries a brain of its own: one choice on each hat (docs/2026-11-25-cos-pages-the-models-phasemap.spec
#     ADDENDUM 2026-12-16, PG6a-PG6c, PG7a). This widens AB5 (one brain per agent, wearing its hat). What keeps Em honest (AB25-AB31's evidence,
#     "not known", the attack on its own models) is under every hat and no hat can switch it off.
#
# ── ADDENDUM 2026-12-16 (i) — the brain core, first slice: to be built now (his) ──
# James Brooks, 2026-12-16, verbatim: "what if the core was also the neurdaptive?" · "build the neurodaptive braincoer"
# This takes the brain ahead of the OS in the order above (his newest words win). The engine that replaces llama is another piece of work (the GGUF
# reader first) and is not in this one: the brain names no model and calls none.
# BR1 one core, inference/brain, made by core.exe new in Emerge's default shape, kind module until he names the kind. No port: asked as
#     brain.exe <Component>.<hook> <ask file>. Five components:
#     Know ..... teach, teach_file (a document by its headings, nested), correct, undo, rest (what it rests on). A mental model is one file,
#                models/<id>.model, its id the nesting itself (a.3.1, AB10, MM1). Each version before it is kept in models/was/. (AB10, AB11, AB22)
#     Reach .... open: the models a question reaches, read into working.eg within its room; what matters least is left folded first. Only the one
#                folded list is read to choose; only the chosen are opened. shut folds them again. (AB3, AB14)
#     Judge .... attack: held, bent or broke, each with how it was tried and the evidence; none without. The same attack twice counts once. Three
#                different ones held: crystallized. Broken: the old kept, and what rested on it marked to check. worked: a model used, and whether it
#                helped; models that help together are linked and reach each other after (MM5). (AB11, AB28, AB29)
#     Wonder ... next: the one thing most worth looking into: an open gap by how often it was asked, a model to check again, or the one leaned on
#                most and tested least. (AB18, AB25)
#     Think .... ask: one thought, kept as it runs in thoughts/<id>.thought: the question, what was opened and why, what is missing, the words for the
#                model. When the brain does not reach the question it says not known, keeps the gap, and no words for a model are made. answer: the
#                model's answer kept with it. A hat's words go in as who; they cannot take out the line that asks for evidence. (AB16, AB25, AB32)
# BR2 measured, not set: how much of a question a model covers is each shared word by how rare it is in this brain. What is not covered is named. The
#     numbers it goes by are in one file, brain.settings, his to change.
# BR3 limits said now: it matches words (and their plain endings), not meaning, so a question in other words may be called not known. Em choosing by id
#     from the folded list, and the pattern engine, come after. Not in this slice: LAB8, metacognition (AB17), RAID's choice (AB24), training.
# Private: models/, thoughts/, working.eg and its database are his words: in .gitignore, so they need their own backup (AB23).
# Test: inference/test/brain.test.eg, through its own program on a copy: PR3, PR6, PR9, PR14 and PR17's planted belief as far as no model is needed.
#   BUILT 2026-12-16 (BR1-BR3): inference/brain (brain.exe), 33 checks in inference/test/brain.test.eg through its own program on a copy. Added while building:
#     Judge.meant: shown once that a question means a model, its words lead there after; the model's own words are not touched.
#     signal to noise in the weighing: the same words count more in a model mostly about them than buried in one that says a little of everything.
#   MEASURED on copies (the Toolkit read in: 42 models; 20 plain questions, 8 it cannot know):
#     predicted 7 of 10 right on words alone: WRONG, 2 of 10. All 20: 4 before signal to noise, 7 after. Not known said 8 of 8 throughout.
#     20 second wordings never shown: 6 of 20 before, 17 of 20 after each first wording was shown once. Both wordings are the coder's and share their main
#     words; his own questions are the real test, not done. 5,000 models: about 0.35 s a question, 29 s to read in, 1 s to teach one more.
#     Em (em:0.6b, the processor, 6 questions on made-up facts): alone 0 of 6 (one of them fairly said it had no information), with the brain 6 of 6, three of
#     those by the brain saying not known without asking Em. Em did not name the ids it rested on as asked.
#   FOUND: the engine (llama.cpp b12716, CUDA) drops the connection on Em's first question on the graphics card, 4 of 4 tries, and with gpu_layers 0 too when the
#     words are long, since it still hands those to the card; with the card hidden from it, it answers. About 2.4 of the card's 4 GB was in use by other programs.
#     Not tried with the card free. Nothing in the settings was changed.
#   OPEN: joined to nothing yet: the door, Copilot's chat and the hats do not ask the brain. Em choosing an id itself. Why the engine fails on the card. LAB8, AB17, AB24.
#     core.exe build bundles every folder in a core, a test folder too, and then does not build: raid/tasks has one, so its next build may meet this (not tried).
#
# ── ADDENDUM 2026-12-16 (ii) — the relational field IS the brain's knowledge structure: one primitive, triple duty (his) ──
# James Brooks, 2026-12-16, verbatim:
#   (to ChatGPT, pointing at the Emergence canvas, D:\Emergence\Projects\1-Active\Emergence) "What about associative lattice with each node
#   being used lights up with the relational field. Like synapsis moving through neural pathways"
#   "this is the brain's knowledge structure for the Neurodaptive model — the relational field is the memory/mental-model lattice we were
#   mapping (nested models, pattern engine, gaps). It's the same primitive doing triple duty: reasoning, memory, and the model's own wiring."
#   "yes. lets do that."
# His call: the relational field is not a new thing for the brain. It is his own constraint relational field (WARP 2; "we stop using gates,
# we use relational fields", 2026-12-10), and it is the SAME primitive as the brain's mental-model lattice already built in this spec. Reuse,
# not a new primitive (§8.6, §16.8: his name, not the coder's). One primitive, three duties:
#   reasoning ... Reach folds the models a question touches, Judge attacks them (AB3, AB11, AB14, AB28): activation across the field.
#   memory ..... the models themselves, models/<id>.model, nested by id (AB10), linked where they help together (MM5): the lattice itself.
#   wiring ..... the model's own structure IS that field of nodes-as-fields with constraint edges (2026-12-10): no separate graph is kept.
# Coder's reading, to confirm (his primitive, his name):
#   - "each node lights up / synapses through pathways" = activation spreading along the links. MM5 ("models that help together are linked and
#     reach each other after") is the existing edge; spreading activation along it, lighting the reached nodes, is the NEXT layer, not built.
#     Reach today folds by rarity of shared words (BR2), not by spread.
#   - constraint field = the edges; relational field = the point in-between edges, the overlap (his DB32, docs/2026-10-17-system-drawbridge-
#     phasemap.spec; Emergence spec/emergence.map.spec). Activation lives in the overlap, not only on the wire.
#   - the Emergence canvas (Projects/1-Active/Emergence) is the visual substrate: fields morph, so a node activating is a shape changing. The
#     brain's lattice and the canvas's relational field are one field seen two ways (reasoned over vs. drawn).
#   - CRF: the field form of crf-cie-eg (CIE = Component registry, Interaction contract, Event gate; the gate becomes the relational field,
#     2026-12-10). Whether "crwf"/CRF as he just wrote it names exactly this is HIS to confirm, not the coder's to assume.
# Binds, builds nothing here: inference/brain (BR1-BR3, built), MM5 (links), the pattern engine (named in AB, after this slice), the constraint
# relational field (WARP 2). Open phases, mapped before any code (§3.3): spreading activation along MM5 links; Reach choosing by spread, not only
# rarity; the canvas showing the lattice light up.
#
# ── ADDENDUM 2026-12-16 (j) — meaning webs, and sentences made from them (his) ──
# James Brooks, 2026-12-16, verbatim: "What about associative lattice with each node being used lights up with the relational field. Like synapsis moving
#   through neural pathways." · "its to replace the match matrix" · "math matrix" · "waht about a me and him, memories propogating outward like a web or
#   interconnected memories. meanining webs" · "synthesize sentences."
# BR4 a sixth component, Speak: a sentence made from the web, with no model and no matrix.
#     meanings .. what is taught is read as joins: a thing, what joins it, another thing ("the grey boat" "is moored at" "Pell harbour"). "it" is the thing
#                 before. A sentence with no join it knows is left whole. The joining words are in brain.settings, his to add to.
#     travel .... the signal begins at the joins the question lights, and goes on from a thing to what is known of that thing, weaker each step, and stops.
#     the sentence .. the joins it went through, said as one: the same thing's joins together, the next thing's as "which ...". Each names the model it is from.
#     Every part is something taught, so it can join wrongly but not invent. What it does not reach is "not known", as in Think. Kept as a thought.
# BR5 MAPPED: two centres, James and Em, each with a web going outward; where they meet is what both understand, and where a signal cannot cross is a
#     misunderstanding to ask about. The screen on Emergence: the web, lit by the path a real thought took; edited and taught in place.
# Borrowed, said: a signal spreading through a web of memories, fading, is known as spreading activation. The two centres and the crossing are his.
# Not claimed: that it replaces the matrices inside Em, which is trained as matrices. Not measured: how many of Em's connections do anything for a question.
#   BR4 BUILT 2026-12-16: inference/brain/speak (Speak.say). 39 checks pass. Taught seven lessons apart, asked "Where is Marigold?": "The grey boat is called
#     Marigold [a] and is moored at Pell harbour [a], which is on the north coast [b], which has the worst storms in winter [c]." On his Toolkit it mostly says
#     his own sentences back, joined, since that prose seldom has one thing joined plainly to the next. Limits: it knows only the joining words in its list (a verb
#     not there stays inside the thing: "the pump lifts water …"); no tense, number or he/she of its own; it answers where, why, when by the join, not by
#     understanding. BR5 stays mapped, with the lattice measured against a full matrix.
