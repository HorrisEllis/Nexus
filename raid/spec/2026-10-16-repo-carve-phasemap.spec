# raid/spec/2026-10-16-repo-carve-phasemap.spec
# Branch a part of Nexus into its own Idearium repo: the files named, everything they require, and a record of where it came from.
# MAPPED 2026-10-16, before building (docs/CLAUDE.md rule 1). Registered in docs/SPEC-REGISTRY.spec.
# Touches: docs/2026-10-13-projects-raid-and-gates-phasemap.spec (RF0 architecture read, RF1 migration as phases, RF2 applied one
# phase at a time; VM0 versionium per repo), docs/2026-10-15-cos-app-phasemap.spec (COS as the test env), docs/rfr2.spec.

origin:
  date: 2026-10-16
  james: '"look at rfr2. versionium. event ledgers. causal graph. cos test env. its a product?" · then: "can you branch it into a idearium repo?"'
  context: >-
    He asked whether those pieces together are a product. The coder's answer (a reading, his to confirm): yes, narrower than
    Nexus. An undo button and flight recorder for AI coding agents: every change an agent makes is tested in a throwaway
    environment (COS testenv), kept as a version you can compare and put back (Versionium), recorded with what caused it
    (event ledgers, the causal graph), and replayable (RFR2). The coder recommended building RF2 as its demo. He then asked
    for it to be branched into an Idearium repo.
  decided: >-
    His: branch it into an Idearium repo. The coder's reading (to confirm): a NEW repo in his Idearium holding those
    systems' files and everything they require, with Nexus as its parent (fork lineage), so the product can be worked on
    as its own project while Nexus stays whole. Nothing moves out of Nexus and nothing is deleted (§0.3). The working name
    "flight-recorder" is the coder's, not his; he names it.
  why_a_tool_not_a_copy: >-
    One copy made by hand would be stale the next release and say nothing about why each file came along. A carve is
    repeatable (run it again at any Nexus version), reports what every file was pulled in by, and works for any other part
    of Nexus he wants to branch out later (§8.6: the tree scanner already resolves requires; Idearium's repo.ingest already
    takes files and a parent).

found:
  # read in code, 2026-10-16
  closure_measured: >-
    Seeds versionium/, intelligence/rfr2/, cos/testenv/, cos/compartment/, lib/code-edit.js, lib/repo-history.js,
    lib/repo-inject.js → 207 files, 43,293 lines, across 15 Nexus systems (lib 55, cos 66, intelligence 23, versionium 21,
    loom 13, warp 11, emerge 5, guardian 4, ...). npm: js-yaml, vectra, express and a few CLI parsers. 3 requires that resolve
    to nothing (intelligence/rfr2/compress → ./src/kernel, ./src/adapter; emerge/compiler → a computed path).
  meaning: >-
    The product does not stand alone yet: loom, warp, guardian and emerge come along through requires. That tangle is what
    RF0 (architecture read) is for; the carve report is its first real input.
  substrate:
    requires: "lib/phase-map-auto.js envFromTree: requiresOf / consumersOf over the tree (the work funnel uses it)"
    repo_create: "idearium/api repo.ingest → RepoLayer.ingest({ name, files: [{path, content}], parent, source }): parent records fork lineage"
    notes: "lib/repo-notes.js add({ repoUuid, body, kind }) — kinds include quote and decision"
    nexus_parent: "the repo whose nexusSelf.role is 'parent' (lib/nexus-self) is Nexus in Idearium"

