# 0.60.701 — 2026-12-04 — the pulse layer in the service (PR4 slice b)
James, 2026-12-04: "just continue. we need the pipeline working." Asked whether the layer is called heartbeat or pulse: "pulse." On what it
hears: "the superviser could have a tiny ledger with the smallest amount of info for each system. like bpm could be the stability. then the system
can use that ledger to know the last emission." · "like the sigma and deltas. baseline deviation system to monitor performance." · "i don;t want
coupling. espcially since this isn;t going to stay windows".

### Added (Emerge)
- `emerge/kinds/pulse.eg`, his name: a layer of the service's field.
  - It hears one packet per beat: `name=<system> <metric>=<number> …`, which can be written by hand.
  - A system is known from its first beat ("announced itself").
  - Silence past expect_ms × misses is said once ("missed its beats", PR3), and the next beat says "back".
  - Each metric is measured by `field/wave.eg` against its own baseline. The baseline is kept in a ring of the metric's last values (window), so
    memory stays fixed however long the service runs.
  - A metric past its band by at_swings is said once ("past its band", with x, sigma, delta and why), and said again when it returns ("inside
    its band again").
  - The tiny ledger is `<name>.pulse` beside the service's ledger: one line per system with its name, last beat, bpm, and each metric's middle and
    swing.
- `emerge/kinds/process.eg`: begin and step beside run. The service steps the process and the pulse together, and neither knows the other.
  Native Emerge passes no functions, so the service, which already knows its layers, composes them. This is checked: a closure is refused
  natively.
- `emerge/kinds/service.eg`: `keep()` runs the process alone, or the process and the pulse together when the service has a pulse box.

### Verified
- `emerge/kinds/tests/service.eg`: 14 passed, 0 failed, twice. New:
  - SV-11: known from its first beat.
  - SV-12: a cpu spike to 60 is said once, with its sigma and delta, and its return is said.
  - SV-13: silence is said once, and the return is said.
  - SV-14: one tiny-ledger line with its bpm and the cpu baseline; a word in the packet is not counted as a metric.
- The service test now builds a changed kind's handler before its timed run (the cause of 0.60.700's failed run).
- packet 11/11, test-native-windows-proc 5/5, test-emerge-adaptive 40/40.
- COS's own service ledger shows no restart since his switch.

### Not yet (said)
- COS does not send its beat as a packet yet. Its sender is `lib/pulse.js`, which is JavaScript: his word first. So `cos.service.eg` has no
  pulse box yet.
- The installed COS service still runs the 0.60.700 handler until it is installed again.
- Slices c (the senders), d (the rate) and e (the proof).

### Recorded
- His question on RFR2, the ring buffer, and the pattern engine and pattern storage ("these needs to stay agnostic. but would it help to add
  those the service?"). The reading is in the PR4 map: each becomes an Emerge primitive the service and any system can use. The ring is the
  first. A pattern primitive is what AD11 (restarts by the field) needs.

### Open Loops
1. His word: COS's sender (`lib/pulse.js`) sending one packet.
2. Windows out of the kinds (taskkill, sc), and a job object.
3. The resource manager, the diagnostic hooked in (PR5), the load balancer (CP6), boot_sequence.
4. Versionium is down: 0.60.699 to 0.60.701 are not recorded in it.
