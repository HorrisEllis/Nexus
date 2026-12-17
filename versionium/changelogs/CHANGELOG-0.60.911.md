# CHANGELOG 0.60.911 — a decimal written as text no longer lands in another value

James Brooks, 2026-12-13: "like halfway through a video file could change shape into something else both backend and front end." · "use that test to see if it is accurate or not."

Fixed in the Emerge repository and here, each compiler rebuilt from its own source (the two copies differ: the Emerge repository is ahead, its write_file writes CRF-CIE-EG).

- The fault: rt.eg's rt_shortest made the 32 bytes it writes a decimal's digits in the first time a decimal was written as text. Inside a region (a frame, a request), that space was freed at the region's end, and every decimal after was still written there, over whatever value stood there next. A window that showed decimals died within seconds, each time with a different message.
- The fix: rt_init makes that space, below every region. No other runtime space is made that way (searched in rt.eg and rt_win.eg).
- Proof: tests/region.eg R-07 fails on the compiler before and passes after. The crashing program: 4 of 4 runs failed, then 0 of 4; his file then ran live 20 and 25 seconds, several times, at 92 to 97 MB. Fixed point 9a57982c (Nexus), 988ea0f5 (Emerge). Emerge's lang tests: 18 of 21 pass after, 17 of 21 before; the three others need a folder or arguments and fail the same on both.
- In EmergentGraphics the same day: a running file becomes another kind (egx/core/become.eg, hooks act and clock, scenes/world.eg). docs/FRAMEWORK-THREADS.md T30 holds its estimate and the real count.
- Not done: programs built by an earlier compiler still carry the fault until they are built again (Emergence, the COS UI).
