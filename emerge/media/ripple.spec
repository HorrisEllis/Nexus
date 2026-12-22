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

# ── ADDENDUM 2026-12-21 — version 4: the three places the mirror pointed at (his ask; Nexus ledger 2026-12-21 e230) ──
# James Brooks, 2026-12-21, "ripple work" on these, his paste verbatim: "The mirror points to three packets now, not hundreds: * period back: a
#   pure tone came out 36× smaller with OptimFROG (261 bytes against 9,421); * more precise guessing on clean sound: a chord 2.1×, a fading pluck
#   3.1×; * choosing stereo per sound: Ripple's fixed mid/side cost 9.7% on Notify Calendar."
# The mirror is the other session's (e222, e225): OptimFROG run from outside, never opened (its licence: all rights reserved). It is the measure,
#   not the method: nothing of it is in Ripple. Measured on the same four sounds it measured (tone, chord, pluck: 48 kHz mono 16-bit, 3 s each;
#   Windows Notify Calendar: 48 kHz stereo 16-bit, 2 s), then on the whole recorded set (C:/Windows/Media) for what each change costs elsewhere.
# His framework, the coder's answers: end state: each piece measured, bytes before and after against OptimFROG's, every file read back the same
#   PCM · have: the repeat candidate (EMG33c), the header's prec and stereo fields, ZM4's "try both, keep the smaller" · gap: capability · slope:
#   1 and 3 widen what exists; 2 is kept only if measured · attack: what helps one sound can cost another: the whole set before and after.
# PB1 period back. The repeat candidate (EMG33c) guessed each sample as the one before it: a period of one sample. Version 4 guesses it as the
#     sample L back, L chosen by the encoder for each block and channel and sent after the offer bit (lag - 1, in the header's "lag" bits); L = 1
#     is EMG33c as it was. A sound that repeats exactly is then coded as nothing but its first period.
# PB2 the search (the encoder's only; the decoder reads L): every lag from 1 to the rate / 20 (one period of the lowest pitch heard, 20 Hz) is
#     weighed by its mean |x - x L back| over every 8th sample of the block (the average magnitude difference, a published pitch method, used
#     as an idea); the 4 lightest and L = 1 are then counted as EMG33c counts (the bits of each miss, every sample); the fewest bits is the lag,
#     offered only where it costs less than the block's prediction (EMG33c's rule, no threshold). Found once per sound, used by both zoom tries.
# PB3 older files: versions 1 to 3 read as before (their lag is 1, no lag bits); a version 4 file says "lag <bits>" in its header.
# PB4 found while measuring PB1 (the tone, a 48-sample period, coded exactly by lag 48 after its first period, yet 1 141 bytes of body): the
#     choice between candidates (pick, by the trackers of track, ripple.eg:375-387) never sees a candidate that is always right as right. Each
#     tracker decays by a whole division (lm - idiv(lm, 8), ls - idiv(ls, 128)), which stops at 7 and at 127, so a repeat that is exact scores
#     (7 + 127) x 272 and loses to a prediction a half-sample off on average. Version 4: the repeat candidate's two trackers decay by the
#     division rounded up, so they reach 0; the others keep theirs. Versions 1 to 3 keep their own decay (their files read the same).
#     Measured first on every tracker: tone 1 554 -> 934, but pluck 16 585 -> 16 835 and Notify Calendar 35 481 -> 35 797 (the floor had been
#     a bias toward the earlier stages at low levels): not kept. On the repeat's trackers only: tone 644, pluck 16 264, Calendar 35 428.
# PB5 a block whose lag repeats it exactly (its misses cost no bits) sends no prediction (order 0): the repeat codes all of it.
# PB MEASURED 2026-12-21 (bytes, header included; every file read back, its PCM's SHA-256 the source's; version 3 files read by the new decoder,
#     4 of 4 exact). Ripple v3 -> with PB1-PB5 (OptimFROG --preset max): tone 9 421 -> 575 (261) · chord 33 596 -> 33 603 (16 076) · pluck
#     19 625 -> 16 264 (6 310) · Notify Calendar 35 471 -> 35 428 (23 913). The tone's lag is 48 (1 kHz at 48 kHz). What is left of the tone:
#     413 of its 575 bytes are the header (the two SHA-256 and the CRF-CIE-EG relations, AN5), more than OptimFROG's whole file: not changed.
#     Pack time +0.5 to +1.0 s a sound (2.5-4.1 s -> 3.1-5.1 s; the search, once). The chord has no lag that repeats it (none up to 4 096 samples): piece 2's.
# PR piece 2, more precise guessing on clean sound (his second finding: "a chord 2.1×, a fading pluck 3.1×"). Where: the block's prediction
#     (lpc_block, ripple.eg:599-701): its coefficients are rounded to PREC = 13 bits (:42), so on a clean loud sound the rounding of the
#     coefficients, not the sound, is most of what is missed; the stages after it learn some of that back, not all.
# PR1 the coefficients' precision: the header's prec (13 in versions 1 to 3; their decoder already reads it, to 16). Version 4 carries prec to
#     20: the coefficient's shift then takes nbits(prec - 1) bits (4 up to 16, as before), and the zoom's remainder of the prediction (ZM1) is
#     kept in 1/65536 of a sample whatever the shift. Measured at 16, 18 and 20 before one is kept; kept only where the whole set is smaller.
# PR2 tried after PR1, each kept only if measured smaller: the prediction found by least squares over the block itself (no window), which
#     fits a sum of steady tones exactly where a windowed one smears them; longer stages (RD1), with the decoder reading them from the header.
#     PR1 measured with one precision for every block (chord / pluck / Notify Calendar; tone within 4 bytes throughout): 13 (as built)
#     33 603 / 16 264 / 35 428 · 16: 29 180 / 15 833 / 34 165 · 18: 28 195 / 15 605 / 34 329 · 20: 27 532 / 15 566 / 34 333. Clean sound wants
#     the most bits; Notify Calendar is best at 16 (32 coefficients x 4 bits more each block cost more than they save there).
# PR3 so the precision is chosen per block, as the order is, by the same estimate (the misses' bits plus order x precision, :686), from 13, 16,
#     18 and 20; a version 4 block sends its precision (5 bits) before its shift. The header's prec is then the most a block may take.
#     PR3 measured (per block from 13, 16, 18, 20): tone 575 · chord 27 622 · pluck 15 690 · Notify Calendar 34 075; the four together 77 962,
#     against 78 010 at 20 everywhere and 79 755 at 16. Kept. Pack time +1.5 s a sound (each order tried at four precisions, in both zoom tries).
#     PR2 measured: least squares over the block in place of the window: tone 630, chord 27 838, pluck 16 931, Calendar 34 134, worse on all
#     four: not kept. Longer stages (both sides at the same lengths, a try): 256,16,4: tone 576, chord 26 665, pluck 13 557, Calendar 34 121,
#     unpacking 3.4x slower; 1024,256,16: chord 25 402, pluck 14 018, Calendar 32 844, unpacking a 3 s sound in 8 s (too slow to play).
# PR4 so a version 4 file names its stages in the header ("stages" and "steps", three each), and its decoder builds them from there (versions
#     1 to 3 still only 32,16,4). The encoder tries 32,16,4 with the zoom and without (as before), then 256,16,4 with the zoom that won, and
#     keeps the smallest: never larger than 32,16,4. 1024 is not offered (its decoding is slower than the sound). The law that every number
#     stays whole and under 2^53 holds for any length: a stage's weights are bounded by 2^(52 - 20 - nbits(n)), at most 2^26 (2^26 for 32, 16
#     and 4 taps, as before; 2^23 for 256), so a stage's sum stays under 2^51. In the channel the models now come before the stages, whose
#     places the channel keeps (the arithmetic is the same: 32,16,4 must give the same bytes as before, measured).
# PR5 each block's prediction (order, precision, coefficients) depends on the sound only, so it is found once per sound, as the lags are, and
#     used by every try (it had been found again in each). The bytes are the same; only the time changes.
# PR MEASURED 2026-12-21 (PB and PR1, PR3 to PR5 together; header included; every file read back exact): Ripple v3 -> now (OptimFROG max):
#     tone 9 421 -> 575 (261) · chord 33 596 -> 26 665 (16 076) · pluck 19 625 -> 13 557 (6 310) · Notify Calendar 35 471 -> 34 075 (23 913).
#     The chord and the pluck chose 256,16,4; the tone and Calendar 32,16,4 (the same bytes as before PR4's change of the channel: 575 and
#     34 075, so the arithmetic did not move). Pack 4.5-7.1 s a sound (v3 2.5-4.1 s); unpack 0.5-0.8 s, 1.9-2.0 s for the two with 256 taps
#     (v3 0.6-1.2 s). Still behind OptimFROG: chord 1.66x, pluck 2.15x (was 2.09x and 3.11x). Not built: 1024 taps (too slow to play here).
# ST piece 3, stereo chosen per sound (his third finding: "Ripple's fixed mid/side cost 9.7% on Notify Calendar"). Where: two channels were
#     always mid/side (encode, ripple.eg:782-799; decode :1085-1090); the mirror coded Notify Calendar's left and right alone in 32 341 bytes
#     against 35 471 together.
# ST1 a version 4 file's two channels are coded as one of: left and right ("lr"), mid and side ("ms", m = floor((l + r) / 2), s = l - r, as
#     before), left and side ("ls"), right and side ("rs"); the header's stereo names which. Versions 1 to 3: "ms" or "none", read as before.
# ST2 the choice is measured, not guessed: each of left, right, mid and side is coded alone (with the zoom, stages 32,16,4) and its size
#     taken; the pair with the smallest sum is coded (lr = left + right, ms = mid + side, ls = left + side, rs = right + side; a tie keeps ms,
#     then the first of lr, ls, rs). Each channel has its own models in Ripple, so a pair coded together is close to its two alone (to be
#     measured). Each signal's lags and predictions, found for its try, serve the pair's tries after.
# ST3 the PCM's hash is taken once per sound and given to every try (it had been taken in each).
# ST MEASURED 2026-12-21 (with PB and PR; every file read back exact): Notify Calendar 34 075 (ms) -> 29 779 (lr); Ripple v3 35 471,
#     OptimFROG max 23 913 (now 1.25x, was 1.48x). The mono sounds unchanged (575, 26 665, 13 557). ST2's reading checked on Notify Calendar
#     (zoom on, 32,16,4): left 15 057, right 15 481, mid 15 224, side 19 141 alone; each pair together was its two alone less 355 bytes (one
#     header), for all four pairs (ms 34 011, lr 30 183, ls 33 843, rs 34 267): the sums rank the pairs as coding them together does.
#     Pack time for two channels: 7.1 -> 11.4 s for this 2 s sound (four signals tried alone).
# TR  found measuring the whole recorded set in one program: version 4 stopped at the 44th sound with a segmentation fault (v3: 70 of 70; the
#     44th alone packs and reads back exact). The runtime frees only by regions (lang/native/rt.eg:94-96: what a pass made is gone at its end,
#     but what it hands on); each block's work was freed, each try's channels and output buffer were not, and version 4 makes up to seven
#     tries a sound (four signals alone, then three). So each try runs in its own region and hands on only its bytes (a signal alone: only
#     its size). The bytes are the same.
#     Measured: with each try freed it stopped at the 50th instead (the 50th alone again exact). What each call makes beside its tries (the four
#     signals, the lags, the predictions, and in read the channels) was still kept after it returned. So encode_ints and read each run in a
#     region too and hand on only their result: what a caller keeps after packing or reading a sound is what it was given back.
# PB2 corrected after building (the lines above kept as they were, so what cites them still finds them): the lag's field holds one period of
#     the lowest pitch heard (the rate / 20: 2 400 samples at 48 kHz, 12 bits), and the code searches every lag that field carries, 2 to 4 096,
#     not only to 2 400. That is what was measured.
# V4 MEASURED 2026-12-21, the whole recorded set (C:/Windows/Media, the 70 PCM sounds of e220, 20 799 406 bytes of WAV; read only), version 3
#     against version 4 (PB, PR1, PR3-PR5, ST, TR), each sound packed, unpacked, its PCM's SHA-256 the source's: 70 of 70 exact for both; the
#     70 version 3 files also read by the version 4 decoder, 70 of 70 exact. Bytes: v3 4 720 521, v4 4 388 876 (7.03% less), OptimFROG max
#     3 948 508. v4 smaller on 66; larger on 4, by 8 to 47 bytes (Windows Feed Discovered 4 316 -> 4 324, Windows Navigation Start 3 496 ->
#     3 504, Windows Proximity Connection 81 350 -> 81 364, recycle 25 170 -> 25 217: the new header line and fields, and per-block choices made
#     by an estimate). Smallest of all on none of 70 still (OptimFROG); the median v/OptimFROG 1.187 -> 1.122. Chosen: stereo lr 52, ms 13,
#     ls 2, rs 2 (one mono); stages 256,16,4 on 53, 32,16,4 on 17. Time, one core: packing 172 s -> 634 s (3.7x), unpacking 53 s -> 126 s
#     (2.4x; the 256-tap files). Not built, each a next piece: 1024 taps (too slow to play here), a prediction across the two channels (what
#     OptimFROG's 1.7% from stereo may be: not opened, not known), longer repeats than 4 096 samples (RD2), levels (speed against size, his).

