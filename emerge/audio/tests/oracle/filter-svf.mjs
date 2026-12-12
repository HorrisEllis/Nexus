// emerge/audio/tests/oracle/filter-svf.mjs — v1's filter-svf kernel on fixed inputs, its input and output written as exact bit patterns (each
// float32 sample as the double it is: high word, low word), the golden emerge/audio/tests/filter-svf.eg checks Emerge's kernel against, sample
// for sample (eravos.engine.spec EN3). A cross-check, not part of the product: it runs ERAVOS v1's own JavaScript, the thing being replaced.
//   node filter-svf.mjs <Eravos-Canvas>/tools/music/components/filter-svf/filter-svf.js <golden-dir>
import { createRequire } from 'module';
import fs from 'fs';
const [, , kernel, out] = process.argv;
const { SVF } = createRequire(import.meta.url)(kernel);
const SR = 48000, N = 6000;
const dv = new DataView(new ArrayBuffer(8));
const bits = x => { dv.setFloat64(0, x); return dv.getUint32(0) + ' ' + dv.getUint32(4); };
// a saw at 110 Hz with an impulse: rich in harmonics, so every response shows
const input = () => { const x = new Float32Array(N); for (let j = 0; j < N; j++) x[j] = 0.5 * (2 * ((110 * j / SR) % 1) - 1); x[0] += 1; return x; };
const scenes = {
  a: () => ({ frequency: 800, detune: 0, resonance: 0.7, gain: 0, mode: 0, stages: 1 }),       // lowpass, resonant
  b: () => ({ frequency: 300, detune: 600, resonance: 0.3, gain: 0, mode: 1, stages: 2 }),     // highpass, 24 dB, detuned
  c: () => ({ frequency: 1200, detune: 0, resonance: 0.4, gain: 9, mode: 5, stages: 1 }),      // bell +9 dB
  d: () => ({ frequency: 500, detune: 0, resonance: 0, gain: -6, mode: 7, stages: 1 }),        // high shelf -6 dB
  e: 'sweep',                                                                                  // lowpass 3 stages, cutoff swept per sample
  f: () => ({ frequency: 2500, detune: -300, resonance: 0.9, gain: 0, mode: 2, stages: 3 }),   // bandpass 3 stages, high resonance
  g: () => ({ frequency: 700, detune: 0, resonance: 0.2, gain: 4.5, mode: 6, stages: 1 }),     // low shelf
  h: () => ({ frequency: 900, detune: 0, resonance: 0.6, gain: 0, mode: 8, stages: 1 }),       // all-pass
};
for (const [name, o] of Object.entries(scenes)) {
  const k = SVF(); k.setRate(SR); const x = input(), y = new Float32Array(N);
  for (let j = 0; j < N; j += 128) {
    const n = Math.min(128, N - j); let P;
    if (o === 'sweep') { const f = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = 200 * Math.pow(2, 5 * (j + i) / N);
      P = { frequency: f, detune: [0], resonance: [0.5], gain: [0], mode: [0], stages: [3] }; }
    else { const q = o(); P = {}; for (const key in q) P[key] = [q[key]]; }
    k.process([x.subarray(j, j + n)], [y.subarray(j, j + n)], n, P);
  }
  fs.writeFileSync(`${out}/filter-svf-${name}.bits`, Array.from(y, (v, j) => bits(x[j]) + ' ' + bits(v)).join('\n') + '\n');
  console.log(`filter-svf-${name}.bits: ${N} samples`);
}
