'use strict';
/**
 * infer/ledger.js — the engine's event ledger: one plain-text line per event, append only (§7.8: ledgers, not logs), the index over the .job
 * and .response files (infer/records.js), as the downloads manager's index sits over its .response files: disposable beside them.
 *   <seq> <ms> <event> <model> <job> <detail…>
 * The events and the hooks that read them are declared in the model server's drawbridge, inference/drawbridge/drawbridge.eg (web_events). James,
 * 2026-12-11: "the core.eg file is the drawbridge" · "inference." (This was infer/registry.js's ledger; its .command-node gate is archived.)
 */
const fs = require('fs');
const path = require('path');
const { logError } = require('../logger');

function ledger(file) {
  let seq = 0;
  try { const t = fs.readFileSync(file, 'utf8').trimEnd(); if (t) seq = Number(t.slice(t.lastIndexOf('\n') + 1).split(' ')[0]) || 0; } catch (_) {}
  const clean = (s) => String(s == null ? '-' : s).replace(/\s+/g, ' ').trim() || '-';
  return {
    emit(event, model, job, detail) {
      seq += 1;
      const l = `${seq} ${Date.now()} ${clean(event)} ${clean(model)} ${clean(job)} ${clean(detail).slice(0, 300)}`;
      try { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.appendFileSync(file, l + '\n'); } catch (e) { logError('infer', e); }
      return l;
    },
    since(n) {
      let t = ''; try { t = fs.readFileSync(file, 'utf8'); } catch (_) { return ''; }
      return t.split('\n').filter(l => l && Number(l.split(' ')[0]) > (Number(n) || 0)).join('\n');
    },
  };
}

module.exports = { ledger };
