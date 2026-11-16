'use strict';
/**
 * idearium/lib/emerge-rung.cjs — the Emerge rung: a planned JS file written in Emerge, checked by Emerge's compiler, retried with what failed,
 * built to JavaScript and judged by its expectation test (EMB1, 0.60.421). Map: docs/2026-10-17-pieces-not-order-phasemap.spec EMB1.
 *
 * James, 2026-11-06: "emerge, we need to get it coding remember. thats why emerge is important, also the test env, using the test file for
 * expectation, the primitive also, then emerge can also verify itself with the compiler." · "yes basically nexus holds as much complexity as
 * possible, agent tools, context per gate, component registry as the spine so components can be dumb. also the retry engine for emerge."
 *
 * Nexus holds the complexity, the brick stays dumb: the caller hands in the agent (ask), the expectation (expect) and the gate's context; this
 * only runs the loop. Emerge is another system, reached through its command line (node emerge/emerge/cli.js lang-check | lang-build), never its
 * files (AXIOMS §5.15).
 *
 *   createRung({ root, ask, expect, maxTries, timeoutMs, cli })
 *     ask(message, { tryNo })       → the agent's reply text (Nexus's agent call: WARP, the gate's context, its tools)
 *     expect({ file, files })       → { ok, why } — the brick's expectation test over the built files (TF1, in the shadow)
 *   rung.build({ file, exports, expectation, context }) → { ok, why, tries: [{ n, stage, why, ms }], source, files }
 *     stages: no-code · compile (Emerge's compiler: line, column, why) · build · exports (a planned name not defined) · expect · pass
 *     each failure goes into the next try word for word — the retry engine for Emerge; after maxTries it says why and stops
 *   files (on pass) — what lands, beside the planned file:  <dir>/<name>.eg (the source) · <dir>/<name>.eg.js (built) · _emerge/** (Emerge's
 *     runtime, once at the root) · <file> (three lines: the runtime, then the module's top-level functions as plain exports)
 *   brief(), extract(), adapter() are pure and exported for the tests.
 *
 * EMB2 (2026-11-15), James: "like the pipeline can build all of this if we get ollama working with emerge and the pipeline":
 *   - the card is Emerge's own (rung.card(): eg run lang/cie/card.main.eg, generated from its map of itself); no card → stage no-card, stopped
 *   - a planned .eg file is built as itself (build({ file: 'x.eg', test: { path, text } })): checked by eg check in a shadow of its system's
 *     .eg files (its uses read), retried with what failed, its planned .test.eg run by eg test (stage test); only the .eg lands
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');

const MODULE_ID = 'idearium.lib.emerge-rung';
// EMB2 slice b (2026-11-15): the card that teaches a model Emerge is Emerge's own (emerge/emerge/lang/cie/card.eg), generated from its map of
// itself (cie/self.eg: every builtin with its arguments), read through Emerge's command line (eg run lang/cie/card.main.eg). The hand-written
// card of 2026-11-06 said "No imports" and named none of the file, folder or process builtins; it is gone, not kept as a fallback (§16.5):
// without Emerge's card the rung stops and says so (stage no-card).

const _q = (s) => String(s == null ? '' : s);
const isEg = (f) => /\.eg$/.test(_q(f));
// EMB2 slice e (2026-11-15), James: "ollama should start a fresh session, using the gates for context, and the previous failure mode or fault".
// Each try is one fresh message; history is what Nexus's failure record holds for this place (handed in by the caller), shown every try.
function brief({ file, exports = [], expectation = null, context = '', feedback = null, card = null, history = null } = {}) {
  const names = exports.map(e => (typeof e === 'string' ? e : e.name)).filter(Boolean);
  const eg = isEg(file);
  return [
    card || "(Emerge's card was not given)",
    '',
    eg ? `Write the Emerge module ${file}.` : `Write the Emerge module that becomes ${file}.`,
    names.length ? `It must define these top-level functions (they are its exports): ${names.join(', ')}.` : 'Its top-level functions are its exports.',
    expectation ? (eg ? `\nIt must pass this Emerge test file (run with eg test, beside it):\n\`\`\`eg\n${_q(expectation).slice(0, 6000)}\n\`\`\``
      : `\nIt must pass this test (the expectation, run against its exports):\n\`\`\`js\n${_q(expectation).slice(0, 6000)}\n\`\`\``) : '',
    context ? `\nWhat Nexus holds for this piece:\n${_q(context).slice(0, 3000)}` : '',
    history ? `\nWhat failed here before (Nexus's failure record) — do not repeat it:\n${_q(history).slice(0, 2000)}` : '',
    feedback ? `\nYOUR LAST TRY FAILED — fix exactly this, keep what was right:\n${_q(feedback).slice(0, 2000)}` : '',
    '\nReply with only the Emerge code in one fenced code block (```eg). No explanation.',
  ].filter(x => x !== '').join('\n');
}

/** EMB2 slice e: the failure record's entries (Cortex GET /api/failure-modes → failureModes) for these places (a where that equals or
 *  starts with one of them), as the brief's lines, most occurrences first; null when there are none. Pure. */
