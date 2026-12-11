spec:
  meta:
    name:     versionium-releases
    roadmap: 'later — release notes — later (declutter 2026-10-09, James: "okay")'
    version:  1.0.0
    date:     2026-10-07
    release:  "after 0.39.376 — each phase its own version (VR0 decides the scheme)"
    uuid:     nexus-versionium-releases-phasemap-v1-0000-2026-1007-jamesbrooks-001
    owner:    "versionium + idearium + cortex — continues docs/2026-09-02-versionium-sovereign-and-cleanup-phasemap.spec,
               versionium/spec/versionium.file-versioning.spec (MCO-B), docs/2026-09-29-nex-node-store-phasemap.spec (N1)
               and docs/2026-10-07-compartment-control-and-activity-phasemap.spec (land(), AL1)."
    status:   "VR1 BUILT (0.40.0). The rest MAPPED. Goes before UN1/SP1/DC1/DX1 (the UI phases then get release notes of their own)."
    origin: >
      James, 2026-10-07: "need a releast notes section for each projecy also which shows each version and whats been
      added with a clear versioning scheme, each minor improvement is 0.0.01. major changes 0.01 each iteration? what do
      you think? provanance is first class data. cortex is the book keeper. nodes are th data dtructure" · "and link the
      releases with versionium. needs to snapshot every accept, every change, diff, write, only the changes. like
      github., supposed to be an alternative to github to an extent. but i want to replace it for myself."

  # What exists (read before mapping — reuse, do not rebuild):
  grounded:
    versionium_commits: "versionium/lib/engine.js commit(), history(), createBranch() — a branch per repo (repo-<uuid>), parent chain, causedBy"
    versionium_files:   "versionium/lib/files.js plan / record / tree / content — per-file rows, text deltas stored only after re-applying and matching sha256; only changed contents are sent (plan says which)"
    repo_snapshot:      "idearium/repo/snapshot.js commitRepoSnapshot() — the nine-key snapshot record, committed through versionium"
    nodes:              "lib/nexstore/record.js — the node store: every record carries by, at, causedBy (required), prev hash → a chain"
    land:               "lib/repo-inject.js land()/_write() — the one door every agent's file passes; _logActivity records it (AL1)"
    gap: >-
      Versionium commits a repo only at baseline (import, save, restore — idearium/api/index.js takeSnapshot). An
      accepted proposal, an agent's auto write, a revert, a person's edit: none is a commit. So there is no history of
      changes to diff, nothing for a release to point at, and nothing Nexus could replace GitHub with. Versionium also has
      no tags (a named commit that never moves).

  lattice_grounded:
    exists: >-
      Three associative lattices, each correct and each partial: meta/crystal-lattice.js (lattice_edges between
      concepts/states/compartment types, weighted by outcome, decaying), intelligence/spatial/system-lattice.js (systems
      and components, from CFR's causal edges, deliberately a separate instance), and idearium's LatticeEngine (ideas,
      specs, gaps — in memory). cortex/cortex-v2.js already reads lattice_nodes / lattice_edges (`lattice status|search`).
    none_holds: "the provenance nodes — commits, releases, activity rows, proposals, faults, tasks, phases — nor the edges between them"

  decided:
    cortex_bookkeeper_is_the_lattice: >-
      James: "cortex is the book keeper. the associative lattice to interconnect all the nodes". Cortex keeps the books by
      linking, not by writing ledgers: every provenance node (nexstore record) becomes a lattice node, and its causedBy,
      by, touches and released-in become typed edges. A release note, a file's history, "why did this change", "what
      broke since 0.4.0" are each ONE walk of the lattice, not a log read. For agents that is the leverage: a walk
      returns the few nodes that matter, not thousands of rows (fewest tokens).
      Kept typed, not merged: provenance edges are their own type; they BRIDGE to the existing lattices by key (a
      file → its comp_id in the system lattice; a commit's outcome → crystal-lattice weights), so the separation
      system-lattice.js insists on holds and nothing is computed twice.
    numbering: >-
      VR0. Three whole numbers, each counting by 1, never decimals (0.0.99 + 0.0.01 has no answer): patch +1 = a minor
      improvement or fix; minor +1 = a major change (one phase of a phasemap); major +1 = a milestone, only when James
      says. The phasemap says which a change is — no one judges it by hand. Nexus's own 0.39.x history is kept as it is
      (nothing lost); the scheme applies from the first phase after this map. Every Idearium repo has its own version.
    github_replaced_by: >-
      repo → an Idearium repo · commit → a versionium commit (VR1) · diff / history / blame → VR2 · pull request → a
      proposal on the work surface (exists) · review / approve → the approval gate (exists) · release / tag → RN1 ·
      changelog → RN2 (written by cortex) · Actions / CI → the repo's tests + its desktop (DT1) · issues → gaps and faults
      (exist) · clone / push → GH1 (a git bridge, so nothing is trapped and GitHub can be left gradually).

  # James: "remember to use as little tokens for as much leverage and power as possible. invent around contraints if it
  # fits nexus better and i prefer novel if it's stable./" — so, where it fits Nexus better than copying GitHub:
  inventions:
    one_hook: >-
      VR1 hooks land()/_write() and nothing else: every change already passes that one door, so commits cannot be
      missed by a write path someone adds later. No per-site wiring.
    semantic_diff: >-
      Beside the line diff, a diff by unit (function / class / section) from idearium's structural chunker (exists):
      "changed parseCharter(), added rewind()". Agents and release notes read that, not hunks: a fraction of the tokens
      and closer to the meaning. Line diff stays for people and for proof.
    derived_version: >-
      The version is computed, never typed: patch +1 per landed commit batch, minor +1 when a phase closes (phasemap
      status → DONE), major only by James. The release node is the derivation's proof (the commits that made it).
    code_and_machine_together: >-
      Each commit records the repo desktop's VM checkpoint taken before the task (CK1, exists). Rewinding a commit can
      rewind the machine that ran it too — the code AND the running state, one step back. GitHub cannot do this.
    notes_cannot_lie: >-
      Release notes are a projection of commits + activity rows + test results, written by cortex. Nothing in them is
      authored by an agent, so nothing in them can claim what did not happen.

  phases:
    VR1_every_change_a_commit:
      systems: [idearium, versionium]
      status: "DONE (0.40.0) — lib/repo-versions.js (touched / attribute / settle / flush); the hook in idearium/repo/index.js writeFile + deleteFile; provenance on the snapshot record (record.provenance); repo-inject attributes; repo-activity current(). test-repo-versions 5/5."
      files: [lib/repo-inject.js, idearium/api/index.js, idearium/repo/snapshot.js, versionium/lib/files.js]
      does: >-
        Every change that reaches a repo's files is a versionium commit on its branch: an accepted proposal, an agent's
        auto write, a revert, a person's save. One commit per landing (a Claude Code run that writes six files is one
        commit, not six). Only the changed files are sent (files.plan already returns only what versionium lacks; files
        stores deltas). The commit carries provenance: by (the agent's hat or James), causedBy (the inject / the
        activity row / the task), the approval. A proposal is NOT a commit — it is a pending change, like a pull request;
        accepting it is the commit. A commit failing never loses the write: it is said, logged, and retried at the next.
      proof: "propose → accept → one commit with only that file's delta, by and causedBy set; a 6-file Claude Code run → one commit; a revert → a commit back; history lists all three in order"

    VR7_each_system_baselined:
      systems: [versionium, lib, pillar]
      status: "MAPPED 2026-12-09 (0.60.807). A first slice was built and taken back the same day, before any commit (his: \"no not emerge. intelligence system. so raid.\" · \"each system needs to be soverien.\" · \"no thats dependancy\"): it gave Versionium routes and had it read every system's folder and measure their changes, a server and a dependency. Kept as a diff outside the repo."
      depends_on: [VR1_every_change_a_commit]
      files: [versionium/lib/files.js, lib/nexus-self/systems.js, emerge/kinds/drawbridge.eg, emerge/emerge/field/wave.eg]
      origin: >-
        James, 2026-12-09: "versionium needs to take a overall snapshot of each system. then only snapshot each change or gate. save it on
        disk on in memory." · "okay then we use the baseline as the previous version and the deviation to establish diff." · "That's also the
        iteration system, regression gate and progress tracking to prevent redundancy." · "no not emerge. intelligence system. so raid." ·
        "each system needs to be soverien." · "if i make a repo per system we can use github as cloud storage, with nexus governing and
        automating each change and push." · "no thats dependancy" · "if we go that route we need to stop using a server and start calling
        through each systems core, using the interaction contract for direct calling. each system has its own tools, manages its own data, and
        can run independany of the other systems. cross dependancies are what lib and pillar are for. share components." · "nexus is the
        system, each module a subsystem. cos is the superviser, each system hooks into the service as a subsystem. cos.exe supervises the
        service and systems in nexus". (Read as "on disk, not in memory": persistence is non-negotiable, his 2026-11-14; the coder's reading.)
      found: >-
        VR1 made every change to an Idearium repo a commit with only its deltas (versionium/lib/files.js: a full copy once, then hash-verified
        deltas). Nexus's own systems are not baselined one by one: lib/nexus-self/store.js (Idearium's data) snapshots the whole tree grouped
        by system, no deltas, no trigger; Versionium's engine auto-commits on a fixed sigma of Cortex's field (engine.js SIGMA_THRESH, 0.7).
        The direct-call path exists as a kind: emerge/kinds/drawbridge.eg (an ask box, judged by CRF-CIE-EG, answered by the system's own
        program, in the ledger), not yet each system's way in.
      does: >-
        Each system versions itself, sovereign: the baseline-then-deviation engine (files.js's full-copy-then-delta layer, made a shared
        component in lib/ or Pillar) runs inside each system on its own files and its own data. Its first snapshot is the whole system (the
        overall snapshot, its baseline); each later one stores only what deviates from the previous version, taken on each change and each
        gate, on disk. How far a change deviates from that system's own rhythm is read by the shared instrument (wave.eg) inside the same
        system; Intelligence and RAID see it only when asked through that system's drawbridge, never by calling it or reading its data. Each
        system's history can go to its own GitHub repository (his: GitHub as cloud storage, Nexus governing and automating each change and
        push). Versionium's part, and whether it is the shared component, an index of what each system says, or both: to confirm with him.
      proof: "a system run alone baselines itself, then stores one delta for one changed file with its deviation, with no server and no other system present; another system asks for it through its drawbridge and gets the answer box"

    VR2_history_and_diff:
      systems: [idearium, versionium]
      status: MAPPED
      depends_on: [VR1_every_change_a_commit]
      files: [versionium/lib/files.js, versionium/lib/text-diff.js, idearium/ui/js/repo-tasks.js]
      does: >-
        A repo's history (commits, who, why) and any commit's diff against its parent — or any two commits — from
        files.tree + files.content + text-diff (all exist). A file's history (files/versions exists) and who last changed
        each line. The drawer gains a History view; commands `repo history`, `repo diff`, `repo blame` (rows in CM1's
        table, so copilot and every agent get them through CM2 with nothing more).
      proof: "the drawer's History lists VR1's three commits; opening one shows its diff (Clear Glass); `idearium repo diff <repo> <a> <b>` prints it"

    LT1_provenance_lattice:
      systems: [cortex, nexstore]
      status: MAPPED
      depends_on: [VR1_every_change_a_commit]
      files: [lib/nexstore/record.js, lib/meta/crystal-lattice.js, intelligence/spatial/system-lattice.js, cortex/cortex-v2.js]
      does: >-
        Cortex subscribes to the node store's log (one tap, like VR1's one hook) and keeps a typed provenance lattice:
        nodes = commits, proposals, activity rows, tasks, faults, phases, releases, files; edges = caused_by, by, touches,
        fixes, released_in, supersedes. Edges to comp_ids bridge into the system lattice; a commit's tests passing or
        failing feeds crystal-lattice's weights (so Nexus learns which kinds of change hold). Query: walk(from, edge
        types, depth) → the few nodes, with a one-line projection each. `cortex lattice why <file|commit>` and a CM1
        row `provenance` (so every agent has it through CM2).
      proof: "after VR1's three commits: walk(file) → the commits that touched it → their proposals → who and why, in one call; the bridge reaches the file's component; a restart rebuilds the lattice from the log with nothing lost"

    RN1_release_is_a_node_and_a_tag:
      systems: [versionium, nexstore]
      status: MAPPED
      depends_on: [VR1_every_change_a_commit]
      does: >-
        Versionium gains tags (a named commit that never moves; createBranch's sibling). A release is one node
        (nexstore, type release): version (VR0), the repo, James's words, what was added, the proof, and causedBy — the
        tag's commit, the commits since the last release, the phase. The node points at versionium; versionium never
        copies the node. Restoring a release is restoring its tag's commit (restore exists).
      proof: "a release node for a repo names its tag; its commits are exactly those since the previous tag; restoring it gives that tree"

    RN2_cortex_is_the_bookkeeper:
      systems: [cortex]
      status: MAPPED
      depends_on: [RN1_release_is_a_node_and_a_tag, LT1_provenance_lattice]
      does: >-
        Agents never write release notes. When a phase lands (its version bumped), cortex walks the lattice from the
        new tag back to the last one — the commits, their activity rows, the phasemap entry, the tests — and writes the release node and
        the tag. The notes are a projection of the commits, so they cannot claim what did not happen. Backfill: Nexus's
        own CHANGELOG-*.md (167) and lib/version.js lines read into release nodes; the files stay.
      proof: "a phase landed → one release node written by cortex, its notes listing that phase's commits; the backfill reads every CHANGELOG into a node and loses none"

      expanded_2026_12_10_versionium_from_an_editable_framework: >-
        James, 2026-12-10: "like have a changelog created from a schema, or .framework that i can edit." · "versionium iteration, versioning,
        and system backup" · "okay". Expanded, and the owner changed by his newer word (§8.8): the release notes are Versionium's, not
        Cortex's (Cortex is memory, graphs and knowledge: architecture-spec ADDENDUM 2026-12-10); the walk from the commits stays as written.
        The changelog's shape is a .framework he edits (as raid/pipeline/frameworks/run.framework): its sections, their order and what fills
        each (his words, the commits, the files, the tests); reorder or add a section and the next changelog follows. The changelogs already
        are field boxes (versionium/changelogs/CHANGELOG-*.eg). versionium/lib/release-notes.js (RN2's first form, JS) is rewritten in Emerge.
        Coder's reading, to confirm: a schema or a .framework, his words name both; one file, the .framework, with a schema per section.
    RN3_releases_section:
      systems: [idearium, brainos]
      status: MAPPED
      depends_on: [RN2_cortex_is_the_bookkeeper, VR2_history_and_diff]
      does: >-
        Each repo's Releases view (the drawer, next to Tasks, Log, Control, History): every version, newest first, what
        was added, James's words, and a link into History for its diff. `idearium repo releases` (CM1 row → CM2 for
        agents). BrainOS: every project's releases in one feed.
      proof: "Clear Glass: the Releases view lists the backfilled Nexus versions and a new one; opening one shows its commits and diff"

    GH1_the_git_bridge:
      systems: [versionium, idearium]
      status: MAPPED
      depends_on: [VR2_history_and_diff]
      does: >-
        So GitHub can be left, not abandoned at once: import a git repo's history into versionium (every commit, author,
        message), and export a repo's branch as a git repository (a fast-import stream), so any git client — or GitHub,
        as a mirror during the move — still works. Nexus's own tree versioned in versionium. When James stops pushing to
        GitHub, nothing is lost and nothing depends on it.
      proof: "a git repo imported → the same commits in History; exported → `git log` shows them; round trip changes no hash of any file"

  ordering: "VR1 → LT1 → VR2 → RN1 → RN2 → RN3 → GH1. VR1 is the foundation: without a commit per change there is nothing to diff, release or replace GitHub with."

