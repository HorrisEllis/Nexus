spec:
  meta:
    name:     announce-pulse-repair
    roadmap: 'later — later (declutter 2026-10-09, James: "okay")'
    version:  1.1.0
    date:     2026-10-05
    release:  0.39.327 (base)
    uuid:     nexus-announce-pulse-repair-phasemap-v1-0000-2026-1005-jamesbrooks-001
    owner:    orchestrator · diagnostic · nexus/autopilot · warp · lib
    status:   "MAPPED 2026-10-05; PR1–PR3 built (0.39.342); PR4, PR5 open"
    voice: >
      The ideas, the direction and the calls are James's. Each phase's `james:` is his, verbatim. `does:` is the coder's
      reading of it, his to correct. `found:` is what the coder read in the code. `pushback:` is where the coder thinks
      the plan as said has a hole — his to decide, not the coder's.
    axioms:   docs/AXIOMS-v3.1.md — §3.3 map before build, §8.6 reuse before build, §1.1 nothing pretends, §1.2 nothing
              silently fails, §10.3 one source of truth.
    origin: >
      James, 2026-10-05: "i though we switched to heartbeat and pulse system" · "remove the polling then. need the
      systems to anounce themselves. that way i can add new systems automatically. also optimizes performance. like the
      runtime behavior, deviation needs to report to the diagnostic system, and have that raise the bpm. have the
      diagnostic system. use negative space reasoning for missed heartbeats. we need to make that a real system, with
      the ability to actual repair nexus."

  found:
    - >-
      Announcing exists: every system's createPulse (orchestrator/lib/pulse.js) POSTs /api/heartbeat every 10 s and is
      entered in orchestrator's SYSTEM_REGISTRY, which scores a BPM health (regularity, steadiness, latency, missed).
      Orchestrator already turns missed pulses into negative space: three in a row → pulse.missed (bus, ledger, SSE).
      Its /sse stream broadcasts every pulse with the whole registry's health, and every pulse.missed.
    - >-
      The diagnostic (diagnostic/nexus-diagnostic.js, 2715 lines) ignores that stream. It holds its own hard-coded
      SYSTEMS list (ports, health paths) and polls every system over HTTP every 15 s (pollAll), consulting the registry
      only to overrule a missed probe. A system not on that list is never watched — a new system cannot be added
      without editing the diagnostic.
    - >-
      Repair today: nexus/autopilot.js restarts a CRASHED process (backoff, circuit breaker) and exposes POST
      /spawn/:name on :7799 — but nothing restarts a process that is alive and stuck, and orchestrator has no restart.
      diagnostic/nexus-heal-loop.js runs gap → classify → blueprint → forge (an LLM patch through Guardian) →
      Versionium; severity < critical only, MAX_AUTO_ATTEMPTS, dry-run flag.
    - >-
      Deviation exists in pieces: per-system baselines (the diagnostic's monitors[name].observe), deltas and sigmas
      (intelligence/cfr sigma/delta) — but no system reports its own deviation in its pulse, and the pulse interval is
      fixed.

  pushback:
    - >-
      Announcing alone cannot see a system that never started — it never announces, so there is nothing to miss.
      Negative space needs an expectation. The coder's proposal: the expected set is what autopilot started (its kernel
      list — it already exists), plus every system that has announced once. Nothing hard-coded in the diagnostic.
    - >-
      A pulse proves the process is alive and can reach orchestrator; not that its own server answers. Usually they fail
      together (one event loop). The coder keeps one probe for a system that has gone silent, before a repair — never
      as the routine check.
    - >-
      "Actually repair nexus" has two very different meanings. Restarting a stuck or dead process is mechanical and safe
      to do automatically. Changing code is not: the coder's proposal is that code repair goes only through the shadow
      space (lib/shadow-space.js) — written in a copy, merged only when its tests pass, every attempt in the ledger —
      and never silently. His call.
    - >-
      Raising the BPM costs: a faster pulse is more traffic. Bounded: 10 s normal, never faster than 2 s, back down as
      the deviation settles.

  phases:
    PR1_the_announced_registry_is_the_list:
      layer: library
      status: "DONE (0.39.342) — lib/pulse-watch.js announce/expect; the diagnostic adopts a system that announces itself (SYSTEMS gains it and a baseline monitor, no file edited). Expected: the diagnostic's declared non-optional systems — autopilot's kernel list (lib/nexus-self/systems.js) is the better source, not yet read."
      james: '"need the systems to anounce themselves. that way i can add new systems automatically."'
      depends_on: []
      files: [orchestrator/orchestrator.js, lib/nexus/autopilot.js, lib/expected-systems.js]
      does: >-
        The list of systems is what has announced (orchestrator's registry: id, port, interval, health) plus what
        autopilot started (the expected set). A new system that calls createPulse is watched from its first beat, with
        no file edited anywhere else.
      proof: "a fixture system that only calls createPulse appears in the diagnostic's watched set; one autopilot started that never announces is expected and missing"

    PR2_the_diagnostic_listens_not_polls:
      layer: library
      status: "DONE (0.39.342) — the diagnostic listens to orchestrator's /sse and reads the registry once (start, and after a lost stream); the /health probe and the per-system registry checks are gone; /pulse shows what it sees. clear-glass pulses as nexus-wire (pulseAs), forge-shell as orchestrator. End to end: the real diagnostic against a stand-in orchestrator — a new system adopted from its first beat, a silent one a gap 14 s after its window, zero requests to the silent system's port."
      james: '"remove the polling then." · "also optimizes performance."'
      depends_on: [PR1_the_announced_registry_is_the_list]
      files: [diagnostic/nexus-diagnostic.js, lib/pulse-listener.js]
      does: >-
        The diagnostic subscribes to orchestrator's /sse (orchestrator.pulse, pulse.missed, register) and reads the
        registry once at start and on reconnect. The 15 s HTTP poll of every system goes; the hard-coded SYSTEMS list
        keeps only what the registry cannot know (a data dir that is not data/<system>). Losing the stream is itself
        orchestrator's missed pulse.
      proof: "the diagnostic makes no HTTP request to a system that is pulsing; a fixture pulse stream drives its online/offline state"

    PR3_negative_space_for_missed_heartbeats:
      layer: library
      status: "DONE (0.39.342) — each beat a WARP 2 link expecting the next within interval × 1.5; a broken expectation is a gap naming the system and its last beat; a late beat recovers it; never-announced after a 60 s boot grace; the ledger rotated past 20000 entries. Found end to end and fixed: what broke during another system's beat was dropped."
      james: '"have the diagnostic system. use negative space reasoning for missed heartbeats."'
      depends_on: [PR2_the_diagnostic_listens_not_polls]
      files: [lib/pulse-listener.js, lib/warp/core/Engine.js, orchestrator/orchestrator.js]
      expanded_2026_11_10: >-
        (0.60.488) The Orchestrator's own negative-space watch (orchestrator.js _armPulseWatch, 2026-09-20) asks COS, before it declares
        a miss, whether COS stopped the system idle (on-demand, 0.60.482). Asleep by COS's rule is said once as pulse.asleep and is not
        a miss; the watch rests until the next real beat. Anything else, COS unreachable included, stays a miss.
      does: >-
        Each beat is a WARP 2 link; each beat declares the next as an expectation (within the system's own interval
        plus grace). A broken expectation is a gap naming the system, its last beat and its last known state — the
        cause. One mechanism: the same expectations EM2 built.
      proof: "a fixture system that stops beating becomes a gap naming it and its last beat within one interval plus grace; a late beat clears it"

    PR4_deviation_raises_the_bpm:
      layer: library
      status: OPEN
      james: '"like the runtime behavior, deviation needs to report to the diagnostic system, and have that raise the bpm."'
      depends_on: [PR3_negative_space_for_missed_heartbeats]
      files: [orchestrator/lib/pulse.js, orchestrator/orchestrator.js]
      does: >-
        A system measures its own runtime against its baseline (deltas and sigmas) and sends the deviation in its pulse.
        Past a threshold its pulse quickens (10 s → down to 2 s, bounded), so the diagnostic sees it closer; it slows
        again as the deviation settles. The diagnostic records the deviation and the quickened beat.
      proof: "a fixture deviation past its threshold quickens the beat to the bound and back as it settles; the diagnostic records it"
      # ── EXPANDED 2026-11-10 — James, 2026-11-10: "cos needs to replace polling completely with the heartbeat from each system." · "just needs to listen for the heartbeat. maybe deltas to establish a baseline." · "sigmas and deltas are domain agnostic."
      # The baseline is learned from each system's own beats: the delta between beats, and its sigma. A deviation is measured against it (CIE7's
      # observer already computes a z-score of each delta against a rolling baseline, T4).

    PR5_repair_for_real:
      layer: api
      status: OPEN
      james: '"we need to make that a real system, with the ability to actual repair nexus."'
      depends_on: [PR3_negative_space_for_missed_heartbeats]
      files: [lib/nexus/autopilot.js, diagnostic/nexus-heal-loop.js, lib/shadow-space.js]
      does: >-
        A gap from a missed heartbeat is repaired: (1) probe once; (2) restart through autopilot (a new POST
        /restart/:name — kill and respawn, under its circuit breaker); (3) the repair is proven only by the system's next
        beat closing the gap. Code repair, if he chooses it (see pushback): through the shadow space only, merged when its
        tests pass. Every attempt in the ledger; nothing silent.
      proof: "a fixture system that hangs is restarted through autopilot and its next beat closes the gap; a restart that does not bring it back is escalated, not repeated past the breaker"
    PR6_cos_listens_never_polls:
      layer: system
      status: "SLICE A BUILT 0.60.504 (beats to COS; up at the first beat; missed beat said; usage streamed). Open: the rest of the beaters, the other pages' timers, SW5"
      james: 'cos needs to replace polling completely with the heartbeat from each system." · "just needs to listen for the heartbeat. maybe deltas to establish a baseline. · "the health check is redundant. also the main page keeps refreshing." · "cos is going to be the entire meta system for nexus."'
      depends_on: [PR3_negative_space_for_missed_heartbeats, PR4_deviation_raises_the_bpm]
      files: [cos/manager/supervisor.js, cos/manager/server.js, cos/archetype/nexus-system/lib/heartbeat.js, cos/archetype/nexus-system.js, cos/archetype/registry.js, cos/ui/shell/page.js, cos/ui/overview/page.js, cos/ui/hub/page.js, cos/ui/deployments/page.js, lib/pulse-watch.js]
      requires: [node]
      prerequisites: ["his reading of which page refreshes (to confirm)"]
      does: >-
        COS stops polling. Today: the supervisor probes each system's /health every 250 ms until it is up, at boot and spawn; its pages poll
        /api/cos/systems and refresh every 5 s; the archetype declares an httpHealthCheck that nothing runs; and the heartbeat each system already
        sends (archetype heartbeat.js) is heard only by the diagnostic (lib/pulse-watch.js). After: a system is up at its first beat; a missed beat
        (PR3's negative space) is the only "down"; COS's pages take state from COS's event stream (server.js already streams, with its own 15 s
        keep-alive) instead of a timer; the httpHealthCheck declarations are removed as the redundant check. The watchdog's resource sampling (CPU,
        memory) stays: it reads the OS, not a system.
      readings_to_confirm: >-
        "the main page keeps refreshing" read as COS's shell page (it polls /api/cos/systems and refreshes its top every 5 s); another page is
        possible, his to say. "the health check is redundant" read as the boot probes and the unrun httpHealthCheck beside the heartbeat.
      proof: "a system marked up on its first beat with no /health request; a stopped beat marks it down within the negative-space window; no setInterval left in COS's pages for state; test-cos-* unchanged"

