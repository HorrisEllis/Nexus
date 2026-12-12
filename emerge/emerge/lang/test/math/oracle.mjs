// lang/test/math/oracle.mjs — V8's own Math on fixed inputs, written as exact bit patterns: the answers <emerge>/math.eg is checked against,
// bit for bit (math.test.eg). A cross-check, not part of the product: it runs V8, the thing Emerge's maths must equal (ERAVOS v1 runs on it).
// Written by Node 22 (V8 12.4.254), the V8 that ran v1's oracles.   node oracle.mjs > math.ref
let s = 12345; const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
const dv = new DataView(new ArrayBuffer(8));
const bits = x => { dv.setFloat64(0, x); return dv.getUint32(0) + ' ' + dv.getUint32(4); };
const xs = [];
for (let i = 0; i < 1200; i++) xs.push((rnd() * 2 - 1) * Math.pow(2, Math.floor(rnd() * 40) - 20));
for (const v of [0.5, 1, 2, 10, 100, 1000, 1e5, 1e-5, 3.14159, 1.5707963267948966, 0.7853981633974483, 440, 48000, 0.25, 22.5, 709, 745, 3.4e38, 1.2e-38, 1e-45, 823550, 1e6, 12345678.9, 1e10, 1e22, 1e100, 1.7976931348623157e308, 6381956970095103 * 2 ** 797])
  xs.push(v, -v);
const out = [];
for (const x of xs) {
  const y = rnd() * 8 - 4, a = Math.abs(x), l = x <= 0 ? (-x || 1) : x, sx = a > 1 ? x / 1e6 : x;
  const v = [Math.sin(x), Math.cos(x), Math.tan(x), Math.exp(x), Math.expm1(x), Math.log(l), Math.log2(l), Math.log10(l), Math.tanh(x),
    Math.atan(x), Math.asin(sx), Math.pow(a, y), Math.atan2(x, y), Math.pow(2, y * 3), Math.fround(x), Math.round(x * 100),
    Math.imul(Math.floor(x * 1e6) | 0, 1103515245), Math.hypot(x, y)];
  out.push([x, y, ...v].map(bits).join(' '));
}
console.log(out.join('\n'));
