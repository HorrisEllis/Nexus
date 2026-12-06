# docs/2026-11-05-bookmark-macros-phasemap.spec — a bookmark that runs a macro when it opens. Owner: clear-glass. The ask is James's; the shape
# is the coder's, decided by his axioms (cited). BM1 built 0.60.403.

origin: "James, 2026-11-05: \"bookmarks with ability to bind macros.\""

found: >-
  (read 2026-11-05) Bookmarks (clear-glass/src/bookmarks/store.js, JAA rows cg_bookmarks) carry url, title, tags, an account and a page state
  (linkState, 0.39.265); they open from the bookmarks bar (renderer/browser.js openBookmark) and the Library (renderer/library/sections/
  bookmarks.js openIn). Macros (lib/agent-tools/tools/clear-glass/macro.js) are listed and run as a person (bridge macros:list, macros:run →
  runMacroAsPerson, with its toast, MB4). Nothing joined the two.

phases:
  BM1_a_bookmark_runs_its_macro:
    status: "BUILT 0.60.403 — test-cg-bookmark-macros"
    depends_on: []
    files: [clear-glass/src/bookmarks/store.js, clear-glass/src/ipc/bridge.js, clear-glass/src/preload/index.js, clear-glass/renderer/browser.js, clear-glass/renderer/library/sections/bookmarks.js, tests/modules/test-cg-bookmark-macros.test.js, tests/modules/run-all.js]
    does: >-
      A bookmark can be bound to one of his macros (store bindMacro({ id, macro }); null unbinds; the name must be a macro that exists). In the
      Library each bookmark has "Macro on open" (none or a macro). Opened from the bar, the page loads first (the webview's stop-loading, at
      most 30 s), then the macro runs as his act through macros:run, with its own toast; from the Library, after the page opens in its window.
      The bar marks a bound bookmark ⚡. A macro that is gone or fails is said, never silent; the page stays open either way.
    proof: "a bound bookmark keeps its macro and unbinds; an unknown macro is refused; the bar runs it after the page loads; the Library offers the choice and runs it on open"
  BM2_a_job_comes_to_a_bookmark:
    status: "PARTIAL 0.60.745 — the decision (cleardriver.eg, CD-01..06, the profile's jar), the door (door.js; POST /cli/cleardriver/plan, /allow); the run to build"
    origin: >-
      James, 2026-12-06: "I want to have a plugin for accepting jobs that route to websites dom elements using element engine to pick elements. Map
      them to per site settings. Cleardriver." · "I want it agnostic." · "like we only load a bookmark by url and the system knows what to do with
      the request." · "yes. simple. elegant. per account. so we can do fallback routing from bookmarks alone." · "ClearDriver first"
    depends_on: [BM1_a_bookmark_runs_its_macro, JA3_the_picker_on_a_miss]
    spec: clear-glass/spec/cleardriver.spec
    blocks: [MOD-CLEARDRIVER, MOD-CLEARDRIVER-BUILT, MOD-CLEARDRIVER-DOOR]
    files: [clear-glass/src/driver/cleardriver.eg, clear-glass/src/driver/test/cleardriver.test.eg, clear-glass/src/driver/built/cleardriver.js, clear-glass/src/driver/door.js, clear-glass/src/ipc/bridge.js, clear-glass/spec/cleardriver.spec]
    blocks_added_0_60_745: "MOD-CLEARDRIVER-DOOR. His 2026-12-06: \"Make sure it's updated to use the newest source of truth for the cookies.\" · \"Yes.\""
    found: >-
      (read 2026-12-06) Nothing new where it exists: bookmarks carry a uuid, url and account and bind a macro (BM1); the picker learns a page's
      element per site into its settings, autofill.field.<element> = <name> (JA3, matcher.js learnKey); the pick is a macro too (JA5); Guardian's
      chat providers are the same idea for three keys (resp, input, send; providers/selector-assign.js). Missing: a job carrying any values to a
      bookmark; a per-site switch; holding before submit.
    does: >-
      A job names a bookmark (uuid, or its url per account with the no-account bookmark as fallback) and carries values under any names. The plan
      sends each value to the element picked for that name on the bookmark's site; a name never picked is a gap for the picker. A site runs only
      once its settings hold cleardriver.allowed = true. The plan fills and stops: the submit is his.
    next: >-
      The door (Clear Glass's JavaScript, his call): a route and a command row taking a job from RAID, opening the bookmark, filling through
      autofill's fill path, the picker on each gap, the toast saying it is held for his submit; and the picker's list of names opened (learn-pick.js
      FIELD_TYPE_SET) so any name can be learned. First proof: one bookmark on one site he switched on.
    proof: "eg test clear-glass/src/driver/test/cleardriver.test.eg: 5 passed"

  MT6_the_toast_hears_the_macro:
    status: "BUILT 0.60.404 — test-macro-toast-glass MT-06/07, test-cg-bookmark-macros BK-05"
    origin: "James, 2026-11-05: \"so it should work end to end. did you add the toast for the macros??\""
    depends_on: [BM1_a_bookmark_runs_its_macro]
    files: [clear-glass/renderer/macro-toast.js, clear-glass/renderer/browser.js, tests/modules/test-macro-toast-glass.test.js, tests/modules/test-cg-bookmark-macros.test.js]
    does: >-
      Found when he asked: the toast (MT1) and the bridge's per-step progress (MB4) existed, but nothing in the window listened, so no toast
      showed while a macro played. The window now hears macros:progress and the toast draws it: step N of M and its label; Pause, Resume, Step
      (skip) and Stop to the running macro; done, or where it stopped and why.
    proof: "MT-06/07 in Clear Glass; BK-05 the subscription"