function historyFrom(modes, places = [], { limit = 6 } = {}) {
  const ps = (places || []).filter(Boolean).map(String);
  const hit = (modes || []).filter(m => m && m.where && ps.some(p => String(m.where) === p || String(m.where).startsWith(p + ':') || String(m.where).startsWith(p + '#')));
  if (!hit.length) return null;
  return hit.sort((a, b) => (b.occurrences || 1) - (a.occurrences || 1)).slice(0, limit)
    .map(m => `- ${m.faultClass || 'fault'} × ${m.occurrences || 1} at ${m.where}${m.summary ? ': ' + _q(m.summary).slice(0, 240) : ''}`).join('\n');
}

/** the Emerge code in a reply: an ```eg / ```emerge block, else the first fenced block, else nothing */
function extract(text) {
  const t = _q(text);
  const m = /```(?:eg|emerge)\s*\n([\s\S]*?)```/i.exec(t) || /```[a-z]*\s*\n([\s\S]*?)```/i.exec(t);
  const code = m ? m[1] : '';
  return code.trim() ? code.replace(/\s+$/, '') + '\n' : null;
}

/** the planned file: Emerge's runtime, then the built module's top-level functions as plain exports */
function adapter(file) {
  const dir = path.posix.dirname(file); const base = path.posix.basename(file).replace(/\.[cm]?js$/, '');
  const up = dir === '.' ? '.' : dir.split('/').map(() => '..').join('/');
  return `'use strict';
// built by Emerge from ${base}.eg (EMB1) — edit the .eg, not this file
const { createRuntime } = require('${up}/_emerge/lang/runtime.js');
module.exports = require('./${base}.eg.js')(createRuntime({ file: '${base}.eg', loadModule: (abs, r) => require(abs.replace(/\\.eg$/, '.js'))(r) }));
`;
}