decisions:
  question_a_repo_to_track_it_all:
    date: 2026-10-17
    james: '"In clearglass I was thinking of using a repo to keep track of it all. What do you think?"'
    reading: >-
      The coder's reading (to confirm): an Idearium repo, opened in Clear Glass, as the flight recorder's home for
      tracking — its phases, notes, decisions and each release's branched copy as a version — while the code stays built in
      Nexus (his 2026-10-17 decision). The coder's view: yes, and it can be the first real user of the product (the repo's
      own changes recorded, tested and undoable); the one rule is that code is edited in Nexus, not in that repo, or the two
      fork. Not decided.
  decision_where_the_product_is_built:
    date: 2026-10-17
    james: '"Okay so where is the product being made? Or are we building the capability first, then branching?" · then: "I agree, with the recommendation"'
    context: >-
      FR1 and FR2 had been built into Nexus itself on the coder's working assumption, never put to him. Checking it, the
      coder found its own earlier claim wrong: the branched copy did not carry lib/change-record.js (FR1) or lib/run-state.js,
      and the optional cut dropped lib/test-map.js (FR2 would find no tests) — the preset was a hand-written seed list that
      went stale. Options on the table: (A) keep building in Nexus, branch each release; (B) build in the branched repo
      (standalone sooner, but it forks at once and every fix is made twice); the coder's recommendation (A with a boundary):
      keep building in Nexus, but make the product's edge real — products/flight-recorder/ with a manifest, its own entry
      point (FR4) and README; the carve reads the manifest; a product file declares itself in its header; a check fails when
      something the product needs is missing from the copy.
    chosen: "A with a boundary (the coder's recommendation), his: \"I agree, with the recommendation\""
    changed: "PB1 below; lib/repo-carve.js presets come from products/*/product.json; product files tagged in their headers"

