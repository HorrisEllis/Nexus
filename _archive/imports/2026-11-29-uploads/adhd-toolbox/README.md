# ADHD Toolbox

Nine separate pages that share one stylesheet, one icon set and one event bus. The Open Loops kernel (`kernel/`, v0.3) serves the pages and feeds them messages and appointments from the listener.

```
cd kernel
npm start
# → open http://127.0.0.1:7820/app/
```

Open the pages through the kernel (or any https host), not by double-clicking them. Bluetooth, mic, camera and audio-output switching only work in a secure context, and `127.0.0.1` counts as one. Opened straight from disk, everything else still works.

## Layout

```
index.html  dump.html  piggyback.html  rituals.html  prime.html
gaps.html   inbox.html devices.html    settings.html
css/toolbox.css          one stylesheet for every page
js/icons.js              line-icon sprite (stroke, currentColor) — TB.icon('name')
js/core.js               store · event bus · shell · kernel client · alerts · audio routing
js/pages/<page>.js       one script per page; pages never call each other
kernel/                  Open Loops kernel v0.3 (serves /app/, listener intake)
legacy-single-page.html  the earlier all-in-one version, kept for reference
```

## Event bus

Every page talks through `BroadcastChannel('adhd-toolbox')`, so pages open in separate tabs stay in sync live. State changes go through `TB.update(fn, topic, payload)`. That call reloads the latest saved state (another tab may have written to it), applies the change, saves, then emits the topic. Each page re-renders when it hears a topic it watches. **Settings → Event bus** shows the traffic live. If "Mirror the event bus to the kernel" is on, every event is also POSTed as `toolbox_event` and appears on the kernel bus as `toolbox.<topic>`.

| Topic | Emitted by | Heard by |
|---|---|---|
| `dump.added` `dump.toggled` `dump.rebucketed` `dump.deleted` | Now, Brain dump | Now (spark), badges everywhere |
| `cue.selected` `cue.taken` | Now | Piggyback (counts) |
| `piggy.added` `piggy.deleted` | Piggyback | Now (cue grid) |
| `ritual.started` `ritual.step` `ritual.completed` `ritual.stopped` | Rituals | Now (counts) |
| `prime.completed` `prime.started` `spark.mode` `fuel.*` | Prime | Now (spark) |
| `gaps.set.*` `gaps.member.*` `gaps.set.closed` | Gaps, Brain dump | Now (pattern sparks) |
| `appt.added` `appt.alert` `appt.dismissed` `appt.snoozed` | Inbox, core | **every page** shows and dismisses the alert together |
| `msg.added` `msg.replied` `msg.later` `msg.open` | Inbox, Brain dump | badges everywhere |
| `kernel.status` `kernel.pulled` | core (leader tab) | header status dot, Inbox, Now |
| `devices.output` | Devices | **every page** switches its audio to that output |
| `body.hr` `body.nudge` | Devices (BLE heart rate) | Now pre-selects *Restless*; other pages show one toast |
| `sms.compose` `devices.*` `page.opened` `state.*` | various | Settings bus monitor |

Only one tab polls the kernel (a leader chosen through a localStorage heartbeat). Every tab checks for due appointments, but `update()` marks an alert as fired before emitting it, so each alert fires exactly once.

## Bluetooth, audio, SMS and video: what's real

| Feature | How | Limits |
|---|---|---|
| **Bluetooth audio out** | Pair headphones in the OS → **Devices → Audio output**. Chimes, alerts, ritual timers and focus sound all go there via `setSinkId`, in every open tab. | Chrome/Edge (and Firefox 116+). Safari can't switch outputs, so it uses the OS default. |
| **Bluetooth mic** | Devices → Microphone, with a live level meter. | Same as above. |
| **Bluetooth LE heart rate** | Web Bluetooth, standard Heart Rate service (`0x180D`). Optional nudge: pulse above baseline + Δ for 60s → *Restless* links offered once, at most every 30 min, nothing recorded. | Chrome/Edge on desktop or Android only, in a secure context. No iOS. |
| **SMS out** | Opens `sms:` pre-filled. On Windows, Phone Link sends it through your paired phone (over Bluetooth). Piggyback links can carry a number and message, and SMS threads in Inbox get **Reply by SMS**. | The browser hands off to the messaging app; it can't send silently. |
| **SMS in** | POST `sms_received` to the kernel from whatever can see your texts (Tasker / KDE Connect / Phone Link automation). | Browsers can't read SMS over Bluetooth. Incoming texts have to come through the listener. |
| **Video / body double** | Camera self-view in the page, plus your Bluetooth headset for audio, plus one click to open a call room (Jitsi by default; any URL works). | Bluetooth can't carry video. This is camera + BT audio, not video over BT. |

## Listener events (POST `/event`, header `X-Auth-Token`)

```json
{ "type": "dm_received", "src": "discord", "content": "…", "meta": { "from": "Jonathan", "url": "https://…" } }
{ "type": "sms_received", "from": "Mum", "number": "+447700900123", "content": "are you coming sunday?" }
{ "type": "appointment_detected", "title": "Dentist", "when": 1761670800000, "location": "High St", "reminder_lead_minutes": 30 }
```

## Kernel changes
- **v0.2:** CORS, loops keep `source`/`meta`, `appointment_detected`, `GET /health`, `GET /events`.
- **v0.3:** serves the toolbox at `/app/` (static files only; no `kernel/`, dotfiles or path traversal), `sms_received`, `toolbox_event`.
- All 10 original tests pass. `npm test` writes to `kernel/data/`, so clear it afterwards.

## Known limits
- **Port clash.** Guardian (from `adhd-learning-engine1.html`) also uses port 7820. Run one or the other, or change `PORT`.
- **ADHD OS bridge.** The v0.4 bridge uses its own `adhd-kernel` channel, which only reaches pages on the same origin. To feed this toolbox, a listener has to POST to `/event`.
- **Background audio.** Alerts and focus sound need a toolbox tab open; a pinned tab works.