function createRung({ root = path.resolve(__dirname, '..', '..'), repoDir = null, ask, expect, maxTries = 3, timeoutMs = 60000, cli = null } = {}) {
  if (typeof ask !== 'function') throw new Error('ask(message) is required: the agent that writes the Emerge');
  const CLI = cli || path.join(root, 'emerge', 'emerge', 'cli.js');
  const EGJS = path.join(path.dirname(CLI), 'lang', 'eg.js');   // Emerge's toolchain, by its command line (eg run | check | test)
  const run = (args, cwd) => new Promise((resolve) => {
    execFile(process.execPath, [EGJS, ...args], { cwd, timeout: timeoutMs, maxBuffer: 32 * 1024 * 1024, windowsHide: true }, (err, stdout, stderr) =>
      resolve({ code: err ? (typeof err.code === 'number' ? err.code : 1) : 0, out: String(stdout || ''), err: String(stderr || '') + (err && !stderr && typeof err.code !== 'number' ? err.message : '') }));
  });
  // EMB2 slice b: Emerge's card, generated by Emerge from its map of itself; read once per rung
  let _card = null;
  const card = async () => {
    if (_card) return _card;
    if (!fs.existsSync(EGJS)) return { ok: false, why: `Emerge is not here (${EGJS})` };
    const r = await run(['run', 'lang/cie/card.main.eg'], path.dirname(CLI));
    if (r.code !== 0 || !/^You write Emerge/.test(r.out)) return { ok: false, why: `Emerge did not give its card: ${(r.err || r.out).trim().split('\n').slice(-3).join(' | ') || 'no answer'}` };
    return (_card = { ok: true, text: r.out.trim() });
  };
  // EMB2 slice c: a planned .eg file is checked and tested where it will live, in a shadow: a temporary copy of the .eg files of the system it
  // belongs to (its first folder) and of its test's, with the candidate and its test written over them. Nothing is written to the repo.
  const shadow = (files) => {
    const src = repoDir || root, d = fs.mkdtempSync(path.join(os.tmpdir(), 'eg-rung-'));
    const tops = [...new Set(Object.keys(files).filter(k => k.includes('/')).map(k => k.split('/')[0]).filter(t => t && !t.startsWith('.')))];
    const copy = (rel) => { let names = []; try { names = fs.readdirSync(path.join(src, rel), { withFileTypes: true }); } catch (_) { return; }
      for (const e of names) { const r = `${rel}/${e.name}`; if (e.isDirectory()) { if (!/^(node_modules|\.git|data|_archive|\.work)$/.test(e.name)) copy(r); }
        else if (e.name.endsWith('.eg') || e.name.endsWith('.gatetype') || e.name.endsWith('.json')) { fs.mkdirSync(path.join(d, rel), { recursive: true }); fs.copyFileSync(path.join(src, r), path.join(d, r)); } } };
    for (const t of tops) copy(t);
    for (const [k, v] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(d, k)), { recursive: true }); fs.writeFileSync(path.join(d, k), v); }
    return d;
  };
  const tally = (s) => { const m = /(\d+) passed, (\d+) failed/.exec(s); return m ? { passed: +m[1], failed: +m[2] } : null; };
  // Emerge's door, its command line: { ok, code, stdout, stderr, files }
  const eg = (cmd, source, extra = []) => new Promise((resolve) => {
    if (!fs.existsSync(CLI)) return resolve({ ok: false, stderr: `Emerge is not here (${CLI})`, missing: true });
    execFile(process.execPath, [CLI, cmd, '--source', source, ...extra], { cwd: path.dirname(CLI), timeout: timeoutMs, maxBuffer: 32 * 1024 * 1024, windowsHide: true }, (err, stdout, stderr) => {
      try { return resolve(JSON.parse(String(stdout))); } catch (_) { return resolve({ ok: false, stderr: `${String(stderr || '').trim() || (err && err.message) || 'no answer'}` }); }
    });
  });
  const firstLines = (s, n = 8) => _q(s).split('\n').map(l => l.trim()).filter(Boolean).slice(0, n).join('\n');

  // EMB2 slice c: a planned .eg file. Written in Emerge, checked by its compiler where it will live (eg check, its uses read), retried with
  // what failed, its planned .test.eg run (eg test); only the .eg lands. test: { path, text } of its planned .test.eg, when there is one.
  async function buildEg({ f, names, context, test, cardText, history }) {
    const tries = []; let feedback = null, source = null;
    for (let n = 1; n <= maxTries; n++) {
      const t0 = Date.now(); const fail = (stage, why) => { tries.push({ n, stage, why: _q(why).slice(0, 1500), ms: Date.now() - t0 }); feedback = `${stage === 'compile' ? "Emerge's compiler said" : stage === 'test' ? 'eg test said' : stage === 'exports' ? 'Missing' : 'Problem'}: ${why}`; };
      let text; try { text = await ask(brief({ file: f, exports: names, expectation: test ? test.text : null, context, feedback, card: cardText, history }), { tryNo: n }); } catch (e) { tries.push({ n, stage: 'no-answer', why: e.message, ms: Date.now() - t0 }); break; }
      source = extract(text);
      if (!source) { fail('no-code', 'the reply had no Emerge code block'); continue; }
      const missing = names.filter(x => !new RegExp(`^\\s*fn\\s+${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\(`, 'm').test(source));
      const d = shadow({ [f]: source, ...(test ? { [test.path]: test.text } : {}) });
      try {
        const ck = await run(['check', path.join(d, f)], d);
        if (ck.code !== 0) { fail('compile', firstLines(ck.err || ck.out) || 'it did not check'); continue; }
        if (missing.length) { fail('exports', `${missing.join(', ')} — define ${missing.length === 1 ? 'it' : 'them'} as top-level fn`); continue; }
        if (test) {
          const t = await run(['test', path.join(d, test.path)], d), c = tally(t.out + t.err);
          if (!c || c.failed > 0 || c.passed === 0) { fail('test', firstLines((t.out + '\n' + t.err).split('\n').filter(l => !/^✓/.test(l)).join('\n'), 12) || 'its tests did not pass'); continue; }
          tries.push({ n, stage: 'pass', why: `checked by Emerge's compiler; ${test.path}: ${c.passed} passed`, ms: Date.now() - t0 });
        } else tries.push({ n, stage: 'pass', why: "checked by Emerge's compiler; no .test.eg planned for it", ms: Date.now() - t0 });
        return { ok: true, why: `written in Emerge, checked by its compiler${test ? ' and passed ' + test.path : ''} on try ${n}`, tries, source, files: { [f]: source } };
      } finally { try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) {} }
    }
    const last = tries[tries.length - 1];
    return { ok: false, why: last ? `${last.stage}: ${last.why}` : 'no try', tries, source, files: null };
  }

  async function build({ file, exports = [], expectation = null, context = '', test = null, history = null } = {}) {
    const f = _q(file).replace(/\\/g, '/'); const dir = path.posix.dirname(f); const base = path.posix.basename(f).replace(/\.[cm]?js$/, '');
    const at = (x) => (dir === '.' ? x : `${dir}/${x}`);
    const names = exports.map(e => (typeof e === 'string' ? e : e.name)).filter(Boolean);
    const c = await card();
    if (!c.ok) return { ok: false, why: `no-card: ${c.why}`, tries: [{ n: 0, stage: 'no-card', why: c.why, ms: 0 }], source: null, files: null };
    if (isEg(f)) return buildEg({ f, names, context, test, cardText: c.text, history });
    const tries = []; let feedback = null, source = null;
    for (let n = 1; n <= maxTries; n++) {
      const t0 = Date.now(); const fail = (stage, why) => { tries.push({ n, stage, why: _q(why).slice(0, 1500), ms: Date.now() - t0 }); feedback = `${stage === 'compile' ? "Emerge's compiler said" : stage === 'expect' ? 'The expectation test said' : stage === 'exports' ? 'Missing' : 'Problem'}: ${why}`; };
      let text; try { text = await ask(brief({ file: f, exports, expectation, context, feedback, card: c.text, history }), { tryNo: n }); } catch (e) { tries.push({ n, stage: 'no-answer', why: e.message, ms: Date.now() - t0 }); break; }
      source = extract(text);
      if (!source) { fail('no-code', 'the reply had no Emerge code block'); continue; }
      const ck = await eg('lang-check', source);
      if (ck.missing) { tries.push({ n, stage: 'no-emerge', why: ck.stderr, ms: Date.now() - t0 }); break; }
      if (!ck.ok) { fail('compile', firstLines(ck.stderr) || 'it did not check'); continue; }
      const missing = names.filter(x => !new RegExp(`^\\s*fn\\s+${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\(`, 'm').test(source));
      if (missing.length) { fail('exports', `${missing.join(', ')} — define ${missing.length === 1 ? 'it' : 'them'} as top-level fn`); continue; }
      const b = await eg('lang-build', source, ['--standalone']);
      if (!b.ok || !b.files || !b.files['main.js']) { fail('build', firstLines(b.stderr) || 'it did not build'); continue; }
      const files = { [at(`${base}.eg`)]: source, [at(`${base}.eg.js`)]: b.files['main.js'], [f]: adapter(f) };
      for (const [k, v] of Object.entries(b.files)) if (k.startsWith('_emerge/')) files[k] = v;
      const x = typeof expect === 'function' ? await expect({ file: f, files }) : { ok: true, why: 'no expectation given' };
      if (!x || !x.ok) { fail('expect', (x && x.why) || 'the expectation did not pass'); continue; }
      tries.push({ n, stage: 'pass', why: (x && x.why) || 'passed', ms: Date.now() - t0 });
      return { ok: true, why: `written in Emerge, checked by its compiler and passed its expectation on try ${n}`, tries, source, files };
    }
    const last = tries[tries.length - 1];
    return { ok: false, why: last ? `${last.stage}: ${last.why}` : 'no try', tries, source, files: null };
  }
  return { build, eg, card };
}

module.exports = { MODULE_ID, VERSION: '1.2.0', brief, extract, adapter, createRung, isEg, historyFrom };
