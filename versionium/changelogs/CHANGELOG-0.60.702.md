# 0.60.702 — 2026-12-04 — COS and its systems beat into the service's pulse (PR4 slice c)
James, 2026-12-04, asked whether `lib/pulse.js` may send its beat as one packet: "Yes you can change it. Or rebuilt it in emerge". The same
day: "maybe uses a single packet of data like a stun and turn server in a way. like creates a beat and sends it to the superviser. that way we
don't need a watcher." · and, naming them: "Rfr2 is relational field reader. Cfr is constraint field runtime."

### Changed (JavaScript, on his word)
- `lib/pulse.js`: when PULSE_PACKET_PORT (or packetPort) is set, each beat is also one UDP packet to the service's pulse layer:
  `name=<systemId> lag=<ms> mem=<MB> up=<s>`, fire and forget.
  - lag is how late the beat itself went, so a frozen event loop shows in the beat.
  - `http: false` sends the packet only.
  - HTTP beats are unchanged when the setting is absent.
- `cos/manager/server.js`: COS's manager beats as `cos`, by packet only (COS is where the HTTP beats are received). It does this only when
  PULSE_PACKET_PORT is set. Three lines.
- Why not rebuilt in Emerge: these senders run inside Node processes, so an Emerge sender would have to sit outside them and ask, which is
  polling. Emerge programs already send with `packet_send` (0.60.699).

### Added
- `cos/app/service-host/cos.service.eg`: the pulse layer on port 7798 (expect 10 s, 3 misses). Its env sets PULSE_PACKET_PORT=7798, which
  every system COS starts inherits, so the service hears COS and each system from their first beat. The tiny ledger is
  `cos/data/service/COS.pulse`.
- `cos/app/service-host/Reinstall COS - double-click me.cmd`: his, as administrator.
  - It stops COS (which asks COS to shut down) and installs it again from cos.service.eg.
  - It starts COS and, after 45 s, writes the status and the pulse's tiny ledger to `cos/data/service/reinstall-result.txt`.
- `emerge/emerge/lang/native/tests/beat.eg`: proof with no new JavaScript. The existing COS heartbeat test runs with the setting on, and an
  Emerge program hears its createPulse beat.

### Verified
- beat.eg 2/2: test-cos-heartbeat 7/7 with packets on, and its beat heard as `name=hb-test lag=… mem=… up=…`.
- `emerge/kinds/tests/service.eg` 14/14.
- cos.service.eg opens and builds with the pulse box.

### Fixed (JavaScript, his "yes")
- `cos/manager/server.js` (line 802): when COS was quit from its own UI under the service, it ran `sc stop NexusCOS`. That is the old service's
  name, so the quit would not have stopped the COS service: COS would end after 20 s and the service would start it again. It now stops
  `COS`, and its answer says so.

### Still naming NexusCOS (not changed)
- `cos/app/service.js` (NAME = 'NexusCOS', the COS app's service switch through cos-svc or NSSM), and comments in controller.js,
  desktop/main.js, desktop-systems.js, git-trust.js and version.js. The app's switch is its own change (CA9 c's files), for his word.

### Recorded
- His names: RFR2 is the relational field reader; CFR is the constraint field runtime. Written in the PR4 map, correcting the coder's "causal
  toolkit".

### Open Loops
1. His: double-click "Reinstall COS - double-click me.cmd", then paste reinstall-result.txt.
2. His word: the quit's service name (sc stop NexusCOS → COS).
3. Slice d (the rate raised by deviation), e (the proof); Windows out of the kinds; the resource manager; PR5; CP6; boot_sequence.
4. Versionium is down: 0.60.699 to 0.60.702 are not recorded in it.
