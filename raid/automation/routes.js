'use strict';
/**
 * clear-glass/src/automation/routes.js — every /automation/* route of Clear Glass's wire server.
 * component_id: cg.automation.routes
 *
 * §0.39.265 — one place, so the main process and the tests answer exactly the
 * same way. handle(A, req, deps) → { status, body } or null (not an automation
 * route). A is the AutomationEngine; deps carries what only the Electron main
 * process has: the automation pages, opening a folder, reading a macro.
 *
 * Every route except webhooks (which carry their own secret) answers Clear
 * Glass's own pages and local tools only — workflows drive signed-in pages,
 * so a script on some other site must not be able to start or edit one.
 */
const S = require('./steps.js');

const LOCAL_ORIGIN = /^(null|file:\/\/.*|https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;

/** the list view: without the engine's memory (seen-item lists can be long) or runtime-only fields */
function listView(A) {
  return A.list().map(({ memory, _nextRuns, ...w }) => ({ ...w, nextRunAt: A.nextRunAt({ ...w, _nextRuns }) }));
}

async function handle(A, { method, url, body = {}, headers = {}, rawBody = '' }, deps = {}) {
  const u = new URL(url, 'http://127.0.0.1');
  if (!u.pathname.startsWith('/automation/')) return null;
  const p = u.pathname.split('/').map(decodeURIComponent);   // ['', 'automation', …]
  const q = (k) => u.searchParams.get(k);
  const ok = (b, status = 200) => ({ status, body: b });
  const res = (r, bad = 400) => ({ status: r && r.ok === false ? (typeof r.status === 'number' ? r.status : bad) : 200, body: r });   // 2026-11-11: a failed run's status ('failed') is its state, not an HTTP code
  if (!A) return ok({ ok: false, error: 'the agent mesh is not ready' }, 503);

  // webhooks: the one route another machine or site may call
  if (p[2] === 'hook') {
    if (method !== 'POST' || !p[3]) return ok({ ok: false, error: 'POST /automation/hook/<workflow id>?token=…' }, 405);
    const token = headers['x-nexus-token'] || q('token');
    const payload = body && typeof body === 'object' && Object.keys(body).length ? body : rawBody ? { body: rawBody } : {};
    const r = await A.fireWebhook(p[3], token, payload, { wait: q('wait') === '1' });
    const { status, ...rest } = r;
    return ok(rest, status || (r.ok ? 200 : 500));
  }
  if (headers.origin && !LOCAL_ORIGIN.test(headers.origin)) return ok({ ok: false, error: 'automation routes answer local pages only' }, 403);

  const path = u.pathname;
  // ── workflows ────────────────────────────────────────────────────────────
  if (path === '/automation/workflows' && method === 'GET') return ok({ ok: true, workflows: listView(A) });
  if (path === '/automation/workflows' && method === 'POST') return res(A.create(body || {}));
  if ((path === '/automation/log') && method === 'GET') return ok({ ok: true, log: A.getLog(parseInt(q('limit'), 10) || 50, q('workflowId') || null) });
  // 2026-11-05 PA1 — his scripts (.js, .ts) a script step or an "if" can run: GET lists them with their first comment line
  if (path === '/automation/scripts' && method === 'GET') return ok({ ok: true, ...A.scripts() });
  if (path === '/automation/catalogue' && method === 'GET') return ok({ ok: true, catalogue: S.CATALOGUE, trigger: S.TRIGGER, common: S.COMMON, ops: S.OPS });
  if (path === '/automation/templates' && method === 'GET') return ok({ ok: true, templates: require('./templates.js').TEMPLATES });
  if (path === '/automation/active' && method === 'GET') return ok({ ok: true, runs: A.activeRuns() });
  // ── pipelines (0.60.284 PL2) — James: "making a pipeline and workflow feature and include the macros and automation". Tasks in a
  // dependency graph, each one step of this engine (a macro, a workflow, an agent, a command …), gated, run as a checklist (pipeline.js).
  if (path.startsWith('/automation/pipeline')) {
    const P = A.pipelines || (A.pipelines = new (require('./pipeline.js').Pipelines)(A, deps.pipelinesDir ? { dir: deps.pipelinesDir } : {}));
    // 2026-10-30 GF6 — his screenshot: Settings › Pipelines said 0 though Clear Glass ships fiverr-gig.pipeline. A system's own .pipeline files
    // (deps.bundledDir) are imported into Pipelines once each (remembered in <dir>/.bundled.json: deleting one does not bring it back), said in `seeded`
    let seeded = [];
    if (method === 'GET' && path === '/automation/pipelines' && deps.bundledDir) {
      const fs = require('fs'), pth = require('path'), N = require('./nodes.js');
      const rec = pth.join(P.dir, '.bundled.json'); let done = {}; try { done = JSON.parse(fs.readFileSync(rec, 'utf8')) || {}; } catch (_) {}
      let files = []; try { files = fs.readdirSync(deps.bundledDir).filter(f => f.endsWith('.pipeline')); } catch (_) {}
      for (const f of files) {
        if (done[f]) continue;
        try {
          const text = fs.readFileSync(pth.join(deps.bundledDir, f), 'utf8');
          const name = N.parse(text).payload.name;
          const has = P.list({ includeArchived: true }).some(x => x.name === name);
          const r2 = has ? { ok: true, kept: true } : await N.importNode(A, text, { getMacro: deps.getMacro || null, createMacro: deps.createMacro || null });
          if (r2 && r2.ok !== false) { done[f] = { at: Date.now(), name, kept: !!has }; if (!has) seeded.push(name); }
          else console.warn(`[pipelines] bundled ${f} not imported: ${(r2 && r2.error) || 'no answer'}`);
        } catch (e) { console.warn(`[pipelines] bundled ${f} not imported: ${e.message}`); }
      }
      try { fs.mkdirSync(P.dir, { recursive: true }); fs.writeFileSync(rec, JSON.stringify(done, null, 2)); } catch (_) {}
    }
    if (path === '/automation/pipelines' && method === 'GET') return ok({ seeded,  ok: true, pipelines: q('site') ? P.forSite(q('site'), { onLoad: q('onLoad') === '1' }) : P.list({ includeArchived: q('archived') === '1' }) });   // ?site= 2026-10-30 PL10
    if (path === '/automation/pipelines' && method === 'POST') return res(P.create(body || {}));
    if (path === '/automation/pipelines/validate' && method === 'POST') return ok({ ok: true, ...P.validate(body || {}), layers: P.validate(body || {}).ok ? require('./pipeline.js').layers(body) : [] });
    if (p[2] === 'pipelines' && p[3]) {
      const id = p[3];
      if (!p[4] && method === 'GET') { const x = P.get(id); return x ? ok({ ok: true, pipeline: x, layers: require('./pipeline.js').layers(x) }) : ok({ ok: false, error: `no pipeline ${id}` }, 404); }
      if (!p[4] && method === 'PUT') return res(P.update(id, body || {}));
      if (p[4] === 'tasks' && p[5] && p[6] === 'agents' && method === 'PATCH') return res(P.setAgents(id, decodeURIComponent(p[5]), body ? body.agents : null));   // IF22 0.60.602 a step's agent ladder
      if (p[4] === 'tasks' && p[5] && p[6] === 'gate' && method === 'PATCH') return res(P.setGate(id, decodeURIComponent(p[5]), { set: body && body.set, unset: body && body.unset, gate: body ? body.gate : undefined }));   // 0.60.590 edit a gate
      if (p[4] === 'archive' && method === 'POST') return res(P.archive(id, { archived: !(body && body.archived === false) }));
      // PC29 (his, 2026-11-25: "Need copilot to orchastrate nexus" · "everything should be routing through raid"): a person runs a pipeline as
      // before; an agent or a rule (by "agent:…" / "rule:…") runs one only with RAID's yes, its proof given (why, what it saw); refused, nothing runs
      if (p[4] === 'run' && method === 'POST' && /^(agent|rule):/.test(String((body && body.by) || ''))) {
        const pl = P.get(id); if (!pl) return ok({ ok: false, error: `no pipeline ${id}` }, 404);
        let r = null; try { r = await (deps.raid || ((cmd, o) => require('../../lib/raid-port.js').approveTool('cos', cmd, o)))(`cos.pipeline-run ${pl.name || id}`, { action: 'pipeline-run', intent: { action: 'pipeline-run', target: id }, causedBy: body.by, proof: body.proof || null }); }
        catch (e) { r = { approved: false, reason: `RAID unreachable: ${e.message}` }; }
        if (!r || !r.approved) return ok({ ok: false, refused: true, error: `RAID did not approve running "${pl.name || id}" for ${body.by}: ${(r && r.reason) || 'no answer'}` }, 403);
      }
      if (p[4] === 'run' && method === 'POST') return res(await P.run(id, { vars: (body && body.vars) || {}, wait: q('wait') === '1' || !!(body && body.wait), gates: body && body.gates === 'open' ? 'open' : null }));   // 0.60.589 gates open
      // 2026-10-30 PN2 — James: "export the .macro and .automation nodes to the .pipeline node". The pipeline as a node file with what it runs bundled;
      // save writes it into the node library (Settings › Automation › node files), beside the .macro and .workflow files
      if (p[4] === 'node') {
        const NN = require('./nodes.js');
        const n = await NN.pipelineNode(A, id, { getMacro: deps.getMacro || null, tags: (body && body.tags) || [] });
        if (!n.ok) return ok({ ok: false, error: n.error }, 404);
        if (!p[5] && method === 'GET') return ok({ ok: true, filename: n.filename, text: n.text, missing: n.missing });
        if (p[5] === 'save' && method === 'POST') { const fp = NN.saveNode(deps.nodesDir || NN.NODES_DIR, n); return ok({ ok: true, path: fp, file: require('path').basename(fp), missing: n.missing }); }
      }
    }
    // 0.60.539 — his "track each file moving through the backend. tagging each step, and gate": a file's trail across every run
    if (path === '/automation/pipeline-trail' && method === 'GET') { const f = q('file'); return f ? ok({ ok: true, file: f, trail: P.trail(f) }) : ok({ ok: false, error: 'file is required: ?file=<path>' }, 400); }
    // PC8 slice d (2026-12-01, his "the pipeline needs a ledger for each run, for each pipeline"): each pipeline's ledger, one entry per run
    // (work, models, learned, constraints, solved, trajectory with its drift from the intent and end state); ?q= words for Co-pilot's questions
    // 2026-12-03 — James: "pipelines by domain, then kinds" · "pipeline can use different frameworks": the domains and kinds, each read from its own file (frameworks: GET /api/cos/frameworks)
    if (path === '/automation/pipeline-types' && method === 'GET') { const fs2 = require('fs'), pa = require('path'), root = pa.join(__dirname, '..', '..'), rd = (d, ext) => { try { return fs2.readdirSync(d).filter((f) => f.endsWith(ext)).map((f) => { let j = {}; try { j = JSON.parse(fs2.readFileSync(pa.join(d, f), 'utf8')); } catch (_) {} return { id: f.slice(0, -ext.length), about: j.about || '', frameworks: j.frameworks || undefined }; }); } catch (_) { return []; } };
      return ok({ ok: true, domains: rd(pa.join(__dirname, '..', 'pipeline', 'domains'), '.domain'), kinds: rd(pa.join(__dirname, '..', 'pipeline', 'kinds'), '.kind') }); }
    if (path === '/automation/pipeline-ledger' && method === 'GET') return ok(P.ledger(q('pipelineId') || null, { limit: parseInt(q('limit'), 10) || 20, run: q('run') || null, q: q('q') || null }));
    if (path === '/automation/pipeline-runs' && method === 'GET') return ok({ ok: true, runs: P.runs(q('pipelineId') || null, parseInt(q('limit'), 10) || 20) });
    if (p[2] === 'pipeline-runs' && p[3]) {
      if (!p[4] && method === 'GET') { const r = P.getRun(p[3]); return r ? ok({ ok: true, run: r }) : ok({ ok: false, error: `no run ${p[3]}` }, 404); }
      if (p[4] === 'cancel' && method === 'POST') return res(P.cancel(p[3]));
      if (p[4] === 'resume' && method === 'POST') return res(await P.resume(p[3], { by: body && body.by, redo: body && body.redo, gates: body && body.gates === 'open' ? 'open' : null }));   // FX1a
      if (p[4] === 'pause' && method === 'POST') return res(P.pause(p[3], { by: body && body.by }));   // PC8 slice b
      if (p[4] === 'continue' && method === 'POST') return res(P.unpause(p[3], { by: body && body.by, vars: body && body.vars && typeof body.vars === 'object' ? body.vars : null }));   // PC13: answers ride on Continue
    }
    return ok({ ok: false, error: `no ${method} ${path}` }, 404);
  }
  // ── .workflow / .macro node files (automation/nodes.js) ────────────────────
  const N = require('./nodes.js');
  const nodesDir = deps.nodesDir || require('./nodes.js').NODES_DIR;
  const macroDeps = { getMacro: deps.getMacro || null, createMacro: deps.createMacro || null };
  if (path === '/automation/import' && method === 'POST') {
    // a node file's text (.workflow / .macro, or the older JSON) — or the older JSON object itself
    if (body && typeof body.text === 'string') return res(await N.importNode(A, body.text, { ...macroDeps, allowDuplicate: !!body.allowDuplicate, name: body.name || null }));
    return res(A.importWorkflow(body));
  }
  // 0.60.269 — a system's own node files (deps.bundledDir) are seeded into the library once, so Settings lists them to import and edit
  if (path === '/automation/nodes' && method === 'GET') { const seed = deps.bundledDir ? N.seedBundled(nodesDir, deps.bundledDir) : null; return ok({ ok: true, dir: nodesDir, nodes: N.listNodes(nodesDir), seeded: seed ? seed.seeded : [] }); }
  if (p[2] === 'nodes' && p[3] && /\.(workflow|macro|pipeline)$/.test(p[3]) && !p[3].includes('..')) {   // .pipeline 2026-10-30 PN2
    const fp = require('path').join(nodesDir, p[3]);
    if (!require('fs').existsSync(fp)) return ok({ ok: false, error: 'no such node file' }, 404);
    if (!p[4] && method === 'GET') return ok({ ok: true, file: p[3], text: require('fs').readFileSync(fp, 'utf8') });
    if (!p[4] && method === 'DELETE') { require('fs').unlinkSync(fp); return ok({ ok: true }); }
    if (p[4] === 'import' && method === 'POST') return res(await N.importNode(A, require('fs').readFileSync(fp, 'utf8'), { ...macroDeps, allowDuplicate: !!(body && body.allowDuplicate) }));
  }
  if (path === '/automation/nodes/open' && method === 'POST') {
    require('fs').mkdirSync(nodesDir, { recursive: true });
    if (!deps.openPath) return ok({ ok: true, dir: nodesDir });
    const err = await deps.openPath(nodesDir);
    return err ? ok({ ok: false, error: err }, 500) : ok({ ok: true, dir: nodesDir });
  }
  if (p[2] === 'macros' && p[3] && p[4] === 'node') {
    if (!deps.getMacro) return ok({ ok: false, error: 'macros are not available here' }, 501);
    const m = await deps.getMacro(p[3]);
    if (!m || !m.ok) return ok({ ok: false, error: (m && m.error) || 'no such macro' }, 404);
    const n = N.macroNode(m.macro, { tags: (body && body.tags) || [] });
    if (!p[5] && method === 'GET') return ok({ ok: true, filename: n.filename, text: n.text });
    if (p[5] === 'save' && method === 'POST') { const fp = N.saveNode(nodesDir, n); return ok({ ok: true, path: fp, file: require('path').basename(fp) }); }
  }
  if (path === '/automation/step' && method === 'POST') return ok(await A.runStep((body && body.step) || body, { vars: (body && body.vars) || {}, workflowId: (body && body.workflowId) || null }));
  if (p[2] === 'cron' && method === 'GET') {   // the trigger editor's live preview
    const C = require('./cron.js');
    const expr = q('expr') || '';
    try { C.parse(expr); const next = []; let t = Date.now(); for (let i = 0; i < 3 && t; i++) { t = C.next(expr, t); if (t) next.push(t); } return ok({ ok: true, text: C.describe(expr), next }); }
    catch (e) { return ok({ ok: false, error: e.message }); }
  }
  if (p[2] === 'events' && p[3] && method === 'POST') return ok({ ok: true, started: A.emitEvent(p[3], body || {}) });
  if (p[2] === 'runs' && p[3] && !p[4] && method === 'GET') { const r = A.getRun(p[3]); return r ? ok({ ok: true, run: r }) : ok({ ok: false, error: 'no such run' }, 404); }
  if (p[2] === 'runs' && p[3] && p[4] === 'cancel' && method === 'POST') return res(A.cancel(p[3]), 404);
  if (path === '/automation/from-macro' && method === 'POST') {
    if (!deps.getMacro) return ok({ ok: false, error: 'macros are not available here' }, 501);
    const m = await deps.getMacro(body.name);
    if (!m || !m.ok) return ok({ ok: false, error: (m && m.error) || 'no such macro' }, 404);
    const w = require('./from-macro.js').macroToWorkflow(m.macro, { name: body.workflowName });
    const r = A.create({ name: w.name, description: w.description, status: 'paused', vars: w.vars, steps: w.steps });
    return ok({ ...r, warnings: w.warnings });
  }
  if (p[2] === 'pages') {
    if (!deps.pages) return ok({ ok: true, pages: [] });
    if (!p[3] && method === 'GET') return ok({ ok: true, pages: deps.pages.list() });
    if (p[3] && /^(show|close)$/.test(p[4] || '') && method === 'POST') {
      try { return ok({ ok: true, result: await deps.pages.act(p[3], p[4]) }); } catch (e) { return ok({ ok: false, error: e.message }, 400); }
    }
  }

  // ── one workflow ─────────────────────────────────────────────────────────
  if (p[2] === 'workflows' && p[3]) {
    const id = p[3];
    if (!A.get(id)) return ok({ ok: false, error: 'no such workflow' }, 404);
    if (!p[4]) {
      if (method === 'PATCH') return res(A.update(id, body || {}), 404);
      if (method === 'DELETE') return res(A.remove(id), 404);
      if (method === 'GET') { const w = listView(A).find(x => x.id === id); return ok({ ok: true, workflow: w }); }
    }
    if (p[4] === 'run' && method === 'POST') {
      try { const r = await A.run(id, 'manual', { vars: (body && body.vars) || {} }); return ok(r, r.ok ? 200 : 500); }
      catch (e) { return ok({ ok: false, error: e.message }, 500); }
    }
    if (p[4] === 'start' && method === 'POST') {   // start without waiting for the end
      A.run(id, 'manual', { vars: (body && body.vars) || {} }).catch(() => {});
      await new Promise(r => setTimeout(r, 30));
      return ok({ ok: true, running: A.activeRuns(id) });
    }
    if (p[4] === 'runs' && method === 'GET') return ok({ ok: true, runs: A.listRuns(id, parseInt(q('limit'), 10) || 30) });
    if (p[4] === 'cancel' && method === 'POST') return ok(A.cancelAll(id));
    if (p[4] === 'export' && method === 'GET') return res(A.exportWorkflow(id));
    if (p[4] === 'node' && !p[5] && method === 'GET') {
      const n = await N.workflowNode(A, id, { getMacro: deps.getMacro || null });
      return res(n.ok ? { ok: true, filename: n.filename, text: n.text, missing: n.missing } : n);
    }
    if (p[4] === 'node' && p[5] === 'save' && method === 'POST') {
      const n = await N.workflowNode(A, id, { getMacro: deps.getMacro || null, tags: (body && body.tags) || [] });
      if (!n.ok) return res(n);
      const fp = N.saveNode(nodesDir, n);
      return ok({ ok: true, path: fp, file: require('path').basename(fp), missing: n.missing });
    }
    if (p[4] === 'validate' && method === 'GET') return res(A.validate(id));
    if (p[4] === 'output' && method === 'POST') {
      const dir = A.outputDir(id);
      require('fs').mkdirSync(dir, { recursive: true });
      if (!deps.openPath) return ok({ ok: true, dir });
      const err = await deps.openPath(dir);
      return err ? ok({ ok: false, error: err }, 500) : ok({ ok: true, dir });
    }
    // steps
    if (p[4] === 'steps' && !p[5] && method === 'POST') return res(A.addStep(id, body || {}));
    if (p[4] === 'steps' && p[5] && !p[6] && method === 'PATCH') return res(A.updateStep(id, p[5], body || {}), 404);
    if (p[4] === 'steps' && p[5] && !p[6] && method === 'DELETE') return res(A.removeStep(id, p[5]), 404);
    if (p[4] === 'steps' && p[5] && p[6] === 'move' && method === 'POST') return res(A.moveStep(id, p[5], body && body.dir), 404);
  }
  return ok({ ok: false, error: `no automation route ${method} ${path}` }, 404);
}

module.exports = { handle, listView, LOCAL_ORIGIN };
