# emerge/media/emg33.spec — EMG33: our own lossless audio format, its encoder and decoder, in Emerge (Looking Glass apps/emergence map EMG33).
# Owner and author of the direction: James Brooks. The name and the file extension are his to give (§16.8); until he names it, the map's id.
# His words: 2026-12-10 "we make the encoding, the file extension, and the audio engine, and the druve'" · 2026-12-12 "okay but im saying our
#   own audio file, our own encoder." · (asked how it should compress) "ourur encoder".
# The coder's part, named as the coder's: the design below, the prototype it was tuned on (scratch C, not kept: the Emerge file is the format),
#   the port, the tests, the measurement. The readings taken where he did not answer (said to him): recordings first, the graph that made a
#   sound riding along later (EMG33 as mapped); fast decoding over the last percent of size; the working name EMG33.
# What is borrowed, said (his rule, 2026-12-09): ideas, not code — linear prediction by Levinson's recursion, the normalised LMS filter,
#   cascades of them (Monkey's Audio, OptimFROG), range coding (Martin 1979; the carry as LZMA). The selection between stage outputs by
#   both sides' recent error, sending nothing, is this encoder's own (whether it exists elsewhere: not searched; said, not claimed).

status: BUILT
at: "2026-12-12"
version: 0.60.897
files: [emg33.eg, tests/emg33.eg, emg33.spec]
depends_on: [flac (media.spec: EMG27, the edge formats), "<cie>/form_crf.eg (the header)", "<cie>/form_utf8.eg"]

layout:
  - "bytes 0-3: the header's length, big-endian"
  - "header: a CRF-CIE-EG text (its relations: cause = emerge/media/emg33.eg version 1; it proves itself by its SHA-256), lines 'key value':
     format version rate channels bits samples shift stereo block prec stages steps select modelled pcm_sha256 body_sha256"
  - "body: one range-coded stream. Per block of `block` samples, each channel: its prediction order (6 bits), then if any its shift (4 bits)
     and coefficients (`prec` bits each, offset by 2^(prec-1)); then the block's samples, channels interleaved"
  - "every byte proven: the header by its own hash, the body by body_sha256, the audio by pcm_sha256 (interleaved little-endian PCM:
     8-bit unsigned, 16 and 24 signed)"

per_sample:
  - "x: the sample with the file's shared low zero bits removed (`shift`); two channels as mid/side (m = floor((l+r)/2), s = l-r)"
  - "v0 = x - the block's linear prediction (order 0-32 chosen per block by the encoder's estimated cost; coefficients sent)"
  - "v1 = v0 - NLMS(32) · v2 = v1 - NLMS(16) · v3 = v2 - NLMS(4): each predicts its input from that input's own past and adapts after the
     sample (step 2^-4 of the normalised gradient; weights 2^16 fixed point)"
  - "the coded value: whichever of v0..v3 has the smallest recent mean |v|, by a fast (2^-3) and a slow (2^-7) tracker summed, each later
     stage weighed (256 + 4k)/256 — decided by encoder and decoder alike from what both have seen, so nothing is sent for it"
  - "coded as: its bit length by an adaptive frequency model (per channel, 22 contexts from the running mean of the coded values), the 3 bits
     under the leading one by adaptive bit models, the rest raw"
  - "every number whole and under 2^53 (stage inputs bounded at 2^20, errors at 2^24, gains at 2^30, weights at 2^26): exact in Emerge and
     in anything that follows the same arithmetic"

carried: "8, 16, 24-bit PCM; 1-8 channels; any rate; WAV (format 1 and extensible) in and out at the edge (encode_wav, to_wav)"