## ADDENDUM 2026-11-10 — PR3 expanded: asleep by COS's rule is not a missed pulse (0.60.488)
# James, 2026-11-10: "idearium is choking" · asked whether to fix the pulse monitor counting sleeping on-demand systems as missing: "Yes, fix it"
# His log: "[orchestrator][pulse] 'versionium' missed 112 consecutive pulses" and "cfr.collapse: CFR coherence collapsed to 0.00", 22:43 to
# 23:10, while Versionium was stopped idle by COS (0.60.482) and started again when asked. A true absence, a false fault.
# Side by side: (a) the Orchestrator asks COS at the moment it would declare a miss; (b) COS tells the Orchestrator when it stops a system idle
# (a new route on the Orchestrator, COS depending on it); (c) the stopping system says goodbye (COS stops it with a kill, which on Windows
# gives the process no turn to speak). (a) taken, by his axioms: §0.1 evidence at the moment of deciding, §5.10 through COS's contract (GET
# /api/cos/systems/:name, already served), §5.15 COS down breaks nothing (the miss stands as before), §1.2 said once and never silent,
# §16.4 the smallest change. It asks once per would-be miss; it is not a poll, and PR6 (COS itself the listener) replaces it when built.
# Only COS's idle stop counts as asleep. A system a person stopped in COS still reads as missing: whether that is a fault is his to say.
# Proof: _asleepByCos run from the file against 7 stand-in answers and the live COS (Versionium up, nexus-wire unknown to COS), 9/9. No test
# file: orchestrator.js is a server with no exports, and his rule is no new JavaScript; the check and its result are in the changelog.
# Not yet seen on a real idle stop: the Orchestrator must be restarted, then Versionium left idle for 10 minutes.
# Left: the diagnostic's watch (lib/pulse-listener.js, "missed its heartbeat") and the watchdog's OFFLINE line still fire for a sleeping system.