## ADDENDUM 2026-10-15 — RN1–RN3 to be built (docs/2026-10-15-one-contract-raid-releases-phasemap.spec)

# James: "need more coordination for releases. like i want idearium to have releases and a changelog for each version. it
# was added to the wrong place. like I want versionium to be working fully for versioning and revisioning, with the
# worksurface, file changes and diff." · "use versioning in versionium for versions using the api. should be hooked into
# the atlas." 0.60.34 put releases on GitHub first; this map's RN1–RN3 put them in Versionium. The new map builds RN1,
# RN2 (notes from the commits first — the coder's change of order, LT1 after; to confirm), RN3, and AT1 (the atlases
# and system specs generated from releases). GitHub becomes the mirror (GH1's direction).

## ADDENDUM 2026-10-15 — releases are Versionium's (0.60.41, RN1 of docs/2026-10-15-one-contract-raid-releases-phasemap.spec)

# James (2026-10-15): "i want idearium to have releases and a changelog for each version. it was added to the wrong
# place." This map's RN1/RN2 (a release as a node and a tag) is carried out there: Versionium now holds tags and releases
# (versionium/lib/releases.js, /api/versionium/tags|releases); every Nexus release is recorded in it from lib/version.js,
# the changelogs and git; every Idearium repo can cut its own. 0.60.34's GitHub-first release stays, as a second record of
# the same lib/version.js.