# ── ADDENDUM 2026-12-21 — version 5: the next round (Nexus ledger 2026-12-21 e246) ──
# James Brooks, 2026-12-21 (after version 4, told that a sound learns only within itself): "wait over time it will improve" · "build the next round".
# His spec already held the first: AN16 (above, his 2026-12-16 "it should get better overtime. using the sigmasn and deltas."). So AN16 was
#   tried first, on sounds the memory had not seen, before anything was built.
# Framework (his toolkit; the readings the coder's): end state: version 5 smaller than version 4 on the same sounds, every file read back
#   exact, against OptimFROG (run from outside: the measure, not the method). Gap: measured first (W), so the pieces are the measure's.
#   Hostile: a memory measured on the sound it codes only remembers (AN16's own rule); a try that is not smaller is not kept.
# W   where version 4's bytes go (2026-12-21, scratchpad r5/where.eg, the four sounds of V4 MEASURED): the header 410-414 bytes a file (the
#     tone: 410 of its 575); the blocks' side bits 78-651 bytes (2-3%); the coder already under the coded values' order-0 entropy (chord
#     25 600 bytes of samples against 28 445, Notify Calendar 28 997 against 35 268): the bytes are in the guessing, not in the coding. The
#     chord's first second costs ~1 400 bytes more than its second. Two channels (Calendar, left/right): rho^2 0.011 between their coded
#     values, ~103 bytes by a Gaussian reading (0.35%): a prediction across the channels is not built in this round.
# AN16 TRIED: each sound begun from the state the sounds before it left (the list's order, as they would come over time; never itself):
#     the coder's models and running mean alone (carry 1), or with the trackers and the stages' weights (carry 2). Four sounds: -2 to +178
#     bytes (carry 1), up to +2 168 (carry 2: another sound's weights). The first 17 Windows sounds: 0.013% (carry 1) and 0.060% (carry 2)
#     less, the smaller kept each time (2 091 013 bytes fresh). What Ripple learns, it learns within a sound in its first moments; between
#     these sounds it buys 0.06% against a whole extra try a sound. Not built. (AN20's 24% was code, whose words come back from file to
#     file.) What does get better over time here is the method, round by round, measured: this round is that.
# FG  the cascade against the block's first guess alone (v0, the block's prediction, or the repeat; 256,16,4, zoom on, as version 4 chose):
#     chord 26 251 -> 21 184, pluck 13 143 -> 10 810, Notify Calendar 29 368 -> 23 917 bytes of body. Each later stage coded alone costs
#     more than the one before it (v0 55 911, v1 60 354, v2 68 037, v3 75 091 over the three); with the zoom off the same order (v0 66 089,
#     version 4 79 901); smaller steps (8) bring the cascade to 61 189, never under v0. The first stage fed from the sound itself instead
#     of v0 leaves the chord at 21 184 whatever its length (256, 512) or step (3 to 6): the cascade is not chosen there either.
# FG1 so a version 5 file says which candidates its picker weighs, in its header's line "pick": "all" (versions 1 to 4: the block's
#     prediction, the three stages, the repeat) or "first" (the block's prediction and the repeat). Both are tried, the smaller kept. A
#     "first" file computes no stages, in the encoder or the reader: its trackers are kept for v0 and the repeat only, the same numbers
#     "all" keeps for them, so the choice between those two is the one "all" would make if the stages were never better.
# LO  the block's prediction up to order 63: orders 40, 48, 56, 63 tried beside 0 to 32, by the same estimate (the misses' bits plus
#     order x precision). The order's field is 6 bits since version 1 (ripple.eg encode_with: enc_bits(r, o, 6)): 63 already fits, and
#     no earlier file holds more than 32. Measured (first guess alone): chord 21 184 -> 18 623; pluck and Calendar the same (not chosen).
# BL  the block's length per sound: 16 384 or 32 768 samples, tried, the smaller kept; the header's "block" is read since version 1
#     (ripple.eg read_in: block = num(h.block)). Measured with LO: chord 16 852 at 32 768 (OptimFROG's whole file 16 076); pluck 10 810
#     -> 13 613 and Calendar 23 917 -> 24 096 at 32 768: theirs stays 16 384. 65 536 worse (chord 18 750), 8 192 worse (chord 23 050);
#     coefficients of 22 and 24 bits never chosen (the same bytes).
# V5  the tries, in order: the stereo pair chosen from the four signals each coded alone "first", zoom on, 16 384 (FG1 makes these cheap);
#     then for the pair: "first" zoom on and off at 16 384, "first" at 32 768 with the zoom that won, "all" at the better block with
#     32,16,4 and with 256,16,4; the smallest kept. Versions 1 to 4 read as before.
# V5 MEASURED 2026-12-21 (scratchpad r5/bench5.eg; the same sounds and machine as V4 MEASURED; every file packed, unpacked, its PCM's
#     SHA-256 the source's). The four sounds, version 4 -> version 5 (OptimFROG --preset max): tone 575 -> 575 (261) · chord 26 665 ->
#     17 276 (16 076) · pluck 13 557 -> 11 228 (6 310) · Notify Calendar 29 779 -> 24 338 (23 913). Chosen: the tone 32 768 "first" zoom
#     off; the chord 32 768 "first"; pluck and Calendar 16 384 "first" (Calendar left/right). Unpacked in 0.18 to 0.28 s each.
#     The recorded 70 (V4 MEASURED's set): version 4 4 388 876 -> version 5 4 278 035 bytes (2.53% less); OptimFROG 3 948 508 (version 4
#     11.15% larger, version 5 8.35%); the median against OptimFROG 1.122 -> 1.082. Smaller than OptimFROG on 5 of 70 (none before):
#     Windows Foreground 21 736 (22 113), Windows Message Nudge 17 756 (18 137), Windows Notify Email 21 795 (22 483), Windows Notify
#     System Generic 16 294 (17 203), Windows User Account Control 21 736 (22 110). Smaller than version 4 on 57; larger on 13, by 4 to
#     202 bytes (1 047 in all): the header's pick line (about 11 bytes) and the choices version 4 tried that V5's order does not (the
#     stereo pair and the zoom chosen by "first" tries, the cascade not tried with the other zoom); a sixth try would close it, at its time.
#     Chosen: "first" on 25, "all" on 45 (FG1 keeps the cascade: on these sounds, with version 4's settings, the first guess alone is
#     smaller on 25 and the cascade on 45, 4 902 796 against 4 393 186 bytes of body: FG's three sounds are not all sounds); block
#     16 384 on 62, 32 768 on 8; stereo lr 50, ms 16, ls 2, rs 1, one mono. Time, one core: packing 634 s -> 1 161 s (1.8x; part of it
#     while the AN16 trial ran beside it), unpacking 126 s -> 98 s. The version 5 reader read the 70 version 3 and the 70 version 4 files,
#     and the four sounds' version 3 and 4 files, exact. tests/ripple.eg 46 passed, 0 failed (E-08 added: 12).
#     AN16 over the 70 in order (scratchpad r5/mem.eg, each sound begun from the ones before it): 4 360 283 bytes of body fresh; carry 1
#     4 355 435 (0.11% less, smaller on 47), carry 2 4 353 126 (0.16%, smaller on 35), each the smaller of with and without. Not built:
#     an extra try a sound for 0.16%.
#     Not built, each a next piece: the header (410-414 bytes a file, AN5's proof: his to say), a prediction across the two channels
#     (~0.35% on Calendar), 1 024 taps, the speed of the prediction's search (orders to 63 at two block lengths), the block's length
#     chosen per block rather than per sound, the sixth try. Where Ripple lives next is Pillar's (Nexus pillar/spec/pillar.spec ADDENDUM
#     2026-12-21, S4 step 5): this round leaves it in Emerge media/, where it was.
# ── ADDENDUM 2026-12-21 — version 5, the sixth try (Nexus ledger 2026-12-21 e250) ──
# James Brooks, 2026-12-21, to the coder's "Add one more try so no sound comes out bigger than in version 4?": "Add the sixth try".
# SIX0 measured first (scratchpad r5/e1, the 13 sounds V5 MEASURED names, coded "all" at 16 384 with version 4's stereo, zoom on and off,
#     32 and 256 taps, by version 4's coder and by version 5's): one more try does not reach his end by itself. With 256 taps the orders to
#     63 (LO) make the cascade larger (zoom off 350 571 -> 351 298 bytes over the 13, on 355 859 -> 356 777); with 32 taps smaller over the
#     13 (354 164 -> 352 500) but larger on some (Windows Proximity Connection 80 957 -> 81 110); two sounds need version 4's stereo pair
#     (ding lr, Windows Startup rs: version 5's "first" singles chose ms); and the header's new pick line costs about 10 bytes a file.
#     On the 70 the "all" files with LO saved 41 252 bytes in all (30 of 42 smaller): LO is kept where it is smaller, not dropped.
# SIX so the sixth try is version 4's own search, kept whole inside version 5: the four signals each coded alone by the cascade (32,16,4,
#     zoom on, orders to 32) choose its pair; then "all" with orders to 32 at 16 384, zoom on and off with 32,16,4, and 256,16,4 with the
#     zoom that won. Its bytes are version 4's bytes. Beside it, version 5's tries as V5 says, on the pair the "first" singles choose. The
#     smallest file of all is kept, so none is larger than version 4 made it.
# SIX1 one search for both orders: each block's prediction is searched once; the best of the orders to 32 (version 4's) and the best of all
#     orders to 63 (LO) are both kept from the same estimates (the recursion's rows to 32 are the same numbers either way). No second search.
# SIX2 the header's "pick" line is written only for "first"; with none a version 5 file is "all", as every earlier file is. So the header of
#     an "all" file is as long as version 4's (only the version's digit differs) and version 4's search gives a file of version 4's length.
# SIX3 the cost: more tries (four cascade singles and three cascade tries beside V5's), so packing takes longer; unpacking is not changed.
# SIX MEASURED 2026-12-21 (scratchpad r5/bench6.eg, one sound at a time; every file packed, unpacked, its PCM's SHA-256 the source's):
#     the 13 that had grown come out version 4's size to the byte (Alarm02 37 882, Alarm10 52 140, Speech Sleep 44 223, Windows Critical
#     Stop 47 033, Windows Feed Discovered 4 324, Windows Information Bar 4 186, Windows Menu Command 5 716, Windows Navigation Start
#     3 504, Windows Proximity Connection 81 364, Windows Recycle 34 431, Windows Startup 5 378, chord 19 109, ding 15 587), each by
#     version 4's own search. The recorded 70: 4 388 876 -> 4 276 687 bytes (2.56% less; 1 348 under V5 MEASURED, the "all" files'
#     pick lines gone); smaller than version 4 on 57, the same on 13, larger on none; OptimFROG 3 948 508 (8.31% larger now; median
#     1.081); smaller than OptimFROG on the same 5. Chosen: "first" 23, "all" 47; block 32 768 on 8; stereo lr 51, ms 14, ls 2, rs 2,
#     one mono. The four sounds: tone 566 (575: its "all" file has no pick line), chord 17 276, pluck 11 228, Notify Calendar 24 338.
#     Time, one core: packing 634 s (version 4) -> 1 487 s (2.3x; V5 alone 1 161 s), unpacking 126 s -> 101 s. The reader read the 70
#     version 3, 4 and 5 (V5 MEASURED's) files, and the four sounds' version 3, 4 and 5 files, exact. tests/ripple.eg 47 passed, 0 failed
#     (E-09 added).
# ── ADDENDUM 2026-12-21 — version 6 (Nexus ledger 2026-12-21 e260) ──
# James Brooks, 2026-12-21: "build the next round. use my innovation framework. lenses. cross domain synthesis. invent, innovate, across all
#     domains, all published research papers, books, outliars, underrated people, anyone ahead of their time."
# R6G where the bytes are (SIX MEASURED's 70 against OptimFROG): 328 179 behind; 292 121 of it in the 47 "all" (cascade) files, 36 058 in
#     the 23 "first". The widest: Ring08 23 340, Ring09 23 168, Ring03 21 172, Ring05 17 826, Ring10 15 379, Alarm05 14 689.
# R6L his lenses (raid/pipeline/lenses), read on that gap:
#     first principles: a sample costs what its guess misses by; every number that shapes the guess is the guess.
#     contrast: three other coders measured on the same sounds (scratchpad r5/e3/codecs; someone else's each, the measure, not the method):
#       Monkey's Audio (Matthew Ashland) at -c5000 is larger than version 5 on 7 of 8 music sounds; TAK (Thomas Becker, one person) at -p4m
#       smaller on 7 of 8 (Alarm10 48 826 against 52 140, Alarm04 58 291 against 63 403); OptimFROG (Florin Ghido) smaller on all 8.
#     negative space: what is absent that the others have: orders above 63 (TAK's), a blend of the guesses (MPEG-4 ALS's RLS-LMS
#       combiner: Huang, Franti, Huang, Rahardja 2008; Bates and Granger 1969, "The Combination of Forecasts"), the other channel's error
#       at the same instant (Ghido 2003, DCC), a filter that sets its own speed (Arenas-Garcia, Figueiras-Vidal, Sayed 2006, IEEE TSP).
#     interstitial: SIX0: a better block prediction made the cascade worse: the fault is between the two, not in either.
#     inverse: what must be true so no speed has to be searched for? a filter that is not held back.
#     before the cause: the step (STEPS 4,4,4, 1/16) was never measured since version 1; under it the normalisation's cushion, n x 64
#       (st_up: en + n * 64), outweighs the history's energy whenever the cascade's input is quiet (a 256-tap history of misses near 3 holds
#       about 2 300; the cushion is 16 384), so the filter learns slowest where the sound is quietest. That is the deepest cause found.
#     fractal: choose-one repeats at every scale (pick per sample, order per block, try per file); the blend was measured at the sample's.
#     what if, counterfactual: what if the block's prediction were lower (orders 0 to 16)? measured: worse each time (below).
# R6T the trials (scratchpad r5/e2, exp2/exp3; 11 sounds: Ring09, Alarm10, Ring01, notify, tada, Windows Logoff Sound, Alarm04, Alarm06,
#     chord, pluck, Notify Calendar; bodies, "all", zoom off; base: version 5's 256,16,4, orders to 63, block 16 384 = 723 764 bytes):
#       orders capped at 0, 2, 4, 8, 16 for the cascade: 737 819 to 855 453 at cap 32 and below: refuted, not kept.
#       the blend as a sixth candidate (MIX: every guess and the other channel's miss, weights learnt): 735 395 at its best (cap 32 base
#         737 819, -0.33%); alone, 770 362 (+4.4%): the pick is already a good blend; not kept. The other channel's miss: 226 bytes: not kept.
#       a fast and a slow first stage blended (CV, Arenas-Garcia's scheme): the blend settles on the fast one (692 395 against step 1's
#         693 862): its gain is the speed, not the blend; not kept.
#       orders to 128 (R6O): 713 970 (-1.35%).  blocks 4 096 / 8 192 / 32 768: 732 713 / 725 554 / 732 639 in all, but Alarm10 48 396 at
#         4 096 against 51 793: per sound.  stages 1024,256,16: 713 024 (-1.48%); 256,32,16 720 944; 512,16,4 724 564.
#       the cushion (orders to 128, 256,16,4): 64 with step 4 713 970; 16: 704 424; 4: 695 325; 1: 693 878; 4 with step 2: 690 199.
#       together, 1024,256,16, cushion 4, steps 3,4,4: 683 517 (-5.56%); Ring09 150 912 (OptimFROG 139 656).
# R6O orders to 128: ORDS adds 80, 96, 112, 128; a file whose blocks go past 63 says "orders: 128" and each block's order is 8 bits; with no
#     orders line it is 6 bits, as before. One search gives the best to 32 (version 4's), to 63 (version 5's) and to 128.
# R6C the cushion: the normalisation is en + n x cushion; a file says "cushion: c" (1 to 64); with none it is 64, as every earlier file.
# R6S the steps and stages a file uses are already in its header (version 4's PR4): version 6's own tries name theirs.
# R6V version 6's tries, beside every try of version 5 (SIX, V5) kept as they are, the smallest file kept, so none is larger than today's:
#     "all", orders to 128, cushion 4, the cascade's pair and zoom from version 4's search: 256,16,4 with steps 2,4,4 at 16 384, then at
#     8 192 and, if that was smaller, at 4 096; then 1024,256,16 with steps 3,4,4 at the block that won.
# R6X the cost, said before it is measured: 1 024 taps make a sound that uses them about 4 to 5 times slower to pack and to unpack.
# R6R a version 6 file says version 6, so an older reader refuses it plainly; a version 6 file with no orders and no cushion line reads as
#     version 5's would. Versions 1 to 5 read as before.
# R6M MEASURED 2026-12-21 (scratchpad r5/bench7.eg, the 70 in four groups at once; every file packed, unpacked, its PCM's SHA-256 the
#     source's): 4 276 687 -> 4 148 876 bytes (2.99% less than SIX MEASURED; 5.47% less than version 4); smaller on 53, the same on 17,
#     larger on none; OptimFROG 3 948 508: 5.07% larger now (8.31% before; median 1.055, was 1.081); ahead of OptimFROG on the same 5.
#     Version 6's tries chosen on 53: 256,16,4 on 30 (block 16 384 on 21, 8 192 on 1, 4 096 on 8), 1024,256,16 on 23 (16 384 on 17,
#     8 192 on 3, 4 096 on 3); "first" 11 (23 before). The four sounds: as before (tone 566, chord 17 276, pluck 11 228, Notify Calendar
#     24 338: their smallest is still a version 5 try, written as version 6 with neither new line).
#     Time, summed per sound (four groups at once here, one at a time before, so a little high): packing 1 487 s -> 4 321 s (2.9 times),
#     unpacking 101 s -> 233 s (2.3 times). The reader read the 70's version 3, 4 and 5 files (V5 and SIX MEASURED's) and the four
#     sounds' version 3, 4, 5 and 6 files exact. tests/ripple.eg 51 passed, 0 failed (E-10 added).

