# CHANGELOG 0.60.900 — EMG33 version 2: the boundary found becomes the fix (EMG33c)

James Brooks, 2026-12-13: "Each problem or constraint can be solved. Self correcting?" · "So yeah, so sigmas and deltas" · "Needs to be in the
actual projects branch."

- `emerge/media/emg33.eg`, format version 2: a fifth candidate, "repeat the last sample", offered per block only where the block's measured
  delta (what repeating would cost against what its prediction would cost) says it pays; one bit per block tells the decoder. No threshold.
  Version 1 files still decode.
- The variance set (Looking-Glass report section 11, 17 signals): all bit-exact; square 339,875 -> 10,414 bytes (3.7x under WavPack);
  impulses 1,802 -> 819; the other 15 within +1 to +18 bytes. Smallest of FLAC (strongest), WavPack 8 and ALAC on 16 of 17 (was 15).
- Registered predictions: attempt 1 (a fixed candidate) FAILED, kept as a patch; attempt 2 FAILED narrowly (clipped +4 B; four signals over
  the 4-byte bound). Both logged in Looking-Glass's map with what each taught. Next: the estimate reads the cascade's own recent error.
- The compiler repaired: 0.60.898 had re-embedded crf.eg without its import mapping, so nothing using the drawbridge built. Restored; the
  compiler rebuilt from itself, fixed point 986448ff.