## ADDENDUM 2026-11-13 — PR6 slice a: beats go to COS; a beating system is up at its first beat; COS's pages listen (mapped before code)
# James, 2026-11-13: "okay can you replace the polling and decouple what systems you can. thats one reason for the perfoamnce, because theyre
# coupled so too many need to run also. like imagine they can access each other also without a node process. get the heartbeat done and
# polling disabled" · "orchastrator needs to migrate to the superviser" · "the heartbeat optimizes nexus since when systems arent needed they
# dont need to be polled."
# Read the same day: lib/pulse.js posts every beat (10 s) to the Orchestrator (:9000 /api/heartbeat) and /api/register; the systems that beat:
# architect, clear-glass (its wire), cortex, guardian, idearium, loom, ollama, orchestrator; not yet: copilot, diagnostic, versionium,
# intelligence. COS's supervisor waits for each start by asking /health every 250 ms (cos/manager/supervisor.js, two loops); COS's pages
# re-read state on timers (shell 5 s and its systems poll, overview 5 s, hub 10 s, deployments 4 s, logs 2 s, the engine page).
# The coupling he names: COS cannot hear a beat until the Orchestrator is up, and the Orchestrator is one of the systems COS starts.
# Slice a (the coder's cut, by §16.4 smallest change, §5.15 one system down breaks no other, SW_D1 the Orchestrator into the supervisor):
#   - lib/pulse.js sends each beat and the registration to COS (COS_MANAGER_PORT, default 7799: POST /api/cos/heartbeat, /api/cos/register),
#     whatever orchPort a caller passes; no system's code changes. COS is up before any system it starts.
#   - COS answers the beat at once and passes it on to the Orchestrator (fire and forget), so the diagnostic and the Orchestrator's own watch
#     keep working unchanged until SW5 moves them in; the Orchestrator down breaks nothing in COS.
#   - the supervisor: a system whose declaration says `heartbeat` is up at its first beat (no /health request); each beat expects the next
#     within interval × 1.5 + 5 s; a beat that does not come is said once as pulse-missed (negative space, PR3's rule), and a later beat
#     clears it. A system COS stopped idle is asleep, not missed (his: not needed, not polled). A system that does not beat yet keeps the
#     old start check, named in the ledger as not beating.
#   - COS's shell and overview pages take systems' state from COS's event stream (GET /api/cos/events) instead of their timers.
# Not in slice a, said: PR4 (the beat quickens on deviation); copilot, diagnostic, versionium and intelligence beating; the other pages'
# timers (hub, deployments, logs, engine); the Orchestrator's watch and /api/heartbeat retired (SW5).
# "access each other without a node process" (his): the reading, to confirm, is that a sleeping system is answered from what it keeps on
# disk (its own map, SW1, and its nodes) without being started; mapped in SW1 slice b, not built here.
# BUILT 0.60.504 as mapped above. Proof: tests/modules/test-cos-heartbeat.test.js HB-01..07 7/7. Not proven in Clear Glass (its host exits under
# this machine's memory). Not live until COS and the systems restart.

