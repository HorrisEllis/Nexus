# 0.60.673: native Emerge frees memory, a region per gate

James Brooks, 2026-12-02, on how native Emerge should reclaim memory: "Regions per gate". · On EmergentGraphics (his): "lets get it built" · "I
want the core built with just whats needed for nexus. all emerge first."

**Added**
- `emerge/emerge/lang/native/rt.eg`: `region_begin()` gives the allocator's mark; `region_end(mark, kept)` copies what the pass hands on above
  the pass (lists, maps and functions forwarded so sharing is kept), drops the allocator back to the mark, copies it down, and zeroes what was
  freed. `codegen.eg` and `runtime.js`: the two builtins (interpreted they are a no-op: regions change memory, never meaning).
- `rt_win.eg`: the surface ticks ("tick" from `surface_next()`, four times a second, USER32 SetTimer), so a program notices what changed outside it.
- `tests/modules/test-native-regions.test.js` 5/5: a map kept over 5,000 back-to-back passes; junk freed, a clone kept, one list shared twice
  stays shared; the heap stands at the same byte after pass 100 and pass 2999; interpreted and native agree.

**Fixed (failures kept, first-priority data)**
- The first regions crashed (exit 139) on the third back-to-back pass keeping a map. The runtime never zeroes a new allocation, because a bump
  allocator only ever got fresh zeroed pages, and a map's empty index is that zero. Reused memory broke the rule. Freed memory is now zeroed.
- A mark taken per pass still leaked: the last pass's kept copy lay below the next mark. The mark is the gate's, taken once (his wording, taken
  literally). Written into rt.eg's own notes.

**Measured**
- EmergentGraphics' live window (`apps/lg1.eg`, its repository's LEDGER L-044, L-045): 180 redraws over 3 minutes, heap mark unchanged on all 31
  readings, working set 209.1 MB throughout. Before: +0.65 MB/s.
- `emerge.exe` rebuilt and installed: stage 2 and stage 3 byte-identical (sha256 49e5d330…); EmergentGraphics core 93/93 with it; native
  process tests 4/4. The Linux `bin/emerge` is not rebuilt (built on Linux).

**Open**
- Threads (CIE E5) will need a region per thread.
- Module state set inside a pass must be rebuilt before it is read or handed on; nothing checks that yet.
