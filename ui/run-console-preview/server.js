'use strict';
// cos/ui/run-console-preview/server.js — a preview of the pipeline screen: the canvas and the run console as one UI (2026-11-21, PC4 + PC8 slice d).
// James, 2026-11-21: "ideariums work surface, where it shows the code being generated live. i would love a console for that or something in the
// pipeline" · "where are the side tabs like idearium has? also no side panels ... Make it enterprise grade." · "they both need to be the same ui.
// the tabs css style identicle to idearium, expanded, and more proffessional and enterprise grade. expanded."
// Reads only, nothing hardcoded: COS's pipelines, runs and systems; the Ollama system's jobs (each job's text so far, job.partial, LS1); Ollama's
// loaded models; a pipeline's step baseline, fetched on its own (it is slow). Idearium's own theme file. It never acts.
const http = require('http');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const get = (port, p, ms = 6000) => new Promise((res) => { const q = http.get({ host: '127.0.0.1', port, path: p, timeout: ms }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { try { res(JSON.parse(t)); } catch (_) { res(null); } }); }); q.on('timeout', () => { q.destroy(); res(null); }); q.on('error', () => res(null)); });
const tail = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(-n) : s; };
const head = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n) : s; };
let PH = null;
// 2026-11-29 — an Emerge module this file loads is read again when it changes (COS reloads this file on change, not what it requires)
const fresh = (rel) => { const f = require.resolve(rel); try { const t = fs.statSync(f).mtimeMs; if ((fresh.at || (fresh.at = {}))[f] !== t) { delete require.cache[f]; fresh.at[f] = t; } } catch (_) {} return require(f); };
const json = (r, o) => { r.setHeader('Content-Type', 'application/json'); r.end(JSON.stringify(o)); };
// 2026-11-25 (his: "the automation build the same. not stripped. but built"): the handler is also COS's, at /api/cos/view/* (cos/manager/server.js),
// which gives it the path under /api/cos/view (q.viewUrl) and the body it already read (q.cosBody)
async function handle(q, r) {
  const u = new URL(q.viewUrl || q.url, 'http://x');
  if (u.pathname === '/data') {
    const [jobs, runs, sys, use, ps, pl] = await Promise.all([get(3749, '/api/jobs'), get(7799, '/api/cos/automation/pipeline-runs?limit=80'), get(7799, '/api/cos/systems'),
      get(7799, '/api/cos/usage'), get(11434, '/api/ps'), get(7799, '/api/cos/automation/pipelines')]);
    // 2026-11-29 — James: "copilot is for copilot. the pipeline workers are the for the pipeline" (a hat leak: the chat's Co-pilot calls were
    // listed among the pipeline's). Every bridge job names its owner (the hat it was asked under: copilot.lifeline, copilot.prompt,
    // cos.emerge-build, idearium.*); the pipeline's view lists its workers' calls; Co-pilot's (owner copilot.*, the chat's session cos-chat)
    // stay with Co-pilot and the chat
    const out = ((jobs && jobs.jobs) || []).filter((j) => !/^copilot\./.test(String(j.owner || j.componentId || '')) && j.sessionId !== 'cos-chat').map((j) => {
      // 2026-12-06 — his screen showed every model call "0 chars · (no output)": the bridge (:3749 /api/jobs) gives result as plain text
      // ("2+2 equals 4."), and only an object's .response/.text was read, so every answer was dropped. Plain text is read as it is.
      const m = j.meta || {}; const text = j.partial || (typeof j.result === 'string' ? j.result : (j.result && (j.result.response || j.result.text))) || '';
      return { id: j.uuid, status: j.status, model: j.model, intent: j.intent || null, owner: j.owner || m.source || null, source: m.source || null, gap: m.gap || m.fn || null, phase: m.phase || null,
        contract: j.contractId || m.contractId || null, queued: j.queuedAt || null, at: j.startedAt || null, end: j.completedAt || null,
        ms: j.durationMs || (j.startedAt ? Date.now() - j.startedAt : null), chars: text.length, text: tail(text, 12000), thinking: tail(j.partialThinking, 2000),
        prompt: head(j.prompt, 4000), promptChars: String(j.prompt || '').length, error: j.error || null };
    });
    const rr = ((runs && runs.runs) || []).map((x) => ({ id: x.id, pipelineId: x.pipelineId, name: x.pipelineName, status: x.status, at: x.startedAt, startedAt: x.startedAt, vars: x.vars || null, by: x.by || null, end: x.finishedAt,
      error: x.error ? head(x.error, 300) : null, tasks: x.tasks || {} }));
    const pipes = ((pl && pl.pipelines) || []).filter((p) => !p.archived).map((p) => ({ id: p.id, name: p.name, description: p.description || '', domain: p.domain || null, kind: p.kind || null, intent: p.intent || null, framework: p.framework || null, endState: p.endState || null, layout: p.layout || null, vars: p.vars || {}, settings: p.settings || {},
      updatedAt: p.updatedAt, tasks: (p.tasks || []).map((t) => ({ id: t.id, label: t.label || t.id, depends_on: t.depends_on || t.dependsOn || [], step: t.step || null, gate: t.gate || null,
        retries: t.retries, onFail: t.onFail, when: t.when || null, method: t.method || null })), createdAt: p.createdAt || null }));
    for (const s of rr) for (const k of Object.keys(s.tasks)) { const v = s.tasks[k] || {}; s.tasks[k] = { status: v.status, ms: v.ms, ...(v.grownFrom ? { grownFrom: v.grownFrom, dependsOn: v.dependsOn || null, label: v.label || null, why: v.why || null, recovered: !!v.recovered } : {}), error: v.error ? head(v.error, 300) : null, out: v.output ? head(typeof v.output === 'string' ? v.output : JSON.stringify(v.output), 1500) : null }; }
    // 2026-11-26 — James: "these are not systems. inference/model server is. remove them from the list." Each model COS runs is part of the
    // model server: one row for it, up while any model is up, with how many are up
    const all = ((sys && (sys.systems || sys)) || []), models = all.filter((s) => /^model-/.test(s.name));
    const up = all.filter((s) => !/^model-/.test(s.name)).map((s) => ({ name: s.name, state: s.state, port: s.port }));
    if (models.length) up.push({ name: 'model server', state: models.some((s) => s.state === 'up') ? 'up' : 'stopped', port: null, models: `${models.filter((s) => s.state === 'up').length}/${models.length}` });
    const host = use && use.usage ? use.usage.host : null;
    const loaded = ((ps && ps.models) || []).map((m) => ({ name: m.name, vramMB: Math.round((m.size_vram || 0) / 1048576), sizeMB: Math.round((m.size || 0) / 1048576) }));
    // the build a pipeline step runs (cos/build/emerge-build.js): its own rows on disk, so nothing in the step is invisible (James, 2026-11-24:
    // "nothing should be invisible in the pipeline. where is the outputs? or anything usefull.")
    // 2026-11-26 (his "yes", to: the nodes come from the newest build on the machine, whichever pipeline is open): the page names its pipeline's
    // phase and when its run started (?phase=&since=); the build shown is that phase's newest from then on, or none
    const wantPhase = u.searchParams.get('phase') || null, since = Number(u.searchParams.get('since')) || 0, scoped = u.searchParams.has('phase') || u.searchParams.has('since');
    const firstOf = (B, x) => { try { const fd = fs.openSync(path.join(B, x), 'r'), buf = Buffer.alloc(600), n = fs.readSync(fd, buf, 0, 600, 0); fs.closeSync(fd); return JSON.parse(buf.slice(0, n).toString('utf8').split('\n')[0]); } catch (_) { return {}; } };
    let build = null; try { const B = path.join(ROOT, 'raid', 'data', 'build'), f = fs.readdirSync(B).filter((x) => /^cbuild-.*\.jsonl$/.test(x)).map((x) => ({ x, t: fs.statSync(path.join(B, x)).mtimeMs })).sort((a, b) => b.t - a.t)
      .find((c) => { if (!scoped) return true; if (since && c.t < since) return false; if (!wantPhase) return true; const r0 = firstOf(B, c.x); return r0.phase === wantPhase && (!since || (r0.ts || c.t) >= since - 5000); });
      if (f) { const rs = fs.readFileSync(path.join(B, f.x), 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (_) { return {}; } }), g = {};
        const plan = (rs.find((x) => x.state === 'planned') || {}).exports || [];
        for (const e of plan) g[e.name] = { name: e.name, state: 'waiting', asks: 0, model: null, note: '' };
        for (const x of rs) if (x.gap) { const k = g[x.gap] || (g[x.gap] = { name: x.gap, state: 'waiting', asks: 0, model: null, note: '', helper: true }); if (x.state === 'gap-asked') k.asks++; k.state = x.state; if (x.model) k.model = x.model; if (x.note) k.note = head(x.note, 200); }
        const pcs = ([...rs].reverse().find((x) => x.state === 'pieces') || {}).pieces || []; for (const p of pcs) if (g[p.name]) g[p.name].state = p.status;
        build = { run: f.x.replace(/\.jsonl$/, ''), phase: (rs[0] || {}).phase, at: f.t, last: (rs[rs.length - 1] || {}).state, gaps: Object.values(g), rows: rs.slice(-40).map((x) => ({ t: x.ts, state: x.state, gap: x.gap || null, note: head(x.note || '', 240) })) };
        // the canvas grows from the gates (James, 2026-11-24: "not deterministic, only rigid static boxes"): every gap file of this phase is a
        // gate, its parent the gap it blocks (a piece broken down hangs under the one it unblocks), its state and tries its own record's
        try { const T = path.join(ROOT, 'raid', 'data', 'build', 'tasks'), ph = build.phase; let dir = null;
          for (const r of fs.readdirSync(T)) { let es = []; try { es = fs.readdirSync(path.join(T, r)); } catch (_) { continue; } const d = es.find((x) => x.endsWith('.' + ph)); if (d) { dir = path.join(T, r, d); break; } }
          if (dir) build.gates = fs.readdirSync(dir).filter((x) => x.endsWith('.gap')).map((x) => { const t = fs.readFileSync(path.join(dir, x), 'utf8');
            return { name: x.replace(/^.*#/, '').replace(/\.gap$/, ''), status: ((/^\s*status:\s*([\w-]+)/m.exec(t) || [])[1]) || 'open', blocks: ((/^\s*blocks:\s*([\w$]+)/m.exec(t) || [])[1]) || null, tries: (t.match(/^\s*said:/gm) || []).length, at: fs.statSync(path.join(dir, x)).mtimeMs, said: tail(t, 1500) }; }); } catch (_) {} } } catch (_) {}
    return json(r, { at: Date.now(), jobs: out, runs: rr, pipelines: pipes, systems: up, host, loaded, build });
  }
  // 2026-11-29 — PC26's backend. James: "it needs to show all of this." One piece's whole story from its .gap (gap-tries.eg, Emerge): every
  // try with its model, body, verdict and fix, what it struggles with, its helpers. /gap?phase=<phase>&name=<piece>
  // 2026-11-29 — PC7 + OS1 + PC26. James: "The pipeline. What has it been doing. … Working backwards from the end state. … Constraints, errors,
  // gaps". Every phase built in the last day, gathered from its own files (its .phase node, its build records, its saved pieces), shaped
  // backwards from the end state by progress.eg (Emerge). /progress?hours=26
  if (u.pathname === '/progress') {
    // 2026-11-29 — this runs inside COS's manager: read synchronously it blocked COS's event loop 13–16 s (COS's own ledger: "stall") and COS
    // dropped off the network. Every read is asynchronous now, it yields between files, and one read at a time is made (callers share it).
    const C = handle._prog || (handle._prog = { rec: new Map(), nodes: null, nodesAt: 0, gap: new Map(), busy: null });
    const key = u.search; if (C.busy && C.busy.key === key) return json(r, await C.busy.p);
    const p0 = (async () => { while (C.busy) { try { await C.busy.p; } catch (_) {} } return null; })(); await p0;
    let done; C.busy = { key, p: new Promise((res) => { done = res; }) };
    try { const result = await progressOf(u, C); done(result); return json(r, result); } catch (e) { done({ error: e.message }); return json(r, { error: e.message }); } finally { C.busy = null; }
  }
  if (u.pathname === '/progress-preview') { r.setHeader('Content-Type', 'text/html; charset=utf-8'); return r.end(fs.readFileSync(path.join(__dirname, 'progress-preview.html'))); }
  return handle2(q, r, u);
}
const FP = fs.promises, tickYield = () => new Promise((res) => setImmediate(res));
async function progressOf(u, C) {
    // 2026-11-29 — James: "why would the progress view fade? ... they are supposed to persist". Every build's ledger is read, however old (the
    // reads are asynchronous and a finished ledger is read once, then cached); ?hours is kept in the answer but no longer cuts anything.
    const hours = Number(u.searchParams.get('hours')) || 0, since = 0, B = path.join(ROOT, 'raid', 'data', 'build');
    const ph = {}; let n = 0;   /* the disk is slow (22 s for 377 records): each record read once, again only when it grew */
    for (const f of (await FP.readdir(B)).filter((x) => /^cbuild-.*\.jsonl$/.test(x))) { let st, c = C.rec.get(f); if (++n % 20 === 0) await tickYield();
      /* a record untouched for an hour is a finished build: not asked of the disk again */
      if (c && Date.now() - c.mtime > 3600e3) st = { mtimeMs: c.mtime, size: c.size }; else { try { st = await FP.stat(path.join(B, f)); } catch (_) { continue; } }
      if (st.mtimeMs < since) { if (!c) C.rec.set(f, { size: st.size, mtime: st.mtimeMs, rs: null }); continue; }
      if (!c || c.size !== st.size || !c.rs) { const txt = await FP.readFile(path.join(B, f), 'utf8'); c = { size: st.size, mtime: st.mtimeMs, rs: txt.split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (_) { return {}; } }) }; C.rec.set(f, c); await tickYield(); }
      const rs = c.rs;
      const id = (rs[0] || {}).phase; if (!id) continue; const p = ph[id] || (ph[id] = { id, map: (rs[0] || {}).map || null, runs: 0, asks: 0, landed: false, landedAt: null, last: 0, lastState: '', output: null });
      p.runs++; for (const x of rs) { if (x.state === 'gap-asked') p.asks++; if (x.state === 'landed') { p.landed = true; p.landedAt = x.ts || st.mtimeMs; p.output = x.file || x.note || p.output; } }
      if (st.mtimeMs > p.last) { p.last = st.mtimeMs; p.lastState = (rs[rs.length - 1] || {}).state || ''; } }
    const LF = (s) => String(s).replace(/\r\n/g, '\n'), stale = !C.nodes || Date.now() - C.nodesAt > 600e3, NODES = stale ? new Map() : C.nodes;   /* every .phase node file, indexed every 10 minutes */
    if (stale) { for (const sys of await FP.readdir(ROOT)) { const d = path.join(ROOT, sys, 'phases'); let ms = []; try { ms = await FP.readdir(d); } catch (_) { continue; }
        for (const m of ms) { let fs2 = []; try { fs2 = await FP.readdir(path.join(d, m)); } catch (_) { continue; } for (const f of fs2) if (f.endsWith('.phase') && !NODES.has(f.slice(0, -6))) NODES.set(f.slice(0, -6), path.join(d, m, f)); } await tickYield(); }
      C.nodes = NODES; C.nodesAt = Date.now(); }
    const NT = new Map(); const nodeOf = async (id) => { if (NT.has(id)) return NT.get(id); const f = NODES.get(id); let t = ''; try { t = f ? LF(await FP.readFile(f, 'utf8')) : ''; } catch (_) {} NT.set(id, t); return t; };
    const listOf = (t, k) => { const m = new RegExp('^  ' + k + ':(.*)$', 'm').exec(t); if (!m) return []; const inl = m[1].trim(); if (inl.startsWith('[')) return inl.slice(1, -1).split(',').map((x) => x.trim()).filter(Boolean);
      const out = []; const lines = t.slice(m.index + m[0].length).split('\n'); for (const l of lines.slice(1)) { const mm = /^    - (.*)$/.exec(l); if (!mm) break; out.push(mm[1].trim()); } return out; };
    const T = path.join(ROOT, 'raid', 'data', 'build', 'tasks'), dirOf = async (id) => { for (const r of await repoDirs()) { let es = []; try { es = await FP.readdir(r); } catch (_) { continue; } const d = es.find((x) => x.endsWith('.' + id)); if (d) return path.join(r, d); } return null; };
    const lastSaid = (t) => { const i = t.lastIndexOf('\n      said:'); if (i < 0) return ''; const rest = t.slice(i + 12).split('\n'); let s = rest[0].trim(); if (s === '>-' || s.startsWith('|')) { s = ''; for (const l of rest.slice(1)) { if (!/^        /.test(l)) break; s += ' ' + l.trim(); } } return s.trim().replace(/^'|'$/g, ''); };
    const { createRuntime } = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js'));
    const PG = fresh('./progress.eg.cjs')(createRuntime({ file: 'progress.eg', loadModule: () => null })), plain = (v) => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : x)));
    const want = String(u.searchParams.get('phases') || '').split(',').map((x) => x.trim()).filter(Boolean);   /* one pipeline's own phases (its runs' vars.phase) */
    const out = [];
    for (const p of Object.values(ph).filter((p) => !want.length || want.includes(p.id)).sort((a, b) => b.last - a.last)) {
      const node = await nodeOf(p.id), deps = listOf(node, 'depends_on'), files = listOf(node, 'files');
      const depends = []; for (const d of deps) { const dn = await nodeOf(d), s = ((/^  status:\s*(\S+)/m.exec(dn) || [])[1] || '').toUpperCase(); depends.push({ id: d, met: !!((ph[d] && ph[d].landed) || /BUILT|CLOSED|DONE|LANDED/.test(s)) }); }
      const dir = await dirOf(p.id), pieces = [];
      if (dir) for (const g of (await FP.readdir(dir)).filter((x) => x.endsWith('.gap'))) { const gf = path.join(dir, g); let gs; try { gs = await FP.stat(gf); } catch (_) { continue; }
        const GC = C.gap; let gc = GC.get(gf); if (!gc || gc.size !== gs.size) { gc = { size: gs.size, t: LF(await FP.readFile(gf, 'utf8')) }; GC.set(gf, gc); await tickYield(); } const t = gc.t;
        const kinds = []; const km = /\n    kinds:\n((?:      - .*\n)+)/.exec(t); if (km) for (const l of km[1].split('\n')) { const mm = /^      - (.*)$/.exec(l); if (mm) kinds.push(mm[1].replace(/^'|'$/g, '')); }
        pieces.push({ name: g.replace(/^.*#/, '').replace(/\.gap$/, ''), status: ((/^  status:\s*([\w-]+)/m.exec(t) || [])[1]) || 'open', tries: (t.match(/^      said:/gm) || []).length,
          causedBy: ((/^  causedBy:\s*([\w$]+)/m.exec(t) || [])[1]) || null, said: lastSaid(t), struggles: kinds }); }
      const back = plain(PG.backwards({ id: p.id, landed: p.landed, depends, pieces })); const fx = [];
      for (const f of files) { let ex = false; try { await FP.access(path.join(ROOT, f)); ex = true; } catch (_) {} fx.push({ path: f, exists: ex }); }
      out.push(Object.assign(back, { map: p.map, runs: p.runs, asks: p.asks, last: p.last, lastState: p.lastState, landedAt: p.landedAt, files: fx })); await tickYield(); }
    return { at: Date.now(), hours, phases: out };
}
// the routes after /progress (unchanged)
// 2026-12-06 — his: "like you would open it and it would have all of the attempts, by who, what time, why it failed". The pieces' attempt records of
// 2026-12-02 were moved to cos/data/build/tasks/_archive/<date>/ and the views read only the live folders, so a phase's history showed "no pieces saved
// yet". Every folder a phase's pieces can be in: the live repos first (newest wins), then each archived day, newest first.
async function repoDirs() { const T = path.join(ROOT, 'raid', 'data', 'build', 'tasks'), A = path.join(T, '_archive'), out = [];
  for (const r of await fs.promises.readdir(T).catch(() => [])) if (r !== '_archive') out.push(path.join(T, r));
  for (const d of (await fs.promises.readdir(A).catch(() => [])).sort().reverse()) out.push(path.join(A, d));
  return out; }
async function handle2(q, r, u) {
  // 2026-12-06 — the canvas made .eg aware (emerge.adaptive.spec AD15e, PC26). James: "it has lineage already but yes/ like the open canvas feature.
  // yes make it eg aware" · "the canvas is to remove as much need for code as possible". A build's lineage (<out>.lineage, CRF-CIE-EG's ledger
  // the Emerge compiler writes) is drawn by Emerge itself (emerge/emerge/lang/native/lineage_view.eg, run as bin/lineage-view.exe); this only lists
  // them and serves the page Emerge wrote, redrawn when its ledger is newer. No drawing here.
  if (u.pathname === '/eg/lineages') {
    const C = handle._lins; if (C && Date.now() - C.at < 10000) return json(r, C.out);
    const found = [], skip = new Set(['node_modules', '.git', '_archive']);
    const walk = async (d, depth) => { if (depth > 7 || found.length > 400) return; let es = []; try { es = await fs.promises.readdir(d, { withFileTypes: true }); } catch (_) { return; }
      for (const e of es) { const f = path.join(d, e.name); if (e.isDirectory()) { if (!skip.has(e.name)) await walk(f, depth + 1); }
        else if (e.name.endsWith('.lineage')) { try { const st = await fs.promises.stat(f); found.push({ path: path.relative(ROOT, f).replace(/\\/g, '/'), at: st.mtimeMs, bytes: st.size }); } catch (_) {} } } };
    // where builds write their lineage: the compiler's own bin and the test builds (all of emerge/ took over 20 s cold: its data is large)
    for (const d of [['emerge', 'emerge', 'lang'], ['emerge', 'data', 'tests']]) await walk(path.join(ROOT, ...d), 0);
    const out = { ok: true, lineages: found.sort((a, b) => b.at - a.at) }; handle._lins = { at: Date.now(), out }; return json(r, out);
  }
  if (u.pathname === '/eg/view') {
    const rel = String(u.searchParams.get('path') || ''), f = path.resolve(ROOT, rel);
    if (!rel.endsWith('.lineage') || !f.startsWith(ROOT + path.sep) || !fs.existsSync(f)) { r.statusCode = 404; return json(r, { ok: false, error: 'no lineage at ' + rel }); }
    const html = f + '.html', tool = path.join(ROOT, 'emerge', 'emerge', 'lang', 'native', 'bin', process.platform === 'win32' ? 'lineage-view.exe' : 'lineage-view');
    // redrawn when the ledger or the program that draws it is newer than the page
    let stale = true; try { const h = fs.statSync(html).mtimeMs; stale = h < fs.statSync(f).mtimeMs || h < fs.statSync(tool).mtimeMs; } catch (_) {}
    if (stale) { const said = await new Promise((res) => require('child_process').execFile(tool, [f], { timeout: 30000 }, (e, so, se) => res(e ? (String(so || '') + String(se || '') || e.message) : null)));
      if (said) { r.statusCode = 500; return json(r, { ok: false, error: 'lineage-view: ' + said.trim() }); } }
    r.setHeader('Content-Type', 'text/html; charset=utf-8'); return r.end(fs.readFileSync(html));
  }
  // 2026-12-06 — James: "okay now with copilot it uses the canvas thats in the canvas tan in idearium for the canvas and visual element" · "no dont
  // couple" · "actually cos is fine since it is up constantly". Copilot's builds on this canvas, read only, each answer Copilot's own (its /build
  // route, RAID's run underneath): nothing here starts, steers or stores a build, so either side can be swapped.
  if (u.pathname === '/copilot/builds') { const x = await get(3750, '/build', 8000); return json(r, x || { ok: false, error: 'Copilot did not answer on 3750' }); }
  if (u.pathname === '/copilot/build') { const n = String(u.searchParams.get('name') || ''); if (!/^[a-z0-9-]{3,40}$/i.test(n)) return json(r, { ok: false, error: 'no such build' });
    const x = await get(3750, '/build/' + encodeURIComponent(n), 15000); return json(r, x || { ok: false, error: 'Copilot did not answer on 3750' }); }
  if (u.pathname === '/lineage-preview') { r.setHeader('Content-Type', 'text/html; charset=utf-8'); return r.end(fs.readFileSync(path.join(__dirname, 'lineage-preview.html'))); }
  if (u.pathname === '/gap') {
    const ph = String(u.searchParams.get('phase') || ''), nm = String(u.searchParams.get('name') || '');
    if (!/^[\w.-]+$/.test(ph) || !/^[\w$]+$/.test(nm)) return json(r, { error: 'phase and name are required' });
    try { const T = path.join(ROOT, 'raid', 'data', 'build', 'tasks');
      for (const repo of await repoDirs()) { let es = []; try { es = fs.readdirSync(repo); } catch (_) { continue; } const d = es.find((x) => x.endsWith('.' + ph)); if (!d) continue;
        const f = fs.readdirSync(repo + path.sep + d).find((x) => x.endsWith('#' + nm + '.gap')); if (!f) break;
        const { createRuntime } = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js'));
        const G = fresh('./gap-tries.eg.cjs')(createRuntime({ file: 'gap-tries.eg', loadModule: () => null }));
        const plain = (v) => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : x)));
        // parsed once per size of its record (RQ1's move holds 2,879 tries: parsed on every call it held COS's event loop)
        const gfile = path.join(repo, d, f), gst = await fs.promises.stat(gfile), GQ = handle._gapq || (handle._gapq = new Map()), hit = GQ.get(gfile);
        if (hit && hit.size === gst.size) return json(r, hit.out);
        const out = plain(G.tries(await fs.promises.readFile(gfile, 'utf8')));
        // 2026-11-29 — his: "each attempt nodes also that branch. Use my framework for branching. … each gap is an open loop" (open-loop.eg):
        // the tries grouped into the ways they took, and, while it is open, his Section 0's seven questions asked of its evidence as branches
        try { const OL = fresh('./open-loop.eg.cjs')(createRuntime({ file: 'open-loop.eg', loadModule: () => null }));
          const hs = [...new Set(out.helpers || [])], dir = path.join(repo, d);
          const hm = hs.filter((h) => { try { const t = fs.readFileSync(path.join(dir, fs.readdirSync(dir).find((x) => x.endsWith('#' + h + '.gap')) || ''), 'utf8'); return /^  status:\s*passed/m.test(t); } catch (_) { return false; } }).length;
          out.ways = plain(OL.ways(out.tries || []));
          const blocks = ((/^  causedBy:\s*([\w$]+)/m.exec(fs.readFileSync(path.join(dir, f), 'utf8')) || [])[1]) || '';
          out.branches = plain(OL.branches({ name: nm, met: out.status === 'passed', tries: (out.tries || []).length, ways: out.ways, struggles: out.struggles || [], helpers: hs.length, helpers_met: hm, blocks: blocks === 'null' ? '' : blocks }));
        } catch (e) { out.waysError = e.message; }
        const res = Object.assign({ phase: ph, name: nm }, out); GQ.set(gfile, { size: gst.size, out: res }); return json(r, res); } } catch (e) { return json(r, { error: e.message }); }
    return json(r, { error: 'no saved piece ' + nm + ' in ' + ph });
  }
  // the side panel's terminal: COS's console lines, and its command line (the same route COS's Console page uses; what is typed there is his)
  if (u.pathname === '/logs') return json(r, await get(7799, '/api/cos/console?limit=' + Math.min(800, Number(u.searchParams.get('limit')) || 300)));
  if (u.pathname === '/cli' && q.method === 'POST') {
    let b = ''; if (q.cosBody !== undefined) b = JSON.stringify(q.cosBody || {}); else { q.on('data', (c) => b += c); await new Promise((res) => q.on('end', res)); }
    let line = ''; try { line = String(JSON.parse(b).line || ''); } catch (_) {}
    const out = await new Promise((res) => { const body = JSON.stringify({ line, by: 'person' }); const rq = http.request({ host: '127.0.0.1', port: 7799, path: '/api/cos/cli', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }, timeout: 60000 },
      (rs) => { let t = ''; rs.on('data', (c) => t += c); rs.on('end', () => { try { res(JSON.parse(t)); } catch (_) { res({ lines: [t.slice(0, 2000)] }); } }); }); rq.on('timeout', () => { rq.destroy(); res({ lines: ['(COS did not answer in 60 s)'] }); }); rq.on('error', (e) => res({ lines: [e.message] })); rq.end(body); });
    return json(r, out);
  }
  // provenance: the phase's ledger history and the repo's lineage, from Idearium's own routes (it may not answer: said, not hidden)
  // 2026-11-30 — James: "Yes but almost everything from the code tab" · "Yes, build preview". The Code tab's panels for the canvas's slide-out
  // tabs, read from Idearium's own routes (its door; nothing copied, Idearium keeps them): runs (with rewind), flight, activity, responses
  if (u.pathname === '/code') {
    const map = { runs: 'runs', flight: 'flight?limit=20', activity: 'activity?limit=40', responses: 'agent/history?limit=20' };
    const what = u.searchParams.get('what'), repo = u.searchParams.get('repo') || 'nexus-id-repo-50f0890c';
    if (!map[what]) return json(r, { ok: false, error: `what is one of ${Object.keys(map).join(', ')}` });
    const d = await get(4800, `/api/repos/${encodeURIComponent(repo)}/${map[what]}`, 40000);
    return json(r, d || { ok: false, error: 'Idearium is not answering' });
  }
  if (u.pathname === '/lineage') {
    const ph = u.searchParams.get('phase'), repo = u.searchParams.get('repo');
    const [hist, lin] = await Promise.all([ph ? get(4800, '/api/phases/ledger/history?phase=' + encodeURIComponent(ph), 5000) : null, repo ? get(4800, '/api/repos/' + encodeURIComponent(repo) + '/lineage', 5000) : null]);
    return json(r, { idearium: !!(hist || lin), history: hist, lineage: lin && lin.lineage });
  }
  // the editor reads what COS's engine offers (cos/automation/steps.js CATALOGUE: every step type and its fields) and what each system offers
  // (its own GET /commands), so nothing in the menus is typed by hand
  if (u.pathname === '/catalogue') return json(r, await get(7799, '/api/cos/automation/catalogue'));
  if (u.pathname === '/commands') {
    const sys = await get(7799, '/api/cos/systems'), s = ((sys && (sys.systems || sys)) || []).find((x) => x.name === u.searchParams.get('system'));
    const c = s && s.port ? await get(s.port, '/commands', 5000) : null, out = new Set();
    const walk = (v) => { if (typeof v === 'string') { if (/^\/[a-z]/i.test(v) && v.length < 120) out.add(v.split('?')[0]); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    walk(c); return json(r, { system: s ? s.name : null, answered: !!c, paths: [...out].sort().slice(0, 400) });
  }
  // the maps' phases (docs/*.spec, the files the ledger and Idearium read): each phase, its map, status, what it does, what it waits on
  if (u.pathname === '/phases') {
    if (!PH || Date.now() - PH.at > 60000) { const out = [], dir = path.join(ROOT, 'docs');
      for (const f of fs.readdirSync(dir).filter((x) => /phasemap\.spec$/.test(x))) { let txt; try { txt = fs.readFileSync(path.join(dir, f), 'utf8'); } catch (_) { continue; }
        const lines = txt.split(/\r?\n/), at = lines.findIndex((l) => /^phases:\s*$/.test(l)); if (at < 0) continue; let cur = null;
        for (let i = at + 1; i < lines.length; i++) { const l = lines[i]; if (/^\S/.test(l)) break;
          const m = /^  ([A-Za-z][A-Za-z0-9_]*):\s*$/.exec(l); if (m) { cur = { id: m[1], map: 'docs/' + f, status: '', does: '', depends_on: [] }; out.push(cur); continue; }
          if (!cur) continue; const s = /^    status:\s*"?([A-Za-z_ -]+)/.exec(l); if (s && !cur.status) cur.status = s[1].trim();
          const d = /^    depends_on:\s*\[(.*)\]/.exec(l); if (d && !cur.depends_on.length) cur.depends_on = d[1].split(',').map((x) => x.trim()).filter(Boolean);
          if (/^    does:/.test(l) && !cur.does) { let t = l.replace(/^    does:\s*(>-|\|)?\s*/, ''); for (let j = i + 1; j < lines.length && /^      /.test(lines[j]) && t.length < 260; j++) t += ' ' + lines[j].trim(); cur.does = t.replace(/^["']|["']$/g, '').slice(0, 280); } } }
      PH = { at: Date.now(), phases: out }; }
    return json(r, { phases: PH.phases });
  }
  // each system's own component registry (its registry-components.js, the drawbridge: §5.16), read as the cockpit preview reads it
  if (u.pathname === '/components') {
    const sys = await get(7799, '/api/cos/systems'), DIR = { 'ollama-bridge': 'ollama' }, out = [];
    for (const s of ((sys && (sys.systems || sys)) || [])) { const f = path.join(ROOT, DIR[s.name] || s.name, 'registry-components.js');
      try { delete require.cache[require.resolve(f)]; const m = require(f), list = Array.isArray(m) ? m : (m.COMPONENTS || m.components || []);
        for (const c of list) out.push({ system: s.name, id: c.id || c.name, name: c.name || c.id, about: c.description || c.about || '', method: c.route && c.route.method || null, path: c.route && c.route.path || null }); } catch (_) {} }
    return json(r, { components: out });
  }
  // the Frameworks tab (2026-11-24): every .framework file outside data/, its title line; the framework step takes its file
  if (u.pathname === '/frameworks') { const out = [];
    const walk = (d, rel) => { let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; }
      for (const e of es) { if (/^(node_modules|data|\.git|_archive)$/.test(e.name)) continue; const p = path.join(d, e.name), r2 = rel ? rel + '/' + e.name : e.name;
        if (e.isDirectory()) { if (r2.split('/').length < 4) walk(p, r2); } else if (/\.framework$/.test(e.name)) { let t = ''; try { t = fs.readFileSync(p, 'utf8'); } catch (_) {}
          const title = (t.split(/\r?\n/).find((l) => /^#\s*\S/.test(l)) || e.name).replace(/^#\s*/, ''); out.push({ file: r2, title: head(title, 140), lines: t.split(/\r?\n/).length, steps: /schema\.process|^\s*steps:/m.test(t) }); } } };
    walk(ROOT, ''); return json(r, { frameworks: out }); }
  // the Templates tab (2026-11-24): Nexus's own node schemas (lib/node-schemas.js list + frame): each kind of node and what each of its fields holds
  if (u.pathname === '/templates') { let out = []; try { const s = require(path.join(ROOT, 'lib', 'node-schemas.js'));
      out = s.list().map((x) => { let holes = []; try { holes = (s.frame(x.type).holes || []).map((h) => ({ path: h.path, about: h.about })); } catch (_) {} return { type: x.type, status: x.status, holes }; }); } catch (e) { return json(r, { templates: [], error: e.message }); }
    return json(r, { templates: out }); }
  if (u.pathname === '/baseline') return json(r, await get(7799, '/api/cos/pipeline/baseline?pipeline=' + encodeURIComponent(u.searchParams.get('pipeline') || ''), 30000));
  if (u.pathname === '/theme.css') { r.setHeader('Content-Type', 'text/css'); r.end(fs.readFileSync(path.join(ROOT, 'raid', 'pipeline', 'idearium', 'ui', 'css', 'nexus-theme.css'))); return; }
  r.setHeader('Content-Type', 'text/html; charset=utf-8'); r.end(fs.readFileSync(path.join(__dirname, 'index.html')));
}
module.exports = { handle };
if (require.main === module) http.createServer(handle).listen(47125, '127.0.0.1', () => console.log('pipeline screen preview on http://127.0.0.1:47125/'));