phases:
  CV1_carve_backend_route_command_ui:
    status: "BUILT 0.60.112 — test-repo-carve 8/8; preset flight_recorder 217 files (63 named, 154 pulled in), 15 systems, carved in 0.8 s"
    found_while_building: "envFromTree counts requires in comments (44 files nothing loads); the carve reads requires with comments left out (CV-01)"
    layer: library
    systems: [idearium, core]
    component: lib.repo-carve
    files: [lib/repo-carve.js, idearium/api/index.js, idearium/cli/route-commands.js, idearium/ui/js/projects.js, tests/modules/test-repo-carve.test.js]
    does: >-
      lib/repo-carve.js: plan({ root, seeds }) walks the seeds (files or folders), follows requires through envFromTree to
      a closed set, and returns each file with what pulled it in, the npm packages used (with the versions Nexus pins), the
      requires that resolve to nothing, counts by system, and lines. build() adds three files: package.json (the npm deps),
      CARVED.json (seeds, Nexus version and commit, every file's pulled-by edge, the missing requires) and README.md (his
      words, where it came from, how to carve it again). PRESETS.flight_recorder is the seed list above.
      POST /api/repos/carve { name, seeds | preset, dryRun }: dryRun returns the plan; otherwise repo.ingest with source
      'carve' and parent = the Nexus repo when one exists, and a quote note of his words on the new repo. Seeds are paths
      inside Nexus only (no other folder is read). Command repo.carve. UI: "Branch from Nexus" in My projects: preset or
      paths, Preview (the counts and what came along), Create.
    proof: "test-repo-carve: a fixture tree's closure (pulled-by, npm, missing), the real preset's plan, a repo created through the real router with its parent and note, the command row, the UI"
  CV2_untangle_with_rf0:
    status: "PARTLY BUILT 0.60.113 — CV2a and CV2b built; CV2c (the edits) open"
    depends_on: [CV1_carve_backend_route_command_ui]
    james: '"expand it."'
    reading: >-
      The coder's reading of "expand it" (to confirm): make the branched product real, not just copied. First the step that
      tells how far it is from standing alone, then the product's own phases (FR1-FR5 below), mapped.
    does: >-
      CV2a — every link says how it loads: load (top of file: cannot load without it), lazy (inside a function: only when it
      runs), optional (inside a try: the code already runs without it), asset (data read beside the file with
      path.join(__dirname, ...), never cut; state under data/ is never carried). The tangle: each link from a named file to one
      outside, ranked by how many files come in only through it. cut: ['optional'] leaves those links out and lists them;
      'lazy' can be cut too, said as a risk (a function that uses it would throw). The flight_recorder preset carries
      cut: ['optional'].
      CV2b — verify: the carve written to an empty folder (Nexus's node_modules linked, nothing else of Nexus reachable), one
      child process loads every named file and says which threw and why; servers and CLIs are skipped by name. Creating a repo
      always runs it and records it in CARVED.json, the README and the decision note. Loading is not running: it proves the
      requires are all there, not that the code works.
      CV2c (open) — the edits in the carved repo itself, as RF1/RF2 phases: the lazy guardian link (lib/repo-inject.js →
      guardian/lib/code-artifact.js) and the other load links outside the product, each one a version, tested in a COS testenv.
    measured_2026_10_16: >-
      flight_recorder over Nexus 0.60.112: keep every link 326 files / 51,266 lines / 15 systems; optional cut 168 / 27,044 / 8;
      optional+lazy 135 / 20,438 / 5. Every cut loads alone: 57/57 named files (versionium/server.js skipped). Two links had
      carried 81 of the first 154 pulled-in files: lib/repo-inject.js → guardian/lib/code-artifact.js (54, lazy, written
      `function _ca() { return require(...) }` on one line) and lib/diagnostic-causal.js → lib/gap-field.js (27, optional).
    found_while_building:
      - "the one-line lazy require read as load at first (any line at column 0); a require after an unclosed { on its own line is lazy"
      - "intelligence/lib/domain-nodes.js → lib/node-schemas.js reads lib/node-schemas/ from disk: the first carve did not load alone until assets were carried"
      - "a relative root made verify's node_modules link point at itself: roots are resolved first"
    proof: "test-repo-carve CV-09..12 (kinds, tangle, cut, verify pass and fail, the preset through the route); the preset loads alone in every cut"

  # The flight recorder as a product: the coder's reading of "its a product?", mapped, nothing built. Each phase reuses what
  # already exists; none is a second system beside it (§8.6).
  PB1_the_product_boundary:
    status: "BUILT 0.60.116 — test-repo-carve 14/14 (CV-13, CV-14); the flight recorder 173 files / 9 systems, nothing missing, 61/61 load alone"
    depends_on: [CV2_untangle_with_rf0]
    does: >-
      products/flight-recorder/product.json (name, his words, the coder's reading, seeds, cut, the files it must carry) and
      README.md; lib/repo-carve.js reads presets from products/*/product.json (the hard-coded list moves there, kept whole);
      a file that is part of a product says so in its header (`Product: flight-recorder`) and the carve adds every tagged
      file as a seed, so a new piece cannot be forgotten; plan() reports any `must` file missing from the copy, the route
      refuses to make a repo that lacks one, and a test holds the preset to it.
    proof: "the flight recorder's carve carries change-record, run-state, test-map and proposal-evidence; untagging or cutting one fails the check"
  FR1_one_record_per_change:
    status: "BUILT 0.60.114 — test-change-record 6/6 (CR-06 the panel in Clear Glass)"
    found_while_building:
      - "a task's runId is the PHASE run (repo-activity runOf: phrun-…), not run-state's; a session's run-state id is <repo>__<session>, so the record finds the run by the task's session"
      - "'repo.changes' was already a command (the agent's proposals, --prove); a second row with the key was silently shadowed: this one is `repo record`, and CR-05 checks command keys are unique"
      - "test-proposal-evidence PE-10 fails on main too: the export-loss screen (0.60.105) refuses its fixture before the evidence check it tests; not this phase's, said"
    built_as: "lib/change-record.js; lib/repo-inject.js propose() keeps .task; GET /api/repos/:uuid/changes(/:id); `repo record`; the Code tab's changes panel"
    depends_on: [CV2_untangle_with_rf0]
    james: '"next" (2026-10-16, after FR1 was named as the coder''s pick)'
    found:
      # read in code, 2026-10-16
      the_change: "an .inject node (lib/repo-inject.js) IS one change by one agent: path, op, content, before (at apply), baseSha, status proposed → staged → applied → reverted | rejected, history, evidence (lib/proposal-evidence.js: linked tests run, regressions), approvedBy, hatName"
      where_it_landed: "applying or reverting an inject calls RV.commitNow(repo, { kind, inject: uuid, by, path, run }) (lib/repo-versions.js): the commit's labels name the inject; the activity log gets a version.commit row (ref = commitId, detail.labels)"
      timeline: "lib/activity-log/compartment.js rows kind inject.<status> with ref = the inject's uuid"
      who_and_why: "lib/repo-activity.js current() — the task an agent dispatch runs in (id, hat, provider, model, session, runId, title) — is known while the agent writes, but propose() never kept it; lib/run-state.js runs carry goal, attempt, brick, filesChanged, startedAt/updatedAt"
      causal: "versionium/lib/causality.js causalChain(commit uuid) over versionium_commits + event_log"
    does: >-
      lib/change-record.js record(inject, { activity, runs, base }) → one record: what (path, op, lines added/removed by
      versionium's own text-diff), who (the hat, the provider, who approved), why (the task and the run: goal, attempt, brick
      — by the task the inject now records, or matched by path and time for injects written before, said as matched), checked
      (the evidence: tests run, regressions), where it landed (the version commits that name it), the timeline (its activity
      rows and commits, oldest first), undo (possible or not, and why), and holes (each missing link named, never filled).
      repo-inject propose() records the task it was written in (forward fix). GET /api/repos/:uuid/changes and
      /changes/:id, `repo changes [id]`, the Code tab's "changes" panel.
    proof: "a fixture inject proposed inside a task, applied, committed: its record joins all of it; an old inject without a task is matched by path and time and says so; a missing commit is a hole, named"
  FR2_tested_before_it_lands:
    status: "BUILT 0.60.115 — test-tested-before-lands 5/5"
    james: '"merge. then next phase." (2026-10-17)'
    found: >-
      Most of it existed: lib/proposal-evidence.js runs a change's linked tests twice in a shadow copy (before, after) and
      apply() refuses a regression. Two real gaps: (1) every change was tested in NEXUS's tree (gather's default root), so a
      repo's src/x.js found no test and a carved repo's lib/zip.js ran Nexus's own tests on Nexus's own file; (2) a staged
      change's evidence was thrown away (attachEvidence kept it only while 'proposed', and code-edit stages at once), so
      promote applied a staged batch untested — and each file was only ever tested alone.
    built_as: >-
      repo-inject setEvidenceRoot (Idearium: the repo's folder; a Nexus change keeps Nexus's tree; no folder → not tested,
      said); staged changes keep their evidence; proposal-evidence shadow() with several overlays and gatherBatch() (the
      union of every file's linked tests, once on the tree as it is, once with the whole batch in place); code-edit
      promoteTested() refuses a regressing batch (nothing applied) and notes the batch on each change; POST code/promote uses
      it (409 + batch); the record and the changes panel say where it was tested and the batch's result. The COS testenv's
      VM path (a repo's own npm test / pytest) is not used yet: the shadow is a process sandbox, said.
    depends_on: [FR1_one_record_per_change]
    does: >-
      lib/code-edit.js stage → the repo's tests in a COS test environment (cos/testenv: a process, or a throwaway VM) →
      promote only when they pass; the result is part of the record. promote already rolls back all-or-nothing.
    proof: "a change that breaks a test is staged, tested, refused, and the repo is unchanged; one that passes lands"
  FR3_undo_any_change:
    status: "BUILT 0.60.117 — test-undo-any-change 6/6 (UN-06 the Undo button in Clear Glass)"
    depends_on: [FR1_one_record_per_change]
    james: '"Next and Merge." (2026-10-17)'
    found:
      # read in code, 2026-10-17
      revert: "lib/repo-inject.js revert() writes `before` back, but REFUSES when the file changed since the change was applied (sha check) — so the newest change can be undone and any earlier one cannot, without force, which discards every later edit"
      recorded: "a revert already becomes its own version (repo-versions commitNow kind 'revert') and activity row; the FR1 record shows it"
      merge: "no three-way merge exists anywhere in Nexus (searched: three-way, merge3, diff3); versionium/lib/text-diff.js has diff and a strict apply"
    does: >-
      versionium/lib/merge3.js: a line-based three-way merge (base, ours, theirs) on versionium's own LCS limits; a region
      both sides changed differently is a conflict, returned with its lines, never resolved by guessing. repo-inject
      revert({ merge: true }): when the file changed after the change, undo = merge3(base = what the change wrote, ours =
      the file now, theirs = what was there before): the change's own lines are reversed, every later edit kept; a
      conflict refuses with the regions named. A created file that was edited later is not deleted (it would lose those
      edits): refused, said. The undo is recorded as its own change (version kind revert; history says "merged with later
      edits"). The revert route opts in (body.merge, default on); the changes panel gets Undo; `repo undo <repo> <id>`.
    proof: "three changes to one file, the middle one undone: the first and third kept, all three in the history; a later change on the same lines refuses with the region"
  FR4_stands_alone:
    status: "PARTLY BUILT 0.60.118 — FR4a built (test-flight-recorder-standalone 6/6, run from a carved copy); FR4b (server and page) open"
    found_while_building:
      - "a short-lived command ends with process.exit(), which guardian/jaa-store.js's signal flush never sees: versions and activity were buffered and lost — jaa-store now exports flushAllStores(), the command calls it"
      - "evidence read the file as it was through a layer remembered only in the process that proposed the change; in another process (the command, Idearium after a restart) the base was null and every test read as 'fixed' — attachEvidence/evidenceNow take a layer"
      - "the product's own code loaded Nexus files through a computed path, which the branch tool cannot follow: the first carved copy lacked lib/repo-activity.js (FS-02). The product now uses plain relative requires"
      - "a later edit on the line right after the undone one is a clash (as in git's merge): said with the lines, not merged"

    depends_on: [CV2_untangle_with_rf0, PB1_the_product_boundary]
    james: '"Okay. Keep going." (2026-10-17)'
    found:
      # read in code, 2026-10-17
      stores: "every store the product uses is placed by an env var read at load: NEXUS_INJECT_DIR (changes), JAA_DATA_DIR (activity, settings), RUN_STATE_DIR (runs), VERSIONIUM_DATA_DIR (versions and file blobs) — so a standalone tool points them all into the project before it loads anything"
      versions_in_process: "versionium/lib/engine.js commit() and versionium/lib/files.js plan()/record() work without the Versionium server; a repo snapshot is a commit with system 'idearium.repo' and state.repository, then record() attaches the files (deltas)"
      layer: "the changes code takes a repo layer (readTextFile, writeTextFile, deleteTextFile, refresh); over a plain folder that is a few lines (the tests already use one)"
    does: >-
      FR4a — products/flight-recorder/bin/flight-recorder.js: a command over any project folder, state in
      <project>/.flight-recorder/ (changes, versions, activity, runs). init · propose <path> (--from <file> or stdin, --agent)
      · list · show <id> (the FR1 record) · test <id> (FR2 evidence in the project) · apply <id> · undo <id> (FR3, keeping
      later edits) · versions. Every apply and undo is a version (versionium in-process). No Idearium, no server, no Nexus
      checkout: it runs from a carved copy. FR4b (open) — a small server and page over the same commands.
    proof: "carve the product into an empty folder; from there, on a fixture project: propose, test, apply, show (with its version), a second change, undo the first keeping the second, versions"
  FR5_the_demo:
    status: MAPPED
    depends_on: [FR2_tested_before_it_lands, FR3_undo_any_change]
    does: >-
      RF2 (the refactor tool applied one phase at a time) on a messy real repo (MASTERMIND), recorded end to end: each step a
      record, tested before it lands, any step undone. The thing to show someone.
    proof: "the recording: diff, tests green, undo, in the Versionium tab"

# ── ADDENDUM 2026-10-17 (FR6–FR10) — the flight recorder continued ─────────────────────────────────────────────
# James, 2026-10-17: "we need to continue building the flight recorder. look at rfr2, and cfr for friction and tension.
# versionium, cos test envirenements and branching for benchmarks. compartemtns to sandbox. how much did it cost to build lang
# graph and how does mine compare?" · just before, on its value: "no im saying to once proven, email them and tell them i could
# save them money on repair costs" · with his autopilot log of the IM1 build (ten attempts, four providers, ending
# contract-incomplete) and a screenshot of the Code tab showing that run failed and "no changes yet".
# The coder's reading, to confirm: "repair costs" have to be measured from what the runs already record, so the next piece is
# reading each run whole (FR6), and the rest of his list (rfr2, benchmark branches, compartments) is mapped after it.
fr_addendum_2026_10_17:
  found_while_reading:
    - "test-flight-recorder-standalone failed 0/6 on 0.60.142, and test-repo-carve CV-14 1/14: products/flight-recorder/lib/project.js
      reached guardian/jaa-store.js (a re-export since 0.60.130) inside a try, so the carve read it as optional and cut it, and the
      copy lacked a file product.json says it must carry. Fixed 0.60.144: project.js requires lib/jaa-store.js; product.json must
      names lib/jaa-store.js (was guardian/jaa-store.js, superseded, said here). 6/6 and 14/14."
    - "lib/pipeline-routing.js classify() filed guardian's two real timeout messages ('the caller stopped waiting after 295 s',
      'no completion within 900000ms') as 'unknown'. In his IM1 run those were most of the failures, so the fault log could not
      see its commonest mode. Fixed 0.60.144."
    - "His IM1 log, read as a flight: gemini ×2, chatgpt ×2 and claude each timed out (the caller waits 295 s; Gemini thinks for
      minutes first, 0.60.142's own finding); deepseek then wrote a NEW lib/system-census.js, which the phase forbids ('No new
      scanner'), for a phase the same map's addendum says was BUILT 0.60.133 (`system sovereign`). The phase block still said
      OPEN. Three agents failing the same way pointed at the brief, not the agents; that is what FR6's verdict now says."
    - "the classifier and CFR's delta were reached inside a try (lib/phase-faults.js, lib/flight-data.js's first draft): a carved
      copy cut them and read every fault 'unknown'. Both are plain requires now (neither has top-level requires of its own)."
  FR6_flight_data:
    status: "BUILT 0.60.144 — test-flight-data 7/7 (FD-07 the panel in Clear Glass)"
    stands_on: "lib/run-watch.js runsOf/isFinal · lib/phase-cost.js costOf · lib/phase-faults.js modeOf · intelligence/cfr/delta.js
      computeDelta · the idearium_phase_runs rows every phase build writes. Nothing existing read a run whole: phase-cost counts it,
      phase-faults names each failure, run-watch finds stalls; none says landed or stuck, what was wasted, or why."
    built_as: >-
      lib/flight-data.js (Product: flight-recorder): flight(rows) → the ladder of agents in order, cost, faults by mode, landed or
      not, wasted (every call of a run that never landed; in one that did, the calls that failed — calls, tokens, minutes),
      friction (the diagnostic's definition: failed / total agent calls), tension (CFR's delta step to step; its latency friction
      saturates for agent calls over 30 s and is not used, said), and a verdict: landed · stuck · crashed · turbulent · flying.
      STUCK when the same failure mode comes back from two or more different agents (§17.7: the brief or the phase, not the
      agent). summary(rows) → the share of calls spent on attempts that never landed, the recurring modes, each agent's record.
      GET /api/repos/:uuid/flight(/:runId), `repo flight <repo> [<run>]`, the Code tab's "flight" panel
      (idearium/ui/js/code-tab-flight.js + css/code-tab-flight.css). Part of the product: carved and run from the copy.
    proof: "his IM1 run as the fixture: STUCK, ladder gemini → chatgpt → claude → deepseek, timeout shared by 3 agents, 7 of 7 calls
      wasted, 62 min; a run that landed after one failure: only that call wasted; the route through the real router; the panel in
      Clear Glass; the carved copy classifies timeouts."
  FR7_the_causal_record:
    status: OPEN
    owned_with: "FM1 (docs/2026-10-05-failure-reproduction-phasemap.spec: every ledger into rfr2)"
    does: >-
      Each run and each change ingested into an RFR2 kernel with edges typed at ingestion (causal/explicit where the link is
      recorded: phase → run → attempt → change → test → version), so `trace` walks from a failing test or a bad version back to
      the change, the attempt, the agent and the brief, and a missing link is observational, never walked (rule C-1). Needs the
      ids of docs/2026-10-17-debugging-product-phasemap.spec ids_and_the_job (IDS3: a change carries run:@attempt).
  FR8_branches_for_benchmarks:
    status: OPEN
    owned_with: "GW16 (docs/2026-10-15-gate-held-work-phasemap.spec: parallel branches for benchmarking)"
    james: '"branching for benchmarks"'
    does: >-
      The same brief to N agents (or N approaches), each in its own branch (lib/shadow-space.js: a COS workspace worktree, tests run
      inside it, merged fast-forward only). Each branch is a flight (FR6) and its changes are records (FR1) tested before landing
      (FR2): the comparison is landed or not, calls, tokens, minutes, friction, regressions, diff size. The winner merges; the
      others are kept as branches (archived, §0.3). The results feed each agent's record, so routing learns which agent lands which
      kind of phase (GW6). This is the number for his pitch: the same task, what each agent cost to land.
  FR9_sandboxed_in_compartments:
    status: OPEN
    owned_with: "FR2's own note ('the COS testenv's VM path is not used yet: the shadow is a process sandbox, said'); GW13/GW14"
    james: '"compartemtns to sandbox"'
    does: >-
      FR2's evidence runs through cos/testenv in auto mode: a throwaway VM (an ephemeral qcow2 overlay, no network after install)
      when one is available, else the process sandbox, and the record says which ran and why. A branch of FR8 runs in its own
      compartment the same way, so N agents cannot touch each other's files or the real tree.
    not_verified: "that QEMU and the base image work on his Windows host (setup-vm.bat exists; an earlier setup was stuck)."
  FR10_stop_the_ladder:
    status: OPEN
    depends_on: [FR6_flight_data]
    does: >-
      When a flight turns STUCK, the phase build stops climbing the ladder and opens a debugging case
      (docs/2026-10-17-debugging-product-phasemap.spec DP5) with the flight as its evidence, instead of the next rung. On his IM1
      log's own timeline the rule fires at minute 15, when chatgpt timed out the way gemini had: the 5 calls after it and about 47
      of the run's 62 minutes would not have been spent (a reading of the log, not a run).
    pushback: "a stop rule can stop a run that would have landed on the next rung. The rule only fires on the same mode from
      different agents, and the case it opens offers a retry with a changed brief; to be measured on his runs before it is on by
      default."
  FR5_the_demo_note: "FR5 now records FR6's numbers for the run it shows: what landed, what was wasted, before and after."
  build_order_fr: [FR6, FR10, FR8, FR9, FR7, FR5]
  build_order_reason: >-
    §16.1, nearest gap first. FR6 is the measure everything after is judged by. FR10 is small and saves the most at once (his log).
    FR8 needs FR6 to compare branches and is his benchmark ask; FR9 hardens FR8's isolation and needs his host checked. FR7 needs
    the ids work (IDS3). FR5 shows all of it.
  # ADDENDUM 2026-10-17 (0.60.146): FR6 crossed a system boundary (lib/flight-data.js required intelligence/cfr/delta.js). Fixed:
  # flight(rows, { delta }) takes CFR's delta from the caller; Idearium's flight route gets it from POST /api/intelligence/cfr/delta
  # through lib/nexus-client.js; no delta -> "tension unavailable", said. intelligence/cfr/delta.js left product.json's must list
  # (a carved Flight Recorder reports tension unavailable until it can reach an intelligence). test-flight-data 9/9 (FD-08, FD-09).