# ADDENDUM 2026-10-28 (0.60.274) — the changelogs moved into Versionium
# James, 2026-10-28: "can we move the changelogs to versionium and idearium"
# CHANGELOG-*.md now live in versionium/changelogs/ (git mv, 472 files). lib/changelogs.js is the only reader of the location (the root is
# still read after it, for older trees). Idearium reads one with GET /api/releases/changelog and `system changelog`, and the Releases view
# opens to its text. A new release's changelog is written at lib/changelogs.js pathFor(version).

# ADDENDUM 2026-10-29 (0.60.276) — 0.60.274 breaks §5.15; open, the choice goes to him
# James, 2026-10-29: "Remember sovereignty. Add that to the axioms and then add it to the claude.md to read the axioms in the docs"
# Checked against the new §5.15 (docs/AXIOMS-v3.1.md). versionium/changelogs is in Versionium's folder, so by rule 2 Versionium owns it. Yet
# lib/changelogs.js reads it directly, as do its six readers (release-version, nexus-releases, phase-census, spec-census, context-atlas,
# scripts/release-zip), and Idearium's GET /api/releases/changelog reads it through lib. That breaks rule 1.
# Making them ask Versionium over HTTP would break rule 3: the release checks (CK-253) and the release zip would fail whenever Versionium is
# down. The axioms conflict here, so the choice is his. The two ways, with the coder's recommendation named as the coder's:
#   (a) Versionium owns the files and the release logic that reads them: release-version, nexus-releases and lib/changelogs move into
#       versionium/lib, and Idearium and the checks ask Versionium.
#   (b) Nexus's root owns the files (back to the root, or docs/changelogs/), and Versionium keeps what it already keeps: each release's
#       record, with the changelog's name, synced by lib/nexus-releases. The coder recommends (b): it is smaller, nothing depends on
#       Versionium being up, and it matches what Versionium already owns.
# Nothing has moved yet.

