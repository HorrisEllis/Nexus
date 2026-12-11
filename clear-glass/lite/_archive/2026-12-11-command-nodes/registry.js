'use strict';
/**
 * infer/registry.js — the engine's drawbridge, CRF-CIE-EG in its smallest form: the component registry and the interaction contract are the
 * .command nodes in nodes/command/ (the node envelope Clear Glass's registry already uses); the event gate and ledger are below.
 * James, 2026-12-11: ".command nodes... with events" · asked which reading: "drawbridge is the crf-cie-eg of the relevant system", in the
 * current node envelope.
 *
 *   load(dir)          → { commands: [node], route(method, path) → node | null }   a route no node declares is not served
 *   ledger(file)       → { emit(cmd, event, model, detail), since(seq) → lines }  an event its command does not list is refused, and said
 *
 * The ledger is plain text, one line each: <seq> <ms> <event> <model> <detail>. Append only (§7.8: ledgers, not logs).
 */
const fs = require('fs');
const path = require('path');
const { logError } = require('../logger');

// The node envelope's subset these nodes use: `key: value`, `key:` then an indented block of `  key: value` or `  - item`, `key: []`.
function parse(text) {
  const root = {};
  const stack = [{ ind: -1, obj: root }];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]; if (!raw.trim()) continue;
    const ind = raw.length - raw.trimStart().length; const line = raw.trim();
    while (stack.length > 1 && ind <= stack[stack.length - 1].ind) stack.pop();
    const top = stack[stack.length - 1];
    if (line.startsWith('- ')) { if (Array.isArray(top.obj)) top.obj.push(scalar(line.slice(2))); continue; }
    const m = line.match(/^([^:]+):(?: (.*))?$/); if (!m) continue;
    const key = m[1].trim(), val = m[2];
    if (val !== undefined && val !== '') { top.obj[key] = scalar(val); continue; }
    const next = lines.slice(i + 1).find(l => l.trim());
    const child = next && next.trim().startsWith('- ') ? [] : {};
    top.obj[key] = child; stack.push({ ind, obj: child });
  }
  return root;
}
function scalar(v) {
  if (v === '[]') return [];
  if (v === 'null') return null;
  if (v === 'true' || v === 'false') return v === 'true';
  if (/^-?\d+$/.test(v)) return Number(v);
  return v;
}

function load(dir) {
  const commands = [];
  let files = [];
  try { files = fs.readdirSync(dir).filter(f => f.endsWith('.command')).sort(); } catch (e) { logError('infer', `no command nodes at ${dir}: ${e.message}`); }
  for (const f of files) {
    try {
      const n = parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (n.type === 'command' && n.id && n.payload && n.payload.method) commands.push(n);
      else logError('infer', `${f} is not a command node (type, id, payload.method)`);
    } catch (e) { logError('infer', `${f} did not read: ${e.message}`); }
  }
  const byRoute = new Map(commands.map(n => [`${n.payload.method} ${n.payload.path}`, n]));
  return { commands, route: (method, p) => byRoute.get(`${method} ${p}`) || null, byId: (id) => commands.find(n => n.id === id) || null };
}

function ledger(file) {
  let seq = 0;
  try { const t = fs.readFileSync(file, 'utf8').trimEnd(); if (t) seq = Number(t.slice(t.lastIndexOf('\n') + 1).split(' ')[0]) || 0; } catch (_) {}
  const clean = (s) => String(s == null ? '-' : s).replace(/\s+/g, ' ').trim() || '-';
  return {
    emit(cmd, event, model, detail) {
      const allowed = cmd && cmd.payload && Array.isArray(cmd.payload.emits) ? cmd.payload.emits : [];
      if (!allowed.includes(event)) { logError('infer', `event ${event} refused: ${cmd ? cmd.id : 'no command'} does not list it in its emits`); return null; }
      seq += 1;
      const line = `${seq} ${Date.now()} ${event} ${clean(model)} ${clean(detail).slice(0, 300)}`;
      try { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.appendFileSync(file, line + '\n'); } catch (e) { logError('infer', e); }
      return line;
    },
    since(n) {
      let t = ''; try { t = fs.readFileSync(file, 'utf8'); } catch (_) { return ''; }
      return t.split('\n').filter(l => l && Number(l.split(' ')[0]) > (Number(n) || 0)).join('\n');
    },
  };
}

module.exports = { parse, load, ledger };