proof:
  tests: "tests/emg33.eg 24/24: E-01 15 round trips (8/16/24 bits, 1/2/5 channels, silence, the extremes, 24-bit holding 16, lengths 1,
    16384, 16391) sample-identical; E-02 the header is CRF-CIE-EG, proves itself, names its cause, holds its fields, pcm_sha256 is the input's;
    E-03 a changed body byte, header byte, a cut file, 3 bytes, and 40 single-byte changes spread over a file: all refused with their cause,
    none decoded wrong; E-04 WAV -> EMG33 -> WAV the same bytes"
  equal_to_the_prototype: "on all 13 files measured (the 10-material corpus, a 24-bit, an 8-bit, a 5-channel file) Emerge's body was byte for
    byte the tuning prototype's (before body_sha256 was added): the port is the design, not an approximation of it"
  measured: >-
    17 recordings, each encoded by Emerge, decoded by Emerge, its PCM compared with the source's through ffmpeg: identical, 17 of 17.
    Against the strongest settings of FLAC 1.4 (--lax -l 32 …, and the subset -8 -e -p with four apodizations), WavPack (ffmpeg level 8 and
    the CLI -hh -x6): smaller than the best of them on every file. Tuned on (the corpus of Looking Glass map (x)): median 1.77 % smaller than
    the best per file, from 0.09 % (the riff, 127 bytes) to 37.6 % (silence with clicks). Held out (7 recordings never used while tuning:
    librosa's fishin, pibble, ragtime, a second speech, sugar-plum, vibe-ace, waltz; 10 s each): median 4.88 % smaller than the best, from
    0.92 % to 9.00 %. Against FLAC's subset (plays anywhere) on the held-out: 2.2 % to 9.0 % smaller. Header included in every size (385 B).
  speed: >-
    Emerge, one core: encode 1.1-1.3x real time for 44.1 kHz stereo (6.4x for 16 kHz mono), decode 1.6-2.2x real time for 44.1 kHz stereo
    (9.7x for 16 kHz mono). The format is symmetric by design (the decoder runs the same filters), so it is much heavier to decode than FLAC.
  bias_named: >-
    The coder tuned the constants on the 10-file corpus and measured on it: post-hoc there. The held-out seven were chosen before their
    results, by the coder, from the same library (librosa's examples, which ship as Ogg Vorbis and were decoded to PCM: every file here
    carries a lossy codec's fingerprint, which favours every lossless coder a little against a studio master). Not measured: real 24-bit
    masters, 96 kHz, Monkey's Audio and OptimFROG (the two known stronger coders: not available here, said in map (w)).

open:
  - "the name and the file extension: his"
  - "levels (his choice of speed against size): the header already carries the stage settings, so a fast level (fewer taps) and a max level
     (longer filters, encoder search) are new values in the same layout; version 1's decoder refuses settings it was not built with"
  - "the graph that made a sound riding along (EMG33 as mapped): a sound made on the canvas stored as its .eg graph plus what the render misses"
  - "seeking: blocks reset nothing (the filters run through the whole file), so a seek decodes from the start; a seek table (filter state
     every N blocks) is a later field"
  - "real 24-bit and high-rate material untested for size (round trips proven); the bounds at 2^20 limit prediction on 24-bit loud signals"
  - "decode speed: 1.6-2.2x real time is enough to play, not to play many at once; the next levers are the compiler's (unboxed locals, a dot
     product in place) — each a primitive his to name"

