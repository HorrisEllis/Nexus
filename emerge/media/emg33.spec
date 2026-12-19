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
