'use strict';
/**
 * infer/records.js — every ask a .job, every answer a .response, as Clear Glass's downloads manager keeps them
 * (clear-glass/src/downloads/artifact-chat-index.js: "redundant backups, and fallback chains. index.db. and .response."). James, 2026-12-11:
 * ".job .response. look at clearglass downlaod manager." The same rules:
 *   - the .response is the raw answer and the source of truth, written and fsynced before anything points at it;
 *   - the .job is the ask, rewritten as it moves (queued → typed → sent → answering → done | failed), so nothing in flight lives only in memory
 *     (his 2026-11-14: "persistence is non negiatiable"); a job found unfinished when the engine starts is marked interrupted, and said;
 *   - the index is the ledger (infer/ledger.js), disposable beside these: every line names its job.
 * Both files are the node envelope Clear Glass's nodes use (key: value, the texts as | blocks), no JSON. Written here without a YAML library:
 * electron stays this folder's only dependency.
 *
 *   userData/jobs/<id>.job        userData/responses/<id>.response
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { getUserDataPath } = require('../paths');

const dirs = (root) => ({ jobs: path.join(root, 'jobs'), responses: path.join(root, 'responses') });

// a value on one line when it can be, else a | block (each line indented under its key)
function line(key, v, ind) {
  const pad = ' '.repeat(ind);
  if (v === null || v === undefined) return `${pad}${key}: null`;
  if (typeof v === 'number' || typeof v === 'boolean') return `${pad}${key}: ${v}`;
  const s = String(v);
  if (s.includes('\n') || /^[\s>|&*!%@`'"#{[\-?:,]|: | #|\s$/.test(s) || s === '' || /^(null|true|false|-?\d+(\.\d+)?)$/.test(s)) {
    return `${pad}${key}: |-\n` + s.split('\n').map(l => `${pad}  ${l}`).join('\n');
  }
  return `${pad}${key}: ${s}`;
}
function envelope(type, id, payload, meta) {
  const now = Date.now();
  const top = [['envelope', 1], ['uuid', `nexus-export-${type}-${id}`], ['type', type], ['id', id], ['context', meta.context], ['intent', meta.intent],
    ['summary', meta.summary], ['system', 'clear-glass'], ['source', 'clear-glass/lite/infer/engine.js'], ['exported_at', now]];
  return top.map(([k, v]) => line(k, v, 0)).join('\n') + '\ntags:\n  - clear-glass\n  - lite\n  - ' + type + '\npayload:\n'
    + Object.entries(payload).map(([k, v]) => line(k, v, 2)).join('\n') + '\n';
}
// the subset written above, read back: top keys, payload's keys, | blocks
function read(text) {
  const out = { payload: {} };
  const L = text.split('\n');
  for (let i = 0; i < L.length; i++) {
    const m = L[i].match(/^( *)([\w.-]+):(?: (.*))?$/); if (!m) continue;
    const ind = m[1].length, key = m[2]; let v = m[3];
    if (v === '|-' || v === '|') { const body = []; while (i + 1 < L.length && (L[i + 1].startsWith(' '.repeat(ind + 2)) || L[i + 1] === '')) { body.push(L[++i].slice(ind + 2)); } while (body.length && body[body.length - 1] === '') body.pop(); v = body.join('\n'); }
    else if (v === undefined) continue;
    else if (v === 'null') v = null; else if (/^-?\d+(\.\d+)?$/.test(v)) v = Number(v); else if (v === 'true' || v === 'false') v = v === 'true';
    if (ind === 2) out.payload[key] = v; else if (ind === 0) out[key] = v;
  }
  return out;
}
function writeSync(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  const fd = fs.openSync(tmp, 'w'); fs.writeSync(fd, text); fs.fsyncSync(fd); fs.closeSync(fd);
  fs.renameSync(tmp, file);
}

function create(root = getUserDataPath()) {
  const d = dirs(root);
  const jobFile = (id) => path.join(d.jobs, `${id}.job`);
  const respFile = (id) => path.join(d.responses, `${id}.response`);
  return {
    dirs: d,
    newId: () => 'job-' + Date.now().toString(36) + '-' + crypto.randomBytes(3).toString('hex'),
    // the ask, as it is now: { id, model, provider, state, prompt, asked_at, why, response, door_job }
    job(j) {
      writeSync(jobFile(j.id), envelope('job', j.id, { model: j.model, provider: j.provider, state: j.state, door_job: j.door_job || null,
        asked_at: j.asked_at, changed_at: Date.now(), why: j.why || null, response: j.response || null, prompt: j.prompt },
      { context: 'clear-glass lite: one ask of a web login, kept as it moves', intent: null, summary: `${j.state} · ${j.model}` }));
    },
    // the answer, raw: the source of truth
    response(j, text, ms) {
      const id = j.id;
      writeSync(respFile(id), envelope('response', id, { job_id: j.id, model: j.model, provider: j.provider, door_job: j.door_job || null,
        captured_at: Date.now(), ms, chars: text.length, content_hash: 'sha256:' + crypto.createHash('sha256').update(text).digest('hex'), text },
      { context: 'clear-glass lite: the raw answer of one web ask, its source of truth', intent: null, summary: `${text.length} ch from ${j.model}` }));
      return path.join('responses', `${id}.response`);
    },
    readJob: (id) => { try { return fs.readFileSync(jobFile(id), 'utf8'); } catch (_) { return null; } },
    readResponse: (id) => { try { return fs.readFileSync(respFile(id), 'utf8'); } catch (_) { return null; } },
    // one line each, newest last: <id> <state> <model> <asked_at>
    list() {
      let fl = []; try { fl = fs.readdirSync(d.jobs).filter(f => f.endsWith('.job')); } catch (_) { return []; }
      return fl.map(f => read(fs.readFileSync(path.join(d.jobs, f), 'utf8'))).filter(n => n.id)
        .sort((a, b) => (a.payload.asked_at || 0) - (b.payload.asked_at || 0));
    },
    // the jobs a restart left unfinished: marked interrupted, each said once
    interrupted() {
      const out = [];
      for (const n of this.list()) {
        if (['done', 'failed', 'interrupted'].includes(n.payload.state)) continue;
        this.job({ id: n.id, ...n.payload, state: 'interrupted', why: `Clear Glass Lite stopped while it was ${n.payload.state}; ask again` });
        out.push(n.id);
      }
      return out;
    },
  };
}

module.exports = { create, envelope, read };
