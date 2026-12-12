// emerge/audio/tests/oracle/env-adsr.mjs — v1's ADSR through every scenario of v1's own env-adsr.test.mjs (attack, decay to sustain, release,
// retrigger mid-release, fast gates), every level written as a bit pattern: tests/golden/env-adsr.bits. A cross-check, not product.
//   node env-adsr.mjs <Eravos-Canvas>/tools/music/components/env-adsr/env-adsr.js <golden-dir>
import { createRequire } from "module";
import fs from "fs";
const dv = new DataView(new ArrayBuffer(8));
const bits = x => { dv.setFloat64(0, x); return dv.getUint32(0) + " " + dv.getUint32(4); };
const write = (file, ys) => { fs.writeFileSync(file, ys.map(bits).join("\n") + "\n"); console.log(file + ": " + ys.length); };
const [, , kernel, out] = process.argv;
const { ADSR } = createRequire(import.meta.url)(kernel);
const SR = 48000, ys = [];
const run = (e, n) => { for (let i = 0; i < n; i++) ys.push(e.next()); };
// the scenarios: THE SAME LIST is in tests/env-adsr.eg, in the same order
{ const e = ADSR(); e.set(0.1, 0.2, 0.5, 0.3, SR); e.gate(true); run(e, 5000); }
{ const e = ADSR(); e.set(0.001, 0.2, 0.5, 0.3, SR); e.gate(true); run(e, 48); run(e, 9600); run(e, 24000); e.gate(false); run(e, 14400); run(e, 4000); }
{ const e = ADSR(); e.set(0.05, 0.1, 0.8, 0.5, SR); e.gate(true); run(e, 14400); e.gate(false); run(e, 4800); e.gate(true); run(e, 4800); }
{ const e = ADSR(); e.set(0.003, 0.01, 1, 0.01, SR); for (let k = 0; k < 50; k++) { e.gate(k % 2 === 0); run(e, 300); } }
{ const e = ADSR(); e.set(0, -1, 1.7, 0, 44100); e.gate(true); run(e, 200); e.gate(false); run(e, 400); e.set(2, 3, -0.2, 4); e.gate(true); run(e, 2000); }
write(out + "/env-adsr.bits", ys);
