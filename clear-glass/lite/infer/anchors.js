'use strict';
/**
 * infer/anchors.js — the node anchors, one line each: `<provider> <role> <selector>`. A pick (the click picker) replaces the line
 * for its provider and role; a selector that matched by itself is kept only if no line is there yet. Plain text, no JSON (James,
 * 2026-12-11: "no json! least amount of tokens."). Through paths.js, as every file that touches disk in this repo.
 */
const fs = require('fs');
const path = require('path');
const { getUserDataPath } = require('../paths');

const FILE = () => path.join(getUserDataPath(), 'anchors');

function load() {
  const out = {};
  let text = '';
  try { text = fs.readFileSync(FILE(), 'utf8'); } catch (_) { return out; }
  for (const line of text.split('\n')) {
    const m = line.match(/^(\S+) (\S+) (.+)$/);
    if (m) (out[m[1]] = out[m[1]] || {})[m[2]] = m[3];
  }
  return out;
}

function save(all) {
  const lines = [];
  for (const p of Object.keys(all).sort()) for (const r of Object.keys(all[p]).sort()) lines.push(`${p} ${r} ${all[p][r]}`);
  fs.mkdirSync(path.dirname(FILE()), { recursive: true });
  fs.writeFileSync(FILE(), lines.join('\n') + '\n');
}

// picked: a person chose it, it wins. found: the first built-in selector that matched, kept only where nothing is.
function learn(provider, picked, found) {
  const all = load(); const mine = all[provider] = all[provider] || {};
  let changed = false;
  for (const [r, s] of Object.entries(picked || {})) if (s && mine[r] !== s) { mine[r] = s; changed = true; }
  for (const [r, s] of Object.entries(found || {})) if (s && !mine[r]) { mine[r] = s; changed = true; }
  if (changed) save(all);
  return mine;
}

function forget(provider, role) {
  const all = load(); if (!all[provider]) return;
  if (role) delete all[provider][role]; else delete all[provider];
  save(all);
}

module.exports = { FILE, load, save, learn, forget };