## ADDENDUM 2026-12-04 — PR4 expanded: the pulse carries each system's configured metrics; one packet to the supervisor (his)
# James, 2026-12-04, verbatim: "the pulse could be configured per system for health, perfomance, all metrics for monitoring. like for network or
# system. like all perfomance and stability data could be the heartbeat pulse. can be configured. good idea? i just dont want coupling or too
# many pulse emmisions but if one system is doing that it would be tracable immedietly". With his answer the same day (docs/2026-11-02-cos-the-
# application-phasemap.spec): the beat is one packet to the supervisor, or the pulse through the CLI; systems deleted or moved without code.
# The coder's reading, his to confirm, not built:
#   - one beat carries what that system's settings name (health, performance, network, stability), each a name and a value, so a new metric
#     needs no code in the supervisor;
#   - the rate stays low while nothing moves; a deviation raises it (this phase, his 2026-10-05 "deviation ... raise the bpm"); a beat sends what
#     changed against the baseline (his PR6 "maybe deltas to establish a baseline"), which keeps it to one small packet;
#   - no coupling: the sender knows only where the supervisor is; the supervisor knows no system until it beats;
#   - too many beats is itself a deviation the supervisor sees at once: beats per minute, per system;
#   - one lost packet is not "down": negative space needs misses in a row (PR3).
# James, 2026-12-04, the same exchange, verbatim: "yes and the superviser could have a tiny ledger with the smallest amount of info for each
# system. like bpm could be the stability. then the system can use that ledger to know the last emission."
# The coder's reading, his to confirm, not built:
#   - the supervisor keeps one tiny ledger, one line per system, the least that is needed: who it is, where, its last beat (when, and what it
#     carried), its bpm. The bpm is the stability reading (the Orchestrator's registry already scores bpm from regularity, steadiness, latency
#     and missed beats, found 2026-10-05);
#   - a system's baseline for its deltas is its last emission as the supervisor recorded it, so a restarted system resumes from the ledger and
#     not from memory (the persistence law, 2026-11-14);
#   - a system reads its line through the supervisor's door (its route or the CLI), never the file (§5.10), and only when it starts; while
#     running it knows what it last sent.
# James, 2026-12-04, the same exchange, verbatim: "like the sigma and deltas. baseline deviation system to monitor performance. and anything
# else's from an established baseline, especially overtime. like the average or the center of the interaction points of oscillation"
# Where it lives: emerge/emerge/field/wave.eg (CF1 part c, thread T4), his of 2026-11-07, built in Emerge: each signal learns its own crests and
# troughs; its baseline is where the two poles meet, mid = (crest + trough) / 2 (his "the baseline is the sum of both peaks"), its swing the
# amplitude; sigma is how far a value departs from mid in swings; delta is how far it goes past its own band, the gap. The pulse's metrics are
# measured by it, not by a new instrument: the supervisor's tiny ledger keeps, per system and metric, the mid and the swing (the baseline over
# time), and each beat's sigma and delta against them; bpm is the stability read the same way. Recorded, not built.