## ADDENDUM 2026-12-12 — version 2 mapped: options in the header, calls on the decoder, the graph beside the residual (his; not built)
James Brooks, 2026-12-12: "GRAPH OVER A FIELD?" · "WHAT WOULD THAT DO?" · "we could make them options or calls so they can be dynamic?" · "yes".
Mapped in Looking Glass apps/emergence map as EMG33a and EMG33b (addendum (aa)). Planned header lines, each a CRF-CIE-EG "key value": mode
(lossless | graph | hybrid), budget, kinds, gate; a graph section beside the body. Decoder calls: play, stems, edit, graph. A file without a
mode line is mode lossless, so every version 1 file stays valid. The names are the coder's, to be renamed by him (§16.8). Nothing here is built.
Corrected the same day, his question "wouldnt a gate be a relational field?": yes. The "gate" header line above is not a gate but the relation
between the graph's, the residual's and the lossless body's fields (size, editability, speed), weighted by what the caller asks (his 2026-12-10
"we stop using gates. we use relational fields"). Its name is his.
Expanded the same day (his: "relational fields as gates to make them dynamic and fluid"; Looking Glass map (ac)). Fields, decided once by the
encoder and written in the header: keep the graph or not (size, decode cost, the device's play budget, what the graph explains); budget and
kinds; what edit does with the residual. Invariants, never fluid: decoded audio exact; the render identical everywhere (the kernels a file used
pinned by hash, never changed once a file depends on them); a broken or newer file refused with its cause. A decoder never re-runs the field.
Constraints open for him: edit is not lossless; stems carry a residual stem; decode cost weighs in, a tie keeps lossless; "auto" is the search.

# 2026-12-13 — named Ripple (his: "emg33 call it ripple?"). It depends on nothing but Emerge: the FLAC listed in depends_on above was removed
# from Emerge the same day (his: "i want nothing to do with flac. its ours for everything"); Ripple never used it.

# ── ADDENDUM 2026-12-13 — the files named Ripple (his) ──
# James Brooks, 2026-12-13: "i want to replace ffmpeg with our own, and each media file replacement. emg33 should be called ripple."
#   media/ripple.eg, ripple.spec, tests/ripple.eg (were emg33.*, in history). The header says RIPPLE; a file that says EMG33 is still read
#   (measured: one written by the old file, read by the new, the same sound). tests/ripple.eg 24 of 24; E-02 still expected version 1, the
#   format has been at 2 since EMG33c. Open, his: the file's extension. Nexus receives it with Emerge's next release.

# ── ADDENDUM 2026-12-16 — the guide: a sound predicted from another signal, learnt as it plays (Emergence EMG54 RP3, his) ──
# James Brooks, 2026-12-16: "lets do it. especially using recipes. trying to improve the prediction since i know thats what will beat." · "Build RP3"
#   RG1 guide(xs, aux, n) → the miss   xs: the sound, aux: a signal both sides have (for Emergence, the recipe's own samples). Per sample, a
#                  normalised LMS over 17 of aux's samples (8 before, the one at, 8 after: the decoder has all of aux) and the sound's own last 4,
#                  in whole numbers as Ripple's stages are (weights 2^16, the same step rule and bounds). It begins as aux itself (the weight at
#                  the sample 1.0, the rest 0): an exact aux leaves a miss of zeros and never moves. Each miss moves the weights (the deltas) by
#                  the step (the sigma): a knob a little off is learnt as it plays.
#   RG2 unguide(miss, aux, n) → the sound   the same filter run the other way, sample by sample: exact, whole numbers only.
#   RG3 agnostic ..... Ripple knows nothing of recipes: aux is any signal. Whether the guided miss or the sound alone is kept is the caller's
#                  choice (Emergence keeps the smaller: never worse than Ripple alone).

# ── ZM — the zoom (version 3, 2026-12-16; his: "what about in the cache we slow it down drastically, like zooming in.") ──
# ZM1  every prediction keeps what rounding throws away: the LPC's and each stage's remainder, in 1/65536 of a sample. Their sum for the chosen
#      candidate is where between whole samples the sound was expected (the REP candidate has none: it expects 0).
# ZM2  that expectation, in eighths of a sample from -2 to +2 (32 steps), splits each of the six smallest magnitude contexts into 32: a miss of 0
#      or +1 or -1 is coded where it is likely, not on average. Larger misses keep their one context (the fraction is lost in them).
# ZM3  a version 3 file says so in its header ("zoom": "8,32,6"); versions 1 and 2 read as before, with no zoom. Every file reads back the same
#      samples; measured against the best on all 42 sounds and a real recording before it is called better (empirical: his, "this needs
#      empiracal evidence").
# ZM4  chosen, not imposed (measured 2026-12-16 over 42 sounds: the zoom took deep-sub -10.07%, riff-echo +0.54%, the whole 0.10%): the encoder codes
#      the sound with the zoom and without, and keeps the smaller ("zoom": "8,32,6" or "off" in the header). Never worse than either. The choice per
#      block, on the cached copy, is RP14's next step.

# ── RD — the roadmap: Ripple's own ideas, measured before built (2026-12-16; first written in Emergence's map, brought home here. His: "why emerge
#      map and not expanding the ripple spec") Each is kept only where it measures smaller; each file says in its header what it used.
# RD1  self-tuning: the sigma/delta loop tunes Ripple's own settings per sound (stage lengths, steps); measured: stages 32,16,4 / 1024,256,16 took
#      deep-sub 45 603 → 43 955 but riff-echo 149 124 → 164 229: chosen per sound, never fixed.
# RD2  pattern memory: a period seen before (a bar, an echo, a loop) is a candidate; matched also mirrored, reversed, shifted in pitch, scaled
#      (his: "have the memory mirror, reverse, like never loop the same way twice").
# RD3  what the sound is: delayed (a period back), build-up (the envelope divided out), waveform (a shape matched), frequency (a resonator at the
#      tracked pitch). Measured: frequency alone saves ~2% on deep-sub: not built alone.
# RD4  the method picked per block on a cached copy: every method tried short, the smallest named in the block's header (his: "picks the best
#      method for the sound using the cached sound"). ZM4 is its first step (per file).
# RD5  drop what is understood: a block coded and read back the same leaves the cache at once; memory follows the surprise.
# RD6  layers: split exactly (integer lifting: low, and the sound minus low), each band its own method, summed back exact; only the blocks not
#      dropped by RD5 are split (his: "only whats not cut immedietly"); kept only where smaller.
# RD7  streaming: causal already; blocks sent as coded, decoded as they arrive; block size follows the line.
# RD8  pictures: the same loop on pixels (neighbours as stages, the frame before as the delay, motion as RD2's shift, tiles seen before sent as
#      pointers into a shared ring keyed by hash; his: "caching and reusing the same pixels?"). Measured against PNG, WebP lossless, JPEG XL, APNG,
#      GIF (only where exact), FFV1; stressed every way (noise, flat, edges, gradients, text, photos, cuts, fades, motion, alpha, 16 bits).
# RD9  agnostic: Ripple knows no recipes and no canvas. What a caller gives (an aux signal, RG) is how Emergence and any other tool brings its
#      recipe; the ledger that remembers which method won (RD4) is the caller's, passed in as a hint, never needed to decode.
# RD10 the gain, found and divided out (his: "what about manipuulating the audio, turning it up reall high, inverteing the smooth, like the inverting
#      it again"): turning a sound up adds nothing to it, only bigger numbers to store; so the reverse is what pays: a sound that was turned up
#      (every sample a multiple of the same number, not only a power of two: the header's shift) is divided by it and the number kept. Inverting
#      the smooth (the sound minus its smooth part) is RD6's split; inverting again (adding it back) is the decoder; a sign flip alone changes
#      nothing (measured: the flipped variants within 0.7% of their originals). Home: Pillar P4 (Nexus pillar.spec), when it moves.

# ── AN — any bytes: pictures, video, text, programs (2026-12-16) ──
# James Brooks, 2026-12-16: "we could adapt to the file type, or data. making it agnostic." · "it should be agnostic by nature." · "dynamic nested
#   core. like a small brain of different memory architecturess. interconnecting across mamory, data, domains, agnostic." · "look at the underlying
#   bytes, like hexidecimal, utf-8,. utf-16, rgb? geometry. caching or repeated shapes." · "the minimal in each domain or catagory."
# AN1  media/any.eg: one coder; what differs between kinds of data is only which earlier bytes are neighbours (RD8, RD9).
# AN2  nine memories guess each bit: for a picture the pixels round it, the colour before, the frame before and the whole shape round it; for other
#      bytes the last one to six, the word, and the record back (the stride, found by the encoder: 2 for UTF-16). A tenth remembers repeats.
# AN3  which memory to trust is learnt bit by bit, by encoder and decoder alike from what both have seen: nothing sent for it.
# AN4  never bigger than the data by more than its header: what cannot shrink (noise) is kept as it is.
# AN5  exact: the header is CRF-CIE-EG and holds the data's SHA-256; a broken file is refused with its cause.
# AN6  sound stays ripple.eg. Measured in a trial, to build next (v4): RD10's gain (one free song had been turned up by exactly 1.000 dB: 566 931 → 554 242
#      of a 300 000-frame cut) and longer stages with a least-squares first stage: ahead of OptimFROG on one song of eight, 0.1-1.2% behind on seven.
# AN7 to AN9 (his, 2026-12-16: "associative lattice? signal to noise . state treansition, liminal space. the relationship between each movement.
#      trajectory?"), read as follows, the reading the coder's:
# AN7  trajectory: each block of the frame before is matched to the frame before that, by both sides alike, and its movement carried on one frame; the
#      neighbour in time is then where the thing is heading, not where it was. Nothing sent. Measured in a trial: foreman 311 409 → 300 439 (-3.5%),
#      mobile -0.2%, akiyo (hardly moves) +0.2%. To build in any.eg: next, chosen per file.
# AN8  associative lattice: memories recalled by likeness, not place (the shape memory, the repeats), each linked to what followed it. To design.
# AN9  signal to noise: each memory's guess weighed by how often it was tested and right (built, AN3); a block that is noise kept as it is at once
#      (AN4 does this for a whole file; per block next). State transition and the space between two states: to design.
# AN10 to AN12 (his, 2026-12-16: "caching the reused pixels, only load them once. also colors, espciellay rgb and turning off black or dark frames")
# AN10 pixels once: a tile seen before is named, not coded (RD8's ring); the player draws it from the copy it has. Part is built (AN2: repeats, shapes), bit by bit;
#      a whole tile at a time is next, and is what saves time too.
# AN11 colours: the red, green and blue of a pixel move together; each is guessed from the ones before it (built, AN2); a picture of few colours has them
#      listed once and each pixel names one (next).
# AN12 off: a tile, or a whole frame, that is black, one colour, or the same as the frame before is said once and no pixel of it is coded, read or drawn.
#      Dark but not black is coded: it is not the same thing, and lossless keeps it.
# AN13 (his, 2026-12-16: "gpupu", read as the GPU) after tiles: movement search (AN7), tile matching (AN10) and drawing run side by side on the card; the coding itself
#      is one bit after another and gains only when tiles are streams of their own (a little bigger, measured first). Needs a GPU door in Emerge.
# AN14 (his, 2026-12-16: "dynamic scaling on dark and black scenes.") AN12's tile is not one size: it starts as the whole frame and is split only where something is there,
#      so a black scene is one word and a dark one is worked on only where it has detail. No pixel is scaled or dropped: the picture stays exact.
# AN15 the order, by his lenses and his leverage equation (his, 2026-12-16: "use the lenses and my innovation framework with my leverage eqaution to find
#      answerrss."), run through Nexus intelligence/equations.eg; weight, confidence and slope are the coder's readings, his to correct:
#      31.5 sound v4 (RD10's gain, longer memory) · 22.75 the engine's version kept in the recipe · 14.4 off and big tiles (AN12, AN14) · 11.52 a memory kept
#      from file to file · 10.8 trajectory (AN7) · 8.32 the GPU (AN13) · 7.68 the associative lattice (AN8).
#      Inverse: what would make it no problem? A thing made here keeps what made it (the film: 6 564 bytes against 26 120 473). Negative space: what is missing
#      is speed (any.eg takes ~55 microseconds a byte, both ways; zip and PNG take thousandths of that), and "off" answers speed and size at once. Tension: the
#      two poles are size and time. Between things: a recipe and the engine that plays it are one pair; EGX changed on its own and the film of 2026-12-13 broke.
# AN16 better over time, by sigmas and deltas (his, 2026-12-16: "it should get better overtime. using the sigmasn and deltas."): sigma = how far what came
#      was from what was expected, kept per context; delta = what one file changes in that. A memory is a file: what the contexts had learned after the files
#      before, named by its SHA-256. A packed file says the name of the memory it began from, so it opens the same for ever; a new memory is the old one and
#      the file's deltas, never the old one rewritten. A memory unknown to the reader is refused by name. Measured on files the memory has NOT seen, or the
#      gain is only remembering. It never makes a file larger: both are tried, with the memory and without, and the smaller kept.
# AN17 one sound road for the canvas (his, 2026-12-16: "so we could bake it into the canvas for all sound. until we get the audio engine done. in the
#      compiler."): a zip says what to play on the board; one player plays it, wav or Ripple, and one volume holds for all. When the compiler has its audio
#      engine the player is replaced behind the same words. Not built.
# AN18 every download packed on its way in (his: "downloads manager in clearglass, like a pipeline inbetween every download."): in Clear Glass, a finished
#      download is hashed, packed, unpacked, compared, and only then kept packed; opened, it is the same file. Already-packed files that gain under 2% are
#      left as they are. any.eg's speed (~55 microseconds a byte, 1 MB a minute) must come down first. Not built.
# AN19 a virtual audio driver (his): Windows loads only drivers signed through Microsoft (a paid certificate); WASAPI loopback gives a program all the sound
#      the computer plays with no driver, so that first. Not built.
# AN20 his lenses and his leverage equation on each domain (his, 2026-12-16: "we need to use my fraemwork and the lenses on each domain." · "keep setting the
#      bar higher" · "feedbacking looping in the cache"); measured today, weights the coder's to be corrected:
#      40.5 every domain, speed (negative space: the one thing every other encoder has and this does not; AN12's off and AN14's tiles are sizes AND speed)
#      33.3 video (tension: 125 421 first on the still head, 13-22% behind on moving things; the gap is movement: where a block came from, where it is heading)
#      32.0 files (what if: the memory kept from file to file. Measured: source code it had never seen 85 431 alone, 64 584 after 300 000 bytes of other code
#           of the same project, 24.4% less; xz given the same start 102 880 to 77 632)
#      31.5 sound (contrast: OptimFROG 1-6% ahead on 8 of 8; the gain found, 1.000 dB, says some sound is a smaller sound turned up)
#      16.3 photos (JPEG XL 4-8% ahead) · 16.3 made here (inverse: no guessing at all; its risk is the engine changing under it) · 12 pictures (first already)
# AN21 his, 2026-12-16: "cpu optimizationm parrallelizing. and offloading gpu acceloration, gpupu, use ripple on the ui? options for this in the settings."
#      (a) parts: a file cut in N parts, each packed by its own program on its own core; what it costs in size is measured beside what it saves in time, and
#      the number is a setting. (b) the GPU: Emerge has no door to it. Each byte's guess waits for the byte before, so one file cannot be spread over a GPU's
#      thousands of lanes; N parts can, and drawing can. (c) Ripple on the UI: what is still kept as runs (EGX EGL10) is its first piece; next, only the
#      tiles that changed are drawn. (d) each a setting only when it does something.
#      AN21 (a) measured 2026-12-16, photo 05 (1 179 648 bytes) in 8 parts, 7 at once on 16 cores: packed and unpacked in 41.9 s, about 130 s whole; 557 059
#      bytes against 525 910, 5.9% more, since no part sees the others; joined, the same bytes. 419 MB a part. Next: the parts begin from one memory (AN16).
