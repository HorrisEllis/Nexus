// emerge/audio/tests/oracle/lfo.mjs — v1's LFO through every scenario of v1's own lfo.test.mjs (and each shape unipolar, faded, from a phase),
// each value written as a bit pattern: tests/golden/lfo.bits, which tests/lfo.eg must equal value for value. A cross-check, not product.
//   node lfo.mjs <Eravos-Canvas>/tools/music/components/lfo/lfo.js <golden-dir>
import { createRequire } from "module";
import fs from "fs";
const dv = new DataView(new ArrayBuffer(8));
const bits = x => { dv.setFloat64(0, x); return dv.getUint32(0) + " " + dv.getUint32(4); };
const write = (file, ys) => { fs.writeFileSync(file, ys.map(bits).join("\n") + "\n"); console.log(file + ": " + ys.length); };
const [, , kernel, out] = process.argv;
const { LFO } = createRequire(import.meta.url)(kernel);
const SR = 1000, ys = [];
const take = (o, sec) => { const l = LFO(); l.set(o, SR); l.reset(); for (let i = 0; i < sec * SR; i++) ys.push(l.next()); };
// the scenarios: THE SAME LIST is in tests/lfo.eg (SCENES), in the same order
take({ shape: 0, rate: 2 }, 5);
for (let s = 0; s < 8; s++) { take({ shape: s, rate: 3 }, 2); take({ shape: s, rate: 3, unipolar: true }, 2); }
take({ shape: 5, rate: 4 }, 2); take({ shape: 6, rate: 2 }, 3); take({ shape: 5, rate: 5 }, 1);
take({ shape: 4, rate: 1, fade: 1 }, 2); take({ shape: 2, rate: 1, phase: 0.5 }, 0.01);
take({ shape: 7, rate: 2, lean: 0.8 }, 2); take({ shape: 7, rate: 2, lean: -0.8 }, 2);
for (const lean of [-1, -0.5, 0.5, 1]) take({ shape: 7, rate: 3, lean }, 3);
take({ shape: 1, rate: 47.3, phase: 1.75, fade: 0.25 }, 1); take({ shape: 6, rate: 0.005 }, 1); take({ shape: 3.9, rate: 80 }, 0.5);
write(out + "/lfo.bits", ys);
