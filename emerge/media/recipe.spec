# emerge/media/recipe.spec — the recipe encoder: a recording in, the .eg recipe that makes it out (MAPPED, NOT BUILT).
# Owner and author of the direction: James Brooks. "the recipe encoder" is the coder's working name (§16.8: the name is his to give).
# His words, 2026-12-13: "like look at those benchmarks. like where do i go next? like changes should always be the deepest as possible when
#   there is a problem. look at todays proof of competency entry." · (asked whether to map it) "sure. everything needs to stay true to its
#   core. nothing hardcoded. i mean where should that go?"
# Why (the benchmark, Emergence docs/benchmarks/2026-12-12-eg-vs-every-codec.md, section 6): a recipe is 40x to 1,400x smaller than the best
#   formats, exact, but only for what Emerge made; "It does not yet apply to the real world": no encoder turns a recording into a recipe.
# Where it goes (the coder's reading, said to him; his to change): it is not one thing, so it is not in one place. Deepest first:
#   1. Emerge's core: reading something from outside Emerge and writing it as Emerge is the updater's job (emerge.spec U3 and U4). One
#      way for code, sound or pictures; nothing about sound in the compiler.
#   2. This file (media/, beside EMG33): what a recipe for SOUND is: the audio engine's kernels (audio/, audio.spec) as the words, their
#      graph and settings as the sentence. Its kernels are read from audio/ as data, never a list written here.
#   3. Pillar, if P1 moves the audio engine there (pillar.spec, mapped): then this follows the kernels, and Emerge keeps only 1.
# The coder's part, named as the coder's: the design below. Nothing here is built.

status: MAPPED
at: "2026-12-13"
files: [recipe.spec]
depends_on: ["emerge.spec U3, U4 (the updater: anything into Emerge, learning by sigma and delta)", "audio/ (the kernels: what a recipe is made of)",
  "media/emg33.eg (exact for what the recipe does not explain)", "<field>/field.eg and <field>/warp.eg (every choice a link from its cause)"]

shape:
  - "in: a recording (PCM, any rate, channels, bits). out: a CRF-CIE-EG file: the recipe (a graph of the audio engine's kernels with their
     settings, as a song .eg is today), and the residual: what the recipe's render does not match, coded by EMG33. Recipe + residual is
     exact, bit for bit, proven by the recording's sha256, as every Emerge media file is."
  - "nothing hardcoded: which kernels may be tried is read from audio/ (whatever is built there); no kernel, genre or threshold is named in
     the encoder."
  - "the choice is measured, sigma and delta, as EMG33 version 2: a part of the recipe is kept only where its delta says it pays (bytes of
     recipe + residual against EMG33 alone on the same block). Where nothing pays, the file is plain EMG33, so it is never bigger than
     EMG33 by more than its header."
  - "each part of the recipe is a WARP 2 link from the stretch of recording that caused it; what nothing explained is a gap, named."
  - "it learns (U4): which kernels paid on what kind of signal is the field's history, read by the next encode, not a table."

phases:
  RE1_the_frame:     { status: MAPPED, what: "recipe + EMG33 residual in one CRF-CIE-EG file; decode exact. Proof: a recording with an empty recipe equals EMG33 plus its header" }
  RE2_one_kernel:    { status: MAPPED, what: "the encoder fits one kernel (the first built in audio/ whose test passes) where its delta pays. Proof: a recording Emerge made gets most of its recipe back; a real one is never bigger than RE1" }
  RE3_the_graph:     { status: MAPPED, what: "kernels joined into a graph, searched from the field (end state: the recording; backwards to what must make it)" }
  RE4_learn:         { status: MAPPED, what: "U4 on this: the field's history of what paid steers the next search" }
  RE5_benchmark:     { status: MAPPED, what: "RAID reruns the codec benchmark with it (RT4): real recordings, recipe against EMG33, FLAC, WavPack" }

open_for_him:
  - "its name (and the file extension, if it is not .eg)"
  - "DECIDED 2026-12-13 (his): the outputs are their own project (emerge.spec API4); this file moves with them. Its name: open"
  - "pictures and video the same way later (a recipe of the drawing engine's pieces, plus an exact residual), or sound only first"

# SUPERSEDED 2026-12-13 by media/recipe.spec.eg, the same map written as a spec the spec compiler reads (his, the same day: "like everything
# has to be specced first using the spec compiler"). Its first compile found what this file missed: a loop (learn → fit → frame → learn; the
# history is now handed in from earlier encodes) and the recording given by no part (now handed in). Kept, not deleted.
