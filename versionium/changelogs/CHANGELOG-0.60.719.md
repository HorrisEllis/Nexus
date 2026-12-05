# 0.60.719 — the tunnel is a switch that stays on

James Brooks, 2026-12-05: "when i enable the cloudflare tunnel, needs to be peristent, so make it toggle".

## What changed
- `cos/manager/tunnel.js`: a person's start keeps `outbound.tunnel.on = true` in COS's network settings on disk; a person's stop keeps it
  false; `resume()` starts it again when it was left on (by rule:tunnel-kept-on), or says why not.
- `cos/manager/server.js`: COS calls `resume()` five seconds after it starts, as a duty in the ledger.
- `cos/manager/network-settings.js`: the setting `outbound.tunnel.on`.
- `cos/ui/network/page.js`, `page.css`: Start and Stop are one switch, "Tunnel on / Tunnel off", with a line saying it is kept on.
- `tests/modules/test-cos-tunnel.test.js`: CF-14; CF-11 goes through the switch. `cos/spec/network.spec` ADDENDUM.

## Checked
- 14 passed, 0 failed (with a fake cloudflared; the page through a browser).

## How he uses it
COS → Network → the Tunnel switch. On stays on: after COS restarts, the tunnel comes back by itself. A quick tunnel gets a new address
each time; a token and hostname keep one address.

## The coder's part
The setting, the resume and the switch are the coder's; the request is his.
