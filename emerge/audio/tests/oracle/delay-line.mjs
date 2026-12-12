// emerge/audio/tests/oracle/delay-line.mjs — v1's delay-line kernel on fixed inputs, its input and output written as exact bit patterns (each
// float32 sample as the double it is: high word, low word), the golden emerge/audio/tests/delay-line.eg checks Emerge's kernel against, sample
// for sample (eravos.engine.spec EN3). A cross-check, not part of the product: it runs ERAVOS v1's own JavaScript, the thing being replaced.
//   node delay-line.mjs <Eravos-Canvas>/tools/music/components/delay-line/delay-line.js <golden-dir>
import { createRequire } from 'module';
import fs from 'fs';
const [, , kernel, out] = process.argv;
const { Delay, DELAY_PARAMS } = createRequire(import.meta.url)(kernel);
const SR = 48000, N = 12000;
const DEF = Object.fromEntries(DELAY_PARAMS.map(p => [p.name, p.defaultValue]));
const dv = new DataView(new ArrayBuffer(8));
const bits = x => { dv.setFloat64(0, x); return dv.getUint32(0) + ' ' + dv.getUint32(4); };
const input = () => { const x = new Float32Array(N); for (let j = 0; j < N; j++) x[j] = 0.5 * Math.sin(2 * Math.PI * 220 * j / SR) * (j < 3000 ? 1 : 0); x[0] += 1; return x; };
const scenes = {
  // tape: feedback through damp, low cut and drive, an LFO on the time
  a: (j) => ({ time: 0.01, feedback: 0.7, damp: 3000, lowcut: 200, drive: 6, mix: 0.6, mode: 0, modDepth: 3, modRate: 2 }),
  // digital: the time changes at 6000 and cross-fades, no filters
  b: (j) => ({ time: j < 6000 ? 0.01 : 0.004, feedback: 0.5, damp: 22000, lowcut: 1, drive: 0, mix: 1, mode: 1, modDepth: 0, modRate: 0.5 }),
  // freeze after the input: what is in the line loops exactly; sync at 140 bpm
  c: (j) => ({ sync: 0.25, bpm: 140, feedback: 0.9, damp: 6000, lowcut: 80, drive: 0, mix: 0.5, mode: 0, freeze: j >= 6000 ? 1 : 0 }),
};
for (const [name, o] of Object.entries(scenes)) {
  const k = Delay(); k.setRate(SR, 1); const x = input(), y = new Float32Array(N);
  for (let j = 0; j < N; j += 128) { const q = o(j), P = {}; for (const key in DEF) P[key] = [q[key] !== undefined ? q[key] : DEF[key]];
    k.process([x.subarray(j, j + 128)], [y.subarray(j, j + 128)], Math.min(128, N - j), P); }
  fs.writeFileSync(`${out}/delay-line-${name}.bits`, Array.from(y, (v, j) => bits(x[j]) + ' ' + bits(v)).join('\n') + '\n');
  console.log(`delay-line-${name}.bits: ${N} samples`);
}