## ADDENDUM 2026-12-04 (later) — PR4 measured against what came before (his new rule), and what is left (his "continue to pr4. whats left?")
# James, 2026-12-04: "okay keep in mind changes will happen. i don't always want what was built. i have been learning as i go and have learned a
# lot. so new requests should be measured against the previous. im being specific and direct. continue to pr4. whats left?"
# Before → now (the newer wins; the older kept, §0.3):
#   - who hears the deviation: the diagnostic (2026-10-05) → the supervisor (2026-12-04 "yes the superviser"), which keeps a tiny ledger.
#   - how a beat travels: an HTTP POST every 10 s to COS (lib/pulse.js, PR6 slice a, built 0.60.504) → one packet, or the CLI (the pulse); a
#     method per system.
#   - what a beat carries: uptime and counts → the metrics each system's settings name (health, performance, network, stability).
#   - the baseline: a z-score of the gaps between beats against a rolling mean (2026-11-10, CIE7's observer) → wave.eg's (2026-11-07): the mid
#     of both peaks, the swing, sigma in swings, delta past the band, per metric, kept over time in the supervisor's ledger.
#   - where the code is: orchestrator/lib/pulse.js (JS) → Emerge (§17.13); lib/pulse.js changes only to replace its HTTP beat.
#   - unchanged: deviation raises the rate, bounded (10 s down to 2 s), and it slows as the deviation settles; misses need several in a row (PR3).
# Built today: systems beat every 10 s by HTTP to COS; the supervisor marks a system up at its first beat and says a missed one (PR6 a).
# Left, in order (each slice mapped here; the files named are where it lands):
#   a. one packet, natively: send and receive a single datagram in native Emerge, Windows and Linux (rt_win.eg, rt.eg, codegen.eg).
#   b. the supervisor's tiny ledger and its hearing: one line per system (who, where, last beat and what it carried, bpm, each metric's mid and
#      swing); each beat measured by wave.eg; a missed beat and a deviation each one ledger entry. Where it runs is his (asked 2026-12-04).
#   c. the sender: a system's pulse sends one packet of its configured metrics, the changes against its last emission (read from the
#      supervisor's ledger when it starts); lib/pulse.js for the JS systems, an Emerge pulse for Emerge programs; the CLI as the second method.
#   d. the rate: quickens on deviation to its bound and back as it settles; too many beats is itself a deviation, said.
#   e. proof: a stand-in system's metric pushed off its baseline quickens its beat and is recorded; settled, it slows; a flood is named; a
#      system deleted goes quiet and is gone by negative space with no code touched.

