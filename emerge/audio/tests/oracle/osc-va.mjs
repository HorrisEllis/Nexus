// emerge/audio/tests/oracle/osc-va.mjs — v1's VA oscillator rendered as v1's own osc-va.test.mjs renders it (each shape at 441, 4410 and 1470
// Hz, pulse widths, the clamps), every sample written as a bit pattern: tests/golden/osc-va.bits. A cross-check, not product.
//   node osc-va.mjs <Eravos-Canvas>/tools/music/components/osc-va/osc-va.js <golden-dir>
import { createRequire } from "module";
import fs from "fs";
const dv = new DataView(new ArrayBuffer(8));
const bits = x => { dv.setFloat64(0, x); return dv.getUint32(0) + " " + dv.getUint32(4); };
const write = (file, ys) => { fs.writeFileSync(file, ys.map(bits).join("\n") + "\n"); console.log(file + ": " + ys.length); };
const [, , kernel, out] = process.argv;
const { VA } = createRequire(import.meta.url)(kernel);
const SR = 48000, v = VA(), ys = [];
function render(fn, f0, N) { const dt = f0 / SR; let ph = 0; for (let i = 0; i < N; i++) { ys.push(fn(ph, dt)); ph += dt; if (ph >= 1) ph -= 1; } }
// the scenarios: THE SAME LIST is in tests/osc-va.eg, in the same order
for (const f0 of [441, 4410, 1470]) {
  render(v.saw, f0, 3000); render(v.square, f0, 3000); render((p, d) => v.pulse(p, d, 0.25), f0, 3000); render((p) => v.tri(p), f0, 3000);
}
for (const w of [0.01, 0.1, 0.5, 0.73, 0.99]) render((p, d) => v.pulse(p, d, w), 997, 6000);
for (const s of [0, 1, 2, 3]) render((p, d) => v.sample(s, p, d, 0.3), 12345.6, 4000);
write(out + "/osc-va.bits", ys);
