# emerge/media/media.spec — media codecs in Emerge, agnostic: FLAC first (Looking Glass apps/emergence map EMG27), his own format next (EMG33).
# Owner: James Brooks (the formats he wants, the names). The coder's part (the port, the decoder, the tests) is named as the coder's.
# His words: 2026-12-10 "we make our own ffmeg." · "encoding and decoding the audio source." · "we make the encoding, the file extension, and
#   the audio engine, and the druve'" · 2026-12-11 "i then wnat the lossless encoder".
# Home: here, in Emerge beside emerge/audio, the coder's reading of his "you should be using emerge in nexus so you improve it" (to confirm);
# EMG27's zips-src/media/ in Looking Glass wraps it. A borrowed standard, said: FLAC (Xiph.Org, RFC 9639) is another's format, at the edge.

flac:
  status: BUILT
  at: "2026-12-12"
  version: 0.60.895
  what: "flac.eg — ERAVOS v1's encoder (codecs.js: fixed predictors 0-4, Rice2, CONSTANT, VERBATIM, CRC-8/16, TPDF dither seed 7) line for line,
    and a decoder for any FLAC (LPC, fixed, constant, verbatim, wasted bits, partitioned Rice/Rice2 with escapes, three stereo modes, both CRCs)"
  proof: "tests/flac.eg 24/24: F-01 Emerge writes v1's bytes (6 cases: 16 and 24 bit, mono, silence, noise, clipping); F-02 v1's files decoded to
    ffmpeg's integers; F-03 ffmpeg -compression_level 12 files (LPC to order 14, mid/side) decoded to ffmpeg's integers; F-04 lossless round trip"
  open: "the MD5 in STREAMINFO is left zero, as v1 (allowed); v1's encoder is fixed-predictor only: ffmpeg's LPC files are smaller (stereo16
    ~31 KB of audio frames against v1's 36 KB) — a stronger encoder (LPC, partitions, stereo) is EMG33's 'our own compression after'"

next (superseded 2026-12-12 by the ADDENDUM below, kept §0.3):
  EMG33_our_own_format: "his: the header in CRF-CIE-EG, the samples lossless first, our own compression after; tempo, tags and the graph that
    made the sound ride along; its size against FLAC and WavPack on the same files. Open, his: the extension's name."

# ── ADDENDUM 2026-12-12 (0.60.897) — EMG33 built: our own format and encoder (his) ──
# James Brooks, 2026-12-12: "okay but im saying our own audio file, our own encoder." · "ourur encoder".
emg33:
  status: BUILT
  at: "2026-12-12"
  version: 0.60.897
  spec: emg33.spec (its own file: layout, stages, proof, bias, open)
  what: "emg33.eg — block linear prediction, a cascade of three normalised LMS filters, the coded stage chosen by both sides' recent error,
    adaptive range coding; the header CRF-CIE-EG; every byte proven (header, body, PCM)"
  proof: "tests/emg33.eg 24/24; 17 recordings round trip PCM-identical; smaller than FLAC's and WavPack's strongest on all 17 (held-out median
    4.88 %, tuned median 1.77 %)"
  open: "the name and extension (his); levels; the graph riding along; a seek table; decode 1.6-2.2x real time in stereo"