## ADDENDUM 2026-12-04 (0.60.699) — PR4 slice a built: one packet, natively
# James, 2026-12-04: "next phase". Slice a above, as mapped: a beat is one datagram (UDP) to this machine, sent and heard in native Emerge.
#   packet_listen(port) → handle | null · packet_send(port, text) → bytes sent (0 past 65507 bytes: one packet, never split) · packet_read(h, ms)
#   → text | null · packet_close(h). Windows: WS2_32 (rt_win.eg). Linux: the kernel (rt.eg): socket, bind, connect and write, poll, read, close.
# The names use his word "packet"; the verbs follow the net_ builtins; his to rename (§16.8).
# Proof: emerge/emerge/lang/native/tests/packet.eg 11/11 (a packet from another program heard; the sender ends at once; nothing kept open).
# Not proven: the Linux side runs (no Linux here); the interpreter has none (native only, no new JS).
# Next: slice b, the supervisor's tiny ledger and its hearing; where it runs is his (asked 2026-12-04).

## ADDENDUM 2026-12-04 (after 0.60.699) — his name for the hearing layer: pulse
# Asked: the layer kind that hears beats and keeps the tiny ledger, "heartbeat" or "pulse"? James, 2026-12-04, verbatim: "pulse. dude why are we
# on the superviser. service manager and servuce". Decided (his): the kind is pulse (emerge/kinds/pulse.eg when built). Settled already (his,
# COS map, 2026-12-04): the supervisor is the service manager, so slice b lands in the service manager as the pulse layer, not a separate thing.

## ADDENDUM 2026-12-04 (0.60.701) — PR4 slice b built: the pulse layer in the service; his RFR2, ring buffer and pattern question
# James, 2026-12-04: "just continue. we need the pipeline working." Built: emerge/kinds/pulse.eg (his name), a layer of the service's field.
#   - it hears one packet per beat (port; "name=<system> <metric>=<number> …", writable by hand); a system is known from its first beat
#     ("announced itself"), silence past expect_ms × misses is said once ("missed its beats", PR3) and its next beat says "back";
#   - each metric is measured by field/wave.eg against its own baseline, kept in a ring of its last values (window): past its band by at_swings
#     is said once ("past its band": x, sigma, delta, why), and again when it returns ("inside its band again");
#   - the tiny ledger (his): <name>.pulse beside the service's ledger, one line per system: name, last_at, bpm, each metric's mid and swing.
#   - no coupling: process and pulse do not know each other; the service steps both (process.begin/step; native Emerge passes no functions).
# Proof: emerge/kinds/tests/service.eg 14/14 twice (SV-11..SV-14). Not yet: COS sending its beat as a packet (its sender is lib/pulse.js,
# JavaScript: his word first), so cos.service.eg has no pulse box yet; slices c, d (the rate), e.
# James, the same message, verbatim: "like look at rfr2, and a ring buffer. the pattern engine and pattern storage. like these needs to stay
# agnostic. but would it help to add those the service?" Found: RFR2 is intelligence/rfr2 (observer, delta, sigma, clip, compress, context, time,
# causality, kernel, …; JavaScript); the pattern engine is Intelligence's pattern recognition (intelligence/index.js → bep_patterns table: its
# pattern storage); ring buffers exist only inside single files (copilot, cortex, COS), none shared. The coder's reading, his to confirm, by his
# "b" (2026-12-04: the shared math moved down into Emerge's primitives): each stays agnostic as an Emerge primitive the service uses and any
# system can — the ring is the first (pulse.eg's window keeps memory fixed however long it runs); a pattern primitive (a deviation that repeats,
# e.g. a restart storm at the same hour, kept as a pattern) is what AD11 (restarts by the field) needs; RFR2's sigma, delta and observer already
# have Emerge forms (wave.eg, lang/cie/observe.eg), its other parts moved down when a primitive needs them.
# James, 2026-12-04, naming them (correcting "RFR2 ... causal toolkit" above, which is what intelligence/rfr2/index.js calls itself), verbatim:
# "Rfr2 is relational field reader. Cfr is constraint field runtime." So: RFR2 reads the relational field; CFR runs the constraint field. Under
# his "b", the reader and the runtime are what move down into Emerge as primitives (field.eg is the constraint field's; wave.eg its measure).