# ADDENDUM 2026-10-29 (0.60.277) — his choice: (a). Versionium owns the changelogs and the release logic that reads them.
# James, 2026-10-29, asked "(a) the release logic moves into Versionium … (b) the files go back to a place Nexus's root owns … The coder
# recommends (b)": "a"
# His call, over the coder's recommendation (b). Mapped here before any code (§3.3). Each decision below is decided by his axioms.
#
# decisions:
#   VS_D1_split_release_version:
#     chosen: >-
#       lib/release-version.js keeps what reads lib's own files: current, fromFiles, distance, describe, cmp, and agreement over lib/version.js,
#       VERSION, package.json and the git tag, plus the version-line parsers quoteOf and lineOf. Idearium's repo import, the COS app,
#       nexus-update and CK-253 all use these. What reads the changelogs moves to Versionium: released() with the changelogs, and the
#       changelog line of the agreement.
#     by_the_axioms: "§5.15 rule 1 (the owner reads its own data) and rule 2 (lib/version.js is in lib, so lib owns it); §5.7 low coupling"
#   VS_D2_others_through_routes:
#     chosen: >-
#       Idearium reaches the moved code only through Versionium's routes (nexus-client, as it already does for releases). Scripts (not a
#       system, per lib/system-boundary NOT_SYSTEMS) and tests may require versionium/lib directly.
#     by_the_axioms: "§5.9, §5.10 contracts only, §5.15 rule 1; the drawbridge ratchet (no new system crossing)"
#   VS_D3_outage_said_not_spread:
#     chosen: >-
#       When Versionium is down, Idearium's release routes answer 502 "Versionium is down", and the version route falls back to lib's
#       agreement with the changelog line marked "not checked: Versionium is down". Idearium keeps running, and so does every check.
#     by_the_axioms: "§5.15 rule 3; §1.2 nothing fails silently"
#   VS_D4_scanners_read_source:
#     chosen: >-
#       The self-model scanners (context-atlas search, phase-census, spec-census, readme-generate) read the text of every file in the tree,
#       the same way they read code and .spec files everywhere. They find CHANGELOG*.md by walking the tree and do not require Versionium.
#       They never write it and are not its canonical reader.
#     by_the_axioms: "§6.1 docs from proof; §5.15 rule 1 binds data readers and writers. Reading source text tree-wide is the coder's reading, to confirm"
#
# phases:
#   VS1_move_release_logic:
#     depends_on: [VS_D1_split_release_version]
#     files: [versionium/lib/changelogs.js, versionium/lib/nexus-releases.js, versionium/lib/release-notes.js, lib/release-version.js, lib/nexus-update.js]
#     does: >-
#       git mv lib/changelogs.js, lib/nexus-releases.js and lib/release-notes.js into versionium/lib (history kept); ROOT becomes '../..';
#       quoteOf and lineOf move into lib/release-version.js (nexus-releases re-exports them); agreement() gains its changelog line in
#       versionium/lib/nexus-releases.js
#   VS2_versionium_routes:
#     depends_on: [VS1_move_release_logic]
#     files: [versionium/routes/nexus-releases.js, versionium/server.js, versionium/registry-components.js]
#     does: >-
#       GET /api/versionium/nexus/releases, POST /api/versionium/nexus/releases/sync, GET /api/versionium/nexus/changelog?version=,
#       GET /api/versionium/nexus/changes?since=&write=1, GET /api/versionium/nexus/agreement, each declared in its contract
#   VS3_consumers_through_routes:
#     depends_on: [VS2_versionium_routes, VS_D2_others_through_routes, VS_D3_outage_said_not_spread]
#     files: [idearium/api/index.js, scripts/release-zip.js, lib/context-atlas.js, lib/phase-census.js, lib/spec-census.js, lib/checks/ck-253-versions.js]
#     does: >-
#       Idearium's releases.list, releases.sync, releases.changes, releases.changelog, the boot sync and the version route ask Versionium;
#       the scanners walk the tree; release-zip requires versionium/lib (it is a script); CK-253 checks lib's places
#   VS4_records_and_tests:
#     depends_on: [VS3_consumers_through_routes]
#     files: [tests/modules/test-release-version.test.js, tests/modules/test-releases.test.js, tests/modules/test-release-notes.test.js, tests/modules/test-changelogs-home.test.js, tests/modules/test-versionium-owns-releases.test.js, loom/maps/releases-map.js, loom/maps/build-surface-map.js, loom/maps/economy-map.js, loom/maps/raid-events-and-tools-map.js, loom/maps/run-state-map.js, docs/CLAUDE.md]
#     does: >-
#       tests follow the code to its new home; a new test proves that the ratchet sees no new crossing, that the routes are declared and
#       served, and that an outage is said and not spread; the loom maps get the new paths
# STATUS 2026-10-29 (0.60.277): VS1–VS4 BUILT. Proof: test-versionium-owns-releases 4/4; drawbridge ratchet ok, 0 added (540 baseline, 400
# now); test-release-version 5/5, test-release-notes 6/6, test-changelogs-home 4/4, test-releases and test-readme-generate keep their base
# results, and so do changelog.test, test-cg-agent-doors, test-event-contracts and test-nexstore-census (the same failures on the base).
