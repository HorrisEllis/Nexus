// docs/2026-12-02-milestones.spec — the milestones, each mapped to the phases that build it. Expands; never rewritten.
// 2026-12-02, James Brooks: "need ilestones, map all of the phases out to what you are building"
//   · "just need the pipeline working. use as little tokens as possible and save what you can from the piplein"
//   · "remember no monoths, each scene is its own file. like cos should e able to moderate or administrate nexus, even when the service is
//      down or nexus isn;t running."
//   · "just need the pipeline building. siso replaced. looking glass built so i can replace electron and build and edit the uis myself"
// A milestone is done when its proof line is run and its result is written here with the commit.

milestones:

  - id: M1
    name: The pipeline builds
    end_state: a request with an end state is mapped, run, gated and ledgered without a hand on it; old runs kept, not deleted
    phases:
      - PC7a map before run (docs/2026-11-08-pipeline-canvas-phasemap.spec)        done 82b5174a7
      - run ledger + trajectory field (session "Pipeline run ledger")              done 0.60.675 aa7a281e0, 8af7a2da8 (not pushed)
      - save the pipeline: archive run history (2,690 records) and the stuck
        RQ1/RQ2 pieces to an archive file, never purge                             open
      - each .pipeline gets an endState so the run map can check it                open
      - RQ2 planned from its phase and run to the ledger                           in progress (other session; Idearium starting)
      - PC7 loop: gate judges the end state (analysis / mastermind gate, IF3)      open
    proof: one RQ run from request to ledger, its map printed, its gate verdict logged

  - id: M2
    name: The copilot drives the pipeline
    end_state: give the copilot an end state; it maps the unknowns RAID-style, files a request, the pipeline builds it
    phases:
      - copilot end state -> pipeline request (his framework, unknowns mapped)     open
      - gate as the intelligent part (mastermind on the end state)                 open, shares IF3 with M1
    deps: [M1]
    proof: an end state typed in the chat becomes a run in the ledger

  - id: M3
    name: Looking Glass replaces Electron
    end_state: his UIs open from .eg box files, drawn by egx.exe, edited by him in the builder; each scene its own file, no monoliths
    phases:
      - L-052 UIs are .eg box files, no JSON                                       done 0ab73e0
      - L-053 builder v0 (select, set, add, delete; headless proven)               done 0ab73e0
      - L-054 real type: Space Grotesk / DM Mono in Emerge                         done 6130cd6
      - L-055 capitals (upper field; labels, buttons, states)                      this commit
      - builder clicks and keys tried by hand in the window                        open
      - weights per element, DM Mono for code, letter spacing, kerning             open
      - one scene per COS screen, each its own file (no monolith)                  open
    proof: he opens a scene by double-click, changes it in the builder, it reloads

  - id: M4
    name: COS administers Nexus, up or down
    end_state: COS can see, start, stop and repair every Nexus system even when the orchestrator or the service is not running
    phases:
      - COS session hook (cos/session-hook/hook.eg) supervises windowed systems    done (Clear Glass)
      - COS reads system state from files, not from a live Nexus                   open
      - start/stop/repair actions that need no running Nexus                       open
    deps: [M3, M5]
    proof: orchestrator stopped; COS shows it down and brings it up

  - id: M5
    name: Emerge replaces node
    end_state: every system served by emerge.exe, supervised by COS
    phases:
      - CIE10a the door in Emerge (/health, /status, /nodes)                       done 631e24a1f
      - CIE10b lang commands (check/run/test/build) in door.eg                     open
      - CIE10c /contract, handoff, heartbeat                                       open
      - COS supervisor runs door.exe instead of node server.js                     open, needs his yes
      - other systems, Versionium first (largest memory)                           open
    proof: a system answers from emerge.exe under COS, node.exe gone from its tree

order: M1 first (his "just need the pipeline working"), then M2, M3, M5, M4.