## ADDENDUM 2026-12-04 (0.60.702) — PR4 slice c built: the senders (his "Yes you can change it. Or rebuilt it in emerge")
# lib/pulse.js sends each beat as one packet (name, lag, mem, up) when PULSE_PACKET_PORT is set; COS's manager beats as cos (packet only, its lag
# the event loop's: a freeze is lag past its band, or silence); cos.service.eg hears on 7798 and sets the port for all COS starts. Not rebuilt in
# Emerge: a sender outside a Node process would have to ask it (polling); Emerge programs send with packet_send. Proof: emerge/emerge/lang/native/
# tests/beat.eg 2/2. Live when he reinstalls COS (cos/app/service-host/Reinstall COS - double-click me.cmd).
# Proven on his machine, 2026-12-04 10:56 (his "i did run it", cos/data/service/reinstall-result.txt): a stop by Windows went through the
# unwind_sequence (unwinding → asked to stop → stopped when asked, 16 s, code 1 → down); COS installed again, hearing on 7798, and COS
# "announced itself" 0.4 s after it started. The tiny ledger at 10:59: name=cos bpm=5 lag.mid=762.6 lag.swing=755.8 mem.mid=177.1 — COS's event
# loop runs its 10 s beat about 0.76 s late on average (up to about 1.5 s), 3.8 s at boot: the first measure of its freezes from the inside,
# early (a few beats, boot included). Only cos beats so far: the systems COS starts on demand were not running.

## ADDENDUM 2026-12-04 (later) — his: negative space reasoning for what is missing, between systems, components and events (recorded, not built)
# James, 2026-12-04, verbatim: "okay what about using negative space reasoning to account for whats missing? tension or friction between systems,
# components and events?" His since 2026-09-29 ("What about using shadow and negative space reasoning?"; docs/2026-10-17-system-drawbridge-
# phasemap.spec). Where it already lives, in pieces: PR3 (a missed beat; now the pulse layer's "missed its beats", in Emerge); RFR2's liminal
# detectors (negative-space, relational-gaps: emergence/vendor/rfr2/liminal/, JavaScript), the gap field (lib/gap-field.js, absent.<step>.<kind>),
# diagnostic/lib/pulse-watch.js. The coder's reading, his to confirm, by his "b" (the shared reasoning moved down into Emerge, agnostic): one
# primitive, his name negative space: anything declares what it expects next (a beat, an answer to a request, the next event on a contract's road,
# a pipeline step's output); what does not come is a gap; how long it is overdue, in its own swings (wave.eg), is its tension; what resists when it
# does come (lag, refusals, retries) is the friction at that boundary — between systems (beats, contracts), components (hooks, roads) and events
# (cause to effect). The pipeline's edge cases are this: a step whose expected output never comes.

# ── ADDENDUM 2026-12-05 (0.60.729) — PR6, note: two pages that redrew themselves every frame ──
# James, 2026-12-05: "can you figure out why it is so slow? … the renderer? like plentry os system resources." Not polling, but the same kind
# of waste: Idearium's tab-bar ink re-fired its own class observer each frame, and the "cycle" accent (Idearium and COS themes) changed the
# theme colour each frame. Profiled on his PC through Clear Glass's DevTools port; the tab went from ~60% to ~17% of a core.
# Same day (0.60.730), his "Optimize clearglass completely for my pc. Cores. Threads. Gpu.": Chromium's report showed every GPU feature already
# on his GTX 1650; added zero-copy and GPU rasterization by name and Node's thread pool sized to the machine (8). CG_PERF=off reverts.
# Seen, his to decide: 448 saved sessions (1.7 GB), each loading its own copy of his extension.