# ── ADDENDUM 2026-12-22 — a field of nodes: WARP 2's ledger, its regression gate and a feedback loop, measured on the search (his) ──
# James Brooks, 2026-12-22, in order: "ripple should be a field of nodes right?" · "that would fix it right?" · "thats why its so big and
#   takes so long" · "measure. no the warp ledger prevents redundancy. regression gated. feedback loops. read its spec."
#   Read: Nexus warp/spec/warp-2.spec (its own project, Projects/1-Active/warp-2): the field graph (nodes are fields, edges constraints,
#   each step a link, 2026-12-10); UC2 the regression gate ("a new version kept only if no worse than the one before"; built for tries);
#   part 3 ("a try on a copy, weighed, promoted only if no worse"); UC13 the ledger as referential memory. Emerge emerge/lang/core/
#   regression.eg (a result refused when worse than what the ledger proved). Ripple's own: RD4 (the method picked on a cached copy).
# FN0 his framework. End state: Ripple packs as small as version 6 in much less time, its choices read from a ledger, not tried blind.
#     Have: the tries (encode_in), each a whole encode; their sizes; the gate (regression.eg); RD4 mapped. Gap: understanding (nothing
#     measured says how many tries repeat work, or whether a short copy chooses as the whole does). Before the cause: the search tries
#     every setting in full because nothing records what a try's cause already gave. Smallest piece: measure, change nothing in Ripple.
# FN1 the ledger (measured A). A try's prediction has a cause: per channel, the signal, the block, the picker, the steps, the cushion,
#     the order cap, the LPC rows, the lag rows, and the stages when the picker is "all" (a "first" file computes no stage, FG1); the
#     zoom is not in it (ZM1: the zoom changes the coder's contexts, not the prediction). Each channel keeps its own state (encode_with),
#     so a pair's channel predicts exactly as the one-signal try with the same cause. A try whose every channel's cause is already in
#     the sound's ledger repeats work; counted with the time it took.
# FN2 the gate on a short copy (measured B; RD4). The whole search run on the sound's first quarter, and on its first eighth; the try
#     that wins there made once in full, and the default try (v4's first: "all", block 16 384, zoom on, 32,16,4) made in full beside it;
#     the smaller kept (the gate: never larger than the default). Measured against version 6: bytes, time, files larger than version 6.
#     Every kept file unpacked and compared. The short copy is the coder's reading of "the cached sound", his to correct.
# FN3 the feedback (measured C): which tries win across the 70, read from the full trace: what the ledger would learn.
# FN MEASURED 2026-12-22 (scratchpad r5/v8: trace.eg, bench8.eg, tally.awk; the 70; every try's bytes equal to version 6's, every kept file
#     unpacked and its PCM's SHA-256 the source's). Version 6's search, traced: 3 959 s summed (some sounds four at a time, some two, some
#     one, so times compare within a sound, not with R6M's). Where it goes: the LPC analysis 52.8% (lpc_block: 17 orders x 4 precisions,
#     each order's residual over the whole block), the lag search 7.0%, the tries 40.1%. The analysis at 32 768 for "longer" alone is
#     12.9%; with its lags and its try 15.4%, for 742 bytes on 2 of the 70.
#   A the ledger: 314 tries and 22 analyses repeat a cause already in the sound's ledger (every sound: plain4 and plain, the zoom's other
#     half; every stereo sound: best and fb, already made one signal at a time; shorter sounds: the blocks that are one block whatever
#     their length): 193.6 s, 4.9% of the time, at no byte's cost. Real, and small.
#   B the gate on a short copy: the first quarter chooses as the whole does on 33 of 70; kept 4 187 327 bytes (+0.93%), larger than
#     version 6 on 42, in 49.5% of the time. The first eighth: 21 of 70, 4 218 660 (+1.68%), larger on 54, in 36.1%. The gate kept the
#     default on 1 and 2. Faster, never smaller (one sound 3 bytes smaller by a different pair). Refused as a default: it breaks R6V.
#   C the feedback: the winners are spread over nine tries (wide 21, wider 23, fb 9, wide4096 8, plain4 4, longer 2, long4, wide8192,
#     all0 1 each); summed over the sounds each won, what it saved over the next try: wide 14 503, wider 10 326, fb 9 515, wide4096 1 648,
#     longer 742, plain4 153, wide8192 114, long4 62, all0 36 bytes. No try can go free.
#   Found, not his question: one bench8 process held 6.6 GB with all three phases in one region and four at once crashed (Win32 has 16 GB);
#     version 6's search alone held 3.6 GB on Speech Off (one sound, 2 channels). Not looked into.
# FN READING (the coder's, his to correct): the field's ledger and gate are right for Ripple, and they pay where a cause repeats. The cause
#     of the time is upstream of the tries: each block's analysis is made in full for every order and precision, blind to what the block
#     before chose, and every candidate is summed to the last sample even when it is already proven worse. That is where his feedback
#     loop and his gate belong next: measured as FA below, before anything is built.
# FA the feedback loop and the gate inside the analysis (his words above; measured before built; the coder's names, his to rename).
# FA1 feedback: lpc_block tries first the three choices the call before it left (the best of every order, of orders to 63, of orders to
#     32: the block before, or the other channel of the same block); then every other order and precision in the order ORDS and PRECS give.
# FA2 the gate: a candidate's error sum is stopped as soon as its cost (769's formula, read every 256 samples) is strictly above every
#     best it could still become (the best of every order always; to 63 only if its order is; to 32 only if its order is). The sum of
#     absolute errors only grows and the cost only grows with it, so a stopped candidate could never have been chosen.
# FA3 the same choices: a tie is never stopped (strictly above), and a tie goes to the candidate earlier in ORDS and PRECS, as the strict
#     < of 770-792 gives today. So every file is the same bytes: measured on the 70 against version 6's, not argued.
# FA MEASURED 2026-12-22 (scratchpad r5/v9: ripple.eg is version 6 with FA in lpc_block; ab9.eg runs both analyses on the same signals
#     one after the other; count9.eg counts). The tables are the same on all 10 sounds tried (every 7th of the 70: str() of every block's
#     top, v5 and v4 rows equal), and two sounds packed whole are the same bytes as version 6's (Windows Ringout, Speech Off, SHA-256).
#     Time: 149.7 s -> 141.8 s (5.3% of the analysis; about 2.8% of packing); Ring05 6.7% slower. Why so little: the gate stops 70 to 90%
#     of the candidates, but only after 65 to 92% of their samples, because the cost is the log of the whole block's error sum and a
#     partial sum proves a candidate worse only near the end. Not built into Ripple: exact, but small.
# FG his next words, 2026-12-22: "regression gate. adapt to any node code in the ledger or memeor. then it tags or has metrics for
#     success with a uuid so it can understand how to improtbbv v". What the 70's records already say his gate would admit, strictly (no
#     sound larger than version 6): of the tries no later choice depends on (long4, all0, all1, wider), only all1 has never won: 161 s,
#     4.1% of the time. long4 won once (62 bytes), all0 once (36), wider 23 times: refused. With A's repeats (4.9%) and FA (about 2.8%),
#     about 11.8% faster at no byte's cost on the 70. Everything past that trades bytes for time, which needs his metric for success.
