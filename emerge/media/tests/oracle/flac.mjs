// emerge/media/tests/oracle/flac.mjs — ERAVOS v1's own FLAC encoder (Eravos-Canvas tools/music/core/codecs.js) on fixed audio, and ffmpeg's FLAC
// beside it, written as the goldens emerge/media/tests/flac.eg checks Emerge's codec against. A cross-check, not part of the product: it runs
// v1's JavaScript (the encoder being carried over) and ffmpeg (an independent decoder and a second encoder: LPC, stereo, partitions).
//   node flac.mjs <Eravos-Canvas>/tools/music/core/codecs.js <golden-dir>
// Per case <name>: <name>.in (each channel's float32 samples as bit patterns, one line a sample: "hi lo" per channel), <name>.v1.flac (v1's
// bytes), <name>.v1.pcm (ffmpeg's decode of v1's file: s16le or s32le, interleaved), <name>.ff.flac (ffmpeg -compression_level 12 of v1's
// quantised samples) and <name>.ff.pcm (ffmpeg's decode of it).
import fs from 'fs';
import { execFileSync } from 'child_process';
const [, , codecs, out] = process.argv;
await import(codecs);
const C = globalThis.Codecs;
const dv = new DataView(new ArrayBuffer(8));
const bits = x => { dv.setFloat64(0, x); return dv.getUint32(0) + ' ' + dv.getUint32(4); };
let s = 99; const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
const SR = 44100;
const cases = {
  // the names, their channels, length, bits and signal: THE SAME LIST is in tests/flac.eg
  'stereo16': { nc: 2, n: 11025, bps: 16, f: (c, j) => 0.6 * Math.sin(2 * Math.PI * (220 + 110 * c) * j / SR) + 0.05 * (rnd() - 0.5) },
  'stereo24': { nc: 2, n: 9000, bps: 24, f: (c, j) => 0.7 * Math.sin(2 * Math.PI * 330 * j / SR + c) * Math.exp(-j / 6000) },
  'mono16-short': { nc: 1, n: 1000, bps: 16, f: (c, j) => (j % 100) / 50 - 1 },
  'silence': { nc: 2, n: 5000, bps: 16, f: () => 0 },
  'noise24': { nc: 1, n: 4500, bps: 24, f: () => rnd() * 2 - 1 },
  'clip16': { nc: 2, n: 4096, bps: 16, f: (c, j) => 1.5 * Math.sin(2 * Math.PI * 50 * j / SR) },
};
for (const [name, k] of Object.entries(cases)) {
  const ch = []; for (let c = 0; c < k.nc; c++) ch.push(new Float32Array(k.n));
  for (let j = 0; j < k.n; j++) for (let c = 0; c < k.nc; c++) ch[c][j] = k.f(c, j);
  const buf = { numberOfChannels: k.nc, length: k.n, sampleRate: SR, getChannelData: (i) => ch[i] };
  const lines = []; for (let j = 0; j < k.n; j++) { const row = []; for (let c = 0; c < k.nc; c++) row.push(bits(ch[c][j])); lines.push(row.join(' ')); }
  fs.writeFileSync(`${out}/${name}.in`, lines.join('\n') + '\n');
  const v1 = Buffer.from(C.flac(buf, k.bps)); fs.writeFileSync(`${out}/${name}.v1.flac`, v1);
  const fmt = k.bps === 16 ? 's16le' : 's32le';
  const dec = (f) => execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', fmt, '-'], { maxBuffer: 1 << 28 });
  fs.writeFileSync(`${out}/${name}.v1.pcm`, dec(`${out}/${name}.v1.flac`));
  // ffmpeg's own FLAC of the same quantised samples (from v1's decode, so the same integers), at its strongest setting
  const raw = `${out}/${name}.v1.pcm`;
  const args = ['-v', 'error', '-y', '-f', fmt, '-ar', String(SR), '-ac', String(k.nc), '-i', raw, '-c:a', 'flac', '-compression_level', '12'];
  if (k.bps === 24) args.push('-sample_fmt', 's32', '-bits_per_raw_sample', '24');
  execFileSync('ffmpeg', [...args, `${out}/${name}.ff.flac`]);
  fs.writeFileSync(`${out}/${name}.ff.pcm`, dec(`${out}/${name}.ff.flac`));
  console.log(`${name}: v1 ${v1.length} B, ffmpeg ${fs.statSync(`${out}/${name}.ff.flac`).size} B`);
}