## ADDENDUM 2026-12-09 — the pulse from the core: each compartment's heartbeat and pulse without a server running (his)
James, 2026-12-09, verbatim: "ollama needs to have all of its components migrated into the model server as features. / guardian shouldn't be needed anymore if we use cleardriver instead. and bookmark urls with injected scripts or using macros. / should this be faster? and also the heartbeat and pulse emission for the compartment"
Read (the coder's): with no system kept running (DB27, 0.60.834), a beat cannot come from a server's loop. Each compartment's pulse is emitted
by the core: every ask that crosses into it (a link in RAID's field, raid/core/field.eg) is a beat, with its metrics (how long the answer
took, admitted or refused); a compartment not asked is quiet, not gone. Its heartbeat says it can still answer: the core asks its own
program a health hook on its rhythm only when it has been quiet past its expected interval. The pulse kind (emerge/kinds/pulse.eg) measures
each against its own baseline, as before.
  PR7_the_core_emits_each_compartments_pulse:
    depends_on: [PR6_cos_listens_never_polls]
    files: [raid/core/field.eg, emerge/kinds/pulse.eg]
    does: the field emits a pulse packet per crossing for that compartment, and a heartbeat ask when it has been quiet too long; COS hears
      them (PR6), never polls.

## ADDENDUM 2026-12-09 (later) — PR7 refined: the events are the heartbeat (his)
James, 2026-12-09, verbatim: "maybe we use events a heartbeat? / and then make the ui using egx. so we don't need electron anymore. this is also a perfect demo. / cos and clearglass are big uis. i also want to be able to edit any ui in realtime, when double clicking or right clicking."
PR7 changes (newer wins, §8.8): no separate heartbeat ask. A compartment's events are its heartbeat: every event it emits, and every crossing
into it, is a beat. Its rhythm is learned from its own events (the pulse kind's baseline); a silence longer than its own baseline allows is
the thing said, never a probe sent. A compartment never asked and emitting nothing is quiet, and is not called down for it.

## ADDENDUM 2026-12-09 (later) — a new system announces itself to COS's UI (his)
James, 2026-12-09, verbatim: "i want systems to anounce themselves to the cos ui as a new system. maybe the use cos api route? / no json file. at all"
Found (the coder's): PR1's announcing went through the orchestrator's registry (createPulse), and the orchestrator was retired 2026-12-06, so
that road is gone. The two readings of "maybe the use cos api route?", side by side:
  (a) a system announces by its core file joining RAID's field (the "joined" link, raid/core/field.eg); COS supervises the field, sees a module
      it has not seen, and its UI shows it as a new system. COS's UI reads that through COS's own route, which is COS reading its own state.
  (b) a system calls a COS API route (POST /api/systems/announce) to say it is there.
The coder's pick is (a): his 2026-12-09 "stop using a server and start calling through each systems core" and "contracts when it isn't being
accessed" mean a system is not running to call anything; its core file joining is the announcement, and COS's route stays COS's own.
  PR8_a_new_system_announces_to_cos_ui:
    depends_on: [PR7_the_core_emits_each_compartments_pulse]
    files: [raid/core/field.eg, raid/core/make_cores.eg, cos/]
    does: a new system's core file joins RAID's field; the joined link is its announcement; COS hears it (PR6, never polls) and its UI lists a
      new system, with its word (hooks, data, units, calls), the first time it is seen; no file edited anywhere else.

## ADDENDUM 2026-12-09 (0.60.835) — PR8 slice a built: a system announces as a COS compartment in the core
James, 2026-12-09, verbatim: "Yes as a cos compartment in the core." (his pick of reading (a)). Built: raid/core/field.eg discover, announced,
seen; the first sight of a core file links compartment.<name> (supervisor cos) from its module; new until COS's UI has seen it.
raid/core/tests/announce.eg 3/3. Next slice: COS's own route reads announced() and its UI shows each new system, and marks it seen.
