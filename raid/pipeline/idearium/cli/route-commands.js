/**
 * idearium/cli/route-commands.js — §0.39.374: every capability is a command.
 * James: "That was fantastic. Everything needs to be available as commands."
 *
 * The capabilities built 0.39.364–0.39.373 (and the repo agent, its proposals, its charter) live in the running Idearium
 * (its repo layer, its tasks, its desktops) and answer over its API. Each command here is ONE row of a table — its usage,
 * the request it makes, how it prints — run by ONE runner: resolve the repo (uuid, prefix, suffix or name), call, print;
 * an API refusal exits 1 with its reason; --json prints the answer as it came (for scripts and agents). A new capability
 * is a new row, never a new code path. The table is also what `idearium help` lists and what the test reads.
 */
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const ICON = { running: '◌', done: '✓', ok: '✓', failed: '✗', stale: '◌', proposed: '◇', applied: '◆', rejected: '⊘', reverted: '↶', staged: '◈', skipped: '↷', restored: '↶' };
const dur = (ms) => { const s = Math.max(0, Math.round((ms || 0) / 1000)); return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m${String(s % 60).padStart(2, '0')}s` : `${Math.floor(s / 3600)}h${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}m`; };
const when = (ts) => new Date(ts || Date.now()).toLocaleString('en-GB', { hour12: false }).replace(',', '');
const qs = (flags, keys) => { const p = new URLSearchParams(); for (const k of keys) if (flags[k] != null && flags[k] !== true) p.set(k, String(flags[k])); else if (flags[k] === true) p.set(k, '1'); const s = p.toString(); return s ? `?${s}` : ''; };
const LOG_FLAGS = ['kind', 'actor', 'status', 'q', 'before', 'limit'];

/**
 * SPEC — the table. Each row: { key, usage, about, repo (needs <repo> first), req(a) → { method, path, body, timeoutMs }
 * | { system, method, path } (another Nexus system, through lib/nexus-client), print(d, a, h) }. Or local(a) → d instead of
 * req: run in the calling process, read-only (0.59.12: log, file, grep). maxChars: how much of its text an answer may carry.
 * a = { repo, args (positional after the repo), flags }. personOnly(a) → a reason: an agent calling the row through the
 * nexus.command tool (lib/agent-tools/tools/nexus/command.js) is refused with it; a person at the CLI is not.
 */
// 0.60.284 PL3 — a pipeline run as a checklist: ✓ done, ▸ running, · waiting, ✗ failed, ⊘ blocked (by the task that failed)
function _pipelineChecklist(run, h) {
  const MARK = { done: '✓', running: '▸', waiting: '·', failed: '✗', blocked: '⊘' };
  h.header(`${run.pipelineName || 'pipeline'} — ${run.status || '?'}`);
  for (const id of (run.order || []).flat()) {
    const t = (run.tasks || {})[id] || {};
    const why = t.status === 'blocked' ? `blocked by ${t.blockedBy}` : t.error || (t.ms != null ? `${t.ms} ms${t.attempts > 1 ? `, ${t.attempts} attempts` : ''}` : '');
    console.log(`  ${MARK[t.status] || '?'} ${t.label || id} ${h.c.dim(why || '')}`);
  }
}

export const SPEC = [
  // ── the agent wearing the repo's hat ──────────────────────────────────────────────────────────────────────────────
  { key: 'repo.ask', repo: true, usage: 'repo ask <repo> "<message>" [--provider claude-code|ollama|chatgpt|…] [--model m]', about: 'talk to the agent wearing the repo\'s hat (its code lands as proposals)',
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/agent/prompt`, timeoutMs: 20 * 60000, body: { message: a.args.join(' '), ...(a.flags.provider ? { provider: a.flags.provider } : {}), ...(a.flags.model ? { model: a.flags.model } : {}) } }),
    need: (a) => a.args.length ? null : 'a message',
    print: (d, a, h) => {
      console.log(`${h.c.dim(`${d.providerUsed || d.provider || ''}${d.elapsedMs ? ` · ${dur(d.elapsedMs)}` : ''}`)}\n${d.text || d.reply || ''}`);
      const inj = (d.injects && d.injects.injects) || [];
      if (inj.length) { console.log(''); for (const i of inj) console.log(`  ${ICON[i.status] || '·'} ${i.path} ${h.c.dim(i.status)}  ${h.c.dim(i.uuid || '')}`); console.log(h.c.dim(`\n  idearium repo changes ${h.shortRepo(a.repo.uuid)}`)); }
    } },
  { key: 'repo.agent', repo: true, usage: 'repo agent <repo> [--provider p] [--inject review|auto|off] [--scope s] [--model m]', about: 'who wears the hat, and how its code lands',
    req: (a) => { const f = a.flags; const set = ['provider', 'inject', 'scope', 'model'].some(k => f[k]); return set
      ? { method: 'POST', path: `/api/repos/${a.repo.uuid}/agent/settings`, body: { ...(f.provider ? { provider: f.provider } : {}), ...(f.inject ? { injectMode: f.inject } : {}), ...(f.scope ? { toolScope: f.scope } : {}), ...(f.model ? { ollamaModel: f.model } : {}) } }
      : { method: 'GET', path: `/api/repos/${a.repo.uuid}/agent/settings` }; },
    print: (d, a, h) => { const s = d.settings || d; h.header(`${a.repo.name} — its agent`); for (const k of ['provider', 'backend', 'injectMode', 'toolScope', 'ollamaModel']) if (s[k] != null) console.log(`  ${k.padEnd(12)} ${h.c.bold(String(s[k]))}`); if (s.providers) console.log(h.c.dim(`  providers: ${s.providers.join(' · ')}`)); console.log(''); } },

  // §CG3 0.60.240 — James: "before an agent does anything. if confidence is lower than 75%, context must be obtained. build
  // worksurface, compile list of dependancies, find the context, ask user last." A dry read of the gate for a message: what an
  // agent would gather before it answers, and whether it would clear the 75% floor or need to ask.
  { key: 'repo.gate', repo: true, usage: 'repo gate <repo> "<message>"', about: 'the confidence gate for a message: the context an agent would gather before it acts (worksurface, deps, find context, ask James last)',
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/agent/gate`, body: { message: a.args.join(' ') } }),
    need: (a) => a.args.length ? null : 'a message',
    print: (d, a, h) => {
      if (!d || d.ok === false) { console.log(h.c.red((d && d.error) || 'the gate could not run')); return; }
      const pct = Math.round((d.confidence || 0) * 100), thr = Math.round((d.threshold || 0.75) * 100);
      h.header(`${a.repo.name} — the confidence gate`);
      console.log('  ' + (d.confident ? h.c.green(`confident (${pct}% ≥ ${thr}%) — the agent proceeds`) : h.c.yellow(`below the floor (${pct}% < ${thr}%) — gathers context, asks James last`)));
      for (const s of (d.steps || [])) console.log(`  ${ICON[s.action] || '·'} ${String(s.rung).padEnd(13)} ${h.c.dim(`${Math.round((s.confidence || 0) * 100)}%`)}  ${h.c.dim(s.got || s.action || '')}`);
      if (d.prereqs) console.log(h.c.dim(`\n  would ask James: ${String(d.prereqs).slice(0, 200)}`));
      console.log('');
    } },

  // §BX2 0.60.248 — James: "What about BrainOS?" The repo's FlowGraph (phases+DAG, runs, the live mesh) — the data the BrainOS
  // Flow canvas draws. A source that is down is named, the rest still shows (§1.2).
  { key: 'repo.flow', repo: true, usage: 'repo flow <repo>', about: 'the BrainOS FlowGraph: the repo\'s phases by DAG layer, its runs, and the live agent mesh',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/flow` }),
    print: (d, a, h) => {
      if (!d || d.ok === false) { console.log(h.c.red((d && d.error) || 'no flow')); return; }
      h.header(`${a.repo.name} — flow`);
      console.log(`  phases ${h.c.bold(String((d.phases || []).length))}  ·  edges ${(d.edges || []).length}  ·  runs ${(d.runs || []).length}  ·  agents ${h.c.bold(String((d.agents || []).length))}`);
      for (const s of (d.sources || [])) console.log(`  ${s.ok ? h.c.green('✓') : h.c.yellow('✗')} ${String(s.source).padEnd(11)} ${s.ok ? h.c.dim(`${s.n} item(s)`) : h.c.dim(s.error || '')}`);
      console.log('');
    } },

  // §AU1 0.60.249 — James: "copilot system, ollama, lib folder, clearglass, idearium, and brainos have automation" · "Clearglass
  // automation, and macros, continue." One neutral door over all six (lib/automation-registry.js): list what each present source
  // holds, run one and record it under that source, and NAME an absent source — never fake one (§1.2).
  // 0.60.284 PL3 — James, 2026-10-29: "making a pipeline and workflow feature and include the macros and automation". Pipelines on the
  // automation engine that has the browser, macros and agents (Clear Glass's, docs/2026-10-29-pipelines-phasemap.spec PL_D2).
  // 2026-10-30 PL10 — --site <url>: the pipelines of that page's site (James: "with the option for per site pipelines"); --on-load: only those that run when it opens
  { key: 'pipeline.list', repo: false, usage: 'pipeline list [--archived] [--site <url> [--on-load]]', about: 'pipelines: tasks in a dependency graph, each a macro, workflow, agent, command, browser step, another pipeline or a wait at a gate; per site with --site',
    req: (a) => ({ system: 'clear-glass', method: 'GET', path: `/automation/pipelines${a.flags.site ? `?site=${encodeURIComponent(a.flags.site)}${a.flags['on-load'] ? '&onLoad=1' : ''}` : a.flags.archived ? '?archived=1' : ''}` }),
    print: (d, a, h) => { for (const p of d.pipelines || []) console.log(`  ${h.c.bold(p.name)}  ${h.c.dim(`${p.tasks.length} task${p.tasks.length === 1 ? '' : 's'}${p.site ? ` · ${p.site}${p.onLoad ? ' (on load)' : ''}` : ''}${p.archived ? ' · archived' : ''} · ${p.id}`)}`); if (!(d.pipelines || []).length) console.log(h.c.gray('  no pipelines yet — make one in Clear Glass Settings › Pipelines')); } },
  // 2026-10-30 PN2 — James: "export the .macro and .automation nodes to the .pipeline node and import into the pipeline section of clearglass"
  { key: 'pipeline.export', repo: false, usage: 'pipeline export <id or name>', about: 'save a pipeline as a .pipeline node file in the node library, with the macros, workflows and pipelines it runs bundled',
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: `/automation/pipelines/${encodeURIComponent((a.args || [])[0] || '')}/node/save`, body: {} }),
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  ${d.file} saved${d.missing && d.missing.length ? ` — not bundled (not found): ${d.missing.join(', ')}` : ''}`) : h.c.amber(`  ${d.error}`)) },
  { key: 'pipeline.import', repo: false, usage: 'pipeline import <node file in the library, e.g. fiverr-gig.pipeline>', about: 'import a .pipeline node file (and what it bundles) into Clear Glass\'s Pipelines',
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: `/automation/nodes/${encodeURIComponent((a.args || [])[0] || '')}/import`, body: {} }),
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  “${d.pipeline ? d.pipeline.name : (d.workflow || d.macro || {}).name}” imported${(d.warnings || []).length ? ` — ${d.warnings.join('; ')}` : ''}`) : h.c.amber(`  ${d.error}`)) },
  { key: 'pipeline.show', repo: false, usage: 'pipeline show <id>', about: 'a pipeline\'s tasks in order, with what each runs and depends on',
    need: (a) => (a.args[0] ? null : '<id>'),
    req: (a) => ({ system: 'clear-glass', method: 'GET', path: `/automation/pipelines/${encodeURIComponent(a.args[0])}` }),
    print: (d, a, h) => { const p = d.pipeline || {}; h.header(p.name || 'pipeline'); const by = Object.fromEntries((p.tasks || []).map(t => [t.id, t]));
      (d.layers || []).forEach((layer, i) => { for (const id of layer) { const t = by[id] || {}; console.log(`  ${i + 1}. ${h.c.bold(t.label || id)} ${h.c.dim(`(${id}) ${t.step ? t.step.type : ''}${(t.depends_on || []).length ? ` · after ${t.depends_on.join(', ')}` : ''}${t.gate ? ` · gate ${JSON.stringify(t.gate)}` : ''}`)}`); } }); } },
  { key: 'pipeline.run', repo: false, usage: 'pipeline run <id> [--wait]', about: 'run a pipeline; --wait prints its checklist when it ends',
    need: (a) => (a.args[0] ? null : '<id>'),
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: `/automation/pipelines/${encodeURIComponent(a.args[0])}/run${a.flags.wait ? '?wait=1' : ''}`, body: {}, timeoutMs: 30 * 60000 }),
    print: (d, a, h) => { if (d.run) return _pipelineChecklist(d.run, h); console.log(`${h.c.mint('▸')} running — ${h.c.dim(`pipeline run-status ${d.runId}`)}`); } },
  { key: 'pipeline.runs', repo: false, usage: 'pipeline runs <id>', about: 'a pipeline\'s last runs',
    need: (a) => (a.args[0] ? null : '<id>'),
    req: (a) => ({ system: 'clear-glass', method: 'GET', path: `/automation/pipeline-runs?pipelineId=${encodeURIComponent(a.args[0])}` }),
    print: (d, a, h) => { for (const r of d.runs || []) { const t = Object.values(r.tasks || {}); console.log(`  ${r.status === 'ok' ? h.c.green('✓') : r.status === 'running' ? '▸' : h.c.red('✗')} ${new Date(r.startedAt).toLocaleString()}  ${h.c.dim(`${t.filter(x => x.status === 'done').length}/${t.length} done · ${r.id}`)}`); } if (!(d.runs || []).length) console.log(h.c.gray('  no runs yet')); } },
  { key: 'pipeline.run-status', repo: false, usage: 'pipeline run-status <run id>', about: 'one run\'s checklist: done, running, waiting, failed, blocked (and by what)',
    need: (a) => (a.args[0] ? null : '<run id>'),
    req: (a) => ({ system: 'clear-glass', method: 'GET', path: `/automation/pipeline-runs/${encodeURIComponent(a.args[0])}` }),
    print: (d, a, h) => _pipelineChecklist(d.run || {}, h) },
  { key: 'automation.list', repo: false, usage: 'automation list [--source <id>]', about: 'every automation (workflows + macros) across the six sources (copilot, ollama, lib, clear-glass, idearium, brainos); a source that is down is named',
    req: (a) => ({ method: 'GET', path: `/api/automation${a.flags.source ? `?source=${encodeURIComponent(String(a.flags.source))}` : ''}` }),
    print: (d, a, h) => {
      if (!d || d.ok === false) { console.log(h.c.red((d && d.error) || 'the registry could not list')); return; }
      h.header('automation — the union');
      for (const s of (d.sources || [])) console.log(`  ${s.present ? h.c.green('✓') : h.c.yellow('✗')} ${String(s.id).padEnd(12)} ${h.c.dim(`${s.kind}`)}  ${s.present ? h.c.dim(`${s.count} item(s)`) : h.c.dim(s.why || 'absent')}`);
      if ((d.items || []).length) { console.log(''); for (const it of d.items) console.log(`  ${h.c.dim(String(it.source).padEnd(12))} ${String(it.kind).padEnd(9)} ${it.name || it.id}`); }
      console.log('');
    } },
  { key: 'automation.run', repo: false, usage: 'automation run <source> <id>', about: 'run one automation through its source and record the run under that source (an absent/driver source says where it actually runs)',
    need: (a) => (a.args[0] && a.args[1] ? null : '<source> <id>'),
    req: (a) => ({ method: 'POST', path: '/api/automation/run', body: { source: a.args[0], id: a.args[1] }, timeoutMs: 600000 }),
    print: (d, a, h) => {
      if (!d) { console.log(h.c.red('no answer')); return; }
      if (d.ok === false) { console.log(`${h.c.coral('✗')} ${h.c.dim(d.source || '')} ${d.error}`); return; }
      console.log(`${h.c.mint('✓')} ran via ${h.c.bold(d.via || d.source)} ${h.c.dim(`run ${d.runId || '—'} · ${d.status || 'ok'}`)}`);
    } },

  // ── what its agent proposed ───────────────────────────────────────────────────────────────────────────────────────
  // §0.60.118 DK1 — James: "maybe buttons for agent tools, for the repo, to execute. replayable proceedures?" The same as the
  // Code tab's tools panel: one tool through the agent's door (this repo's scope), and .procedure files replayed in order.
  { key: 'repo.tool', repo: true, usage: 'repo tool <repo> <tool-name> [--args \'{"path":"README.md"}\']', about: 'run one agent tool for this repo, as a person (the agent\'s door, the repo\'s scope)',
    need: (a) => (a.args[0] ? null : '<tool-name>'),
    req: (a) => { let args = {}; try { args = a.flags.args ? JSON.parse(String(a.flags.args)) : {}; } catch (_) { args = { __bad: String(a.flags.args) }; } return { method: 'POST', path: `/api/repos/${a.repo.uuid}/agent/tools/run`, body: { name: a.args[0], args }, timeoutMs: 60000 }; },
    print: (d, a, h) => { const r = d.result || {}; console.log(`${r.ok === false || r.error ? h.c.coral('✗') : h.c.mint('✓')} ${d.name} ${h.c.dim(`${d.ms} ms`)}`); console.log(String(JSON.stringify(r.result !== undefined ? r.result : r, null, 2)).slice(0, 4000)); } },
  { key: 'repo.procedures', repo: true, usage: 'repo procedures <repo>', about: 'the repo\'s replayable procedures (tool calls kept as .procedure files)',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/procedures` }),
    print: (d, a, h) => { const l = d.procedures || []; if (!l.length) { console.log(h.c.gray('  no procedures — `repo procedure <repo> from-run <runId>` keeps a run\'s tool calls')); return; } for (const p of l) { const last = (p.runs || []).slice(-1)[0]; console.log(`  ${p.id}  ${p.name}  ${h.c.dim(`${p.steps.length} steps · ${p.runCount || 0} runs${last ? ` · last ${last.ok ? 'ok' : `stopped at ${last.stoppedAt}`}` : ''}`)}`); } } },
  { key: 'repo.procedure', repo: true, usage: 'repo procedure <repo> replay <id> | from-run <runId> [--name "…"] | remove <id>', about: 'replay a procedure in order (the first failure stops it), keep a run\'s tool calls as one, or archive one',
    need: (a) => (['replay', 'from-run', 'remove'].includes(a.args[0]) && a.args[1] ? null : 'replay <id> | from-run <runId> | remove <id>'),
    req: (a) => a.args[0] === 'replay' ? { method: 'POST', path: `/api/repos/${a.repo.uuid}/procedures/${encodeURIComponent(a.args[1])}/replay`, body: {}, timeoutMs: 600000 }
      : a.args[0] === 'remove' ? { method: 'DELETE', path: `/api/repos/${a.repo.uuid}/procedures/${encodeURIComponent(a.args[1])}` }
      : { method: 'POST', path: `/api/repos/${a.repo.uuid}/procedures/from-run`, body: { runId: a.args[1], ...(a.flags.name ? { name: String(a.flags.name) } : {}) } },
    print: (d, a, h) => {
      if (d.run) { console.log(`${d.ok ? h.c.mint('✓ replayed') : h.c.coral(`✗ stopped at step ${d.run.stoppedAt} of ${d.run.of}`)} ${d.procedure.name}`); for (const r of d.run.results) console.log(`  ${r.ok ? h.c.mint('✓') : h.c.coral('✗')} ${r.tool}${r.error ? h.c.coral(` — ${r.error}`) : ''}`); return; }
      if (d.procedure) { console.log(`${h.c.mint('✓ saved')} ${d.procedure.id} ${d.procedure.name} ${h.c.dim(`${d.procedure.steps.length} steps`)}`); if ((d.cut || []).length) console.log(h.c.amber(`  left out (their arguments were cut when the run kept them): ${d.cut.map(c => `#${c.n} ${c.tool}`).join(', ')}`)); return; }
      console.log(d.archived ? `archived: ${d.archived}` : JSON.stringify(d)); } },
  { key: 'repo.changes', repo: true, usage: 'repo changes <repo> [--status proposed|applied|…] [--prove]', about: 'the agent\'s proposals; --prove checks them on a scratch copy against the charter',
    req: (a) => a.flags.prove ? { method: 'POST', path: `/api/repos/${a.repo.uuid}/worksurface/prove`, body: {}, timeoutMs: 600000 } : { method: 'GET', path: `/api/repos/${a.repo.uuid}/injects${qs(a.flags, ['status'])}` },
    print: (d, a, h) => {
      if (a.flags.prove) { const r = d.run || d; console.log(`${r.ok || r.allMet ? h.c.mint('✓ proven') : h.c.coral('✗ not proven')} ${h.c.dim(`${r.met ?? '?'}/${r.total ?? '?'} conditions`)}`); for (const x of r.results || []) console.log(`  ${x.met ? h.c.mint('✓') : h.c.coral('✗')} ${x.says}${x.met ? '' : h.c.dim(` — ${String(x.evidence || '').slice(0, 160)}`)}`); return; }
      const list = d.injects || d.list || d.rows || [];
      if (!list.length) { console.log(h.c.gray('  no proposals')); return; }
      for (const i of list) console.log(`  ${ICON[i.status] || '·'} ${(i.op === 'delete' ? 'delete ' : '') + i.path}  ${h.c.dim(`${i.status} · ${i.hatName || i.source && i.source.kind || ''} · ${when(i.createdAt)}`)}  ${h.c.gray(i.uuid)}`);
    } },
  ...['apply', 'reject', 'revert'].map(op => ({ key: `repo.${op}`, repo: true, usage: `repo ${op} <repo> <proposal-id>${op === 'reject' ? ' [--reason "…"]' : ''}`, about: `${op} one of the agent's proposals`,
    // §0.39.376 — approving is the person's: an agent (a repo's, or copilot) never applies a proposal through the tool
    ...(op === 'apply' ? { personOnly: () => 'approving a proposal is the person\'s — ask them to apply it (Apply on the work surface, or: idearium repo apply <repo> <id>)' } : {}),
    need: (a) => a.args[0] ? null : 'a proposal id (idearium repo changes <repo>)',
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/injects/${encodeURIComponent(a.args[0])}/${op}`, body: { ...(a.flags.reason ? { reason: a.flags.reason } : {}), ...(op === 'apply' ? { approvedBy: 'cli' } : {}) } }),
    print: (d, a, h) => { const i = d.inject || d; console.log(`${h.c.mint('✓')} ${i.path || a.args[0]} — ${i.status || op}`); } })),

  // ── its charter: the compartment's intent ─────────────────────────────────────────────────────────────────────────
  { key: 'repo.charter', repo: true, usage: 'repo charter <repo> [show | set <file> | check]', about: 'axioms, conditions, end state — with what it inherits (a Nexus system: Nexus\'s)',
    req: (a) => { const v = a.args[0] || 'show';
      if (v === 'set') { const fs = require('fs'); if (!a.args[1] || !fs.existsSync(a.args[1])) return { error: `usage: idearium repo charter <repo> set <file>` }; return { method: 'PUT', path: `/api/repos/${a.repo.uuid}/charter`, body: { text: fs.readFileSync(a.args[1], 'utf8') } }; }
      if (v === 'check') return { method: 'POST', path: `/api/repos/${a.repo.uuid}/charter/check`, body: {}, timeoutMs: 600000 };
      return { method: 'GET', path: `/api/repos/${a.repo.uuid}/charter` }; },
    print: (d, a, h) => {
      if (a.args[0] === 'check') { const r = d.data || d; console.log(`${h.c.bold(`${r.met ?? 0}/${r.total ?? 0}`)} of its end state met${r.empty ? h.c.dim(` — ${r.note}`) : ''}`); for (const x of r.results || []) console.log(`  ${x.met ? h.c.mint('✓') : h.c.coral('✗')} ${x.says}`); return; }
      h.header(`${a.repo.name} — charter${d.exists === false ? ' (none yet)' : ''}`);
      for (const x of d.axioms || []) console.log(`  ${h.c.violet('axiom')}      ${x}`);
      for (const c of d.conditions || []) console.log(`  ${h.c.amber('condition')}  ${c.says}${c.inherited ? h.c.dim(` (from ${c.inherited})`) : ''}`);
      const es = Array.isArray(d.endState) ? d.endState : (d.endState && d.endState.results) || [];
      for (const e of es) console.log(`  ${h.c.sky('end state')}  ${e.says || e}`);
      if (d.compartment) console.log(h.c.dim(`\n  compartment ${d.compartment.id}: ${d.compartment.set ? 'intent set' : `not set — ${d.compartment.error}`}${(d.compartment.dropped || []).length ? ` · not checkable by COS: ${d.compartment.dropped.join('; ')}` : ''}`));
      if (!d.exists && d.template) console.log(h.c.dim(`\n  start from:\n${d.template}`));
      console.log('');
    } },

  // ── what is happening, and what happened ──────────────────────────────────────────────────────────────────────────
  // §0.60.143 TL1b — James: "We need persistent data look at the last commit." The agent's replies as they streamed, from disk
  { key: 'repo.feed', repo: true, usage: 'repo feed <repo> [<job id>] [--gate <map>::<phase>[::<gate>]] [--gates] [--contract <map>::<phase>] [--limit n]', about: 'the agent\'s replies and thinking as they streamed, kept on disk: newest jobs, one job with its timeline, or per contract gate every attempt',
    req: (a) => ({ method: 'GET', path: a.flags.contract ? `/api/repos/${a.repo.uuid}/agent/feed?contract=${encodeURIComponent(a.flags.contract)}` : a.flags.gate ? `/api/repos/${a.repo.uuid}/agent/feed?gate=${encodeURIComponent(a.flags.gate)}` : a.flags.gates ? `/api/repos/${a.repo.uuid}/agent/feed?gates=1` : a.args[0] ? `/api/repos/${a.repo.uuid}/agent/feed?job=${encodeURIComponent(a.args[0])}` : `/api/repos/${a.repo.uuid}/agent/feed?limit=${Number(a.flags.limit) || 20}` }),
    print: (d, a, h) => {
      if (d.ledger) {   // §0.60.146 — one contract's ledger
        console.log(`  ${h.c.sky(d.ledger.contract)}  ${h.c.dim(`${d.ledger.jobs.length} job(s) · ${d.ledger.lines} line(s) · ${d.ledger.file}`)}`);
        for (const j of d.ledger.jobs) console.log(h.c.dim(`    ${String(j.brick || '').split('::').pop().padEnd(22)} ${j.status.padEnd(10)} ${String(j.jobId).slice(0, 18)} ${j.provider || ''} · reply ${j.textLen}ch (${j.textFrom})${j.handled ? ` · handled ${j.handled.state || ''}` : ''}`));
        return;
      }
      if (d.gates) {   // §0.60.144 TL1c — per gate
        if (!d.gates.length) { console.log(h.c.gray(`  no reply kept under a gate${d.ungated ? ` (${d.ungated} without one)` : ''}`)); return; }
        for (const g of d.gates) {
          console.log(`  ${h.c.sky(g.brick)}  ${h.c.dim(`${g.attempts.length} attempt(s) · last ${g.last.status} · ${g.last.provider || ''}`)}`);
          for (const t of g.attempts) console.log(h.c.dim(`      ${t.attempt}. ${t.status.padEnd(10)} ${String(t.jobId).slice(0, 18)} ${t.provider || ''} · reply ${t.textLen}ch · thinking ${t.thinkingLen}ch`));
        }
        if (d.ungated) console.log(h.c.dim(`\n  ${d.ungated} job(s) with no gate known (a chat, or a reply from before 0.60.144)`));
        // §0.60.145 TL2a — one gate: what its next attempt is told, and what it would reuse
        if (d.note) console.log(h.c.dim(`\n  what its next attempt is told:\n  ${d.note.replace(/\n/g, '\n  ')}`));
        if (d.reusable) console.log(h.c.amber(`\n  ↺ its next attempt reuses job ${d.reusable.jobId} (${d.reusable.inflight ? 'still being written — waited for' : 'finished'}) instead of asking again`));
        return;
      }
      const head = (j) => `${j.status === 'error' || j.status === 'timeout' || j.status === 'stale' ? h.c.coral(j.status) : j.status === 'complete' ? h.c.mint(j.status) : h.c.sky(j.status)} ${h.c.dim(String(j.jobId).slice(0, 24))} ${j.provider || ''} ${h.c.dim(`reply ${j.textLen}ch · thinking ${j.thinkingLen}ch · ${new Date(j.updatedAt).toISOString().slice(0, 19)}`)}`;
      if (d.job) {
        const j = d.job; console.log(`  ${head(j)}`);
        if (j.thinking) console.log(h.c.dim(`\n  thinking (tail)\n  ${j.thinking.slice(-600).replace(/\n/g, '\n  ')}`));
        if (j.text) console.log(`\n  reply (tail)\n  ${j.text.slice(-1500).replace(/\n/g, '\n  ')}`);
        for (const e of (j.timeline || []).filter(e => e.event !== 'chunk').slice(-20)) console.log(h.c.dim(`  ${new Date(e.ts).toISOString().slice(11, 19)} ${e.event}${e.stage ? `:${e.stage}` : ''}${e.label ? ` ${e.label}` : ''}${e.state ? ` · ${e.state}` : ''}${e.error ? ` — ${e.error}` : ''}`));
        return;
      }
      if (!(d.jobs || []).length) { console.log(h.c.gray('  no journaled replies')); return; }
      for (const j of d.jobs) console.log(`  ${head(j)}`);
    } },
  { key: 'repo.tasks', repo: true, usage: 'repo tasks <repo> [--running] [--failed]', about: 'background tasks: every call of the agent wearing its hat, runs, setup',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/tasks?limit=120` }),
    print: (d, a, h) => {
      let list = d.tasks || [];
      const live = (t) => t.status === 'running' || (t.children || []).some(k => k.status === 'running');
      if (a.flags.running) list = list.filter(live);
      if (a.flags.failed) list = list.filter(t => t.status === 'failed' || t.status === 'stale');
      if (!list.length) { console.log(h.c.gray('  no tasks')); return; }
      const line = (t, pad) => console.log(`${pad}${t.status === 'failed' ? h.c.coral(ICON.failed) : t.status === 'running' ? h.c.sky(ICON.running) : h.c.mint(ICON[t.status] || '·')} ${h.c.dim(t.kind.padEnd(6))} ${t.title.slice(0, 90)}  ${h.c.dim(`${t.provider || ''} · ${dur(t.elapsedMs ?? t.ms)}`)}${t.checkpoint ? h.c.amber(` ⟲ ${t.checkpoint}`) : ''}`);
      for (const t of list) { line(t, '  '); for (const k of t.children || []) line(k, '      '); if (t.status === 'failed' && t.result && t.result.error) console.log(h.c.coral(`      ${t.result.error.slice(0, 160)}`)); }
      console.log(h.c.dim(`\n  ${d.running} running`));
    } },
  { key: 'repo.tasks.clear', repo: true, usage: 'repo tasks-clear <repo>', about: 'dismiss finished and failed tasks from the panel; the durable activity log keeps them all (repo activity)',
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/tasks/clear`, body: {} }),
    print: (d, a, h) => console.log(h.c.mint(`  cleared ${d.cleared || 0} · kept ${d.kept || 0} (running tasks stay; the Log view still has everything)`)) },
  { key: 'repo.activity', repo: true, usage: 'repo activity <repo> [--kind task|phase|inject|fault|run|checkpoint|system] [--actor a] [--status failed] [--q words] [--limit n] [--before ts]', about: 'the repo\'s durable activity log, newest first',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/activity${qs(a.flags, LOG_FLAGS)}` }),
    print: (d, a, h) => printLog(d, h, null) },
  // 0.60.7 — Versionium managed per repo (lib/repo-history.js) and the import checks (lib/import-checks.js)
  // 0.60.8 — intent routing for reasoning (lib/reasoning-route.js)
  // 0.60.34 VR1 — James: "i also want versions in idearium, github, and each zip, needs to match."
  // §0.60.252 UP3 — James, 2026-10-25: "can we make a tool for the copilot (remmber copilot is meant to be a hat.) like a update tool using github?"
  // · "first one but the second one needs to be the end state" (git now, COS later). lib/nexus-update.js; restarting stays his.
  // 0.60.354 PD1 — James, 2026-11-01: "a command like a batch but a .framework or .macro that me and copilot can use" · ".procedure"
  { key: 'procedure.list', repo: false, usage: 'procedure list', about: 'the Nexus procedures: steps you or copilot run like a .bat, your yes where they change Nexus (idearium/procedures; a repo\'s own: repo procedures)',
    req: () => ({ method: 'GET', path: '/api/procedures' }),
    print: (d, a, h) => { for (const p of d.procedures || []) console.log(`  ${h.c.sky(p.id.padEnd(18))} ${p.name}  ${h.c.dim(p.steps.join(' → '))}`); for (const b of d.bad || []) console.log(h.c.amber(`  ${b.file}: ${b.why}`)); if (!(d.procedures || []).length) console.log(h.c.gray('  no procedures')); } },
  { key: 'procedure.show', repo: false, usage: 'procedure show <id>', about: 'a procedure’s steps, in order',
    need: (a) => (a.args[0] ? null : '<id>'),
    req: (a) => ({ method: 'GET', path: `/api/procedures/${encodeURIComponent(a.args[0])}` }),
    print: (d, a, h) => { const p = d.procedure || {}; console.log(`${h.c.bold(p.name || p.id)}${p.about ? `\n  ${h.c.dim(p.about)}` : ''}`); (p.steps || []).forEach((st, i) => console.log(`  ${String(i + 1).padStart(2)}. ${st.confirm != null ? `confirm  ${st.confirm}` : st.check ? `check    step ${st.check.of} ${Object.entries(st.check).filter(([k]) => k !== 'of').map(([k, v]) => `${k} ${v}`).join(' ')}` : `command  ${(st.args && st.args.command) || st.tool}`}`)); } },
  { key: 'procedure.run', repo: false, usage: 'procedure run <id> [--yes]', about: 'run a procedure; it stops at each step that needs your yes unless you pass --yes',
    personOnly: (a) => (a.flags.yes ? 'passing a procedure’s yes is the person’s — run it without --yes; it stops at the step that needs them' : null),
    need: (a) => (a.args[0] ? null : '<id>'),
    req: (a) => ({ method: 'POST', path: `/api/procedures/${encodeURIComponent(a.args[0])}/run`, body: { yes: !!a.flags.yes }, timeoutMs: 30 * 60000 }),
    print: (d, a, h) => { const r = d.run || {}; (r.results || []).forEach((st, i) => console.log(`  ${st.ok ? h.c.mint('✓') : st.waiting ? h.c.amber('…') : h.c.coral('✗')} ${String(i + 1).padStart(2)}. ${h.c.dim(st.confirm || (st.check ? `check step ${st.check.of}` : st.tool))}${st.error ? `  ${h.c.coral(st.error)}` : ''}`)); console.log(d.finished ? h.c.mint('  done') : r.waiting ? h.c.amber(`  waiting for your yes — procedure run ${a.args[0]} --yes`) : h.c.coral(`  stopped at step ${r.stoppedAt} of ${r.of}`)); } },
  { key: 'update', repo: false, usage: 'update [--no-fetch]', about: 'is there a newer Nexus on GitHub: this version and origin\'s, each release in between with James\'s words, the systems it changes, what an update would set aside or refuse',
    req: (a) => ({ method: 'GET', path: `/api/update${a.flags['no-fetch'] ? '?fetch=0' : ''}`, timeoutMs: 150000 }),
    print: (d, a, h) => {
      if (d.ok === false) return console.log(h.c.amber(`  ${d.driver ? `[${d.driver}] ` : ''}${d.error}`));
      console.log(`  ${h.c.bold(d.current)} → ${d.upToDate ? h.c.mint('up to date') : h.c.bold(d.latest)}${d.behind ? h.c.dim(`  (${d.behind} commit(s) behind${d.ahead ? `, ${d.ahead} ahead` : ''})`) : ''}`);
      for (const r of (d.releases || []).slice(0, 12)) console.log(`  ${h.c.gray(r.version.padEnd(9))} ${r.quote ? `"${String(r.quote).slice(0, 150)}"` : h.c.dim('(no quote in its line)')}`);
      if (d.systems && d.systems.length) console.log(h.c.dim(`  changes: ${d.systems.join(', ')}${d.lockChanged ? ' · package-lock.json (npm install runs)' : ''}`));
      const p = d.plan || {}; if ((p.archive || []).length) console.log(h.c.dim(`  sets aside first (copied to _archive/update/): ${p.archive.length} data file(s)`)); if ((p.blocks || []).length) console.log(h.c.amber(`  refuses: your edits to ${p.blocks.map(b => b.file).slice(0, 6).join(', ')}`));
      if (d.local) { console.log(h.c.dim(`  local commits GitHub lacks: ${d.local.count} (${d.local.onGitHub} already on GitHub by content)`)); for (const c of d.local.commits.slice(0, 5)) console.log(h.c.dim(`    ${c.onGitHub ? '=' : '+'} ${c.commit} ${c.subject}`)); }
      if (d.can && !d.upToDate) console.log(h.c.amber(`  ${d.can}${d.local ? ' → idearium update keep-local --yes' : ''}`)); else if (!d.upToDate) console.log(h.c.dim('  idearium update apply --yes'));
    } },
  // 0.60.376 CE3 — James, 2026-11-02: "so i can update nexus automatically". A diverged folder: its local commits kept on a branch, then GitHub's commit
  { key: 'update.keep-local', repo: false, usage: 'update keep-local --yes', about: 'when local commits block an update (diverged): keep them on a branch local/<date>, set his colliding data aside, and move this folder to GitHub\'s commit (git reset --keep; a backup first)',
    personOnly: () => 'moving Nexus to GitHub\'s commit is the person\'s — an agent asks them first',
    need: (a) => (a.flags.yes ? null : '--yes (it moves Nexus to GitHub\'s commit; `idearium update` shows the local commits and how many GitHub already has)'),
    req: () => ({ method: 'POST', path: '/api/update/keep-local', timeoutMs: 20 * 60000, body: { confirm: true } }),
    print: (d, a, h) => { if (!d.ok) return console.log(h.c.amber(`  ${d.error}`)); if (d.action === 'none') return console.log(h.c.mint(`  ${d.why}`)); console.log(h.c.mint(`  ${d.from.version} → ${d.to.version} · your local commits are on ${d.keptOn}`)); if ((d.archived || []).length) console.log(h.c.dim(`  ${d.archived.length} data file(s) set aside in ${d.archivedTo}`)); console.log(h.c.dim(`  restart: ${(d.systems || []).join(', ') || 'nothing changed a system'}`)); } },
  { key: 'update.apply', repo: false, usage: 'update apply --yes', about: 'bring in the newer Nexus from GitHub: fast-forward only, his changed data files copied aside first, npm install if the lockfile changed; says what to restart',
    personOnly: () => 'updating Nexus\'s code is the person\'s — an agent uses nexus.update.tool apply with confirm:true after asking them',
    need: (a) => (a.flags.yes ? null : '--yes (it changes Nexus\'s code; `idearium update` shows what it brings)'),
    req: () => ({ method: 'POST', path: '/api/update/apply', timeoutMs: 20 * 60000, body: { confirm: true } }),
    print: (d, a, h) => { if (!d.ok) return console.log(h.c.amber(`  ${d.error}`)); if (d.action === 'none') return console.log(h.c.mint(`  ${d.why}`)); console.log(h.c.mint(`  ${d.from.version} → ${d.to.version}`) + h.c.dim(`${d.backup ? `  backup ${String(d.backup.snapshot).slice(0, 12)} ·` : ''}  ${(d.archived || []).length} data file(s) set aside${d.npm && d.npm.ran ? ` · npm install ${d.npm.ok ? 'ok' : `FAILED: ${d.npm.error}`}` : ''}`)); console.log(h.c.amber(`  restart: ${(d.restart.systems || []).join(', ') || '—'} — ${d.restart.note}`)); } },
  // 0.60.363 UP13 — James: "make sure it hooks into idearium versionium, to backup the system". The same backup every update takes first.
  { key: 'update.backup', repo: false, usage: 'update backup [--why "<reason>"]', about: 'back Nexus up now: the whole tree snapshotted into Idearium\'s Nexus repo store (content-addressed) and recorded in Versionium; every update takes one first',
    req: (a) => ({ method: 'POST', path: '/api/nexus-self/backup', timeoutMs: 10 * 60000, body: { by: 'person', why: a.flags.why || 'asked' } }),
    print: (d, a, h) => { if (!d.ok) return console.log(h.c.amber(`  not backed up: ${d.error}`)); console.log(h.c.mint(`  backed up ${d.version || ''}: snapshot ${String(d.snapshot).slice(0, 12)}`) + h.c.dim(`  ${d.files} files${d.created ? '' : ' · the tree had not moved: the last snapshot is the backup'} · recorded in Versionium`)); } },
  { key: 'update.rollback', repo: false, usage: 'update rollback --yes', about: 'undo the last update: back to the commit it came from (refuses if your edits are in the way)',
    personOnly: () => 'rolling Nexus back is the person\'s — an agent uses nexus.update.tool rollback with confirm:true after asking them',
    need: (a) => (a.flags.yes ? null : '--yes'),
    req: () => ({ method: 'POST', path: '/api/update/rollback', timeoutMs: 20 * 60000, body: { confirm: true } }),
    print: (d, a, h) => { if (!d.ok) return console.log(h.c.amber(`  ${d.error}`)); console.log(h.c.mint(`  ${d.from.version} → ${d.to.version}`)); if (d.note) console.log(h.c.dim(`  ${d.note}`)); console.log(h.c.amber(`  restart: ${(d.restart.systems || []).join(', ') || '—'}`)); } },
  // §0.60.254 UP8 — James, 2026-10-26: "should be automatic". auto (the default) applies when Nexus is idle; notify only says; off does nothing
  { key: 'update.policy', repo: false, usage: 'update policy [auto|notify|off] [--every <hours>] [--keep-local auto|ask]', about: 'how Nexus updates itself from GitHub: auto (when idle, then restarts what changed — never Clear Glass under you), notify, or off; and what the last automatic check did',
    req: (a) => (a.args[0] || a.flags.every || a.flags['keep-local'] ? { method: 'POST', path: '/api/update/policy', body: { ...(a.args[0] ? { policy: a.args[0] } : {}), ...(a.flags.every ? { everyHours: Number(a.flags.every) } : {}), ...(a.flags['keep-local'] ? { keepLocal: a.flags['keep-local'] } : {}) } } : { method: 'GET', path: '/api/update/auto' }),   /* SC7: --keep-local, the same setting as COS's gear */
    print: (d, a, h) => { const p = d.policy && typeof d.policy === 'object' ? d.policy : d; console.log(`  ${h.c.bold(p.policy)} ${h.c.dim(`every ${p.everyHours} h · your own commits: ${p.keepLocal || 'auto'}`)}`); if (d.last) console.log(h.c.dim(`  last check ${String(d.last.at).slice(0, 16)}: ${d.last.action}${d.last.to ? ` → ${d.last.to}` : d.last.latest ? ` (${d.last.latest} on GitHub)` : ''}${d.last.error || d.last.why ? ` — ${d.last.error || [].concat(d.last.why).join('; ')}` : ''}`)); } },
  { key: 'update.history', repo: false, usage: 'update history', about: 'every update and rollback this install made: when, from and to which version, who, what was set aside',
    req: () => ({ method: 'GET', path: '/api/update/history' }),
    print: (d, a, h) => { const l = d.history || []; if (!l.length) return console.log(h.c.dim('  no updates yet')); for (const r of l) console.log(`  ${h.c.gray(r.at.slice(0, 16))} ${r.kind.padEnd(8)} ${r.from.version} → ${r.to.version}  ${h.c.dim(`by ${r.by}${(r.archived || []).length ? ` · ${r.archived.length} set aside` : ''}`)}`); } },
  // 0.60.41 RN1 — Nexus's own releases, recorded in Versionium (versionium/lib/nexus-releases.js): James's words, the proof, the commit
  { key: 'system.releases', repo: false, usage: 'system releases [--sync [--all]] [--limit n] [--version x.y.z]', about: 'every Nexus release, newest first, from Versionium: James\'s words, the git commit, the changelog, its commits; --sync records any missing (with the newest 30 releases\' commits; --all: every release\'s)',
    req: (a) => a.flags.sync ? { method: 'POST', path: '/api/releases/sync', timeoutMs: 120000, body: a.flags.all ? { all: true } : {} } : { method: 'GET', path: '/api/releases' },
    print: (d, a, h) => {
      if (a.flags.sync) { console.log(`  ${d.releases} releases: ${h.c.mint(`${d.recorded} recorded`)} · ${d.already} already · ${d.unpinned} without a git commit in this clone${d.withCommits != null ? ` · ${d.withCommits} with their commits` : ''}${d.refused && d.refused.length ? h.c.coral(` · ${d.refused.length} refused`) : ''}`); return; }
      let l = d.releases || [];
      if (a.flags.version) l = l.filter(r => r.version === String(a.flags.version).replace(/^v/, ''));
      if (!l.length) { console.log(h.c.gray('  no releases in Versionium yet — idearium releases --sync')); return; }
      for (const r of l.slice(0, parseInt(a.flags.limit || '15', 10) || 15)) {
        console.log(`  ${h.c.mint(r.tag.padEnd(10))} ${h.c.dim(r.gitCommit ? r.gitCommit.slice(0, 7) : 'no commit')}  ${r.changelog ? h.c.dim(r.changelog) : ''}${r.version === d.current ? h.c.amber('  ← running') : ''}`);
        if (r.quote) console.log(`    ${h.c.sky(String(r.quote).slice(0, 180))}`);
        if (a.flags.version && r.notes) console.log(h.c.dim(`    ${r.notes}`));
        if (a.flags.version && Array.isArray(r.commits)) for (const c of r.commits) console.log(`    ${h.c.dim(c.sha.slice(0, 8))} ${c.subject}  ${h.c.dim(`${c.files} file(s) +${c.added} −${c.removed}`)}`);
      }
    } },
  // 0.60.274 — James, 2026-10-28: "can we move the changelogs to versionium and idearium". One release's changelog, from versionium/changelogs.
  { key: 'system.changelog', repo: false, usage: 'system changelog [x.y.z]', about: "one release's changelog (versionium/changelogs/CHANGELOG-<version>.md); no version: the running release",
    req: (a) => ({ method: 'GET', path: `/api/releases/changelog${a.args && a.args[0] ? `?version=${encodeURIComponent(a.args[0])}` : ''}` }),
    print: (d, a, h) => { console.log(h.c.dim(`  ${d.rel}`)); console.log(d.text); } },
  // 0.60.278 VE5 — James, 2026-10-29: "full changes, and versions have to be pushed to versionium?" (§17.12). What still waits to reach it.
  { key: 'versionium.pending', repo: false, usage: 'versionium pending', about: 'every change or version still waiting to reach Versionium (it was down when it was made); delivered when it answers, never dropped',
    req: () => ({ method: 'GET', path: '/api/versionium/pending' }),
    print: (d, a, h) => {
      if (!d.count) return console.log(h.c.mint('  nothing waiting: every change and version is in Versionium'));
      console.log(h.c.amber(`  ${d.count} waiting for Versionium, the oldest since ${new Date(d.oldest).toLocaleString()}`));
      for (const it of d.items.slice(0, 20)) console.log(`  ${h.c.dim(new Date(it.queuedAt).toISOString().slice(0, 16).replace('T', ' '))}  ${it.path}  ${it.what || ''}`);
    } },
  // §0.60.72 RN2 — James: "tell me all the recent changes. i want a changelog for each change or diff." Written from git.
  { key: 'system.changes', repo: false, usage: 'system changes [--since x.y.z] [--write]', about: 'every change since a release: each commit under the first release that contains it, with its files (written from git, not by hand); --write saves CHANGES.md',
    req: (a) => ({ method: 'GET', path: `/api/releases/changes?${new URLSearchParams({ ...(a.flags.since ? { since: String(a.flags.since) } : {}), ...(a.flags.write ? { write: '1' } : {}) })}`, timeoutMs: 120000 }),
    print: (d, a, h) => { if (d.out) { console.log(`  ${h.c.mint(d.out)} written (${d.bytes} bytes)`); return; } console.log(d.markdown); } },
  { key: 'system.version', repo: false, usage: 'version', about: 'the Nexus release (lib/version.js): its GitHub tag and zip name, whether every place that states it agrees (CK-253), and the module versions, labelled',
    req: () => ({ method: 'GET', path: '/api/version' }),
    print: (d, a, h) => { console.log(`  ${h.c.mint(`Nexus ${d.version}`)}${d.commit ? h.c.dim(`  ${d.commit}`) : ''}  ·  GitHub ${d.tag}  ·  zip ${d.zipName}`);
      for (const p of (d.agreement && d.agreement.places) || []) console.log(`    ${p.ok ? h.c.mint('✓') : h.c.amber('✗')} ${p.place}${p.ok ? '' : h.c.amber(`  ${p.why}`)}`);
      if (d.modules) console.log(h.c.dim(`  modules (not the release): IdeaOS ${d.modules.ideaos || '?'} · Clear Glass ${d.modules.clearGlass || '?'}`)); } },
  // 0.60.33 QA1 — the check catalogue: what each check is and whether Nexus runs it; run one over Nexus or a repo
  { key: 'checks.list', repo: false, usage: 'checks list [--family=shadow] [--runnable]', about: 'the check catalogue (cos/spec/check-catalogue.spec): every check, its family and stage, and which ones Nexus can run now',
    req: (a) => ({ method: 'GET', path: `/api/checks?${a.flags.family ? `family=${encodeURIComponent(a.flags.family)}&` : ''}${a.flags.runnable ? 'runnable=1' : ''}` }),
    print: (d, a, h) => { const s = d.summary || {}; console.log(`  ${s.total} checks · ${s.runnable} runnable now (${(s.runners || []).concat(s.importChecks || []).join(', ')})`);
      for (const c of d.checks || []) console.log(`  ${c.runnable ? h.c.mint(c.id) : h.c.dim(c.id)}  ${c.name}  ${h.c.dim(`${c.family} · ${c.how}`)}`); } },
  { key: 'checks.run', repo: false, usage: 'checks run <CK-nnn> [--repo=<uuid>] [--path=dir] [--step=<step>]', about: 'run one check now: CK-233 (nothing forbidden is back), CK-248 (every file passes its language\'s own parser), CK-230 (a step\'s shadow settled)',
    need: (a) => (a.args.length ? null : '<CK-nnn>'),
    req: (a) => ({ method: 'POST', path: `/api/checks/${encodeURIComponent(a.args[0])}/run`, timeoutMs: 10 * 60000, body: { ...(a.flags.repo ? { repo: a.flags.repo } : {}), ...(a.flags.path ? { path: a.flags.path } : {}), ...(a.flags.step ? { step: a.flags.step } : {}) } }),
    print: (d, a, h) => { console.log(`  ${d.ok ? h.c.mint(`${d.id} passed`) : d.verifiable === false ? h.c.amber(`${d.id} could not be checked`) : h.c.amber(`${d.id} failed`)}${d.ms != null ? h.c.dim(`  ${d.ms} ms`) : ''}`);
      if (d.reason) console.log(h.c.dim(`  ${d.reason}`));
      for (const i of (d.items || []).slice(0, 30)) console.log(`    ${i.skipped ? h.c.amber(`skipped ${i.lang}: ${i.skipped}`) : i.error ? `${i.file} (${i.lang}): ${i.error}` : i.file ? `${i.file}:${i.line} ${h.c.dim(`[${i.id}] ${i.text}`)}` : JSON.stringify(i)}`); } },
  // 0.60.31 RT1 — and the door's route: who is eligible (tools, window, readiness), who was rejected and why, the record
  { key: 'route.assess', usage: 'route assess <request words> [--kind=agent:browser] [--tools=browser,files] [--tokens=N]', about: 'how hard a request is and where it would be routed: complex → a reasoning agent (agent:reason), simple → the usual route; then the door\'s route — eligible agents in order, the rejected ones with why, confidence, fallback',
    need: (a) => (a.args.length ? null : '<request words>'),
    req: (a) => ({ method: 'POST', path: '/api/route/assess', body: { message: a.args.join(' '), ...(a.flags.kind ? { kind: a.flags.kind } : {}), ...(a.flags.tools || a.flags.tokens ? { needs: { ...(a.flags.tools ? { tools: String(a.flags.tools) } : {}), ...(a.flags.tokens ? { tokens: Number(a.flags.tokens) } : {}) } } : {}) } }),
    print: (d, a, h) => { const s = d.assessment || {}; console.log(`  ${s.level === 'complex' ? h.c.amber(s.level) : s.level}  score ${s.score} → ${d.kind}${d.preferAgent ? ` (${d.preferAgent})` : ''}`); for (const x of s.signals || []) console.log(h.c.dim(`    · ${x}`)); console.log(h.c.dim(`  ${d.why}`));
      const r = d.door || {}; const rec = r.record || {};
      if (!r.ok && !rec.rejected) { console.log(h.c.amber(`  door: ${r.error || 'no route'}`)); return; }
      console.log(`  route: ${(r.route || []).map(x => x.provider).join(' → ') || h.c.amber('none eligible')}${rec.confidence ? h.c.dim(`  (confidence ${rec.confidence.value == null ? 'untried' : rec.confidence.value} — ${rec.confidence.basis})`) : ''}`);
      if (rec.needs && ((rec.needs.tools || []).length || rec.needs.tokens)) console.log(h.c.dim(`  needs: ${[...(rec.needs.tools || []), rec.needs.tokens ? `~${rec.needs.tokens} tokens` : null].filter(Boolean).join(', ')}`));
      for (const x of rec.rejected || []) console.log(h.c.amber(`    ✗ ${x.provider} (${x.requirement}): ${x.why}`)); } },
  // 0.60.14 — tiny amounts of code: a line range, and a copy of it to the work surface / a new file
  { key: 'repo.lines', repo: true, usage: 'repo lines <repo> <path> <from> [to]', about: 'lines from..to of a repo file, numbered (80 lines when to is left out)',
    need: (a) => (a.args.length >= 2 ? null : '<path> <from> [to]'),
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/lines?path=${encodeURIComponent(a.args[0])}&from=${a.args[1]}${a.args[2] ? `&to=${a.args[2]}` : ''}` }),
    print: (d, a, h) => { console.log(h.c.dim(`  ${d.path} ${d.from}–${d.to} of ${d.total}`)); console.log(d.text); } },
  { key: 'repo.lines.copy', repo: true, usage: 'repo lines copy <repo> <path> <from> <to> [--to newPath]', about: 'copy those lines to the work surface as a new file to edit (a proposal: apply writes it)',
    need: (a) => (a.args.length >= 3 ? null : '<path> <from> <to>'),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/lines/copy`, body: { path: a.args[0], from: a.args[1], to: a.args[2], ...(a.flags.to ? { toPath: a.flags.to } : {}) } }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} ${d.lines} lines → ${d.path} (on the work surface; apply to write it)`) },
  // §CE8 — James: "so the cli can read the current worksurface in the code tab." One surface for the Code tab, the CLI and
  // the agents (idearium/lib/surface-state.cjs): what is open, the picked lines and chunk, what waits, the run. Setting it
  // from here moves the tab (idearium.surface.changed).
  { key: 'code.surface', repo: true, usage: 'code surface <repo>', about: 'what the Code tab has open: the file, the picked lines (with their text), the chunk, the proposals waiting, the latest run',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/surface` }),
    print: (d, a, h) => _printSurface(d, a, h) },
  { key: 'code.open', repo: true, usage: 'code open <repo> <path> [--lines a-b]', about: 'open a file on the Code tab\'s surface (the tab follows), optionally with lines picked',
    need: (a) => (a.args[0] ? null : '<path>'),
    req: (a) => { const sel = _lines(a.flags.lines); if (sel && sel.error) return { error: sel.error }; return { method: 'PUT', path: `/api/repos/${a.repo.uuid}/surface`, body: { open: a.args[0], ...(sel ? { sel } : {}), by: 'cli' } }; },
    print: (d, a, h) => _printSurface(d, a, h) },
  { key: 'code.select', repo: true, usage: 'code select <repo> <from> [to] | --chunk <id> | --clear', about: 'pick lines (or a chunk) of the open file on the Code tab\'s surface; --clear unpicks',
    need: (a) => (a.flags.clear || a.flags.chunk || a.args[0] ? null : '<from> [to], --chunk <id> or --clear'),
    req: (a) => { const body = { by: 'cli' };
      if (a.flags.clear) Object.assign(body, { sel: null, chunk: null });
      else { if (a.flags.chunk && a.flags.chunk !== true) body.chunk = String(a.flags.chunk); if (a.args[0]) { const sel = _lines(`${a.args[0]}-${a.args[1] || a.args[0]}`); if (sel.error) return { error: sel.error }; body.sel = sel; } }
      return { method: 'PUT', path: `/api/repos/${a.repo.uuid}/surface`, body }; },
    print: (d, a, h) => _printSurface(d, a, h) },
  // §CE7 0.60.81 — James: "ai assisted coding using the chunking and line count tool for the ai to change lines at a time or a
  // section." A checked edit (expect must match the file now) and the agent on a picked range; both land as one proposal.
  { key: 'code.edit', repo: true, usage: 'code edit <repo> <path> <from> <to> --with "<new text>" [--expect "<old text>"]', about: 'replace lines from..to with new text — checked against the file as it is now; lands as a proposal (apply writes it)',
    need: (a) => (a.args.length >= 3 && typeof a.flags.with === 'string' ? null : '<path> <from> <to> --with "<text>"'),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/code/edit`, body: { path: a.args[0], by: 'cli', edits: [{ from: a.args[1], to: a.args[2], replacement: a.flags.with, ...(typeof a.flags.expect === 'string' ? { expect: a.flags.expect } : {}) }] } }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} ${d.path} lines ${d.ranges.map(r => r.join('–')).join(', ')} → proposal ${h.c.gray((d.inject && d.inject.uuid) || '')} ${h.c.dim(`(${d.checksumBefore} → ${d.checksumAfter})`)}`) },
  { key: 'code.assist', repo: true, usage: 'code assist <repo> <path> <from> <to> <change|expand|refactor|fix|document|explain> ["instructions"] [--provider p] [--model m]', about: 'hand lines from..to to the repo\'s agent with an action; its replacement for exactly those lines lands as a proposal (explain answers only)',
    need: (a) => (a.args.length >= 4 ? null : '<path> <from> <to> <action>'),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/code/assist`, timeoutMs: 20 * 60000, body: { path: a.args[0], from: a.args[1], to: a.args[2], action: a.args[3], ...(a.args[4] ? { note: a.args.slice(4).join(' ') } : {}), ...(a.flags.provider ? { provider: a.flags.provider } : {}), ...(a.flags.model ? { model: a.flags.model } : {}) } }),
    print: (d, a, h) => { if (!d.ok) { console.log(h.c.amber(`  ${d.error}`)); if (d.reply) console.log(h.c.dim(d.reply)); return; }
      if (d.action === 'explain') { console.log(h.c.dim(`  ${d.provider || ''}`)); console.log(d.reply); return; }
      console.log(`${h.c.mint('✓')} ${d.path} ${d.from}–${d.to} ${d.action} by ${d.provider || 'the agent'} → proposal ${h.c.gray((d.inject && d.inject.uuid) || '')}`); console.log(h.c.dim(`  idearium repo changes ${h.shortRepo(a.repo.uuid)}`)); } },
  // §CV3 0.60.81 — James: "rewind engine for each file." The runs Nexus kept (CE1), and undoing one: every file it changed
  // back as it was before it started (a file it created is named, not deleted).
  { key: 'repo.runs', repo: true, usage: 'repo runs <repo> [--status running|done|failed]', about: 'the runs Nexus kept for this repo: goal, attempt, agents tried, steps, files read and changed',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/runs${qs(a.flags, ['status', 'limit'])}` }),
    print: (d, a, h) => { const l = d.runs || []; if (!l.length) { console.log(h.c.gray('  no runs')); return; }
      for (const r of l) console.log(`  ${ICON[r.status] || '·'} ${h.c.gray(r.runId)} ${h.c.dim(`${r.status} · attempt ${r.attempt} · ${r.stepCount} steps · ${r.filesChanged.length} changed · ${when(r.updatedAt)}`)}\n     ${String(r.goal).split('\n')[0].slice(0, 110)}`); } },
  // §0.60.105 RL4 — James: "when i reject a propasal, the agent needs to understand the failure mode ad try again, after learning"
  { key: 'repo.lessons', repo: true, usage: 'repo lessons <repo> [--phase P] [--limit N]', about: 'what the agents were taught: each rejection read for its failure mode (gutted, exports-lost, regressed …), with the agent\'s own diagnosis, and every build fault',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/lessons${qs(a.flags, ['phase', 'limit'])}` }),
    print: (d, a, h) => { const l = d.faults || []; if (!l.length) { console.log(h.c.gray('  nothing learned yet')); return; }
      for (const f of l) console.log(`  ${h.c.gray(when(f.ts))} ${f.mode} ${h.c.dim(`${f.agent || ''} ${f.phase || ''} ${f.meta.path || ''}`)}${f.meta.why ? `\n     ${String(f.meta.why).slice(0, 140)}` : ''}${f.meta.diagnosis ? `\n     it said: ${String(f.meta.diagnosis).slice(0, 140)}` : ''}`);
      if (d.precedent) console.log(h.c.dim(`\n${d.precedent}`)); } },
  { key: 'repo.rewind-run', repo: true, usage: 'repo rewind-run <repo> <runId> [--dry]', about: 'put every file a run changed back as it was before the run (each restore is a version; --dry says what it would do)',
    need: (a) => (a.args[0] ? null : '<runId> (idearium repo runs <repo>)'),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/runs/${encodeURIComponent(a.args[0])}/rewind`, body: { by: 'cli', ...(a.flags.dry ? { dryRun: true } : {}) }, timeoutMs: 120000 }),
    print: (d, a, h) => { console.log(h.c.dim(`  to ${String(d.to.commitId).slice(0, 12)} · ${when(d.to.ts)} · ${d.to.message || ''}${d.dryRun ? ' (dry run)' : ''}`));
      for (const r of d.results || []) console.log(`  ${r.done ? h.c.mint('↶') : r.dryRun ? '·' : h.c.amber('○')} ${r.path}${r.why ? h.c.dim(`  — ${r.why}`) : ''}`); } },
  // §0.60.104 CN3 — James: "what about using cos for the canvas, then each tool a nested compartment?" His ERAVOS canvas as a
  // COS compartment, each tool a nested one (lib/canvas-compartments.js).
  { key: 'canvas.list', repo: false, usage: 'canvas list', about: 'every canvas compartment, with how many tools it holds',
    req: () => ({ method: 'GET', path: '/api/canvas' }),
    print: (d, a, h) => { const l = d.canvases || []; if (!l.length) { console.log(h.c.gray('  no canvas yet — idearium canvas new "<name>"')); return; } for (const c of l) console.log(`  ${c.title}  ${h.c.dim(`${c.tools} tool${c.tools === 1 ? '' : 's'} · ${c.name}`)}  ${h.c.gray(c.id)}`); } },
  { key: 'canvas.new', repo: false, usage: 'canvas new "<name>" [--description "…"]', about: 'a canvas: a COS compartment laid out from his ERAVOS canvas (tools are added as nested compartments)',
    need: (a) => (a.args.length ? null : '"<name>"'),
    req: (a) => ({ method: 'POST', path: '/api/canvas', body: { name: a.args.join(' '), ...(typeof a.flags.description === 'string' ? { description: a.flags.description } : {}) }, timeoutMs: 120000 }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} ${d.canvas.name}  ${h.c.dim(d.canvas.root)}\n  ${h.c.dim(`add a tool: idearium canvas add-tool ${d.canvas.name} <domain> <category> <tool-id> "<Label>"`)}`) },
  { key: 'canvas.show', repo: false, usage: 'canvas show <canvas>', about: 'a canvas, its nested tool compartments, and whether each is linked in',
    need: (a) => (a.args[0] ? null : '<canvas>'),
    req: (a) => ({ method: 'GET', path: `/api/canvas/${encodeURIComponent(a.args[0])}` }),
    print: (d, a, h) => { h.header(`${d.canvas.title} — ${d.canvas.name}`); console.log(h.c.dim(`  ${d.canvas.root}`));
      for (const t of d.tools || []) console.log(`  ${t.linked ? h.c.mint('●') : h.c.coral('○')} ${t.id}  ${h.c.dim(`${t.linkedAt} · compartment ${t.compartment}${t.linked ? '' : ' · NOT linked'}`)}`);
      if (!(d.tools || []).length) console.log(h.c.gray('  no tools yet')); console.log(''); } },
  { key: 'canvas.add-tool', repo: false, usage: 'canvas add-tool <canvas> <domain> <category> <tool-id> "<Label>" [--sound]', about: 'a tool on a canvas: its own nested COS compartment, from his tool template, linked into the canvas',
    need: (a) => (a.args.length >= 4 ? null : '<canvas> <domain> <category> <tool-id> ["<Label>"]'),
    req: (a) => ({ method: 'POST', path: `/api/canvas/${encodeURIComponent(a.args[0])}/tools`, body: { domain: a.args[1], category: a.args[2], slug: a.args[3], label: a.args.slice(4).join(' ') || a.args[3], sound: !!a.flags.sound }, timeoutMs: 120000 }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} ${d.tool.id}  ${h.c.dim(`compartment ${d.tool.compartment} → ${d.tool.linkedAt}`)}${d.tool.acceptance.length ? h.c.dim(`\n  acceptance: ${d.tool.acceptance.join(' · ')}`) : ''}`) },
  // 0.60.15 — .contract v2 (cortex/core/raid/contract-gates.js): executable contracts, gated step by step. Local: they read
  // and write the .contract file itself; completion is the evaluator's, never declared.
  { key: 'contract.new', repo: false, usage: 'contract new <id> <file.contract> [--what text] [--why text]', about: 'a new v2 contract (context → build → verify gates) to edit',
    need: (a) => (a.args.length >= 2 ? null : '<id> <file.contract>'),
    local: (a) => { const C = require('../../../reasoning/contract-gates.js'); const fs = require('fs'); if (fs.existsSync(a.args[1])) throw new Error(`${a.args[1]} exists`); fs.writeFileSync(a.args[1], require('../../../../lib/node-export.js').toYaml(C.scaffold({ id: a.args[0], what: a.flags.what || '', why: a.flags.why || '' }))); return { file: a.args[1] }; },
    print: (d, a, h) => console.log(`${h.c.mint('✓')} ${d.file}`) },
  { key: 'contract.gates', repo: false, usage: 'contract gates <file.contract>', about: 'every gate and its state (BLOCKED · READY · PASSED · FAILED · STALE), and whether the contract is complete — and why not',
    need: (a) => (a.args.length ? null : '<file.contract>'),
    local: (a) => { const C = require('../../../reasoning/contract-gates.js'); const L = C.load(a.args[0]); const r = C.evaluate(L.payload); if (!r.legacy) C.save(a.args[0], L); return r; },
    print: (d, a, h) => { if (d.legacy) { console.log(h.c.dim(`  ${d.why}`)); return; } for (const p of d.problems || []) console.log(h.c.amber(`  ! ${p}`)); for (const g of d.gates) console.log(`  ${(g.status === 'PASSED' ? h.c.mint : g.status === 'READY' ? (x) => x : h.c.amber)(g.status.padEnd(8))} ${g.id.padEnd(16)} ${h.c.dim(g.type)}${g.reasons.length ? h.c.dim(`  — ${g.reasons.join('; ')}`) : ''}`); console.log(`  ${d.complete ? h.c.mint('complete') : h.c.amber('not complete')}: ${d.why.join('; ')}`); } },
  // §0.60.157 GM4 — the node lattice (intelligence): every data node of every system, edges typed
  { key: 'lattice.neighbours', repo: false, usage: 'lattice neighbours <node-id | words> [--kinds=causal,reference,temporal] [--window=ms] [--limit=n]', about: 'the nodes joined to a node (or to what the words find), each edge typed — causal, wire, reference, or temporal (when they happened, never a cause)',
    need: (a) => (a.args.length ? null : '<node-id | words>'),
    req: (a) => { const q = a.args.join(' '); return { system: 'intelligence', method: 'POST', path: '/api/intelligence/lattice/neighbours', timeoutMs: 60000,
      body: { ...(/\s/.test(q) ? { text: q } : { node: q, text: q }), ...(a.flags.kinds ? { kinds: String(a.flags.kinds).split(',').map(x => x.trim()) } : {}), ...(a.flags.window ? { window: parseInt(a.flags.window, 10) } : {}), ...(a.flags.limit ? { limit: parseInt(a.flags.limit, 10) } : {}) } }; },
    print: (d, a, h) => {
      console.log(`  ${h.c.mint(`${d.neighbours.length} neighbour(s)`)} of ${d.seeds.length} seed(s)${h.c.dim(`  · lattice ${d.stats.nodes} nodes, ${d.stats.edges.reference} reference / ${d.stats.edges.causal} causal / ${d.stats.edges.wire} wire edges`)}`);
      for (const n of d.neighbours) console.log(`  ${h.c.dim(`[${n.kind} ${n.score}]`)} ${n.key}  ${h.c.dim(String(n.text).slice(0, 100))}`);
      for (const f of d.stats.systems.failed) console.log(h.c.amber(`  ✗ ${f.system}: ${f.why}`));
    } },
  // IP13 2026-11-18 — James: "using the intelligence system to scan itself?" · "it needs to be able to do"
  { key: 'intelligence.self', repo: false, usage: 'intelligence self', about: 'Intelligence scans its own memory: heap against its cap, the heaviest spaces and holders, what grew since the last scan (judged in Emerge)',
    req: () => ({ system: 'intelligence', method: 'GET', path: '/api/intelligence/self', timeoutMs: 90000 }),
    print: (d, a, h) => { console.log(`  ${d.verdict}: ${d.why}`); for (const s of d.heaviestSpaces || []) console.log(h.c.dim(`  space ${s.name}: ${s.usedMB} MB`)); for (const x of d.heaviestHolders || []) console.log(h.c.dim(`  holder ${x.name}: ${x.items} items`)); for (const g of (d.grew || []).slice(0, 5)) console.log(`  grew ${g.name}: ${g.from} → ${g.to}`); } },
  { key: 'intelligence.self.snapshot', repo: false, usage: 'intelligence self snapshot', about: 'a V8 heap snapshot of Intelligence written to its data (open it in Chrome DevTools → Memory)',
    req: () => ({ system: 'intelligence', method: 'POST', path: '/api/intelligence/self/snapshot', body: {}, timeoutMs: 120000 }),
    print: (d) => console.log(`  ${d.file} (${d.sizeMB} MB)`) },
  { key: 'lattice.nodes', repo: false, usage: 'lattice nodes', about: 'the node lattice: how many nodes and edges of each kind, which systems were read and which could not be',
    req: () => ({ system: 'intelligence', method: 'GET', path: '/api/intelligence/lattice/nodes' }),
    print: (d, a, h) => { console.log(`  ${d.nodes} nodes · edges ${JSON.stringify(d.edges)} · ${d.timed} with their own time · ${d.dangling} causes naming no node`); console.log(h.c.dim(`  read: ${d.systems.read.join(', ')}`)); for (const f of d.systems.failed) console.log(h.c.amber(`  ✗ ${f.system}: ${f.why}`)); } },
  // §0.60.156 GM5 — the context stream: every source in lib/context-sources.js asked at once; what none covered is named
  { key: 'context.find', repo: false, usage: 'context find <text> [--need=a|b|c] [--repo=<uuid>] [--gate=<map::phase::brick>] [--sources=atlas,vector]', about: 'what Nexus already holds for a request — every context source asked at once (non-linear), each piece with its source and kind; the need nothing covered is named, and is all a build would be asked',
    need: (a) => (a.args.length || a.flags.need ? null : '<text>'),
    req: (a) => ({ method: 'POST', path: a.flags.repo ? `/api/repos/${encodeURIComponent(a.flags.repo)}/context/find` : '/api/context/find', timeoutMs: 60000,
      body: { text: a.args.join(' '), ...(a.flags.need ? { need: String(a.flags.need).split('|').map(x => x.trim()).filter(Boolean) } : {}), ...(a.flags.gate ? { gate: String(a.flags.gate) } : {}), ...(a.flags.sources ? { sources: String(a.flags.sources).split(',').map(x => x.trim()).filter(Boolean) } : {}) } }),
    print: (d, a, h) => {
      console.log(`  ${h.c.mint(`${d.pieces.length} piece(s)`)} · covered ${d.covered.length}/${d.request.need.length}${d.residue.need.length ? h.c.amber(` · not found: ${d.residue.need.join(' · ')}`) : ''}`);
      for (const p of d.pieces.slice(0, 15)) console.log(`  ${h.c.dim(`[${p.from} ${p.kind} ${p.score.toFixed(2)}]`)} ${p.id}  ${h.c.dim(p.text.replace(/\s+/g, ' ').slice(0, 140))}`);
      for (const f of d.residue.failed) console.log(h.c.amber(`  ✗ ${f.source}: ${f.why}${f.phase ? ` (built by ${f.phase})` : ''}`));
      if (d.residue.absent.length) console.log(h.c.dim(`  asked, nobody home: ${d.residue.absent.join(', ')}`));
    } },
  { key: 'context.sources', repo: false, usage: 'context sources', about: 'the context stream\'s sources: each row\'s signature, system, cost (free | model | build) and kinds — joining is a row, never a line in the finder',
    req: () => ({ method: 'GET', path: '/api/context/sources' }),
    print: (d, a, h) => { for (const r of d.sources) console.log(`  ${r.signature.padEnd(12)} ${r.system.padEnd(13)} ${r.cost.padEnd(6)} ${h.c.dim((r.kinds || []).join(','))}${r.phase ? h.c.amber(`  (built by ${r.phase})`) : ''}  ${h.c.dim(r.about || '')}`); } },
  { key: 'contract.packet', repo: false, usage: 'contract packet <file.contract> <gate>', about: 'the smallest context one gate needs (its refs resolved, upstream evidence, its gaps) — what an agent is handed',
    need: (a) => (a.args.length >= 2 ? null : '<file.contract> <gate>'),
    local: (a) => { const C = require('../../../reasoning/contract-gates.js'); return C.packet(C.load(a.args[0]).payload, a.args[1]); },
    print: (d) => console.log(require('../../../../lib/node-export.js').toYaml ? JSON.stringify(d, null, 1) : d) },
  { key: 'contract.check', repo: false, usage: 'contract check <file.contract> <gate>', about: 'verify one gate now against real evidence and record the result (missing proof is never a pass)',
    need: (a) => (a.args.length >= 2 ? null : '<file.contract> <gate>'),
    local: async (a) => { const C = require('../../../reasoning/contract-gates.js'); const L = C.load(a.args[0]); const r = await C.check(L.payload, a.args[1]); C.save(a.args[0], L); return r; },
    print: (d, a, h) => { console.log(`  ${d.status === 'PASSED' ? h.c.mint('PASSED') : h.c.amber(d.status)}`); for (const e of d.evidence || []) console.log(h.c.dim(`    ✓ ${JSON.stringify(e)}`)); for (const r of d.reasons || []) console.log(h.c.amber(`    ✗ ${r}`)); } },
  { key: 'contract.evidence', repo: false, usage: 'contract evidence <file.contract> <key> <value…>', about: 'record evidence a gate condition reads ({ evidence: key }) — who and when are kept',
    need: (a) => (a.args.length >= 3 ? null : '<file.contract> <key> <value>'),
    local: (a) => { const C = require('../../../reasoning/contract-gates.js'); const L = C.load(a.args[0]); const r = C.record(L.payload, a.args[1], a.args.slice(2).join(' '), { by: a.flags.by || 'cli' }); C.save(a.args[0], L); return r; },
    print: (d, a, h) => console.log(`${h.c.mint('✓')} ${d.key} = ${d.value}`) },
  // 0.60.16 CT1 — dynamic chunking: a piece too big for its agent, or failing, splits; Nexus learns each agent's size
  { key: 'contract.split', repo: false, usage: 'contract split <file.contract> <gate> [--by requires|actions] [--agent name] [--budget tokens] [--force]', about: 'split a gate into child gates — when it is too big for the agent (its learned budget) or has failed twice; --force splits anyway',
    need: (a) => (a.args.length >= 2 ? null : '<file.contract> <gate>'),
    local: (a) => { const C = require('../../../reasoning/contract-gates.js'); const L = C.load(a.args[0]); const s = C.shouldSplit(L.payload, a.args[1], { agent: a.flags.agent || null, budget: a.flags.budget ? Number(a.flags.budget) : null }); if (!s.split && !a.flags.force) return { split: false, why: s.why }; const into = C.split(L.payload, a.args[1], { by: a.flags.by || null }); C.save(a.args[0], L); return { split: true, why: s.split ? s.why : 'forced', into }; },
    print: (d, a, h) => console.log(d.split ? `${h.c.mint('✓')} split into ${d.into.join(', ')} — ${d.why}` : h.c.dim(`  not split: ${d.why}`)) },
  { key: 'contract.budget', repo: false, usage: 'contract budget <agent> [kind]', about: 'how big a piece this agent passes reliably, learned from every contract check (null while untried)',
    need: (a) => (a.args.length ? null : '<agent>'),
    local: (a) => ({ agent: a.args[0], kind: a.args[1] || null, budget: require('../../../reasoning/contract-gates.js').Boundaries.budget(a.args[0], a.args[1] || null) }),
    print: (d, a, h) => console.log(d.budget ? `  ${d.agent}${d.kind ? ` · ${d.kind}` : ''}: ~${d.budget} tokens per piece` : h.c.dim(`  ${d.agent}: not enough checks yet to learn a size`)) },
  // 0.60.17 SC0 — the scheduler: every READY brick (independent ones at once) through the agent tools registry
  { key: 'contract.run', repo: false, usage: 'contract run <file.contract> [--concurrency n]', about: 'run every READY brick — independent ones at the same time — through the agent tools (copilot, Clear Glass automation and macros, pipelines, nexus.command); check each; repeat until nothing is ready',
    need: (a) => (a.args.length ? null : '<file.contract>'),
    local: async (a) => { const C = require('../../../reasoning/contract-gates.js'); const L = C.load(a.args[0]); const r = await C.schedule(L.payload, { concurrency: Number(a.flags.concurrency) || 4 }); C.save(a.args[0], L); return r; },
    print: (d, a, h) => { for (const l of d.log || []) console.log(`  r${l.round} ${(l.status === 'PASSED' ? h.c.mint : h.c.amber)(String(l.status).padEnd(7))} ${l.gate}${(l.reasons || []).length ? h.c.dim(`  — ${l.reasons.join('; ')}`) : ''}`); for (const w of d.waiting || []) console.log(h.c.dim(`  waiting ${w.id}: ${w.why}`)); for (const w of d.blocked || []) console.log(h.c.amber(`  blocked ${w.id}: ${w.why}`)); console.log(`  ${d.complete ? h.c.mint('complete') : h.c.amber('not complete')}: ${(d.why || []).join('; ')}`); } },
  { key: 'contract.status', repo: false, usage: 'contract status <file.contract>', about: 'complete or not, and exactly why — derived from the gates, gaps and invariants',
    need: (a) => (a.args.length ? null : '<file.contract>'),
    local: (a) => { const C = require('../../../reasoning/contract-gates.js'); const L = C.load(a.args[0]); const r = C.evaluate(L.payload); return { legacy: r.legacy, complete: r.complete, why: r.why, problems: r.problems, passed: r.gates.filter(g => g.status === 'PASSED').length, total: r.gates.length }; },
    print: (d, a, h) => { if (d.legacy) { console.log(h.c.dim('  v1 contract — RAID runs it as before')); return; } console.log(`  ${d.complete ? h.c.mint('complete') : h.c.amber('not complete')} · ${d.passed}/${d.total} gates passed`); for (const w of d.why) console.log(h.c.dim(`    ${w}`)); } },
  // 0.60.18 EX0 — the record of a build: every brick (who ran it, attempts), every dependency, checkpoint and gate
  { key: 'contract.audit', repo: false, usage: 'contract audit <file.contract>', about: 'every brick (its agent, attempts, verification), every dependency edge, every checkpoint and every gate — the auditable record of a contract run',
    need: (a) => (a.args.length ? null : '<file.contract>'),
    local: (a) => { const C = require('../../../reasoning/contract-gates.js'); const L = C.load(a.args[0]); return require('../../../reasoning/contract-adapters.js').audit(L.payload); },
    print: (d, a, h) => { for (const b of d.bricks) console.log(`  ${(b.status === 'PASSED' ? h.c.mint : h.c.amber)(String(b.status).padEnd(7))} ${b.id}${b.file ? h.c.dim(` ${b.file}`) : ''}${b.agent ? h.c.dim(` · ${b.agent}`) : ''}${b.attempts ? h.c.dim(` · ${b.attempts} attempt(s)`) : ''}${b.blocked ? h.c.amber(` · ${b.blocked}`) : ''}`); console.log(h.c.dim(`  ${d.dependencies.length} dependencies · ${d.checkpoints.length} checkpoints · ${d.gates.length} gates`)); console.log(`  ${d.complete ? h.c.mint('complete') : h.c.amber('not complete')}: ${(d.why || []).join('; ')}`); } },
  // 0.60.39 GS1 — --gate <id>: that gate now against what passed (the evaluator's reasons, the commit it passed at, the diff since)
  { key: 'repo.contract', repo: true, usage: 'repo contract <repo> <phase> [--map name] [--gate id] [--trace]', about: 'a phase build\'s contract, audited: every brick (its agent, attempts, verification, the commit it passed at, a rewind), every dependency, checkpoint and gate; --gate compares one gate now against what passed',
    need: (a) => (a.args.length ? null : '<phase>'),
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/phases/contract?phase=${encodeURIComponent(a.args[0])}${a.flags.map ? `&map=${encodeURIComponent(a.flags.map)}` : ''}${a.flags.gate ? `&gate=${encodeURIComponent(a.flags.gate)}` : ''}${a.flags.trace ? '&trace=1' : ''}` }),
    // 0.60.75 GW3 --trace: the contract end to end, oldest first, then each brick and every hole in the record
    print: (d, a, h) => { if (d.trace) { for (const l of d.lines || []) console.log(`  ${l}`); console.log(''); for (const b of d.trace.bricks) console.log(`  ${(b.status === 'PASSED' ? h.c.mint : h.c.amber)(String(b.status).padEnd(7))} ${b.id}${b.files.length ? h.c.dim(` ${b.files.join(', ')}`) : ''}${b.agents.length ? h.c.dim(` · ${b.agents.join(', ')}`) : ''}${b.commits.length ? h.c.dim(` · @${b.commits.map(c => String(c).slice(0, 12)).join(' @')}`) : ''}`); for (const x of d.trace.holes) console.log(`  ${h.c.amber('hole')} ${x.gate}: ${x.what}`); if (!d.trace.holes.length) console.log(h.c.dim('  no holes in the record')); return; }
      if (d.compare) { const c = d.compare; console.log(`  ${c.gate}: ${c.stale ? h.c.amber('STALE') : c.status}${c.commit ? h.c.dim(`  passed at ${c.commit}`) : h.c.dim('  no commit recorded')}`); for (const r of c.reasons || []) console.log(h.c.dim(`    · ${r}`)); for (const [f, dd] of Object.entries(c.diff || {})) { console.log(`  ${f}`); const pt = dd && dd.files && dd.files[0]; console.log(h.c.dim(pt && pt.patch ? String(pt.patch).split('\n').slice(0, 30).join('\n') : (dd && dd.error) || '    no change since it passed')); } return; } const au = d.audit; for (const b of au.bricks) console.log(`  ${(b.status === 'PASSED' ? h.c.mint : h.c.amber)(String(b.status).padEnd(7))} ${b.file || b.id}${b.agent ? h.c.dim(` · ${b.agent}`) : ''}${b.attempts ? h.c.dim(` · ${b.attempts} attempt(s)`) : ''}${b.tag ? h.c.dim(` · ${b.tag}`) : ''}${b.class && b.status !== 'PASSED' ? h.c.amber(` · ${b.class}`) : ''}${b.blocked ? h.c.amber(` · ${b.blocked}`) : ''}`); if (d.progress) console.log(h.c.dim(`  progress: ${d.progress.passed}/${d.progress.total} passed · ${d.progress.moves} moves${d.progress.last ? ` · last ${d.progress.last.gate} ${d.progress.last.status}` : ''}`)); console.log(h.c.dim(`  ${au.dependencies.length} dependencies · ${au.checkpoints.length} checkpoints · ${au.gates.length} gates · ${d.file}`)); console.log(`  ${au.complete ? h.c.mint('complete') : h.c.amber('not complete')}: ${(au.why || []).join('; ')}`); } },
  // 0.60.172 DG3 — James: "every phasemap phase needs extensive dag, that needs to start being standard."
  { key: 'repo.phases.dag', repo: true, usage: 'repo dag <repo> [phase] [--map path] [--cross]', about: "the whole dependency DAG of the repo's phasemaps (cycles, dangling depends_on, phases with no depends_on line, layers, ready, critical path, file conflicts) — or one phase's place in it",
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/phases/dag?${a.args[0] ? `phase=${encodeURIComponent(a.args[0])}&` : ''}${a.flags.map ? `map=${encodeURIComponent(a.flags.map)}&` : ''}${a.flags.cross ? 'cross=1' : ''}` }) },
  // 0.60.190 APV3/APV4 — James: "make sure it's all interconnected, changes are logged and the diff snapshotted in versionium with a change log when approved. what about an api route or the pulse emission system"
  { key: 'repo.changelog', repo: true, usage: 'repo changelog <repo> [--limit n] [--all]', about: "the repo's change log: each Versionium commit with the change-log entries it carries — the phase, why, files ±, who proposed, who approved, the run and who started it (--all: commits with no approval too)",
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/changelog?limit=${encodeURIComponent(a.flags.limit || 20)}${a.flags.all ? '&all=1' : ''}` }),
    print: (d, a, h) => { if (!d.rows.length) { console.log(h.c.gray('  no approved change committed yet')); return; } for (const r of d.rows) { console.log(`  ${h.c.amber(String(r.commitId).slice(0, 12))} ${h.c.dim(new Date(r.ts).toISOString().slice(0, 16).replace('T', ' '))}  ${r.entries.length ? '' : r.message}`); for (const e of r.entries) console.log(`    ${e.status === 'reverted' ? h.c.coral('↺') : h.c.mint('✓')} ${e.title}${e.run ? h.c.dim(`  · run ${String(e.run).slice(0, 14)}${e.startedBy ? ` by ${e.startedBy.who}` : ''}`) : ''}`); } } },
  { key: 'ledger.out', usage: 'ledger out', about: "what Idearium sent to the orchestrator's ledger (the pulse/event spine): sent, buffered while it was down, drained since, failed, the last error",
    req: () => ({ method: 'GET', path: '/api/ledger/out' }),
    print: (d, a, h) => { console.log(`  sent ${d.sent} · buffered ${d.buffered} · drained ${d.drained} · failed ${d.failed}${d.lastType ? h.c.dim(` · last ${d.lastType}`) : ''}`); if (d.lastError) console.log(h.c.amber(`  last error: ${d.lastError}`)); } },
  // 0.60.188 CNS1 — James: "It built 5 phases in a row. I think I see what you mean but there are way more idearium phases than that." · "go ahead with the census"
  // SL0 0.60.222 — James: "we need this to work so it can start building itself." What can be built now, and why the rest cannot
  { key: 'phases.next', usage: 'phases next [--limit n] [--group decision|deps-open|cycle|dangling|no-files|done-by-evidence|held|conflict]', about: "Nexus's phases that can be built now, in order (DAG layer, then how many wait on each), and every other open phase in one group with why and what would unblock it",
    req: (a) => ({ method: 'GET', path: `/api/phases/next?limit=${parseInt(a.flags.limit, 10) || 20}${a.flags.group ? `&group=${encodeURIComponent(String(a.flags.group))}` : ''}` }),
    print: (d, a, h) => { if (a.flags.group) { for (const b of d.blocked || []) console.log(`  ${b.id}  ${h.c.dim(b.map.split('/').pop())}\n    ${b.why} → ${b.unblock}`); return; } for (const l of d.lines || []) console.log(/^blocked|^said/.test(l) ? h.c.dim(l) : l); } },
  { key: 'repo.next', repo: true, usage: 'repo next <repo> [--limit n] [--group …]', about: "a repo's phases that can be built now, in order, and why the rest cannot",
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/phases/next?limit=${parseInt(a.flags.limit, 10) || 20}${a.flags.group ? `&group=${encodeURIComponent(String(a.flags.group))}` : ''}` }),
    print: (d, a, h) => { if (a.flags.group) { for (const b of d.blocked || []) console.log(`  ${b.id}\n    ${b.why} → ${b.unblock}`); return; } for (const l of d.lines || []) console.log(/^blocked|^said/.test(l) ? h.c.dim(l) : l); } },
  { key: 'repo.closes', repo: true, usage: 'repo closes <repo>', about: 'the phases its proven, landed runs closed by themselves (SL1), each with the run and version; reopened ones say which change was undone',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/phases/closes` }),
    print: (d) => { console.log(`${d.open} closed · ${d.reopened} reopened`); for (const c of d.closes || []) console.log(`  ${c.reopenedAt ? '↺' : '✓'} ${c.phase}  ${c.reopenedAt ? c.reopenNote : c.note}`); } },
  { key: 'repo.close', repo: true, usage: 'repo close <repo> <runId>', about: "check one run again: its phase closes if the run is proven and every change of it is applied; else says what it waits on",
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/phases/close`, body: { runId: a.args[0] } }),
    print: (d) => { console.log(d.closed ? `closed: ${d.record.phase} — ${d.record.note}` : `not closed: ${d.why}`); for (const w of d.waiting || []) console.log(`  waits on ${w}`); } },
  { key: 'repo.nodes', repo: true, usage: 'repo nodes <repo>', about: "every phase's .phase node and its dependency graph, per owner system (SL9): how many are written, which phases of the maps have none yet, and nodes whose phase is in no map — written by `node idearium/spec-engine/phase-specs.cjs --all`",
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/phases/nodes` }),
    print: (d) => { console.log(`${d.nodes} nodes for ${d.phases} phases · ${Object.entries(d.bySystem).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · ')}`); if (d.missingCount) console.log(`  ${d.missingCount} phase(s) with no node: ${d.missing.slice(0, 8).map(k => k.split('::').pop()).join(', ')}${d.missingCount > 8 ? ', …' : ''}`); if (d.staleCount) console.log(`  ${d.staleCount} node(s) whose phase is in no map: ${d.stale.slice(0, 5).map(x => x.file).join(', ')}`); if (d.remedy) console.log(`  ${d.remedy}`); } },
  { key: 'repo.groom', repo: true, usage: 'repo groom <repo> [--apply] [--map <path>]', about: "the dependency graph groomed (SL3): files from each phase's own words, depends_on from shared files and same-file order (never closing a cycle), and the cycles, dangling and prose references a person must answer — a dry run; --apply writes the map edits",
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/phases/groom`, body: { apply: !!a.flags.apply, ...(a.flags.map ? { map: String(a.flags.map) } : {}) } }),
    print: (d) => { for (const l of d.lines || []) console.log(l); console.log(d.written ? `written: ${d.written.files} files, ${d.written.deps} depends_on, in ${d.written.maps} maps (${d.written.via || 'written'})` : `dry run — ${d.pending.maps} maps would change; --apply writes them`); for (const r of d.refused || []) console.log(`  refused: ${r}`); } },
  { key: 'repo.evidence', repo: true, usage: 'repo evidence <repo> [--apply] [--limit n] [--map <path>]', about: "the open phases whose every file exists, judged by their own tests (or tests specific to their files): a dry run lists what would close; --apply closes them (SL2)",
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/phases/evidence`, body: { apply: !!a.flags.apply, limit: parseInt(a.flags.limit, 10) || 10, ...(a.flags.map ? { map: String(a.flags.map) } : {}) } }),
    print: (d) => { console.log(`${d.dryRun ? 'dry run — ' : ''}${d.checked} checked · ${(d.dryRun ? d.wouldClose : d.closed).length} ${d.dryRun ? 'would close' : 'closed'} · ${d.ran.length} test(s) ran`); for (const c of d.dryRun ? d.wouldClose : d.closed) console.log(`  ✓ ${c.phase}  ${c.note}`); for (const o of (d.open || []).filter(x => x.failed)) console.log(`  ✗ ${o.id}  ${o.why}`); } },
  // §GV3 0.60.257 — James, 2026-10-26: "the gate doesn't wait for me to accept it or not before it fails." His verdict on a phase RAID holds
  { key: 'repo.verdict', repo: true, usage: 'repo verdict <repo> <runId> accept|reject [--words "<why>"]', about: "settle a phase RAID holds for a person (nothing could check it): accept lands its changes and closes it; reject reverts them",
    need: (a) => (!a.args[0] || !['accept', 'reject'].includes(a.args[1]) ? '<runId> accept|reject' : null),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/phases/verdict`, body: { runId: a.args[0], accept: a.args[1] === 'accept', words: a.flags.words ? String(a.flags.words) : '', startedBy: 'command' } }),
    print: (d, a, h) => console.log(d.accepted ? h.c.mint(`  accepted ${d.runId}: ${d.landed} landed${(d.refused || []).length ? ` · refused: ${d.refused.join('; ')}` : ''}`) : h.c.amber(`  rejected ${d.runId}: ${d.reverted} reverted${(d.kept || []).length ? ` · not reverted: ${d.kept.join('; ')}` : ''}`)) },
  { key: 'repo.loop', repo: true, usage: 'repo loop <repo> [start|stop|step] [--phases n] [--minutes n]', about: "the self-building loop on a repo (SL4): start builds what can be built now, one phase after another, closing each proven, landed one, until the budget, three misses in a row, or nothing left; stop ends it; no verb shows it",
    req: (a) => { const v = a.args[0]; if (v === 'start') return { method: 'POST', path: `/api/repos/${a.repo.uuid}/loop/start`, body: { budget: { phases: parseInt(a.flags.phases, 10) || undefined, minutes: parseInt(a.flags.minutes, 10) || undefined } } };
      if (v === 'stop' || v === 'step') return { method: 'POST', path: `/api/repos/${a.repo.uuid}/loop/${v}`, body: {} }; return { method: 'GET', path: `/api/repos/${a.repo.uuid}/loop` }; },
    print: (d) => { const l = d.loop; if (!l) { console.log('no loop has run on this repo'); return; } console.log(`${l.loopId} ${l.state}${l.stopWhy ? ` — ${l.stopWhy}` : ''} · built ${l.built.length}/${l.budget.phases} · closed ${l.closed.length} · skipped ${l.skipped.length}${l.current ? ` · building ${l.current.phase} (${l.current.runId})` : ''}`); for (const c of l.closed) console.log(`  ✓ ${c.key.split('::').pop()}`); for (const k of l.skipped) console.log(`  – ${k.key.split('::').pop()}: ${k.why}`); if (d.first) console.log(`first step: ${d.first.outcome} ${d.first.why}`); } },
  { key: 'trust', usage: 'trust [--repo <uuid>] | trust --set A|B|C --words "<his words>" [--repo <uuid>] [--kept a,b]', about: "his rule for what lands without him (SL5): A every change asks; B a proven change whose gates all passed lands in his project repos, Nexus stays review; C as B and Nexus too, except kept files. Setting it needs his words",
    req: (a) => a.flags.set ? { method: 'POST', path: '/api/trust-rule', body: { rule: String(a.flags.set).toUpperCase(), words: a.flags.words, repo: a.flags.repo || '*', kept: a.flags.kept ? String(a.flags.kept).split(',') : [] } } : { method: 'GET', path: `/api/trust-rule${a.flags.repo ? `?repo=${encodeURIComponent(a.flags.repo)}` : ''}` },
    print: (d) => { const r = d.rule; console.log(`rule ${r.rule} (${r.scope}) — his words: "${r.words || '—'}"${r.kept && r.kept.length ? ` · kept: ${r.kept.join(', ')}` : ''}`); if (r.context) console.log(`  ${r.context}`); } },
  // 0.60.419 SL11 — James, 2026-11-06: "we also need to add a phase ledger, to idearium, then add to claude.md to to always log in the ledger". Every phase of
  // every map (generated), each event logged with who and why (idearium/phases/LEDGER.jsonl), and the phases that already cover a piece of work.
  { key: 'phases.ledger', usage: 'phases ledger [--system s] [--limit n]', about: 'the phase ledger: every phase of every map (done, open, logged), ids written in more than one map, short ids reused, and the latest logged events',
    req: (a) => ({ method: 'GET', path: `/api/phases/ledger?${a.flags.system ? `system=${encodeURIComponent(a.flags.system)}&` : ''}limit=${encodeURIComponent(a.flags.limit || 20)}` }),
    print: (d, a, h) => { console.log(`  ${d.total} phases in ${d.maps} maps · ${d.done} done · ${d.open} open · ${d.logged} logged · ${h.c.amber(`${(d.exactDuplicates || []).length} ids in more than one map`)} · ${d.duplicates.length} short ids reused`);
      for (const e of d.recent || []) console.log(`  ${h.c.dim(e.at.slice(0, 16))} ${e.event.padEnd(8)} ${e.phase} ${h.c.dim('— ' + e.why.slice(0, 100))}`); } },
  { key: 'phases.log', usage: 'phases log <phase> <written|expanded|built|closed|note> "<why>" [--version x.y.z] [--map docs/…] [--by who]', about: 'log one phase event in the ledger (who, when, why); a phase not in any map is refused unless it is being written',
    need: (a) => (a.args.length < 3 ? '<phase> <event> "<why>"' : null),
    req: (a) => ({ method: 'POST', path: '/api/phases/ledger/log', body: { phase: a.args[0], event: a.args[1], why: a.args.slice(2).join(' '), by: a.flags.by ? String(a.flags.by) : 'person', version: a.flags.version ? String(a.flags.version) : null, map: a.flags.map ? String(a.flags.map) : null } }),
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  logged: ${d.entry.event} ${d.entry.phase}`) : h.c.amber(`  ${d.error}`)) },
  { key: 'phases.history', usage: 'phases history <phase>', about: 'every ledger event of one phase, oldest first',
    need: (a) => (a.args[0] ? null : '<phase>'),
    req: (a) => ({ method: 'GET', path: `/api/phases/ledger/history?phase=${encodeURIComponent(a.args[0])}` }),
    print: (d, a, h) => { if (!(d.history || []).length) return console.log(h.c.dim('  nothing logged for it yet')); for (const e of d.history) console.log(`  ${h.c.dim(e.at.slice(0, 16))} ${e.event.padEnd(8)} ${e.by} ${h.c.dim('— ' + e.why)}${e.version ? h.c.dim(` (${e.version})`) : ''}`); } },
  { key: 'phases.covers', usage: 'phases covers <file…> [--does "what the work does"]', about: 'before writing a phase: the phases that already cover these files or this intent — expand one of them instead (his rule, SL_D11)',
    req: (a) => ({ method: 'POST', path: '/api/phases/ledger/covers', body: { files: a.args, does: a.flags.does ? String(a.flags.does) : '' } }),
    print: (d, a, h) => { if (!(d.covers || []).length) return console.log(h.c.dim('  nothing covers it: a new phase may be written')); for (const c of d.covers) console.log(`  ${c.id} ${h.c.dim(c.map)} — ${c.why}`); } },
  { key: 'phases.census', usage: 'phases census [--system idearium] [--open]', about: "every phase of Nexus's phasemaps judged against its evidence (commits that name it and touched its code, release lines, its files, its proof's tests and ids): done, partly, mentioned, not-built, no-files, deferred, superseded — and the open ones bottom-up. Deterministic, no model",
    req: (a) => ({ method: 'GET', path: `/api/phases/census?system=${encodeURIComponent(a.flags.system || 'idearium')}` }),
    print: (d, a, h) => { console.log(`  ${d.total} phases · ${Object.entries(d.counts).map(([k, v]) => `${k} ${v}`).join(' · ')}${d.shallow ? h.c.amber(' · SHALLOW history') : ''}`); if (a.flags.open) d.order.forEach((k, i) => console.log(h.c.dim(`  ${String(i + 1).padStart(3)}. ${k.replace(/^docs\//, '')}`))); else console.log(h.c.dim(`  ${d.order.length} open, bottom-up: --open lists them · docs/idearium-phase-census.md is the full table`)); } },
  // §0.60.173 UP3 — James: "upload zip with an intent, have it map to nexus using a tool, then ask me with the option to edit the location"
  { key: 'repo.upload', repo: true, usage: 'repo upload <repo> <zip> --intent "what these files are for"', about: 'upload a zip into a repo with an intent: every file is placed against the repo (its folders, its systems, who requires what, his earlier answers) and the upload WAITS for his answer — nothing is written yet',
    need: (a) => (!a.args.length ? '<zip>' : !a.flags.intent ? '--intent "what these files are for"' : null),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/uploads`, body: { name: require('path').basename(a.args[0]), intent: String(a.flags.intent), contentBase64: require('fs').readFileSync(a.args[0]).toString('base64') } }),
    print: (d, a, h) => _printUpload(d, h) },
  { key: 'repo.uploads', repo: true, usage: 'repo uploads <repo> [upload-id]', about: 'the uploads waiting for his answer (and the answered ones), or one upload with every file\'s proposed place, why, its system and registry neighbours',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/uploads${a.args[0] ? `/${encodeURIComponent(a.args[0])}` : ''}` }),
    print: (d, a, h) => { if (d.plan) return _printUpload(d, h); for (const u of d.uploads || []) console.log(`  ${u.state === 'needs-you' ? h.c.amber('⚑ needs you') : h.c.dim('answered  ')}  ${u.uuid}  ${u.name}  ${h.c.dim(`${(u.stats && u.stats.files) || 0} file(s) · "${u.intent}"`)}`); if (!(d.uploads || []).length) console.log(h.c.dim('  (no uploads)')); if ((d.rules || []).length) console.log(h.c.dim(`  learned from his answers: ${d.rules.length} rule(s)`)); } },
  { key: 'repo.upload-answer', repo: true, usage: 'repo upload-answer <repo> <upload-id> [--to "from=path,from=path"] [--skip "from,from"] [--no-apply]', about: 'his answer to an upload: keep the proposed places, move files (--to), skip some (--skip); only then is anything written (text through the proposal door, binaries through the source layer). His moves are learned',
    need: (a) => (a.args.length ? null : '<upload-id>'),
    req: (a) => { const rows = []; for (const kv of String(a.flags.to || '').split(',').map(s => s.trim()).filter(Boolean)) { const i = kv.indexOf('='); if (i > 0) rows.push({ from: kv.slice(0, i), to: kv.slice(i + 1) }); }
      for (const f of String(a.flags.skip || '').split(',').map(s => s.trim()).filter(Boolean)) rows.push({ from: f, skip: true });
      return { method: 'POST', path: `/api/repos/${a.repo.uuid}/uploads/${encodeURIComponent(a.args[0])}/answer`, body: { rows, apply: !a.flags['no-apply'] } }; },
    print: (d, a, h) => { console.log(`  ${h.c.mint(`${d.written} written`)} · ${(d.skipped || []).length} skipped${(d.errors || []).length ? ` · ${h.c.coral(`${d.errors.length} failed`)}` : ''}`); for (const r of d.results || []) console.log(`  ${r.ok ? '✓' : h.c.coral('✗')} ${r.from} → ${r.to}${r.edited ? h.c.dim(' (his path)') : ''}${r.error ? h.c.coral(`  ${r.error}`) : r.note ? h.c.dim(`  ${r.note}`) : ''}`); for (const s of d.skipped || []) console.log(h.c.dim(`  – ${s.from}: ${s.why}`)); } },
  // 0.60.29 PM — James: "All the phases need to be mapped to files and dependencies. With nexus and all projects."
  { key: 'repo.map-phases', repo: true, usage: 'repo map-phases <repo> [status] [--limit n] [--no-apply] [--done] [--untrusted]', about: 'map every phase that names no files to its files (an agent, scored first on phases whose files are known) and every phase to its dependencies (from the files); written into the phasemaps where missing',
    req: (a) => (a.args[0] === 'status' ? { method: 'GET', path: `/api/repos/${a.repo.uuid}/phases/map` }
      : { method: 'POST', path: `/api/repos/${a.repo.uuid}/phases/map`, body: { limit: Number(a.flags.limit) || 0, apply: !a.flags['no-apply'], includeDone: !!a.flags.done, applyUntrusted: !!a.flags.untrusted } }),
    print: (d, a, h) => {
      if (a.args[0] === 'status') { console.log(d.running ? h.c.amber(`  running — ${d.progress ? `${d.progress.step} ${d.progress.done}/${d.progress.of}` : 'starting'}`) : '  not running'); if (d.report) console.log(`  ${d.report.line}`); if (d.report && (d.report.skipped || []).length) console.log(h.c.dim(`  skipped: ${d.report.skipped.slice(0, 5).join(' · ')}`)); return; }
      console.log(h.c.mint(`  started on ${d.maps} map(s) — repo map-phases <repo> status shows its progress`));
    } },
  // 0.60.67 SF4 — James: "need the agents to use the spec compiler? like the yaml."
  { key: 'repo.compile-spec', repo: true, usage: 'repo compile-spec <repo> <path.spec> [--into folder] [--template genesis|compiler|<id>]', about: 'lay out a .spec in the compiler\'s format from its template — genesis by default (the nexus-system skeleton, the spec\'s modules slotted in as components), or the compiler\'s TypeScript scaffold; every file is a proposed .inject, nothing existing is overwritten, component files are listed to build',
    need: (a) => (a.args.length ? null : '<path.spec>'),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/specs/compile`, body: { path: a.args[0], ...(a.flags.into != null ? { into: String(a.flags.into) } : {}), ...(a.flags.template ? { template: String(a.flags.template) } : {}) } }),
    print: (d, a, h) => {
      console.log(h.c.mint(`  ${d.template || 'genesis'}: ${d.proposed.length} file(s) proposed`)); for (const p of d.proposed) console.log(`    + ${p.path}  ${h.c.dim(p.uuid)}`);
      if ((d.toBuild || []).length) { console.log(`  ${d.toBuild.length} to build`); for (const x of d.toBuild) console.log(`    · ${x.path}  ${h.c.dim(String(x.purpose || '').slice(0, 140))}`); }
      if (d.skipped.length) { console.log(h.c.amber(`  ${d.skipped.length} skipped`)); for (const x of d.skipped) console.log(`    - ${x.path}  ${h.c.dim(x.why)}`); }
    } },
  // §0.60.123 PP1/PP2 — the plan as the Plan panel shows it: each phase's pieces (its progress), or one phase's runs and their logs
  { key: 'repo.plan', repo: true, usage: 'repo plan <repo> [phase] [--map name]', about: 'the build plan: each phase with its pieces (one per planned file: pending, running, written, failed, proven) — or one phase with every run and its log',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/plan${a.flags.map ? `?map=${encodeURIComponent(a.flags.map)}` : ''}` }),
    print: (d, a, h) => {
      const glyph = { pending: '·', running: '◌', written: '◆', failed: '✗', proven: '✓', done: '✓' };
      const steps = (d.steps || []).filter(s => !a.args[0] || s.key === a.args[0] || String(s.key).startsWith(`${a.args[0]}_`));
      for (const s of steps) {
        const pcs = s.pieces || [];
        console.log(`  ${String(s.key).padEnd(28)} ${pcs.map(p => glyph[p.state] || '?').join('')}  ${h.c.dim(`${pcs.filter(p => ['proven', 'done'].includes(p.state)).length}/${pcs.length} pieces · ${s.status}`)}`);
        if (!a.args[0]) continue;
        for (const p of pcs) console.log(h.c.dim(`    ${(glyph[p.state] || '?')} ${p.path} · ${p.state}${p.attempts ? ` · ${p.attempts} attempt(s)` : ''}${p.agent ? ` · ${p.agent}` : ''}${p.uses.length ? ` · uses ${p.uses.join(', ')}` : ''}${p.why ? ` · ${p.why}` : ''}`));
        for (const r of (s.history && s.history.runs) || []) {
          console.log(`    run ${r.runId} · ${new Date(r.startedAt).toLocaleString()} · ${r.end} · ${r.agents.join(', ') || 'no agent'}`);
          for (const l of r.log) console.log(h.c.dim(`      ${new Date(l.ts).toLocaleTimeString()} ${l.part ? `${l.part} ` : ''}${l.state}${l.file ? ` ${l.file}` : ''}${l.provider ? ` · ${l.provider}` : ''}${l.note ? ` — ${l.note}` : ''}`));
        }
      }
    } },
  // 0.60.27 AG1a — "as little as possible", counted: agent calls (plan · code · review), local vs remote, tokens
  { key: 'repo.cost', repo: true, usage: 'repo cost <repo> [phase] [--map name]', about: 'what each phase cost in agent calls and tokens: plan, code and review calls, local vs remote, tokens in and out (estimated), per run',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/phases/cost${a.args[0] ? `?phase=${encodeURIComponent(a.args[0])}${a.flags.map ? `&map=${encodeURIComponent(a.flags.map)}` : ''}` : ''}` }),
    print: (d, a, h) => {
      if (d.cost) { console.log(`  ${d.phase}: ${d.line}`); for (const r of d.cost.runs) console.log(h.c.dim(`    ${r.runId} · ${r.calls} call(s) · ${Object.entries(r.byAgent).map(([k, v]) => `${k} ×${v}`).join(', ')} · ~${r.tokensIn} in / ~${r.tokensOut} out`)); if (d.cost.method) console.log(h.c.dim(`  tokens: ${d.cost.method}`)); return; }
      console.log(`  all phases: ${d.line}`); for (const p of d.phases) console.log(`  ${String(p.phase).padEnd(12)} ${h.c.dim(p.line)}`);
    } },
  // 0.60.141 TF2 — the routing policy and its switches (Settings → Routing): agents read and set what a person does, e.g.
  // `system routing test_first prefer` (James: "needs to build a test first then use that to shape expectation and conditions.")
  { key: 'system.routing', repo: false, usage: 'system routing [<key> <value>]', about: 'the build routing policy (planner, contract_build, test_first, ladder…), or set one switch: routing.<key> = <value>',
    req: (a) => (a.args[0] ? { method: 'POST', path: '/api/config', body: { key: `routing.${String(a.args[0]).replace(/^routing\./, '')}`, value: a.args.slice(1).join(' '), actor: 'command' } } : { method: 'GET', path: '/api/routing' }),
    print: (d, a, h) => {
      if (a.args[0]) { console.log(`  routing.${String(a.args[0]).replace(/^routing\./, '')} = ${a.args.slice(1).join(' ')} ${h.c.dim('saved')}`); return; }
      const p = (d && (d.policy || (d.data && d.data.policy))) || {};
      for (const [k, v] of Object.entries(p)) if (v == null || typeof v !== 'object') console.log(`  ${String(k).padEnd(22)} ${v}`);
    } },
  // 0.60.20 — lean mode, the same switch as Idearium → Settings → Routing (every agent has it through nexus.command)
  // 0.60.126 DB1 — the crossings between systems: what the drawbridge must become the only way for (docs/2026-10-17-system-drawbridge-phasemap.spec)
  // 0.60.134 — the template for each system's COS compartment, held by loom (reached through loom's own routes)
  { key: 'system.compartment', repo: false, usage: 'system compartment [<system>] [--apply]', about: 'each system\'s COS compartment from loom\'s template (nexus-self-<system>): its intent (end state: sovereign; conditions; the genesis axioms), runtime, mounts (its folder, the kernel read-only), drawbridge, store, and its seal — ready only when it is sovereign; --apply writes the intents onto the compartments COS holds',
    req: (a) => (a.flags && a.flags.apply ? { system: 'loom', method: 'POST', path: '/api/compartments/apply', body: a.args[0] ? { system: a.args[0] } : {} } : { system: 'loom', method: 'GET', path: a.args[0] ? `/api/compartments/${encodeURIComponent(a.args[0])}` : '/api/compartments' }),
    print: (d, a, h) => {
      if (d.results) { for (const r of d.results) console.log(`  ${(r.ok ? h.c.mint('applied') : h.c.amber('not yet'))} ${String(r.system).padEnd(16)} ${h.c.dim(r.compartment || '')} ${h.c.dim(r.said || r.error || (r.seal ? 'seal ready' : 'seal open'))}`); return; }
      const one = (m) => console.log(`  ${(m.seal.ready ? h.c.mint('ready ') : h.c.amber('open  '))} ${m.system.padEnd(16)} ${h.c.dim(m.cos.name)}  ${h.c.dim(m.seal.why)}${m.live ? h.c.dim(m.live.exists ? ' · in COS' : ' · ' + m.live.said) : ''}`);
      if (d.compartments) { d.compartments.forEach(one); console.log(h.c.dim(`  ready to move in: ${(d.ready || []).join(', ') || '—'}`)); return; }
      one(d); for (const c of [...d.cos.intent.endState, ...d.cos.intent.conditions]) console.log(h.c.dim(`    ${c.says}`)); for (const m of d.mounts) console.log(h.c.dim(`    mount ${m.mode} ${m.path} — ${m.why}`));
    } },
  // 0.60.138 — "the diagnostic needs to be a real system matching genasis": does each system match genesis, role by role
  { key: 'system.shape', repo: false, usage: 'system shape [<system>]', about: 'does each system match genesis (the skeleton cos/archetype/nexus-system): every role — entry, cli, config, compartment, registry, contract, events, schemas, spec, node taxonomy, handshake, tests, its nodes — filled by its own file or by the kernel (store, node index, listener, heartbeat, boundary), or missing',
    req: (a) => ({ method: 'GET', path: `/api/system/shape${a.args[0] ? `?system=${encodeURIComponent(a.args[0])}` : ''}` }),
    print: (d, a, h) => {
      if (d.roles) { console.log(`  ${d.system} · ${d.matches ? h.c.mint('matches genesis') : h.c.amber(`missing ${d.missing.length}`)} · ${d.own} own · ${d.kernel} from the kernel`); for (const r of d.roles) console.log(`  ${(r.status === 'missing' ? h.c.amber : r.status === 'own' ? h.c.mint : h.c.dim)(r.status.padEnd(8))} ${r.role.padEnd(14)} ${h.c.dim(r.file || r.want || '')}`); return; }
      for (const s of d.systems || []) console.log(`  ${(s.matches ? h.c.mint('matches  ') : h.c.amber('missing ' + s.missing.length))} ${s.system.padEnd(16)} ${h.c.dim(s.missing.join(' '))}`);
      console.log(h.c.dim(`  matching genesis: ${(d.matches || []).join(', ') || '—'}`));
    } },
  // 0.60.133 IM1 — "need to get the systems soveriegn again": which systems are, and what stands in each one's way
  // §0.60.234 RF0/RF1 — James, 2026-10-24: "15 systems. the rest of the folders need to migrate." The refactor tool's proposal: each top-level
  // folder outside the 15 gets a home from its edges (lib/architecture-migrate.js), as a phasemap RF2 applies. Read only.
  { key: 'system.migrate', repo: false, usage: 'system migrate [--write <file.spec>]', about: 'the refactor tool: every folder outside the 15 systems, who uses it, and the home its edges give it (one system → that system; lib/ or two systems → core; no evidence → to confirm); --write saves it as a phasemap',
    local: async (a) => { const AM = require('../../../../lib/architecture-migrate.js'); const rows = AM.propose(AM.read({})); if (a.flags.write && a.flags.write !== true) require('fs').writeFileSync(String(a.flags.write), AM.phasemap(rows, { origin: 'system migrate' })); return { rows, written: a.flags.write && a.flags.write !== true ? String(a.flags.write) : null }; },
    print: (d, a, h) => { for (const r of d.rows || []) console.log(`  ${r.dir.padEnd(18)} ${r.placed ? h.c.mint(`→ ${r.homeDir}`) : h.c.amber('→ ? (to confirm)')}  ${h.c.dim(`${r.rule} ${r.why}`)}`); if (d.written) console.log(h.c.mint(`  written: ${d.written}`)); } },
  // 0.60.250 SV1 — the shared store's tables: who writes and reads each, and the owner the evidence names (contested ones are his call)
  { key: 'system.tables', repo: false, usage: 'system tables [<system>]', about: "the shared store's tables (cortex/memory/jaa-db.js): which systems write and read each, from the code; the owner the evidence names, the contested ones, and how many store users name no table it can read",
    req: (a) => ({ method: 'GET', path: `/api/system/tables${a.args[0] ? `?system=${encodeURIComponent(a.args[0])}` : ''}` }),
    print: (d, a, h) => {
      for (const t of d.tables || []) console.log(`  ${t.table.padEnd(28)} ${(t.status === 'contested' ? h.c.amber(t.status) : t.owner ? h.c.mint(t.status) : h.c.dim(t.status)).padEnd(24)} ${h.c.dim(`writes: ${t.writers.join(', ') || '—'}${t.readers.length ? ` · reads: ${t.readers.join(', ')}` : ''}`)}`);
      const s = d.summary || {}; console.log(h.c.dim(`  ${s.tables} tables · ${s.oneWriter} one writer · ${s.withCore} one system + core · ${s.onlyCore} only core · ${s.contested} contested · ${s.readOnly} read only · ${d.blind} of ${d.users} store users name no table this can read`));
    } },
  { key: 'system.sovereign', repo: false, usage: 'system sovereign [<system>]', about: 'which systems are sovereign (nothing they require is in another system\'s folder; lib/ is the kernel) and, for each that is not, what is in the way: its data kept in cortex\'s store, a shared primitive in another system, or another system\'s capability required as a file',
    req: (a) => ({ method: 'GET', path: `/api/system/sovereign${a.args[0] ? `?system=${encodeURIComponent(a.args[0])}` : ''}` }),
    print: (d, a, h) => {
      for (const r of d.systems || []) {
        console.log(`  ${(r.sovereign ? h.c.mint('sovereign') : h.c.amber('not yet  '))} ${r.system.padEnd(16)} ${h.c.dim(`out ${r.out} · in ${r.in}${r.inFrom ? ` (systems ${r.inFrom.systems}, core ${r.inFrom.core})` : ''} · kernel ${r.kernel}${r.step ? ` · next: ${r.step}` : ''}`)}${r.sovereign ? '' : h.c.dim(`  — data ${r.blockers.data} · primitive ${r.blockers.primitive} · capability ${r.blockers.capability}`)}`);
        if (r.list) for (const [k, xs] of Object.entries(r.list)) for (const x of xs) console.log(h.c.dim(`      ${k.padEnd(10)} ${x.from} → ${x.to}`));
      }
      console.log(h.c.dim(`  ${(d.sovereign || []).length} sovereign: ${(d.sovereign || []).join(', ') || '—'}`));
    } },
  // 0.60.130 P33a — a system's own node database: each index with all its history
  // 0.60.207 DL2 — James: "start the data migration … make each system responsible for it's own data." Where each system's data
  // lives, what still waits in the root data/ (code still naming the path, or his call), and bringing it home (rollback-able).
  { key: 'data.home', repo: false, usage: 'data home [<system>] [--apply]', about: 'each system\'s own data: where it lives and what of it still waits in the root data/ (and why); with a system, each file\'s plan; --apply brings it home now (manifest, hashes, rollback-able)',
    req: (a) => (!a.args[0] ? { method: 'GET', path: '/api/data/home', timeoutMs: 120000 }
      : a.flags.apply ? { method: 'POST', path: `/api/data/home/${encodeURIComponent(a.args[0])}`, timeoutMs: 300000, body: {} }
      : { method: 'GET', path: `/api/data/home/${encodeURIComponent(a.args[0])}`, timeoutMs: 120000 }),
    print: (d, a, h) => {
      if (d.systems) {
        console.log(`  root data/: ${d.present ? `${d.files} file(s), ${d.unowned} with no owner or his call` : h.c.mint('gone')}`);
        for (const s of d.systems) { const p = s.pending || {}; const n = (k) => p[k] || 0;
          console.log(`  ${String(s.system).padEnd(14)} ${String(s.dir || '').padEnd(24)} ${n('planned') ? h.c.amber(`${n('planned')} ready`) : ''} ${n('skipped-refs') ? `${n('skipped-refs')} wait for rewiring` : ''} ${n('ask') ? `${n('ask')} his call` : ''}${s.last ? h.c.dim(` · last ${new Date(s.last.at).toLocaleString()}: moved ${s.last.moved}`) : ''}`); }
        const refs = Object.entries(d.refs || {}); if (refs.length) { console.log(h.c.dim('  code still naming root data/ paths:')); for (const [k, v] of refs) console.log(h.c.dim(`    data/${k} — ${v.length}: ${v.slice(0, 4).join(', ')}${v.length > 4 ? ' …' : ''}`)); }
        return;
      }
      if (d.moves) { console.log(`  ${d.system} → ${d.dir}${d.last ? h.c.dim(` · last: ${d.last.said}`) : ''}`); for (const m of d.moves) console.log(`  ${m.status.padEnd(12)} ${m.from}${m.to ? ` → ${m.to}` : ''}${m.status !== 'planned' ? h.c.dim(`  (${m.why})`) : ''}`); if (!d.moves.length) console.log(h.c.mint('  nothing of it in the root data/')); return; }
      console.log(`  ${d.said}`); if (d.manifest) console.log(h.c.dim(`  manifest ${d.manifest} — undo: data rollback ${d.manifest}`));
      for (const c of d.conflicts || []) console.log(h.c.amber(`  conflict ${c.from} → ${c.to}: ${c.why}`)); for (const f of d.failed || []) console.log(h.c.coral(`  failed ${f.from}: ${f.why}`));
    } },
  { key: 'data.rollback', repo: false, usage: 'data rollback <manifest>', about: 'put a bring-home\'s files back where they were, from the manifest it printed',
    req: (a) => ({ method: 'POST', path: '/api/data/rollback', body: { manifest: a.args[0] || '' } }),
    print: (d, a, h) => { console.log(`  ${d.restored} file(s) back from ${d.manifest}`); for (const f of d.failed || []) console.log(h.c.coral(`  ${f.from || f.to}: ${f.why}`)); } },
  { key: 'system.nodes', repo: false, usage: 'system nodes <system> [<type> [<id>]]', about: 'a system\'s own node database (<system>/data/node-index): each node type with its files, its index and its history; with a type, its nodes; with an id, that node and every change it went through',
    req: (a) => ({ method: 'GET', path: `/api/system/nodes/${encodeURIComponent(a.args[0] || '')}${a.args[1] ? `?type=${encodeURIComponent(a.args[1])}${a.args[2] ? `&id=${encodeURIComponent(a.args[2])}` : ''}` : ''}` }),
    print: (d, a, h) => {
      if (d.history) { console.log(`  ${d.system} · ${d.type}/${d.id} ${d.node ? '' : h.c.amber('(not in the index)')}`); for (const x of d.history) console.log(`  ${new Date(x.ts).toLocaleString()}  ${x.action}`); return; }
      if (d.nodes) { for (const n of d.nodes) console.log(`  ${n.id}  ${h.c.dim(n.summary || '')}`); console.log(h.c.dim(`  ${d.nodes.length} ${d.type} node(s) in ${d.system}'s index`)); return; }
      console.log(`  ${d.system} · nodes ${d.nodesDir} · database ${d.store || h.c.amber('none yet')}`); if (d.said) console.log(h.c.amber(`  ${d.said}`));
      for (const [t, v] of Object.entries(d.types || {})) console.log(`  ${t.padEnd(18)} ${String(v.files).padStart(5)} files · ${String(v.indexed).padStart(5)} indexed · ${String(v.history).padStart(6)} history ${v.files !== v.indexed ? h.c.amber('· not all indexed') : ''}`);
    } },
  // 0.60.129 DB17 — "all system relevant files should stay with the system": which files in lib/, hooks/, service/ … belong to one system
  // §FMR2/FMR3 0.60.146 — James: "failure mode report thats also a macro to import into a cos test env." · "do it."
  { key: 'failure.list', repo: false, usage: 'failure list [--open] [--class <fault class>] [--limit n]', about: 'every failure mode Nexus recorded (cortex): what failed, where, how often, whether it has a cause chain and a macro yet',
    req: (a) => ({ system: 'cortex', method: 'GET', path: `/api/failure-modes?limit=${parseInt(a.flags.limit, 10) || 30}${a.flags.open ? '&status=open' : ''}${a.flags.class ? `&class=${encodeURIComponent(String(a.flags.class))}` : ''}` }),
    print: (d, a, h) => { const l = d.failureModes || []; if (!l.length) { console.log(h.c.gray('  no failure modes recorded')); return; }
      for (const f of l) console.log(`  ${h.c.gray(String(f.uuid).slice(0, 8))} ${String(f.faultClass).padEnd(18)} ${f.where || ''} ${h.c.dim(`${f.occurrences}× · ${f.via}${f.hasChain ? ' · chain' : ''}${f.hasMacro ? ' · macro' : ''}`)}${f.occurrences >= 2 ? h.c.amber('  recurring') : ''}`); } },
  { key: 'failure.show', repo: false, usage: 'failure show <id>', about: 'one failure mode as its report: what failed, the conditions that led to it and the holes in that chain, ripple/wave/tidal, sigma, the CFR field, how often and fixes on record, candidate causes with the experiment that separates them, what was on screen (a view, never evidence), the environment, its macro',
    need: (a) => (a.args[0] ? null : '<id>'),
    req: (a) => ({ system: 'cortex', method: 'GET', path: `/api/failure-modes/${encodeURIComponent(a.args[0])}/report` }),
    print: (d, a, h) => { for (const l of d.lines || []) console.log(/: — /.test(l) ? `  ${h.c.dim(l)}` : `  ${l}`); } },
  // §FMR0 0.60.146 — how much of each system's ledger can be walked for a cause (diagnostic/lib/causality.js)
  { key: 'system.causality', repo: false, usage: 'system causality [<system>]', about: 'the share of each system\'s ledger rows that name their cause (causedBy) and how many of those resolve to a row that exists: what a failure report can trace. A share only rises; a fall is named',
    req: (a) => ({ system: 'diagnostic', method: 'GET', path: `/causality${a.args[0] ? `?system=${encodeURIComponent(a.args[0])}` : ''}` }),
    print: (d, a, h) => { for (const l of d.lines || []) console.log(/^FELL/.test(l) ? `  ${h.c.amber(l)}` : `  ${l}`); } },
  { key: 'system.homes', repo: false, usage: 'system homes [<system>]', about: 'files in the shared folders (lib/, hooks/, service/, contracts/ …) that belong to one system: used only by it, or named for it in hooks/ and service/. A census: nothing moves',
    req: (a) => ({ method: 'GET', path: `/api/system/homes${a.args[0] ? `?system=${encodeURIComponent(a.args[0])}` : ''}` }),
    print: (d, a, h) => { console.log(`  ${d.moves} of ${d.files} files in shared folders belong to one system · ${d.unused.length} are required by nothing (by a static path)`); if (!a.args[0]) console.log(h.c.dim(`  ${Object.entries(d.byHome).sort((x, y) => y[1].length - x[1].length).map(([k, v]) => `${k} ${v.length}`).join(' · ')}`)); for (const m of (a.args[0] ? d.list : d.list.slice(0, 25))) console.log(`  ${m.file.padEnd(48)} → ${h.c.mint(m.home)} ${h.c.dim(m.why)}`); } },
  // 0.60.128 DB13 + DB14 — his lib/system-registry.js as the tunnel: through it the CLI, the routes, the toasts, and the heartbeat over routes
  { key: 'system.tunnel', repo: false, usage: 'system tunnel [<system>]', about: 'the tunnel into each system (lib/system-registry.js): where it runs, the routes it declares, the commands that reach them, its toasts and compartment, and what is missing; with a system, its heartbeat asked over its own health route',
    req: (a) => ({ method: 'GET', path: a.args[0] ? `/api/system/tunnel/${encodeURIComponent(a.args[0])}` : '/api/system/tunnel' }),
    print: (d, a, h) => {
      if (d.systems) { for (const t of d.systems) console.log(`  ${t.name.padEnd(22)} ${h.c.dim(t.runtime && t.runtime.port ? `:${t.runtime.port}` : 'no port').padEnd(8)} ${String(t.routes.length).padStart(4)} routes · ${String(t.commands.length).padStart(3)} commands ${t.said.length ? h.c.amber('· ' + t.said.length + ' missing') : ''}`); console.log(h.c.dim(`  ${d.commands.through_a_declared_route} of ${d.commands.total} commands reach a declared route; ${d.commands.undeclared.length} reach routes no registry declares`)); return; }
      const hb = d.heartbeat || {};
      console.log(`  ${d.name} · ${(hb.status === 'up' ? h.c.mint : h.c.amber)(hb.status || '?')} ${h.c.dim(hb.why || '')}${hb.ms != null ? h.c.dim(` (${hb.ms} ms)`) : ''}`);
      if (d.runtime) console.log(h.c.dim(`  port ${d.runtime.port || '—'} · ${d.runtime.healthUrl || 'no health route'} · v${d.runtime.version || '?'} · data ${d.runtime.dataDir || '—'}`));
      console.log(`  ${d.routes.length} routes declared${d.registry ? ` in ${d.registry.file}` : ''} · ${d.commands.length} commands reach them`);
      for (const c of d.commands.slice(0, 12)) console.log(h.c.dim(`    ${c.command}  →  ${c.route}`));
      for (const x of d.said) console.log(h.c.amber(`  ${x}`));
    } },
  { key: 'system.heartbeat', repo: false, usage: 'system heartbeat', about: 'every system asked over its own health route, now: up, degraded (answered badly or slowly), down, with why',
    req: () => ({ method: 'GET', path: '/api/system/heartbeat' }),
    print: (d, a, h) => { for (const b of d.systems || []) console.log(`  ${(b.status === 'up' ? h.c.mint : h.c.amber)(b.status.padEnd(8))} ${b.name.padEnd(22)} ${h.c.dim(`${b.ms != null ? b.ms + ' ms · ' : ''}${b.why}`)}`); console.log(h.c.dim(`  ${d.up} of ${(d.systems || []).length} up`)); } },
  // 0.60.127 DB9 + DB10 — a system's registry generated as its dependency graph, and its negative space (what is declared and not there, what is there and not declared)
  // 0.60.229 DB16 — James: "then we need to resume the component registery for each system, get the mall sovereign, then cos phases to migrate."
  { key: 'system.drafts', repo: false, usage: 'system drafts [<system>]', about: 'the registries drafted for the systems that have none (DB16), lowest friction first: routes from its contract, its event taxonomy, the files other systems reach into, and how far it is from sovereign. Drafts are his to accept (rename to registry-components.js and add to loom)',
    req: (a) => (a.args[0] ? { method: 'GET', path: `/api/system/registry/${encodeURIComponent(a.args[0])}/draft` } : { method: 'GET', path: '/api/system/registry-drafts' }),
    print: (d, a, h) => {
      if (d.systems) { console.log(h.c.dim(`  ${d.order}`)); for (const s of d.systems) console.log(`  ${(s.sovereign ? h.c.mint : h.c.amber)(s.system.padEnd(15))} out ${String(s.out).padStart(2)} · ${String(s.routes).padStart(2)} routes · ${s.taxonomy ? `${s.declaredEvents} events (taxonomy) · ` : ''}${s.reachedInto} files reached into${s.written ? '' : h.c.amber(' · not written')}`); return; }
      console.log(`  ${d.systemId} — draft ${d.written ? 'written' : 'not written'}, ${d.accepted ? 'ACCEPTED (registry-components.js exists)' : 'not accepted'}`);
      for (const c of d.components) console.log(`  route  ${c.route.method} ${c.route.path}  ${h.c.dim(c.from)}`);
      if (d.events.taxonomy) console.log(`  events ${d.events.declared} in ${d.events.taxonomy}`);
      for (const r of d.reached_into.slice(0, 15)) console.log(h.c.amber(`  reached into  ${r.file}  by ${r.by.join(', ')}`));
      if (d.sovereignty) console.log(`  sovereign: ${d.sovereignty.sovereign ? 'yes' : `no — ${d.sovereignty.out} way(s) out (data ${d.sovereignty.blockers.data}, primitive ${d.sovereignty.blockers.primitive}, capability ${d.sovereignty.blockers.capability})`}`);
      for (const x of d.said) console.log(h.c.dim(`  ${x}`));
    } },
  { key: 'system.registry', repo: false, usage: 'system registry [<system>] [--settle]', about: 'with no system: every system and what it depends on (the dependency graph). With one: its registry generated from the source — what it declares (routes, served), what it depends on and who consumes it, and the negative space: declared routes the source does not serve, and files other systems reach into directly. --settle records each absence as a gap',
    req: (a) => (!a.args[0] ? { method: 'GET', path: '/api/system/registry' } : a.flags && a.flags.settle ? { method: 'POST', path: `/api/system/registry/${encodeURIComponent(a.args[0])}/settle`, body: {} } : { method: 'GET', path: `/api/system/registry/${encodeURIComponent(a.args[0])}` }),
    print: (d, a, h) => {
      if (d.systems) { for (const s of d.systems.filter(s => s.depends_on.length || s.consumed_by.length)) console.log(`  ${s.id.padEnd(16)} ${h.c.dim(s.declared.registry ? `${s.declared.served}/${s.declared.routes} routes served` : 'no registry')} → ${s.depends_on.join(', ') || '—'}`); console.log(h.c.dim(`  ${d.systems.length} systems · ${d.edges.length} dependency edges`)); return; }
      const o = d.observed, n = d.negative;
      console.log(`  ${d.system} · ${d.declared.file ? `${d.declared.served}/${d.declared.routes} declared routes served` : h.c.amber('no registry-components.js')}`);
      console.log(`  depends on   ${o.depends_on.map(x => `${x.system} ${x.edges}`).join(' · ') || '—'}`);
      console.log(`  consumed by  ${o.consumed_by.map(x => `${x.system} ${x.edges}`).join(' · ') || '—'}`);
      for (const x of n.absent.routes) console.log(h.c.amber(`  absent  ${x.route}  ${h.c.dim(x.id)}`));
      for (const x of n.absent.wires) console.log(h.c.amber(`  absent  wire ${x.from} → ${x.target}  ${h.c.dim(x.why)}`));
      for (const x of n.extra.reached_directly.slice(0, 15)) console.log(`  ${h.c.amber('past')}    ${x.file} ${h.c.dim(`${x.consumers} file(s) in ${x.from.join(', ')}`)}`);
      if (n.extra.reached_directly.length > 15) console.log(h.c.dim(`  … ${n.extra.reached_directly.length - 15} more reached directly`));
      if (d.settled) console.log(h.c.dim(`  settled: ${d.settled.absent} absent, ${d.settled.gaps} gap(s) recorded`));
    } },
  { key: 'system.drawbridge', repo: false, usage: 'system drawbridge [--new]', about: 'every require() that crosses from one system into another, by pair and kind (system, upward from lib/, kernel), and the ratchet: crossings new since the baseline fail; --new shows only those',
    req: (a) => ({ method: 'GET', path: `/api/system/drawbridge${a.flags && a.flags.new ? '?new=1' : ''}` }),
    print: (d, a, h) => { const ck = d.check || {}; if (d.census) { const c = d.census; console.log(`  ${c.total} crossings in ${c.files} files · system ${c.byKind.system} · upward ${c.byKind.upward} · kernel ${c.byKind.kernel}`); for (const p of c.pairs.filter(p => p.kind !== 'kernel').slice(0, 20)) console.log(`  ${String(p.count).padStart(4)} ${p.pair.padEnd(32)} ${h.c.dim(p.kind)}`); } if (ck.why) console.log(h.c.amber(`  ${ck.why}`)); else console.log((ck.ok ? h.c.mint : h.c.amber)(`  ratchet: ${ck.counts.now} held of ${ck.counts.baseline} at the baseline · ${ck.counts.added} new · ${ck.counts.closed} closed`)); for (const x of ck.added || []) console.log(h.c.amber(`  new  ${x.edge}`)); } },
  { key: 'system.lean', repo: false, usage: 'system lean [on|off]', about: 'lean mode: stop the services a build does not use (now and at every start), or start them again',
    req: (a) => (a.args[0] ? { method: 'POST', path: '/api/system/lean', body: { on: a.args[0] === 'on', actor: 'command' } } : { method: 'GET', path: '/api/system/lean' }),
    print: (d, a, h) => { console.log(`  lean ${d.on ? h.c.mint('on') : h.c.amber('off')} · ${d.hold.join(', ')}`); for (const r of d.results || d.services || []) console.log(h.c.dim(`    ${r.name} ${r.running != null ? (r.running ? 'running' : 'stopped') : (r.ok ? r.status || 'ok' : `failed: ${r.error}`)}`)); if (d.note) console.log(h.c.dim(`  ${d.note}`)); } },
  // 0.60.25 — the account fallback chain per provider (same as Idearium → Settings → Routing → Accounts)
  // 0.60.123 MP — James: "failure modes are to prevent problems". What is being prevented now, and why
  { key: 'system.prevention', repo: false, usage: 'system prevention [clear <fault class>]', about: 'the failure modes preventing now (a memory crisis makes heavy work wait for headroom for a day), and whether heavy work may run; clear ends one early',
    req: (a) => (a.args[0] === 'clear' ? { method: 'POST', path: '/api/system/prevention/clear', body: { cls: a.args[1] || 'memory_pressure' } } : { method: 'GET', path: '/api/system/lean' }),
    print: (d, a, h) => { if (d.cleared) { console.log(h.c.mint(`  cleared ${d.cleared}`)); return; } for (const p of d.prevention || []) console.log(`  ${h.c.amber(p.cls)} since ${new Date(p.since).toLocaleString()} · ${p.count}× · until ${new Date(p.until).toLocaleString()} ${h.c.dim(p.why || '')}`); if (!(d.prevention || []).length) console.log(h.c.mint('  nothing is being prevented')); if (d.heavy) console.log(h.c.dim(`  heavy work: ${d.heavy.ok ? 'may run' : 'waits'} — ${d.heavy.why}`)); } },
  // 0.60.28 PF1 — ready before run: what a phase build reads before its first agent call
  { key: 'providers.ready', repo: false, usage: 'providers ready', about: 'can each browser agent take a job now, and if not why: a sign-in wall, every account resting, a usage limit, a reply waiting on your ◎ pick',
    req: () => ({ method: 'GET', path: '/api/providers/ready' }),
    print: (d, a, h) => { for (const [id, r] of Object.entries(d.providers || {})) console.log(`  ${(r.ready ? (r.order === 'last' ? h.c.amber : h.c.mint) : h.c.amber)((r.ready ? (r.order === 'last' ? 'last ' : 'ready') : 'not  ').padEnd(5))} ${id.padEnd(11)} ${h.c.dim(r.why)}`); } },
  // JL1/JL2 (2026-10-30, restated 2026-11-13) — James: "need a ledger for agents using the jobs and .response in the
  // back end and logging the status maybe. guardian is the source of truth." Every Guardian job joined to its
  // .response node: queued | claimed | fulfilled, and why not when it isn't.
  { key: 'jobs.ledger', repo: false, usage: 'jobs ledger [--provider p] [--state queued|claimed|fulfilled|error] [--limit n]', about: 'guardian\'s job queue joined to each job\'s .response node — fulfilled only when the node is really written, never guessed from status alone',
    req: (a) => ({ method: 'GET', path: `/api/jobs/ledger?${new URLSearchParams([['limit', a.flags.limit], ['provider', a.flags.provider], ['queueState', a.flags.state]].filter(([, v]) => v != null))}` }),
    print: (d, a, h) => {
      const COL = { queued: h.c.dim, claimed: h.c.amber, fulfilled: h.c.mint, error: h.c.coral };
      for (const r of d.rows || []) console.log(`  ${COL[r.queueState](r.queueState.padEnd(9))} ${r.provider.padEnd(10)} ${r.id.slice(0, 8)}  ${r.fulfilled ? h.c.dim(`${r.response.chars} chars`) : h.c.amber(r.unfulfilled_why || 'unfulfilled')}`);
      const c = d.counts || {}; console.log(h.c.dim(`  ${c.total || 0} jobs — ${c.queued || 0} queued, ${c.claimed || 0} claimed, ${c.fulfilled || 0} fulfilled, ${c.error || 0} error`));
    } },
  { key: 'accounts.chain', repo: false, usage: 'accounts chain <provider> [account1,account2,…]', about: 'a provider\'s account fallback chain: show it (and which accounts rest at their limit), or set it in order',
    need: (a) => (a.args.length ? null : '<provider>'),
    req: (a) => (a.args[1] ? { method: 'POST', path: '/api/accounts/chain', body: { provider: a.args[0], accounts: a.args[1].split(',').map(x => x.trim()).filter(Boolean) } } : { method: 'GET', path: `/api/accounts/chain?provider=${encodeURIComponent(a.args[0])}` }),
    print: (d, a, h) => { console.log(`  ${d.provider}: ${(d.chain || []).join(' → ') || h.c.dim('no chain')}`); for (const x of d.exhausted || []) console.log(h.c.amber(`    resting: ${x.account} until ${new Date(x.until).toLocaleString()} — ${x.why}`)); } },
  // 0.60.32 PF1 — James: "each tab can be a different profile". Every account tab: the provider's own (the account it runs) and
  // each profile tab (another account, its own session), with its lane — accounts run at once, one job each
  { key: 'accounts.profiles', repo: false, usage: 'accounts profiles', about: 'every account tab: each provider\'s own tab (and the account it runs) and its profile tabs (other accounts, in their own sessions), busy or idle — jobs for different accounts run at once',
    req: () => ({ method: 'GET', path: '/api/accounts/profiles' }),
    print: (d, a, h) => { if (!d.enabled) console.log(h.c.amber('  profile tabs are off (GUARDIAN_PROFILE_TABS=0)')); if (!(d.providers || []).length) { console.log(h.c.dim('  no account tab connected')); return; }
      for (const p of d.providers) { console.log(`  ${p.provider}: own tab runs ${p.account || h.c.dim('no known account')}${(p.chain || []).length ? h.c.dim(`  (chain ${p.chain.join(' → ')})`) : ''}`);
        for (const t of p.tabs || []) console.log(`    ${t.profile ? `profile ${t.profile}` : 'own tab'}  ${t.busy ? h.c.amber('busy') : h.c.dim('idle')}${t.limited ? h.c.amber('  at its limit') : ''}${h.c.dim(`  ${t.tabId}`)}`); } } },
  { key: 'repo.diff', repo: true, usage: 'repo diff <repo> <a> [b|working] [--path file]', about: 'what changed between two versions (b defaults to the files on disk now)',
    need: (a) => (a.args.length ? null : '<a> (a version id from repo versions)'),
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/versions/diff?a=${encodeURIComponent(a.args[0])}&b=${encodeURIComponent(a.args[1] || 'working')}${a.flags.path ? `&path=${encodeURIComponent(a.flags.path)}` : ''}` }),
    print: (d, a, h) => { console.log(h.c.dim(`  ${d.counts.added} added · ${d.counts.removed} removed · ${d.counts.changed} changed`)); for (const f of d.files || []) { console.log(`  ${f.status.padEnd(8)} ${f.path}`); if (f.patch && (a.flags.path || (d.files || []).length <= 5)) console.log(f.patch); } } },
  { key: 'repo.restore-file', repo: true, usage: 'repo restore-file <repo> <version> <path>', about: 'put one file back as it was at a version (the change is itself versioned)',
    need: (a) => (a.args.length >= 2 ? null : '<version> <path>'),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/versions/restore-file`, body: { commitId: a.args[0], path: a.args[1] } }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} ${d.path} restored from ${d.commitId} (${d.bytes} bytes)`) },
  { key: 'repo.history-import', repo: true, usage: 'repo history-import <repo> <zip> [zip…] [--dry] [--allow-secrets]', about: 'import the project\'s past as real versions: a zip with its .git gives every commit; several zips of one project become one version each, in order',
    need: (a) => (a.args.length ? null : '<zip> (a project zip with its .git, or several versions)'),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/history/import`, body: { dryRun: !!a.flags.dry, allowSecrets: !!a.flags['allow-secrets'], zips: a.args.map(p => ({ name: require('path').basename(p), contentBase64: require('fs').readFileSync(p).toString('base64') })) } }),
    print: (d, a, h) => { for (const x of d.versions || []) console.log(`  ${x.skipped ? h.c.dim('skip') : h.c.mint(d.dryRun ? 'would' : '  ✓ ')} ${String(x.date || '').slice(0, 10)} ${x.source.padEnd(3)} ${x.message.slice(0, 70)} ${h.c.dim(`${x.files} files`)}`); if ((d.secrets || []).length) console.log(h.c.amber(`  ${d.secrets.length} possible credential(s): ${d.secrets.slice(0, 5).map(s => `${s.path}:${s.line} ${s.kind}`).join('; ')}`)); console.log(h.c.dim(d.dryRun ? `  dry run: ${d.wouldImport} would be imported` : `  ${d.imported} imported, ${d.skipped} skipped → ${d.branch}`)); } },
  { key: 'repo.integrity', repo: true, usage: 'repo integrity <repo> [--notes]', about: 'the import checks: parses, requires resolve, npm declared, duplicate files, secrets, files arrived (--notes writes them as the repo\'s notes)',
    req: (a) => ({ method: a.flags.notes ? 'POST' : 'GET', path: `/api/repos/${a.repo.uuid}/integrity`, ...(a.flags.notes ? { body: {} } : {}) }),
    print: (d, a, h) => { for (const c of d.checks || []) console.log(`  ${c.ok ? h.c.mint('✓') : (c.severity === 'error' ? h.c.amber('✗') : h.c.dim('?'))} ${c.id.padEnd(7)} ${c.name.padEnd(22)} ${c.ok ? '' : c.count}${c.error ? h.c.dim(` ${c.error}`) : ''}`); if (d.notes) console.log(h.c.dim(`  notes: ${d.notes.added} added, ${d.notes.updated} updated, ${d.notes.done} closed`)); } },
  // 0.60.6 — notes (lib/repo-notes.js): he and every agent log ideas, decisions, todos and questions in one place
  // 0.60.285 HN3 — James, 2026-10-29: "i want all the history in idearium saved as nodes per unit." · "what about .node types for each
  // language/code block for each agent?" — one .code_block type, the language and the agent are fields (HN_D2)
  { key: 'repo.history-nodes', repo: true, usage: 'repo history-nodes <repo> [--lang python] [--provider claude] [--limit n] [--backfill]', about: 'the repo agent\'s history as nodes: each exchange with its input, response, tool calls and code blocks (by language and agent); --backfill turns the old log into nodes',
    req: (a) => (a.flags.backfill ? { method: 'POST', path: `/api/repos/${a.repo.uuid}/history-nodes/backfill`, body: {}, timeoutMs: 120000 }
      : { method: 'GET', path: `/api/repos/${a.repo.uuid}/history-nodes?${[a.flags.lang ? `lang=${encodeURIComponent(a.flags.lang)}` : '', a.flags.provider ? `provider=${encodeURIComponent(a.flags.provider)}` : '', a.flags.limit ? `limit=${parseInt(a.flags.limit, 10)}` : ''].filter(Boolean).join('&')}` }),
    print: (d, a, h) => {
      if (a.flags.backfill) { console.log(`${h.c.mint('✓')} ${d.exchanges} exchange(s) → ${d.written} node(s) · ${d.skipped} already · ${d.truncated} marked truncated (the old log had cut them)${(d.errors || []).length ? h.c.red(` · ${d.errors.length} failed`) : ''}`); return; }
      for (const x of d.exchanges || []) {
        console.log(`  ${x.ok ? h.c.green('✓') : h.c.red('✗')} ${new Date(x.ts).toLocaleString()} ${h.c.bold(x.provider || '?')}${x.model ? h.c.dim(' ' + x.model) : ''}  ${h.c.dim(String((x.input && x.input.prompt) || '').replace(/\s+/g, ' ').slice(0, 70))}`);
        for (const c of x.toolCalls || []) console.log(`      ${h.c.dim('tool')} ${c.name}${c.ok ? '' : h.c.red(' failed')}`);
        for (const c of x.codeBlocks || []) console.log(`      ${h.c.dim('code')} ${c.lang} · ${c.lines} line(s)${c.unclosed ? h.c.yellow(' unclosed') : ''}`);
      }
      if (!(d.exchanges || []).length) console.log(h.c.gray('  no history nodes yet — new exchanges write them; --backfill turns the old log into nodes'));
    } },
  // 0.60.286 FA6 — James, 2026-10-29: "create all the capability to finish this or any other project in the repo" (docs/project-spine.spec)
  // 0.60.286 FA9 — James, 2026-10-29: "like type in the cli, determine context needed, build dag. search the project for context, ask user about any gaps, then contract, etc"
  { key: 'repo.do', repo: true, usage: 'repo do <repo> "<what you want>" [--answer id=value …] [--write]', about: 'type what you want: the intent, the context it needs, the DAG in build order, the lines found, then each gap asked here (numbered options, Enter takes the first), then the contract (RAID v2: context → build gates in DAG order → verify); --write saves it at contracts/<id>.contract for contract gates / contract run',
    need: (a) => (a.args.length ? null : '"<what you want>"'),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/intent`, body: { text: a.args.join(' '), answers: _answersOf(a.flags), write: !!a.flags.write }, timeoutMs: 120000 }),
    print: (d, a, h) => {
      for (const s of d.stages || []) console.log(`  ${h.c.mint('▸')} ${h.c.bold(s.id.padEnd(14))} ${s.say}`);
      for (const n of (d.dag && d.dag.nodes) || []) { const f = (d.found || []).find(x => x.path === n.path); console.log(`      ${h.c.dim(n.role.padEnd(8))} ${n.path}${f && f.lines.length ? h.c.dim(`  · ${f.lines.slice(0, 2).map(l => `${l.line}: ${l.text.slice(0, 60)}`).join(' · ')}`) : ''}`); }
      if (d.causal) console.log(h.c.dim(`      preconditions: ${(d.causal.preconditions || []).map(x => `${x.path}${x.holds ? ' (holds)' : ` (missing ${x.missing.join(', ')})`}`).join(', ') || 'none'} · side effects to verify: ${(d.causal.sideEffects || []).join(', ') || 'none'}`));   // 0.60.287 FA11
      for (const g of d.gaps || []) console.log(`  ${g.answer != null ? h.c.green('✓') : g.blocking ? h.c.amber('?') : h.c.dim('·')} ${g.id}: ${g.question}${g.answer != null ? h.c.dim(` → ${g.answer}`) : ''}`);
      if (d.written) console.log(`${h.c.mint('✓')} wrote ${d.written} — next: contract gates ${d.written}`);
      else if (d.contract && !a.flags.write) console.log(h.c.dim('  --write to save the contract'));
    },
    // each gap still open is asked at the terminal; the flow runs again with the answers (and with --write, saves the contract)
    follow: async (d, a, h) => {
      const open = (d.gaps || []).filter(g => g.answer == null && (g.blocking || a.flags.all));
      if (!open.length) return null;
      if (!process.stdin.isTTY) { console.log(h.c.dim(`  answer with: ${open.map(g => `--answer ${g.id}="…"`).join(' ')}`)); return null; }
      const rl = (await import('readline')).createInterface({ input: process.stdin, output: process.stdout });
      const ask = (q) => new Promise(res => rl.question(q, res));
      a._answers = a._answers || _answersOf(a.flags);
      for (const g of open) {
        console.log(`\n${h.c.bold(g.question)}`); (g.options || []).forEach((o, i) => console.log(`  ${i + 1}) ${o}`));
        const r = String(await ask('  > ')).trim();
        a._answers[g.id] = /^\d+$/.test(r) && g.options && g.options[+r - 1] ? g.options[+r - 1] : r || (g.options || [])[0] || '';
      }
      rl.close();
      return { method: 'POST', path: `/api/repos/${a.repo.uuid}/intent`, body: { text: a.args.join(' '), answers: a._answers, write: !!a.flags.write }, timeoutMs: 120000 };
    } },
  { key: 'repo.finish', repo: true, usage: 'repo finish <repo>', about: 'one checklist of what stands between the project and done: the spine (its component registry) written and matching the code, wires that resolve, docs and hard-coded plans converted, files holding several components, phases done — each with the command that moves it',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/finish`, timeoutMs: 120000 }),
    print: (d, a, h) => { console.log(`${h.c.bold(d.name || '')} — ${d.open ? h.c.amber(`${d.open} open`) : h.c.green('nothing open')} · ${(d.stats || {}).components || 0} components · ${(d.stats || {}).wires || 0} wires`);
      for (const i of d.items || []) console.log(`  ${i.done ? h.c.green('✓') : h.c.amber('·')} ${i.id.padEnd(14)} ${i.say}${!i.done && i.cmd ? h.c.dim(`   → ${i.cmd}`) : ''}`); } },
  // 0.60.328 MG15b — COS's supervisor (James: "lets do the orchastration. that needs to be done completely.")
  // 0.60.335 AC5 / AC7 — James: "change the agemnts for the spacial void and spec workshop" · "skip buttons which will autofill"
  { key: 'settings.page-agents', repo: false, usage: 'page-agents [void|workshop] [provider[:model]|learned]', about: 'his agent for the Spatial Void and the Spec Workshop (learned = Copilot\'s router picks)',
    req: (a) => (a.args[1] ? { method: 'POST', path: '/api/settings/page-agents', body: { agents: { [a.args[0]]: a.args[1] }, by: 'person' } } : { method: 'GET', path: '/api/settings/page-agents' }) },
  { key: 'workshop.skip', repo: false, usage: 'workshop skip <workshop-id>', about: 'fill every empty section of a spec workshop with a generic default, marked (default); his text is never touched',
    req: (a) => ({ method: 'POST', path: `/api/workshop/${encodeURIComponent(a.args[0] || '')}/skip`, body: { step: 'workshop.sections', by: 'person' } }) },
  { key: 'cos.ps', repo: false, usage: 'cos ps', about: 'every declared system as COS\'s supervisor sees it: state, pid, restarts, circuit',
    req: () => ({ method: 'GET', path: '/api/cos/systems' }) },
  // 2026-11-29 DO8 — James: "always commands and routes for cross system interaction."
  { key: 'cos.compartment', repo: false, usage: 'cos compartment <name> [--purpose "…"]', about: 'the compartment of that name, made by COS when there is none (COS\'s drawbridge: POST /api/cos/compartments)',
    need: (a) => (a.args[0] ? null : '<name>'),
    req: (a) => ({ method: 'POST', path: '/api/cos/compartments', body: { name: a.args[0], ...(a.flags.purpose ? { purpose: a.flags.purpose } : {}), by: 'person' } }) },
  // 2026-11-30 — James: "have a nice prompt asking if i want to exit cos, or shut it down." Shut down is the command behind the Quit prompt
  { key: 'cos.shutdown', repo: false, usage: 'cos shutdown', about: 'stop every system, then COS itself (under the Windows service: the service stops and is not started again). A person\'s act',
    personOnly: () => 'shutting COS down stops everything: his act, never an agent\'s (an agent proposes)',
    req: () => ({ method: 'POST', path: '/api/cos/shutdown', body: { by: 'person' } }) },
  { key: 'cos.act', repo: false, usage: 'cos <start|stop|restart|touch|reset-circuit|pause|resume> <system> · cos restart cos', about: 'a person\'s act on one system, through COS\'s supervisor (ledgered before it happens); pause and resume suspend its process tree and read it back from the OS (CP5b); `cos restart cos` restarts COS itself to load an update (CE2b: its systems stop and come back)',
    // CE2b (0.60.417) — James, 2026-11-06: "updates need to restart cos." `cos restart cos` is his yes to COS restarting itself (refused while an update writes)
    personOnly: (a) => (a.args[0] === 'restart' && a.args[1] === 'cos' ? 'restarting COS stops every system it runs: his yes, never an agent\'s (an agent proposes)' : null),
    req: (a) => (a.args[0] === 'restart' && a.args[1] === 'cos'
      ? { method: 'POST', path: '/api/cos/update/restart', body: { by: 'person', what: 'cos' } }
      : { method: 'POST', path: `/api/cos/systems/${encodeURIComponent(a.args[1] || '')}/${encodeURIComponent(a.args[0] || 'start')}`, body: { by: 'person' } }) },
  { key: 'cos.boot', repo: false, usage: 'cos boot [all|core]', about: 'boot the declared systems phase by phase (core = the critical set, CS4a)',
    req: (a) => ({ method: 'POST', path: '/api/cos/boot', timeoutMs: 120000, body: { set: a.args[0] || undefined, by: 'person' } }) },
  { key: 'cos.ledger', repo: false, usage: 'cos ledger [system] [--limit n]', about: 'the supervisor\'s ledger: every spawn, crash, restart, refusal and stop, with why',
    req: (a) => ({ method: 'GET', path: `/api/cos/ledger?limit=${Number(a.flags.limit) || 50}${a.args[0] ? `&system=${encodeURIComponent(a.args[0])}` : ''}` }) },
  // 0.60.337 MG18 — what COS's UI shows, as rows (agents get every read a person gets; taking a proposal is a person's act)
  { key: 'cos.propose', repo: false, usage: 'cos propose <restart|start|stop> <system> --why <reason> [--by agent:<name>]  ·  cos propose restart cos --why <reason>', about: 'an agent proposes an act on COS; it is held until the person takes it (cos take <id>) or drops it. `restart cos` proposes restarting COS itself (his 2026-11-12 "Need to be able to propose restarts.")',
    req: (a) => { const g = (a.args || []).map(String), cos = g[0] === 'restart' && g[1] === 'cos'; return { system: 'cos', method: 'POST', path: '/api/cos/proposals', body: { verb: cos ? 'restart-cos' : g[0], target: g[1] || '', why: a.flags.why || '', by: a.flags.by || 'agent:cli' } }; } },
  { key: 'cos.proposals', repo: false, usage: 'cos proposals [--open]', about: 'agents\' held acts on COS: who, what, on which system, why, and whether a person took or dropped it',
    req: (a) => ({ method: 'GET', path: `/api/cos/proposals${a.flags.open ? '?open=1' : ''}` }) },
  { key: 'cos.proposal.act', repo: false, personOnly: () => 'taking or dropping a proposal is the person\'s: Take or Drop on COS\'s Proposals page, or ask them', usage: 'cos <take|drop> <proposal-id>', about: 'take an agent\'s proposal (it runs as your act) or drop it; both ledgered',
    req: (a) => ({ method: 'POST', path: `/api/cos/proposals/${encodeURIComponent(a.args[1] || '')}/${a.args[0] === 'drop' ? 'drop' : 'take'}`, body: { by: 'person' } }) },
  { key: 'cos.logs', repo: false, usage: 'cos logs <system> [--limit n]', about: 'a system\'s own recent output, as COS\'s supervisor kept it (stdout and stderr, with times)',
    req: (a) => ({ method: 'GET', path: `/api/cos/systems/${encodeURIComponent(a.args[0] || '')}/logs?limit=${Number(a.flags.limit) || 100}` }) },
  // 2026-11-24 (PC18; his: "also everything has to use the drawbridge") — an Emerge system reached through its drawbridge: its hooks listed from its
  // component registry, a query sent to one of its in hooks; e.g. cos hooks inference · cos hook inference settings
  { key: 'cos.system.hooks', repo: false, usage: 'cos hooks <system>', about: 'what an Emerge system offers: its record and hooks in Emerge\'s component registry (its drawbridge)',
    req: (a) => ({ method: 'GET', path: `/api/cos/systems/${encodeURIComponent(a.args[0] || '')}/hooks` }) },
  { key: 'cos.system.hook', repo: false, personOnly: (a) => (a.args[1] === 'save' ? 'changing a system\'s settings is the person\'s: its page in COS, or ask them' : null), usage: 'cos hook <system> <in hook> [query JSON]', about: 'send a query to one of an Emerge system\'s in hooks; refused when its registry does not list that hook',
    req: (a) => ({ method: 'POST', path: `/api/cos/systems/${encodeURIComponent(a.args[0] || '')}/hook/${encodeURIComponent(a.args[1] || '')}`, body: (() => { try { return JSON.parse(a.args.slice(2).join(' ') || '{}'); } catch (_) { return {}; } })() }) },
  { key: 'cos.usage', repo: false, usage: 'cos usage', about: 'each supervised system\'s memory and CPU read back from the OS, and the host\'s load and free memory against the halt floor',
    req: () => ({ method: 'GET', path: '/api/cos/usage' }) },
  { key: 'cos.policy', repo: false, usage: 'cos policy', about: 'the supervisor\'s rules (boot set, restart backoff, circuit, memory floors, idle) with their defaults',
    req: () => ({ method: 'GET', path: '/api/cos/policy' }) },
  // 2026-11-01 CP1a — James: "continue moving the rest of the systems into cos." Every compartment's wall, asked of COS's manager (:7799)
  { key: 'cos.walls', repo: false, usage: 'cos walls', about: 'every compartment\'s wall: enforce, audit or bare, how it is put up, and the crossings an audit wall has said since the process started (enforce-ready when none)',
    req: () => ({ system: 'cos', method: 'GET', path: '/api/cos/walls' }),
    print: (d, a, h) => { const c = d.counts || {}; h.header(`walls — ${c.enforce || 0} enforce · ${c.audit || 0} audit · ${c.bare || 0} bare · ${c.enforceReady || 0} ready for enforce`);
      for (const w of d.walls || []) console.log(`  ${w.name.padEnd(22)} ${w.mode.padEnd(8)} ${String(w.via).padEnd(13)} ${w.said}${w.crossings.length ? `\n      ${w.crossings.slice(0, 5).map(x => `${x.file} (from ${x.from})`).join('\n      ')}` : ''}`); } },
  // 2026-11-01 CP6a — James: "then i want resource management for each cos compartment". Caps by layer, read back from the OS; the account
  // 0.60.367 CA3 — James: "Gate behind settings to open. Make a full detailed settings for network." Reading is anyone's; changing it is his.
  // 0.60.445 OC4a — James, 2026-11-08: "Also the automation is to deploy agents to systems." A person's deploy is taken at once; an agent's waits for him.
  { key: 'cos.deployments', repo: false, usage: 'cos deployments [system]', about: 'every deployment to a system: what (task, agent, pipeline), where, its state (taken, running, done, failed, stopped) and its result',
    req: (a) => ({ system: 'cos', method: 'GET', path: `/api/cos/deployments${a.args[0] ? `?system=${encodeURIComponent(a.args[0])}` : ''}` }) },
  { key: 'cos.pipelines', repo: false, usage: 'cos pipelines', about: 'every pipeline COS\'s automation engine holds (id, name, tasks), and Idearium\'s procedures beside them (PC1)',
    req: () => ({ system: 'cos', method: 'GET', path: '/api/cos/automation/pipelines' }) },
  // 0.60.536 PC4 slice 1 — James, 2026-11-14: "this lives in the cos ui when you click edit pipeline … the pipelines are agnostic". What the canvas
  // reads and saves, for every agent and the CLI too: one pipeline and its order; the pipeline saved (the same file the canvas and Clear Glass edit).
  { key: 'cos.pipeline-show', repo: false, usage: 'cos pipeline-show <id>', about: 'one pipeline: its steps, gates, wires (depends_on) and the order its steps run in (layers) — what the canvas draws',
    req: (a) => ({ system: 'cos', method: 'GET', path: `/api/cos/automation/pipelines/${encodeURIComponent(String((a.args || [])[0] || ''))}` }) },
  // 0.60.539 — James, 2026-11-14: "then we can track each file moving through the backend. tagging each step, and gate"
  { key: 'cos.file-trail', repo: false, usage: 'cos file-trail <path>', about: 'a file\'s trail through the pipelines: every step, across runs, that read or wrote it, oldest first, with each step\'s state and its gate\'s outcome',
    req: (a) => ({ system: 'cos', method: 'GET', path: `/api/cos/automation/pipeline-trail?file=${encodeURIComponent(String((a.args || [])[0] || ''))}` }) },
  { key: 'cos.pipeline-save', repo: false, usage: 'cos pipeline-save <id> --json \'{"tasks":[…]}\'', about: 'save a pipeline (its tasks, gates, vars): validated by the engine first; the same file the canvas, Clear Glass and the CLI edit',
    req: (a) => { let j = {}; try { j = JSON.parse(String(a.flags.json || '{}')); } catch (_) {} return { system: 'cos', method: 'PUT', path: `/api/cos/automation/pipelines/${encodeURIComponent(String((a.args || [])[0] || ''))}`, body: { ...j, by: a.by || 'agent' } }; } },
  // PC5 (2026-11-09) — James: "Gates can hold context, test, verify, gates would do a lot. But not the same everytime."
  { key: 'cos.gate-types', repo: false, usage: 'cos gate-types [<id>]', about: 'COS\'s gate types (PC5): each a .gatetype file — what decides (checks), what it asks its owners first, what it holds across runs, what it does on open, closed or gap; decided in Emerge (cos/pipeline/gate.eg)',
    req: (a) => ({ system: 'cos', method: 'GET', path: (a.args || [])[0] ? `/api/cos/gate-types/${encodeURIComponent(String(a.args[0]))}` : '/api/cos/gate-types' }) },
  { key: 'cos.gate-try', repo: false, usage: 'cos gate-try <type> --output "<text>" [--with \'{"contains":"ok"}\']', about: 'try a gate type on an output without running anything (one step at a time): its outcome, why, what it saw and what it would do',
    req: (a) => { let w = {}; try { w = a.flags.with ? JSON.parse(String(a.flags.with)) : {}; } catch (_) {} return { system: 'cos', method: 'POST', path: `/api/cos/gate-types/${encodeURIComponent(String((a.args || [])[0] || ''))}/try`, body: { output: a.flags.output == null ? '' : String(a.flags.output), with: w } }; } },
  // EMB8 (2026-12-01) — James: "that should be a gate condition option. not hardcoded." · "faults and failure modes are first priority data"
  { key: 'cos.gate-decide', repo: false, usage: 'cos gate-decide <type> --output \'<json or text>\' --pipeline <id> --task <step> [--with \'{...}\'] [--run <id>]', about: 'decide a gate for real, for a step outside the engine (the builder): its context kept, its actions done (a closed build gate files its fault with Cortex). EMB8',
    req: (a) => { let w = {}, o = a.flags.output == null ? '' : String(a.flags.output); try { w = a.flags.with ? JSON.parse(String(a.flags.with)) : {}; } catch (_) {} try { o = JSON.parse(o); } catch (_) {}
      return { system: 'cos', method: 'POST', path: '/api/cos/gates/decide', body: { gate: { type: String((a.args || [])[0] || ''), with: w }, output: o, pipeline: a.flags.pipeline || 'outside', task: a.flags.task || 'step', ...(a.flags.run ? { run: String(a.flags.run) } : {}) } }; } },
  { key: 'cos.event', repo: false, usage: 'cos event <name> [--payload \'{"k":"v"}\']', about: 'send an event to COS\'s automation engine: every workflow whose trigger listens for it starts (BrainOS\'s triggers and events, in the engine)',
    req: (a) => { let pl = {}; try { pl = a.flags.payload ? JSON.parse(String(a.flags.payload)) : {}; } catch (_) {} return { system: 'cos', method: 'POST', path: '/api/cos/automation/events', body: { name: String((a.args || [])[0] || ''), payload: pl, by: 'person' } }; },
    personOnly: () => 'an event starts workflows: the person\'s or a system\'s — an agent proposes it' },
  { key: 'cos.frameworks', repo: false, usage: 'cos frameworks', about: 'each .framework and whether it can run as a step (it declares its steps) or only describes (PC2)',
    req: () => ({ system: 'cos', method: 'GET', path: '/api/cos/frameworks' }) },
  { key: 'cos.framework-compile', repo: false, usage: 'cos framework-compile <file.framework>', about: 'compile a .framework into a pipeline in COS\'s engine, so it runs as a step of any other (recursive); one that only describes is refused, named',
    req: (a) => ({ system: 'cos', method: 'POST', path: `/api/cos/frameworks/${encodeURIComponent(String((a.args || [])[0] || ''))}/pipeline`, body: { by: 'person' } }),
    personOnly: () => 'compiling a framework into the engine is the person\'s — an agent proposes it' },
  { key: 'phases.one', repo: false, usage: 'phases one <map path>::<phase id>', about: 'one Nexus phase whole: what it does, its files, what it waits on, its proof (its end state), its block as written',
    req: (a) => ({ system: 'idearium', method: 'GET', path: `/api/phases/one?key=${encodeURIComponent(String((a.args || [])[0] || ''))}` }) },
  { key: 'cos.lab', repo: false, usage: 'cos lab', about: 'the lab view: RAID\'s requests, each build with its pieces and model calls, and the issues graded in the proof of competency',
    req: () => ({ system: 'cos', method: 'GET', path: '/api/cos/lab' }) },
  { key: 'cos.storage', repo: false, usage: 'cos storage', about: 'is Nexus whole: where it lives, each drive, code files missing or changed, data apart, Emerge\'s lock (SC19, Settings › Storage and data)',
    req: () => ({ system: 'cos', method: 'GET', path: '/api/cos/storage' }) },
  { key: 'cos.storage-sizes', repo: false, usage: 'cos storage-sizes [--again]', about: 'what each system\'s data holds, measured by COS and kept on disk (SC19)',
    req: (a) => ({ system: 'cos', method: 'GET', path: `/api/cos/storage/sizes${a.flags.again ? '?again=1' : ''}` }) },
  { key: 'clear-glass.profiles', repo: false, usage: 'clear-glass profiles', about: 'every Clear Glass profile: its id, its one cookie jar and its accounts; the source of truth for cookies and accounts (AC10, his 2026-11-22)',
    req: () => ({ system: 'clear-glass', method: 'GET', path: '/profiles' }) },
  { key: 'clear-glass.profile-logins', repo: false, usage: 'clear-glass profile-logins <profile id>', about: 'every login in a Clear Glass profile: each signed-in site and saved password; no cookie value or password (AC10)',
    req: (a) => ({ system: 'clear-glass', method: 'GET', path: `/profiles/${encodeURIComponent(String((a.args || [])[0] || ''))}/logins` }) },
  { key: 'clear-glass.profile-for', repo: false, usage: 'clear-glass profile-for <account id> [--profile <id>]', about: 'which profile a job for this account runs in (AC10)',
    req: (a) => ({ system: 'clear-glass', method: 'GET', path: `/profiles/resolve?account=${encodeURIComponent(String((a.args || [])[0] || ''))}${a.flags.profile ? `&profile=${encodeURIComponent(a.flags.profile)}` : ''}` }) },
  { key: 'cos.pipeline-sync', repo: false, usage: 'cos pipeline-sync', about: 'import every pipeline from its physical .pipeline node file into COS\'s engine (the Automation tab): COS\'s shipped and written ones, and each system\'s own fetched by its route and kept as a file first',
    req: () => ({ system: 'cos', method: 'POST', path: '/api/cos/pipeline/sync', body: { by: 'person' } }) },
  { key: 'cos.pipeline-from-erv', repo: false, usage: 'cos pipeline-from-erv <file.erv>', about: 'a pipeline drawn on ERAVOS\'s canvas (Step tools and wires, saved as .erv) made into a .pipeline node file and imported into COS\'s engine (the Automation tab); a name used already updates that pipeline',
    req: (a) => ({ system: 'cos', method: 'POST', path: '/api/cos/pipeline/from-erv', body: { text: require('fs').readFileSync(String((a.args || [])[0] || ''), 'utf8'), by: 'person' } }) },
  // PC8 slice d — James, 2026-12-01: "the pipeline needs a ledger for each run, for each pipeline" · "that way copilot can track and query the
  // history of the pipeline. and keep me updated."
  { key: 'cos.pipeline-ledger', repo: false, usage: 'cos pipeline-ledger [<pipeline id>] [--run <run id>] [--q <words>] [--limit <n>]', about: 'a pipeline\'s history, one entry per run, newest first: the work (each step as it ended), the models, what was learned, the constraints, the problems it solved, and its trajectory (the path in order, each branch and its drift from the intent and end state, the BDA\'s regime, what changed since the run before). No id: every pipeline. --q: only entries holding every word. PC8 slice d',
    req: (a) => { const qs = [(a.args || [])[0] ? `pipelineId=${encodeURIComponent(String(a.args[0]))}` : '', a.flags.run ? `run=${encodeURIComponent(a.flags.run)}` : '', a.flags.q ? `q=${encodeURIComponent(a.flags.q)}` : '', a.flags.limit ? `limit=${encodeURIComponent(a.flags.limit)}` : ''].filter(Boolean).join('&');
      return { system: 'cos', method: 'GET', path: `/api/cos/automation/pipeline-ledger${qs ? '?' + qs : ''}` }; } },
  // 2026-12-03 — James: "pipelines by domain, then kinds" · "pipeline can use different frameworks": the choices a pipeline's type is set from
  { key: 'cos.pipeline-types', repo: false, usage: 'cos pipeline-types', about: 'the domains and kinds a pipeline can be given, each read from its own .domain or .kind file (its frameworks: cos frameworks)', req: () => ({ system: 'cos', method: 'GET', path: '/api/cos/automation/pipeline-types' }) },
  { key: 'cos.pipeline-baseline', repo: false, usage: 'cos pipeline-baseline <pipeline id> [--limit <runs>]', about: 'each step of a pipeline measured over its runs: its latest delta, its baseline (mean, and a sigma from three runs), how far the latest is from it (z), its wait after the steps it waits on, and the latest run\'s decisions (RAID choosing the agent). PC8 slice a, his 2026-11-10 "each step measured by a delta"',
    req: (a) => ({ system: 'cos', method: 'GET', path: `/api/cos/pipeline/baseline?pipeline=${encodeURIComponent(String((a.args || [])[0] || ''))}${a.flags.limit ? `&limit=${encodeURIComponent(a.flags.limit)}` : ''}` }) },
  { key: 'cos.desktop', repo: false, usage: 'cos desktop [state|arm <minutes> [--view]|disarm|screen|move <x> <y>|click <x> <y> [--right] [--double]|type <text>|key <keys>|scroll <x> <y> <dy>] [--why <text>] [--by <who>]', about: 'the desktop driven the way ClearDriver drives a page (PC9, his 2026-11-11 "cleardriver injecting coordinates"): off until he arms it for a set time (view-only allows the screen only), disarm is the kill switch, every act logged and streamed (cos.desktop.act); localhost only',
    req: (a) => { const g = (a.args || []).map(String), v = g[0] || 'state', N = (i) => Number(g[i]), base = { by: v === 'arm' ? 'person' : (a.flags.by || 'cli'), why: a.flags.why || '' };
      const body = v === 'arm' ? { ...base, minutes: N(1) || 10, mode: a.flags.view ? 'view' : 'act' } : v === 'move' ? { ...base, x: N(1), y: N(2) } : v === 'click' ? { ...base, x: N(1), y: N(2), button: a.flags.right ? 'right' : 'left', double: !!a.flags.double }
        : v === 'type' ? { ...base, text: g.slice(1).join(' ') } : v === 'key' ? { ...base, keys: g[1] || '' } : v === 'scroll' ? { ...base, x: N(1), y: N(2), dy: N(3) || 120 } : base;
      return v === 'state' ? { system: 'cos', method: 'GET', path: '/api/cos/desktop/state' } : { system: 'cos', method: 'POST', path: `/api/cos/desktop/${v}`, body }; } },
  { key: 'cos.pipeline-sources', repo: false, usage: 'cos pipeline-sources', about: 'which node file each pipeline in COS\'s engine was imported from, and when',
    req: () => ({ system: 'cos', method: 'GET', path: '/api/cos/pipeline/sources' }) },
  { key: 'cos.plan', repo: false, usage: 'cos plan <map path>::<phase id> [--repo <uuid>] [--chunks] [--framework <id>] [--run]', about: 'plan a phase into its own .pipeline, end state first (its proof is the contract\'s outcome): context, dag, build (one step per file with --chunks), evidence, ledger; --run runs it as a request',
    req: (a) => ({ system: 'cos', method: 'POST', path: '/api/cos/pipeline/plan', body: { key: String((a.args || [])[0] || ''), repo: a.flags.repo || '', chunks: !!a.flags.chunks, framework: a.flags.framework || null, run: !!a.flags.run, by: 'person' } }),
    personOnly: (a) => (a.flags.run ? 'running a build is the person\'s or a rule\'s — an agent plans it and proposes the run' : null) },
  { key: 'cos.build-next', repo: false, usage: 'cos build-next [--repo <uuid>] [--chunks] [--framework <id>]', about: 'the next phase Nexus can build (Idearium\'s queue), planned into its own .pipeline end state first, and run: the pipeline building Nexus, one request at a time',
    req: (a) => ({ system: 'cos', method: 'POST', path: '/api/cos/pipeline/build-next', body: { repo: a.flags.repo || '', chunks: !!a.flags.chunks, framework: a.flags.framework || null, by: 'person' } }),
    personOnly: () => 'running a build is the person\'s or a rule\'s — an agent proposes it' },
  { key: 'cos.request', repo: false, usage: 'cos request <pipeline-id> [--vars \'{"k":"v"}\']', about: 'ask for a request through a pipeline: its files first (the request and its contract, the DAG, one node per step, a gate per gated step), then it runs; kept until every step is met (PC5)',
    req: (a) => { let v = {}; try { v = a.flags.vars ? JSON.parse(String(a.flags.vars)) : {}; } catch (_) {} return { system: 'cos', method: 'POST', path: '/api/cos/pipeline/requests', body: { pipeline: String((a.args || [])[0] || ''), vars: v, by: 'person' } }; },
    personOnly: () => 'running a request is the person\'s or a rule\'s — an agent proposes it (cos propose)' },
  { key: 'cos.requests', repo: false, usage: 'cos requests [--done]', about: 'the requests not met yet (their files in active/), or with --done the met ones',
    req: (a) => ({ system: 'cos', method: 'GET', path: `/api/cos/pipeline/requests?state=${a.flags.done ? 'done' : 'active'}` }) },
  { key: 'cos.request-show', repo: false, usage: 'cos request-show <request-id>', about: 'a request\'s files: its contract, its DAG, each step (status, output, verdicts) and its gates',
    req: (a) => ({ system: 'cos', method: 'GET', path: `/api/cos/pipeline/requests/${encodeURIComponent(String((a.args || [])[0] || ''))}` }) },
  { key: 'cos.request-resume', repo: false, usage: 'cos request-resume <request-id>', about: 'resume a request not met, from its step files: what is met is not run again',
    req: (a) => ({ system: 'cos', method: 'POST', path: `/api/cos/pipeline/requests/${encodeURIComponent(String((a.args || [])[0] || ''))}/resume`, body: { by: 'person' } }),
    personOnly: () => 'resuming a request is the person\'s — an agent asks them' },
  // GR0 (2026-11-13) — James: "find them." · "yes. then the highest leverage." Every graph in Nexus, read from the tree, through COS's route
  { key: 'cos.census-graph', repo: false, usage: 'cos census graph', about: 'every graph Nexus keeps (loom registry, phase graphs and DAG, the lattice, the causal graph, …): its store, what its edges rest on, the files that write and read it, its rows on this machine\'s data; graphs the code names that are not declared',
    req: () => ({ system: 'cos', method: 'GET', path: '/api/cos/census/graph' }) },
  { key: 'cos.sovereign', repo: false, usage: 'cos sovereign [--keep]', about: 'the sovereignty scorecard: for each system, whether it has its own server.js, registry, contract, event taxonomy, command nodes and data folder, and whether its data is still at the root; what got worse since the reading kept. --keep keeps this reading (SW0, his 2026-11-13 "We need each system sovereign.")',
    req: (a) => (a.flags.keep ? { system: 'cos', method: 'POST', path: '/api/cos/sovereign', body: { by: 'person' } } : { system: 'cos', method: 'GET', path: '/api/cos/sovereign' }),
    print: (d, a, h) => { for (const r of d.systems || []) console.log(`  ${(r.has === r.of ? h.c.mint : h.c.amber)(`${r.has}/${r.of}`)} ${String(r.system).padEnd(14)} ${h.c.dim(r.missing.length ? 'lacks ' + r.missing.join(', ') : 'whole')}`);
      const t = d.totals || {}; console.log(h.c.dim(`  ${t.whole} of ${t.systems} whole · ${t.has}/${t.of} parts`)); for (const w of d.worse || []) console.log(h.c.amber(`  worse: ${w}`)); } },
  // PC29 (his, 2026-11-25: "Need copilot to orchastrate nexus", Nexus's Copilot): Copilot and every agent read runs as trees and start a run,
  // the start RAID's to approve with its proof (the route asks RAID for any agent or rule); a person's start is free, as before
  { key: 'cos.pipeline-runs', repo: false, usage: 'cos pipeline-runs <pipeline id> [--limit <n>]', about: 'a pipeline\'s latest runs: each run\'s state and its steps\' states',
    req: (a) => ({ system: 'cos', method: 'GET', path: `/api/cos/automation/pipeline-runs?pipelineId=${encodeURIComponent(String((a.args || [])[0] || ''))}&limit=${Number(a.flags.limit) || 5}` }) },
  { key: 'cos.pipeline-run-show', repo: false, usage: 'cos pipeline-run-show <run id>', about: 'one run as its tree: each step, the step it grew from and why, its state, its note or error, and whether a failure was recovered (PC26)',
    req: (a) => ({ system: 'cos', method: 'GET', path: `/api/cos/automation/pipeline-runs/${encodeURIComponent(String((a.args || [])[0] || ''))}` }),
    print: (d) => { const r = d.run || d; const t = r.tasks || {}; console.log(`${r.pipelineName || r.pipelineId} · ${r.status}${r.error ? ' · ' + r.error : ''}`);
      const kids = (p) => Object.keys(t).filter((k) => (t[k].grownFrom || null) === p);
      const walk = (k, d0) => { const x = t[k]; console.log(`${'  '.repeat(d0)}${k} · ${x.status}${x.recovered ? ' (recovered)' : ''}${x.why ? ' · ' + x.why : ''}${x.error ? ' · ' + String(x.error).slice(0, 160) : ''}`); for (const c of kids(k)) walk(c, d0 + 1); };
      for (const k of kids(null)) walk(k, 0); } },
  { key: 'cos.pipeline-start', repo: false, usage: 'cos pipeline-start <pipeline id> --why "<why, what you saw>"', about: 'start a pipeline run as the agent: RAID decides with the why as its proof; refused, nothing runs (a person starts runs in the Automation tab)',
    need: (a) => (!(a.args || [])[0] ? 'the pipeline id' : !a.flags.why ? '--why (RAID\'s proof)' : null),
    req: (a) => ({ system: 'cos', method: 'POST', path: `/api/cos/automation/pipelines/${encodeURIComponent(String(a.args[0]))}/run`, body: { by: 'agent', proof: { kind: 'stated', why: String(a.flags.why), at: Date.now() } } }) },
  { key: 'cos.pipeline-retry', repo: false, usage: 'cos pipeline-retry <engine run id> [--from <step>]', about: 'retry a failed pipeline run from its request\'s files: what was met is not run again; --from runs that step and every step after it again (PC8 slice b, his 2026-11-10 "execute, or manage the pipeline")',
    req: (a) => ({ system: 'cos', method: 'POST', path: `/api/cos/pipeline/runs/${encodeURIComponent(String((a.args || [])[0] || ''))}/retry`, body: { from: a.flags.from || null, by: 'person' } }),
    personOnly: () => 'retrying a run is the person\'s — an agent asks them' },
  { key: 'raid.template', repo: false, usage: 'raid template', about: 'the contract template an input to RAID is filled into: system, agent, hat, capability/command, the data from the compartment (a file, a zip, or context from the DAG), tags, the DAG as its conditions, the outcome as its end state; what fills each (RD9 slice b, his 2026-11-14)',
    req: () => ({ system: 'cortex', method: 'GET', path: '/api/raid/contract-template' }),
    print: (d, a, h) => { for (const f of d.fields || []) console.log(`  ${(f.required ? h.c.bold : h.c.dim)(f.field.padEnd(11))} ${f.filledBy}`); } },
  { key: 'raid.input', repo: false, usage: 'raid input <words…> | raid input --list', about: 'send an input to RAID: kept first as a .input node, then RAID decides where it goes, drafts it into a contract from the template (raid template) and books it; what it cannot fill is a gap put to you (RD9, his 2026-11-12 "inputs into raid, saved as a .input node" and 2026-11-14 "contract as the end state"); --list shows the latest',
    req: (a) => a.flags.list ? { system: 'cortex', method: 'GET', path: '/api/raid/inputs' } : { system: 'cortex', method: 'POST', path: '/api/raid/input', body: { text: (a.args || []).join(' '), from: 'cli', by: a.flags.by || 'person' } } },
  { key: 'cos.procedures', repo: false, usage: 'cos procedures', about: 'Idearium\'s procedures, read through COS (its route), each a step a pipeline can hold (PC1, PC2)',
    req: () => ({ system: 'cos', method: 'GET', path: '/api/cos/procedures' }) },
  { key: 'cos.boxes', repo: false, usage: 'cos boxes <pipeline-id> | cos boxes --procedure <id>', about: 'a pipeline or a procedure as boxes and wires (Emerge\'s box shape, PC1): each box\'s kind, ref, hooks and gate, the wires from its DAG, and every fault named',
    req: (a) => ({ system: 'cos', method: 'GET', path: a.flags.procedure ? `/api/cos/boxes?procedure=${encodeURIComponent(String(a.flags.procedure))}` : `/api/cos/boxes?pipeline=${encodeURIComponent(String((a.args || [])[0] || ''))}` }) },
  { key: 'cos.erv', repo: false, usage: 'cos erv <pipeline-id> | cos erv --procedure <id>', about: 'a pipeline or a procedure as an ERAVOS project (.erv): one Box tool per step and the wires between them, which ERAVOS opens with its own Open (James, 2026-11-08: "eravos is the build surface for nexus")',
    req: (a) => ({ system: 'cos', method: 'GET', path: a.flags.procedure ? `/api/cos/boxes?as=erv&procedure=${encodeURIComponent(String(a.flags.procedure))}` : `/api/cos/boxes?as=erv&pipeline=${encodeURIComponent(String((a.args || [])[0] || ''))}` }) },
  { key: 'cos.hub', repo: false, usage: 'cos hub', about: 'COS as the hub of all automation (OC8a): each slot (automation, pipelines, tasks, queues, raid, contracts, dag, and the ones still waiting) with its owner and its state, read live: wired, waiting (the phase that wires it), down or refused',
    req: () => ({ system: 'cos', method: 'GET', path: '/api/cos/hub' }) },
  { key: 'cos.deploy', repo: false, usage: 'cos deploy <system> <METHOD> <path> | cos deploy <system> agent|pipeline <ref>', about: 'deploy to a system through a COS proposal: a route call it runs there (e.g. cos deploy idearium GET /health), or an agent hat or pipeline (their runners: OC4b)',
    req: (a) => { const [system, k, ...rest] = a.args; const what = /^(agent|pipeline)$/.test(k || '') ? { kind: k, ref: rest.join(' ') } : { kind: 'task', task: { do: { kind: 'command', ref: `${String(k || '').toUpperCase()} ${rest[0] || ''}` } } };
      return { system: 'cos', method: 'POST', path: '/api/cos/deploy', body: { what, system, by: 'person', why: a.flags.why || 'deployed from the command line' } }; } },
  { key: 'cos.network', repo: false, usage: 'cos network', about: 'COS\'s network settings (outbound tunnel and rendezvous, inbound port mapping, DDNS, SSH, TLS, compartment switches) and whether each reach engine\'s gate is open; tokens shown only as set or not',
    req: () => ({ system: 'cos', method: 'GET', path: '/api/cos/network' }) },
  { key: 'cos.network.set', repo: false, usage: 'cos network set <path> <value>', personOnly: () => 'opening the network is the person\'s: the Network page in COS, or ask them', about: 'change one network setting, e.g. cos network set inbound.ddns.enabled true',
    req: (a) => { const p = String(a.args[0] || ''), raw = a.args.slice(1).join(' '); let v = raw; try { v = JSON.parse(raw); } catch (_) {} const patch = {}; const ks = p.split('.'); let x = patch; ks.slice(0, -1).forEach(k => { x = x[k] = {}; }); x[ks[ks.length - 1]] = v;
      return { system: 'cos', method: 'PATCH', path: '/api/cos/network', body: { patch, by: 'person' } }; } },
  { key: 'cos.resources', repo: false, usage: 'cos resources', about: 'each compartment\'s caps (heap, resident limit, priority) as applied by the OS, its resident memory and CPU now, peak and average',
    req: () => ({ system: 'cos', method: 'GET', path: '/api/cos/resources?fresh=1', timeoutMs: 20000 }),
    print: (d, a, h) => { const r = d.resources || {}; h.header(`resources — host ${r.host ? `${r.host.freeMemPct}% free of ${r.host.totalMB} MB` : '?'} · reader ${r.reader || 'none'}${r.incident ? ' · under the halt floor: a proposal is held' : ''}`);
      for (const s of r.systems || []) console.log(`  ${s.name.padEnd(22)} ${String(s.now && s.now.rssMB != null ? s.now.rssMB + ' MB' : '—').padStart(8)} ${String(s.now && s.now.cpuPct != null ? s.now.cpuPct + '%' : '—').padStart(7)}  heap ${s.caps.heapMB} (${s.caps.applied.heap.state}) · ${s.caps.priority} (${s.caps.applied.priority.state})${s.caps.rssLimitMB ? ` · limit ${s.caps.rssLimitMB} MB ${s.caps.onOver}` : ''}`); } },
  // 0.60.413 CP6f — balance the machine (his reading, 2026-11-05: "Balance the machine"): read it, or turn it on or off (the person's)
  { key: 'cos.balance', repo: false, personOnly: (a) => (['on', 'off'].includes(a.args[0]) ? 'turning balancing on or off is the person\'s: the Resources page, or cos balance on|off from your own command line' : null),
    usage: 'cos balance [on|off]', about: 'COS balancing the machine: on or off, its floors, and which systems it has lowered (normal → below-normal, RAID-approved) and why',
    req: (a) => (['on', 'off'].includes(a.args[0]) ? { system: 'cos', method: 'PATCH', path: '/api/cos/policy', body: { patch: { balance: a.args[0] === 'on' }, by: 'person' } } : { system: 'cos', method: 'GET', path: '/api/cos/resources' }),
    print: (d, a, h) => { if (d.policy) { console.log(`balancing ${d.policy.balance === false ? 'off' : 'on'}`); return; } const b = (d.resources || {}).balance; if (!b) { console.log('balancing: not read yet'); return; }
      h.header(`balancing ${b.on ? 'on' : 'off'} — under ${Math.round(b.balanceMemPct * 100)}% free memory or over ${Math.round(b.balanceCpuPct * 100)}% of the cores`);
      if (!b.active.length) console.log('  nothing lowered now'); for (const x of b.active) console.log(`  ${x.name.padEnd(22)} ${x.from} → ${x.to}  (${x.kind}) ${x.why}`); } },
  { key: 'cos.caps', repo: false, usage: 'cos caps <system> [heapMB=<n>] [rssLimitMB=<n>|none] [onOver=warn|restart] [priority=low|below-normal|normal|above-normal|high]', about: 'a compartment\'s caps: read, or set by you (each value with its layer; applied and read back)',
    req: (a) => { const kv = a.args.slice(1).filter(x => x.includes('=')); if (!kv.length) return { system: 'cos', method: 'GET', path: `/api/cos/systems/${encodeURIComponent(a.args[0] || '')}/caps` };
      const patch = Object.fromEntries(kv.map(x => { const [k, v] = x.split('='); return [k, v === 'none' ? null : /MB$/.test(k) ? Number(v) : v]; }));
      return { system: 'cos', method: 'PATCH', path: `/api/cos/systems/${encodeURIComponent(a.args[0] || '')}/caps`, body: { patch, by: 'person' } }; },
    print: (d) => { const c = d.caps; console.log(`${c.name}: ${['heapMB', 'rssLimitMB', 'onOver', 'priority'].map(k => `${k} ${c[k]} (${c.layers[k]})`).join(' · ')}`); for (const [k, v] of Object.entries(c.applied)) console.log(`  ${k.padEnd(9)} ${v.state}${v.readBack != null ? ` → ${v.readBack}` : ''}${v.why ? ` — ${v.why}` : ''}`); } },
  // SC3 0.60.380 — James, 2026-11-02: "Need the system cli." · "Need configuration for each system". COS's own table runs in its manager
  // (POST /api/cos/cli); these rows give agents and the terminal the same, through COS's routes.
  { key: 'cos.config', repo: false, personOnly: (a) => (a.args.slice(1).some(x => x.includes('=')) ? 'a system\'s configuration is set by a person; an agent reads it' : null), usage: 'cos config <system> [key=value …]  (memory.limit=25% · memory.heap=2GB · cpu.limit=2cores · network.port=3760 · env.FOO=bar · start.autostart=false …)', about: 'a system\'s configuration in COS: every setting with where it came from and when and how it applies; set yours (percent or sizes)',
    req: (a) => { const kv = a.args.slice(1).filter(x => x.includes('=')); if (!kv.length) return { system: 'cos', method: 'GET', path: `/api/cos/systems/${encodeURIComponent(a.args[0] || '')}/config` };
      const patch = Object.fromEntries(kv.map(x => { const i = x.indexOf('='); const v = x.slice(i + 1); return [x.slice(0, i), v === 'none' ? null : v]; }));
      return { system: 'cos', method: 'PATCH', path: `/api/cos/systems/${encodeURIComponent(a.args[0] || '')}/config`, body: { patch, by: 'person' } }; },
    print: (d, a, h) => { h.header(`${d.name} — host ${Math.round(d.host.totalMB / 1024)} GB, ${d.host.cores} cores`); for (const [k, s] of Object.entries(d.settings)) console.log(`  ${k.padEnd(18)} ${String(s.value == null ? '—' : typeof s.value === 'object' ? JSON.stringify(s.value) : s.value).padEnd(16)} ${s.from.padEnd(10)} ${s.how.state || ''}${s.how.when ? ` · ${s.how.when}` : ''}`); for (const [k, x] of Object.entries(d.env || {})) console.log(`  env.${k.padEnd(14)} ${String(x.value).padEnd(16)} ${x.from}`); } },
  { key: 'cos.disk', repo: false, personOnly: (a) => (a.args[1] === 'make' ? 'a disk is made by a person; an agent reads them' : null), usage: 'cos disk <system> [make [--state]]', about: 'a system\'s disks in COS: its spec as metadata, its files in one compressed file; make one (with its data: --state)',
    req: (a) => (a.args[1] === 'make' ? { system: 'cos', method: 'POST', path: `/api/cos/systems/${encodeURIComponent(a.args[0] || '')}/disk`, body: { withState: !!a.flags.state, by: 'person' }, timeoutMs: 300000 } : { system: 'cos', method: 'GET', path: `/api/cos/systems/${encodeURIComponent(a.args[0] || '')}/disk` }),
    print: (d) => { if (d.file) { console.log(`${d.file}: ${d.files} files, ${Math.round(d.bytes / 1024)} KB · its spec names ${d.metadata.coverage.pct}% of its code`); return; } console.log(`${d.system}: metadata ${d.metadata.declaredBy || 'none'} · its spec names ${d.coverage.pct}% of its code`); for (const x of d.disks) console.log(`  ${x.file}  ${Math.round(x.bytes / 1024)} KB  ${x.files} files`); } },
  { key: 'cos.notices', repo: false, usage: 'cos notices [all]', about: 'COS\'s bell: updates, system status and notices kept until read',
    req: (a) => ({ system: 'cos', method: 'GET', path: `/api/cos/notices${a.args[0] === 'all' ? '' : '?unread=1'}` }),
    print: (d, a, h) => { h.header(`${d.counts.unread} unread (${d.counts.update} updates, ${d.counts.system} systems, ${d.counts.notice} notices)`); for (const n of d.notices) console.log(`  ${n.read ? ' ' : '•'} ${n.level.padEnd(5)} ${n.kind.padEnd(7)} ${n.title}${n.body ? ` — ${n.body.slice(0, 100)}` : ''}`); } },
  // AE7 (2026-11-08) — James: "Then an api that eravos can use for the step. So needs full cli commands, events, nodes." Reading is any agent's;
  // running a workflow, one step or an import acts, so it is the person's (an agent proposes), as cos cli is.
  // 2026-11-08 — James: "No. Import eravos into idearium." Idearium clones a repository as a project by its route (POST /api/git/clone); no row
  // reached it, so neither he nor an agent could do it in one line. A clone makes a project, so it is the person's (an agent proposes).
  // 2026-11-08 — James: "Stop. Pull it from github. Then we can manage the repo in idearium and GitHub." Idearium's per-project git routes were
  // there (status, pull, commit, push); no row reached them. Reading is anyone's; pull, commit and push change the project or GitHub: the person's.
  { key: 'repo.git', repo: true, usage: 'repo git <repo>', about: 'the project\'s git state: branch, remote, ahead and behind, changed files',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/git` }) },
  { key: 'repo.pull', repo: true, personOnly: () => 'pulling changes the project: the person\'s, or an agent proposes', usage: 'repo pull <repo>',
    about: 'pull the project from its remote (GitHub)', req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/git/pull`, body: {} }) },
  { key: 'repo.commit', repo: true, personOnly: () => 'a commit is the person\'s, or an agent proposes', usage: 'repo commit <repo> <message …>',
    about: 'commit the project\'s changes in Idearium', req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/git/commit`, body: { message: a.args.join(' ') } }) },
  { key: 'repo.push', repo: true, personOnly: () => 'pushing reaches GitHub: the person\'s, or an agent proposes', usage: 'repo push <repo>',
    about: 'push the project to its remote (GitHub)', req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/git/push`, body: {} }) },
  { key: 'git.clone', repo: false, personOnly: () => 'cloning makes a project in Idearium: the person\'s, or an agent proposes', usage: 'git clone <url> [--name <name>]',
    about: 'import a repository into Idearium as a project (its own compartment), e.g. git clone https://github.com/HorrisEllis/Eravos-Canvas',
    req: (a) => ({ system: 'idearium', method: 'POST', path: '/api/git/clone', body: { url: a.args[0], ...(a.flags.name ? { name: String(a.flags.name) } : {}) } }) },
  { key: 'idearium.pipelines', repo: false, usage: 'idearium-pipelines [id]', about: 'Idearium\'s own .pipeline files (idearium/pipelines): the list, or one with its text; COS imports them with cos automation import-from idearium <id>',
    req: (a) => ({ method: 'GET', path: a.args[0] ? `/api/pipelines/${encodeURIComponent(a.args[0])}` : '/api/pipelines' }) },
  { key: 'cos.automation', repo: false, personOnly: (a) => (['run', 'step', 'import', 'pipeline-run', 'stop', 'pause', 'continue', 'import-from'].includes(a.args[0]) ? 'running the automation engine acts: the person\'s, or an agent proposes (POST /api/cos/proposals)' : null),
    usage: 'cos automation workflows | run <id> | step <type> [key=value …] | active | log [n] | catalogue | nodes | export <id> | import <file> | pipelines | pipeline <id> | pipeline-run <id> | runs [pipeline-id] | stop <run-id> | pause <run-id> | continue <run-id> | pipeline-export <id> [file] | systems-pipelines <system> | import-from <system> <id>',
    about: 'the automation engine COS runs: workflows, a run, one step on its own (what an ERAVOS box calls), live runs, the log, the step kinds, nodes; pipelines (list, one with its last run, run, runs, stop, export the real .pipeline, import one)',
    req: (a) => ({ system: 'cos', method: 'POST', path: '/api/cos/cli', body: { line: ['automation', ...a.args].join(' '), by: 'person' } }) },
  { key: 'cos.cli', repo: false, personOnly: () => 'COS\'s command line acts as you; an agent proposes (POST /api/cos/proposals) or reads (cos config, cos notices)', usage: 'cos cli <line>  (e.g. cos cli add my-service my-service port=3790)', about: 'run a line of COS\'s own command line in its manager (help lists its table)',
    req: (a) => ({ system: 'cos', method: 'POST', path: '/api/cos/cli', body: { line: a.args.join(' '), by: 'person' } }),
    print: (d) => { for (const l of d.lines || []) console.log(l); } },
  // 2026-11-01 UP12 — James: "Open the PR" · "okay but for all agents, as a agent tool". Run here (local): push, then gh or the compare URL
  { key: 'pr.open', repo: false, usage: 'pr open [dir] [--base main] [--title "…"] [--body "…"]', about: 'push the current branch and open its pull request (gh when installed and signed in; else GitHub\'s compare link, prefilled, to click)',
    local: async (a) => require('../../../../lib/git-pr.js').open({ dir: a.args[0] || process.cwd(), base: a.flags.base || 'main', title: a.flags.title || null, body: a.flags.body || '' }),
    print: (d) => console.log(d.ok ? `${d.branch} → ${d.base} (${d.repo}) · ${d.pushed ? 'pushed · ' : ''}${d.said}\n  ${d.url}` : `refused: ${d.error}`) },
  // 2026-11-01 CI8 — James: "72% so make sure it is tv ui and i can access it,". The TENSION channel's read, for agents and the CLI.
  { key: 'tension', repo: false, usage: 'tension [friction]', about: 'every system\'s tension and regime, computed by Intelligence (intelligence/friction.js) from Diagnostic\'s friction and Cortex\'s open gaps; each source said',
    req: (a) => ({ system: 'orchestrator', method: 'GET', path: `/api/tension-field/${a.args[0] === 'friction' ? 'friction' : 'tension'}` }) },
  // 2026-11-01 TV3 — James: "the tv ui needs the emergence channel". The same three reads the channel makes, for agents and the CLI.
  { key: 'emergence.patterns', repo: false, usage: 'emergence patterns', about: 'what Intelligence has crystallised: co-occurrence, failure precursors, bottlenecks, cross-system causes — each with its count and confidence',
    req: () => ({ system: 'orchestrator', method: 'GET', path: '/api/emergence/patterns' }) },
  { key: 'emergence.liminal', repo: false, usage: 'emergence liminal [--focal L1/L2]', about: 'the liminal spaces, where a pattern forms before it crystallises: each one\'s active, resolved and crystallised items and its velocity',
    req: (a) => ({ system: 'orchestrator', method: 'GET', path: `/api/emergence/liminal${a.flags.focal ? `?focalPoint=${encodeURIComponent(a.flags.focal)}` : ''}` }) },
  { key: 'emergence.sessions', repo: false, usage: 'emergence sessions [--limit n]', about: 'his emergence runs (axioms, end state; "if it can\'t innovate the problem, innovate the method"): attempts, method pivots, outcome',
    req: (a) => ({ system: 'orchestrator', method: 'GET', path: `/api/emergence/sessions${a.flags.limit ? `?limit=${Number(a.flags.limit)}` : ''}` }) },
  // 0.60.339 EAS3 — Emerge (github.com/HorrisEllis/emerge, in Nexus at emerge/), through its own door
  { key: 'emerge.status', repo: false, usage: 'emerge status', about: 'Emerge\'s own status, from its door (:4900): its nodes, commands, routes and modules',
    req: () => ({ method: 'GET', path: '/api/emerge-system/status' }) },
  { key: 'emerge.modules', repo: false, usage: 'emerge modules', about: 'the modules Emerge holds (a system of systems, nested)',
    req: () => ({ method: 'GET', path: '/api/emerge-system/modules' }) },
  { key: 'emerge.module.new', repo: false, usage: 'emerge module <name> [--parent p]', about: 'lay out a new Emerge module (its folder and its nodes)',
    req: (a) => ({ method: 'POST', path: '/api/emerge-system/modules', body: { name: a.args[1] || a.args[0], parent: a.flags.parent || undefined } }) },
  { key: 'emerge.lang', repo: false, usage: 'emerge <check|run|build|test|synth> <file.eg> [args…] · emerge say "<your words>"',
    about: 'the Emerge language through its door: check (errors, nothing runs), run, build (to CommonJS), test (each test block in its own fork), synth (blocks to code, no model), say (your words, each understood word with your quote)',
    req: (a) => { const op = a.args[0]; if (op === 'say') return { method: 'POST', path: '/api/emerge-system/lang/say', body: { sentence: a.args.slice(1).join(' ') } };
      let source = ''; try { source = require('fs').readFileSync(require('path').resolve(a.args[1] || ''), 'utf8'); } catch (e) { source = a.flags.source || ''; }
      return { method: 'POST', path: `/api/emerge-system/lang/${encodeURIComponent(op || 'check')}`, timeoutMs: 60000, body: { source, args: a.args.slice(2) } }; } },
  // 0.60.406 (0.60.389 before the merge renumbering) EAS4 L1 — the spec compiler, Emerge's, through its door: a spec's text in, the T0/T1 package's files back (nothing written)
  { key: 'emerge.compile', repo: false, usage: 'emerge compile <file.spec> [--tier 0|1]', about: 'compile a module spec (meta/modules/schemas) to its T0/T1 TypeScript package through Emerge\'s door, no model; the files come back as text, nothing is written',
    req: (a) => { const f = a.args[1] || a.args[0] || ''; let spec = ''; try { spec = require('fs').readFileSync(require('path').resolve(f), 'utf8'); } catch (e) { spec = a.flags.spec || ''; }
      return { method: 'POST', path: '/api/emerge-system/compile', timeoutMs: 120000, body: { spec, name: require('path').basename(f || 'spec.spec'), tier: a.flags.tier === '0' ? 0 : 1 } }; } },
  { key: 'repo.spine', repo: true, usage: 'repo spine <repo> [--write] [--unknown] [--limit n]', about: 'the project\'s component registry as its spine: every component and every wire with its evidence (discovered by which adapter, declared, or unknown), and the drift against nexus.spine.json; --write writes it',
    req: (a) => (a.flags.write ? { method: 'POST', path: `/api/repos/${a.repo.uuid}/spine`, body: {}, timeoutMs: 120000 } : { method: 'GET', path: `/api/repos/${a.repo.uuid}/spine${a.flags.limit ? `?limit=${parseInt(a.flags.limit, 10)}` : ''}`, timeoutMs: 120000 }),
    print: (d, a, h) => {
      const st = d.stats || {}; console.log(`${a.flags.write ? `${h.c.mint('✓')} wrote ${d.file} — ` : ''}${st.components} components · ${st.wires} wires · ${d.unknown || 0} unknown · ${Object.entries(st.byAdapter || {}).map(([k, v]) => `${k} ${v}`).join(', ')}`);
      if (a.flags.write) return;
      if (d.drift) console.log(d.drift.ok ? h.c.green('  the spine matches the code') : h.c.amber(`  drift: ${d.drift.added.length} added, ${d.drift.gone.length} gone, ${d.drift.wiresAdded.length} wires new, ${d.drift.wiresGone.length} gone`));
      else console.log(h.c.gray(`  not written yet — repo spine ${a.args[0] || '<repo>'} --write`));
      for (const w of (d.wires || []).filter(x => (a.flags.unknown ? x.evidence === 'unknown' : true)).slice(0, a.flags.unknown ? 200 : 40)) console.log(`  ${w.fromPath}:${w.line || ''} ${h.c.dim('→')} ${w.toPath || h.c.red(w.spec)}  ${h.c.dim(w.evidence)}`);
    } },
  { key: 'repo.refactor', repo: true, usage: 'repo refactor <repo> move <component|path> <to> | rename <component|path> <name> [--apply]', about: 'refactor through the registry: who reaches the component is read from the spine\'s wires, each require/link rewritten on its line; verified by a rescan (no wire lost); --apply writes it (a repo version per file)',
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/refactor`, body: { op: a.args[0] || 'move', id: a.args[1], to: a.args[0] === 'rename' ? undefined : a.args[2], name: a.args[0] === 'rename' ? a.args[2] : undefined, apply: !!a.flags.apply }, timeoutMs: 120000 }),
    print: (d, a, h) => { const p = d.plan || {}; console.log(`${d.applied ? h.c.mint('✓ applied') : h.c.amber('plan')} ${p.op} ${p.from} → ${p.to}`); for (const w of p.writes || []) console.log(`  ${w.created ? h.c.green('+') : h.c.dim('~')} ${w.path}`); for (const s of p.said || []) console.log(h.c.gray(`  ${s}`)); if (!d.applied) console.log(h.c.dim('  --apply to write it')); } },
  { key: 'repo.split', repo: true, usage: 'repo split <repo> <file> [--by section|declaration] [--test "cmd"] [--apply] | repo split <repo> --candidates', about: 'one component, one file: a file holding several components broken into one file each under <name>/, the old path kept as the door (same exports, checked by loading both apart; --test runs the project\'s own test before and after); --apply writes it and wires the pieces into the spine',
    req: (a) => (a.flags.candidates || !a.args[0] ? { method: 'GET', path: `/api/repos/${a.repo.uuid}/split-candidates` }
      : { method: 'POST', path: `/api/repos/${a.repo.uuid}/split`, body: { path: a.args[0], by: a.flags.by || 'auto', apply: !!a.flags.apply, testCmd: a.flags.test || null }, timeoutMs: 600000 }),
    print: (d, a, h) => {
      if (d.candidates) { for (const c of d.candidates) console.log(`  ${String(c.lines).padStart(5)} lines  ${c.units} units  ${c.sections.length} sections  ${c.path}`); if (!d.candidates.length) console.log(h.c.gray('  every file holds one component')); return; }
      const p = d.plan || {}; console.log(`${d.applied ? h.c.mint('✓ split') : h.c.amber('plan')} ${p.file} → ${(p.pieces || []).length} files by ${p.by}${d.verify ? (d.verify.ok ? h.c.green(' · same exports') : h.c.red(' · NOT the same')) : ''}`);
      for (const x of p.pieces || []) console.log(`  ${h.c.green('+')} ${x.path}  ${h.c.dim(x.names.join(', '))}`);
      for (const k of (p.kept || []).slice(0, 12)) console.log(h.c.gray(`  kept in the door: line ${k.line} ${k.names.join(', ')} — ${k.why}`));
      if (!d.applied) console.log(h.c.dim('  --apply to write it'));
    } },
  { key: 'repo.convert', repo: true, usage: 'repo convert <repo> [--apply] [--replace]', about: 'convert the project\'s markdown into specs (sections kept, a module for each file it names, exports read) and the build plans hard-coded inside its specs into phasemaps (DAG-checked); the sources stay; --apply writes them',
    req: (a) => (a.flags.apply || a.flags.preview ? { method: 'POST', path: `/api/repos/${a.repo.uuid}/convert`, body: { apply: !!a.flags.apply, replace: !!a.flags.replace }, timeoutMs: 120000 } : { method: 'GET', path: `/api/repos/${a.repo.uuid}/convert` }),
    print: (d, a, h) => {
      if (d.writes) { for (const w of d.writes) console.log(`  ${d.applied ? h.c.green('✓') : h.c.amber('·')} ${w.path} ${h.c.dim(`from ${w.from}${w.kind === 'phasemap' ? ` · ${w.phases} phases, next ${(w.next || []).slice(0, 3).join(', ')}` : ` · ${w.modules} modules`}`)}`); for (const s of d.said || []) console.log(h.c.gray(`  ${s}`)); return; }
      for (const m of d.mds || []) console.log(`  ${m.exists ? h.c.green('✓') : h.c.amber('·')} ${m.path} → ${m.target}`);
      for (const x of d.specPlans || []) console.log(`  ${x.exists ? h.c.green('✓') : h.c.amber('·')} ${x.path} (${x.modules} modules with a build plan) → ${x.target}`);
      console.log(h.c.dim(`  ${(d.todo || {}).mds || 0} md(s) and ${(d.todo || {}).specPlans || 0} plan(s) to convert — --apply`));
    } },
  { key: 'repo.notes', repo: true, usage: 'repo notes <repo> [--q words] [--kind idea|decision|todo|question|quote|note]', about: 'the repo\'s notes, pinned first then newest',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/notes${a.flags.q || a.flags.kind ? `?${[a.flags.q ? `q=${encodeURIComponent(a.flags.q)}` : '', a.flags.kind ? `kind=${encodeURIComponent(a.flags.kind)}` : ''].filter(Boolean).join('&')}` : ''}` }),
    print: (d, a, h) => { for (const n of d.notes || []) console.log(`  ${n.pinned ? h.c.amber('★') : ' '} ${h.c.dim(n.kind.padEnd(8))} ${n.status === 'done' ? h.c.dim(n.title) : n.title}  ${h.c.dim(n.id)}`); if (!(d.notes || []).length) console.log(h.c.gray('  no notes')); } },
  { key: 'repo.note', repo: true, usage: 'repo note <repo> <text> [--kind idea|decision|todo|question|quote|note] [--tags a,b]', about: 'add a note to the repo (who wrote it is recorded)',
    need: (a) => (a.args.length ? null : '<text>'),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/notes`, body: { body: a.args.join(' '), ...(a.flags.kind ? { kind: a.flags.kind } : {}), ...(a.flags.tags ? { tags: a.flags.tags } : {}), ...(a.flags.source ? { source: a.flags.source } : {}) } }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} ${d.note.kind}: ${d.note.title}  ${h.c.dim(d.note.id)}`) },
  // JA6 0.60.856 — James, 2026-12-07: "linkedin. indeed. upwork." · "my mentor said to find what people are selling and learn it". The boards
  // he bookmarked, and what sells across every listing captured (lib/opportunity/finding.eg), through Copilot's /api/opportunity routes.
  { key: 'opp.boards', repo: false, usage: 'opp boards [--tag jobs]', about: 'the job boards you bookmarked in Clear Glass (tagged "jobs"), the list Copilot searches',
    req: (a) => ({ system: 'copilot', method: 'GET', path: `/api/opportunity/boards${a.flags.tag ? `?tag=${encodeURIComponent(a.flags.tag)}` : ''}` }),
    print: (d, a, h) => { if (d.ok === false) { console.log(h.c.red(d.why || d.error)); return; } for (const b of d.boards || []) console.log(`  ${b.host}  ${h.c.dim(b.url)}`); } },
  { key: 'opp.sells', repo: false, usage: 'opp sells [--least 2] [--kind gig|job|brief|lead]', about: 'what sells: each service across the listings captured, how many, and its prices',
    req: (a) => ({ system: 'copilot', method: 'GET', path: `/api/opportunity/sells?${[a.flags.least ? `least=${encodeURIComponent(a.flags.least)}` : '', a.flags.kind ? `kind=${encodeURIComponent(a.flags.kind)}` : ''].filter(Boolean).join('&')}` }),
    print: (d, a, h) => { if (d.ok === false) { console.log(h.c.red(d.why || d.error)); return; } console.log(h.c.dim(`${d.listings} listing(s)`));
      for (const s of d.services || []) console.log(`  ${String(s.n).padStart(3)}  ${s.service}  ${h.c.dim((s.prices || []).map(p => `${p.currency} ${p.lowest}–${p.highest} (middle ${p.middle}) /${p.period}`).join('; ') || 'no prices')}`); } },
  // 0.60.281 AP3 — James, 2026-10-29: "also capturing the contact info for job applications." The opportunity system's contacts
  // (lib/opportunity/contacts.js), through Copilot's /api/opportunity/contacts — captured from each job's page, or added by hand.
  { key: 'opp.contacts', repo: false, usage: 'opp contacts [--opp <id>] [--q words] [--archived]', about: 'the contacts behind your job applications: who, role, email, phone, the job, its status',
    req: (a) => ({ system: 'copilot', method: 'GET', path: `/api/opportunity/contacts?${[a.flags.opp ? `opp=${encodeURIComponent(a.flags.opp)}` : '', a.flags.q ? `q=${encodeURIComponent(a.flags.q)}` : '', a.flags.archived ? 'archived=1' : ''].filter(Boolean).join('&')}` }),
    print: (d, a, h) => { for (const c of d.contacts || []) console.log(`  ${[c.name, c.role, c.company].filter(Boolean).join(' · ') || h.c.dim('(no name)')}  ${[c.email, c.phone, c.site].filter(Boolean).join('  ')}\n    ${h.c.dim(`${c.oppTitle || 'no job'} · ${c.status || '—'} · ${c.source}${c.archived ? ' · archived' : ''} · ${c.id.slice(0, 8)}`)}`); if (!(d.contacts || []).length) console.log(h.c.gray('  no contacts yet — they are captured when a job page is read (opp capture), or added with opp contact')); } },
  { key: 'opp.contact', repo: false, usage: 'opp contact <add|edit <id>|archive <id>|restore <id>> [--name n] [--email e] [--phone p] [--company c] [--role r] [--site s] [--status s] [--opp <id>] [--notes t]', about: 'add a contact by hand, edit one, archive it (never deleted)',
    need: (a) => (['add', 'edit', 'archive', 'restore'].includes(a.args[0]) && (a.args[0] === 'add' || a.args[1]) ? null : 'add | edit <id> | archive <id> | restore <id>'),
    req: (a) => { const f = a.flags, body = {}; for (const k of ['name', 'email', 'phone', 'company', 'role', 'site', 'linkedin', 'status', 'notes']) if (f[k] != null) body[k] = String(f[k]); if (f.opp) body.oppId = String(f.opp);
      const [verb, id] = a.args;
      if (verb === 'add') return { system: 'copilot', method: 'POST', path: '/api/opportunity/contacts', body };
      if (verb === 'edit') return { system: 'copilot', method: 'PUT', path: `/api/opportunity/contacts/${encodeURIComponent(id)}`, body };
      return { system: 'copilot', method: 'POST', path: `/api/opportunity/contacts/${encodeURIComponent(id)}/archive`, body: { archived: verb === 'archive' } }; },
    print: (d, a, h) => { if (d.ok === false) { console.log(h.c.red(d.error)); return; } const c = d.contact || {}; console.log(`${h.c.mint('✓')} ${a.args[0]} — ${[c.name, c.email, c.phone].filter(Boolean).join(' · ')}  ${h.c.dim(c.id || '')}${d.deduped ? h.c.dim(' (already held)') : ''}`); } },
  { key: 'notes', repo: false, usage: 'notes [--q words] [--kind k] [--loose]', about: 'every note, on every repo (--loose: only those on no repo)',
    req: (a) => ({ method: 'GET', path: `/api/notes?scope=${a.flags.loose ? 'loose' : 'all'}${a.flags.q ? `&q=${encodeURIComponent(a.flags.q)}` : ''}${a.flags.kind ? `&kind=${encodeURIComponent(a.flags.kind)}` : ''}` }),
    print: (d, a, h) => { for (const n of d.notes || []) console.log(`  ${h.c.dim(n.kind.padEnd(8))} ${n.title}  ${h.c.dim(n.repoUuid ? (d.names || {})[n.repoUuid] || n.repoUuid.slice(0, 8) : 'no repo')} ${h.c.dim(n.id)}`); if (!(d.notes || []).length) console.log(h.c.gray('  no notes')); } },
  { key: 'note', repo: false, usage: 'note <text> [--kind k] [--tags a,b]', about: 'a note on no repo in particular',
    need: (a) => (a.args.length ? null : '<text>'),
    req: (a) => ({ method: 'POST', path: '/api/notes', body: { body: a.args.join(' '), ...(a.flags.kind ? { kind: a.flags.kind } : {}), ...(a.flags.tags ? { tags: a.flags.tags } : {}), ...(a.flags.source ? { source: a.flags.source } : {}) } }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} ${d.note.kind}: ${d.note.title}  ${h.c.dim(d.note.id)}`) },
  { key: 'note.done', repo: false, usage: 'note done <id>', about: 'tick a todo or answer a question',
    need: (a) => (a.args[0] ? null : '<id>'),
    req: (a) => ({ method: 'PATCH', path: `/api/notes/${encodeURIComponent(a.args[0])}`, body: { status: 'done' } }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} done: ${d.note.title}`) },
  // FN0 — James: "Every thing the agents do. Needs to determine dependancies, spec, phase, then chunk." (lib/work-funnel.js)
  { key: 'repo.funnel', repo: true, usage: 'repo funnel <repo> <request…> [--intent change|build|debug|spec]', about: 'the four answers for a request, in order — its dependencies, its spec, its phase, its chunks — or where it stops and why (no model)',
    need: (a) => (a.args.length ? null : '<request…>'),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/funnel`, body: { request: a.args.join(' '), ...(a.flags.intent ? { intent: String(a.flags.intent) } : {}) } }),
    print: (d, a, h) => { for (const l of d.lines || []) console.log(/^stopped/.test(l) ? `  ${h.c.amber(l)}` : `  ${l}`); } },
  // FR1 0.60.114 — the flight recorder's first piece: one record per change an agent makes (lib/change-record.js). Not
  // 'repo.changes': that row (the agent's proposals, --prove) already exists, and a second key is silently shadowed
  { key: 'repo.record', repo: true, usage: 'repo record <repo> [<change id>] [--status applied|proposed|reverted|rejected] [--limit n]', about: 'each change an agent made: what (lines), who, why (its task and run), what was checked, the version it landed in, whether it can be undone, and any missing link named',
    req: (a) => (a.args[0]
      ? { method: 'GET', path: `/api/repos/${a.repo.uuid}/changes/${encodeURIComponent(a.args[0])}` }
      : { method: 'GET', path: `/api/repos/${a.repo.uuid}/changes?limit=${parseInt(a.flags.limit, 10) || 30}${a.flags.status ? `&status=${encodeURIComponent(String(a.flags.status))}` : ''}` }),
    print: (d, a, h) => {
      if (d.change) { for (const l of d.lines || []) console.log(/^missing/.test(l) ? `  ${h.c.amber(l)}` : `  ${l}`); return; }
      if (!(d.changes || []).length) { console.log('  no changes yet'); return; }
      for (const c of d.changes) console.log(`  ${c.id.slice(0, 8)}  ${String(c.status).padEnd(9)} ${c.path}${c.lines ? ` +${c.lines.added} −${c.lines.removed}` : ''}  ${c.agent || ''}${c.goal ? ` — ${String(c.goal).slice(0, 60)}` : ''}${c.landed.length ? `  @${c.landed[0]}` : ''}${c.holes.length ? h.c.amber(`  missing: ${c.holes.join(', ')}`) : ''}`);
    } },
  // §FR6 0.60.144 — James: "we need to continue building the flight recorder. look at rfr2, and cfr for friction and tension."
  { key: 'repo.phase-landed', repo: true, usage: 'repo landed <repo> <phase> [--wait ms]', about: 'waits for the phase\'s newest build to end and says whether it landed (0.60.493; the build pipeline\'s step after build)',
    need: (a) => (a.args[0] ? null : '<phase>'),
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/phases/landed?phase=${encodeURIComponent(a.args[0])}${a.flags.wait ? `&waitMs=${parseInt(a.flags.wait, 10) || 240000}` : ''}` }),
    print: (d, a, h) => { console.log(`${d.landed ? h.c.mint('landed') : h.c.amber(d.ended ? 'ended without landing' : 'still building')} · ${d.phase} · ${d.state}${d.why ? ` · ${d.why}` : ''}`); } },
  { key: 'repo.flight', repo: true, usage: 'repo flight <repo> [<run id>] [--limit n]', about: 'each agent run read whole: landed or stuck and why, the ladder of agents it climbed, what it cost, what was spent on attempts that never landed, friction and tension. With no run: every run, and the share of calls wasted',
    req: (a) => (a.args[0]
      ? { method: 'GET', path: `/api/repos/${a.repo.uuid}/flight/${encodeURIComponent(a.args[0])}` }
      : { method: 'GET', path: `/api/repos/${a.repo.uuid}/flight?limit=${parseInt(a.flags.limit, 10) || 30}` }),
    print: (d, a, h) => {
      if (d.flight) { for (const l of d.lines || []) console.log(/^STUCK|^CRASHED|^TURBULENT/.test(l) ? `  ${h.c.amber(l)}` : `  ${l}`); return; }
      for (const l of d.lines || []) console.log(`  ${l}`);
      for (const f of d.flights || []) console.log(`  ${String(f.verdict).padEnd(9)} ${h.c.gray(f.runId)} ${f.phase || ''} ${h.c.dim(`${f.calls} call(s) · ${f.wasted.calls} wasted · ${(f.ladder || []).join(' → ')}`)}${f.why && f.verdict !== 'landed' ? `\n     ${String(f.why).slice(0, 140)}` : ''}`);
    } },
  // FR3 0.60.117 — undo any change an agent made, keeping later edits (versionium/lib/merge3.js); a clash is refused, named
  { key: 'repo.undo', repo: true, usage: 'repo undo <repo> <change id> [--no-merge] [--force]', about: 'undo one change: what was there before is put back and every later edit is kept; if a later change touched the same lines, nothing changes and the lines are named. --no-merge refuses whenever the file moved on; --force discards later edits',
    need: (a) => (a.args[0] ? null : '<change id>'),
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/injects/${encodeURIComponent(a.args[0])}/revert`, body: { ...(a.flags['no-merge'] ? { merge: false } : {}), ...(a.flags.force ? { force: true } : {}) } }),
    print: (d, a, h) => { const n = d.inject || {}; console.log(`  ${h.c.green('undone')} ${n.path || ''}${d.merged ? ' — merged: the later edits were kept' : ''}`); } },
  // CV1 0.60.112 — James: "can you branch it into a idearium repo?" (lib/repo-carve.js): a part of Nexus as its own repo, Nexus its parent
  { key: 'repo.carve', repo: false, usage: 'repo carve <name> <path…> | repo carve --preset flight_recorder [--name n] [--cut optional|optional,lazy|none] [--verify] [--dry-run]', about: 'copy a part of Nexus (files or folders) into a new Idearium repo with everything it requires; says what pulled each file in, the npm it needs, and requires that resolve to nothing. Nothing in Nexus moves',
    need: (a) => (a.flags.preset || a.args.length >= 2 ? null : '<name> <path…> (or --preset flight_recorder)'),
    req: (a) => {
      const extra = { ...(a.flags.cut != null ? { cut: String(a.flags.cut) === 'none' ? [] : String(a.flags.cut).split(/[,+]/).filter(Boolean) } : {}), ...(a.flags.verify ? { verify: true } : {}) };
      return { method: 'POST', path: '/api/repos/carve', body: a.flags.preset
        ? { preset: String(a.flags.preset), ...(a.flags.name ? { name: String(a.flags.name) } : {}), dryRun: !!(a.flags['dry-run'] || a.flags.dryRun), ...extra }
        : { name: a.args[0], seeds: a.args.slice(1), dryRun: !!(a.flags['dry-run'] || a.flags.dryRun), ...extra } };
    },
    print: (d, a, h) => {
      console.log(`  ${d.dryRun ? 'would carve' : `carved ${h.c.green(d.repo && d.repo.uuid ? d.repo.uuid.slice(0, 8) : '')}`} ${d.name}: ${d.files} files (${d.seeded} named, ${d.pulledIn} pulled in), ${d.lines} lines${d.parent ? ` · parent ${d.parent.name}` : ''}`);
      console.log(`  by system: ${Object.entries(d.bySystem || {}).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${n}`).join(', ')}`);
      console.log(`  npm: ${Object.keys(d.npm || {}).join(', ') || 'none'}${(d.npmNamedOnly || []).length ? ` · named only: ${d.npmNamedOnly.join(', ')}` : ''}`);
      if ((d.missing || []).length) console.log(`  ${h.c.amber(`${d.missing.length} require(s) resolve to nothing`)}: ${d.missing.slice(0, 4).map(m => `${m.from} → ${m.spec}`).join('; ')}`);
      if ((d.cut || []).length) console.log(`  left out (${d.cut.join(', ')}): ${(d.leftOut || []).length} link(s)`);
      for (const t of (d.tangle || []).slice(0, 6)) console.log(`  tangle: ${String(t.files).padStart(3)} file(s) via ${t.from} → ${t.to} (${t.kind})`);
      if (d.verified) console.log(`  ${d.verified.ok ? h.c.green('loads alone') : h.c.amber('does NOT load alone')}: ${d.verified.loaded}/${d.verified.of}${(d.verified.failed || []).map(f => `\n    ✗ ${f.path}: ${f.error}`).join('')}`);
    } },
  // 0.60.78 RT1 — what RAID's officiator holds back (the agents' wait, each staged drop's tries and why) and clearing it
  // 2026-11-17 — James: "i wanted options for all this so i can configure it. like in raid." RAID's tunables, read and set by Cortex's door
  { key: 'raid.tunables', repo: false, usage: 'raid tunables', about: 'RAID\'s options: every tunable, its value and default, and which were changed (who writes a contract from an artifact: officiatorAgents first, then RAID\'s ranking when officiatorFallback is raid)',
    req: () => ({ system: 'cortex', method: 'GET', path: '/api/raid/tunables' }),
    print: (d, a, h) => { for (const t of d.tunables || []) console.log(`  ${(t.changed ? h.c.bold : h.c.dim)(String(t.key).padEnd(22))} ${JSON.stringify(t.value)}${t.changed ? h.c.dim(`  (default ${JSON.stringify(t.default)})`) : ''}`); } },
  { key: 'raid.tune', repo: false, usage: 'raid tune <key> <value as JSON>   e.g. raid tune officiatorAgents \'["ollama","chatgpt"]\' · raid tune officiatorFallback none', about: 'set one of RAID\'s options; checked against what it may hold, and the change is logged with its prior value',
    req: (a) => { const [key, ...rest] = a.args || []; const raw = rest.join(' '); let value = raw; try { value = JSON.parse(raw); } catch (_) {} return { system: 'cortex', method: 'POST', path: '/api/raid/tunables', body: { key, value, by: 'person' } }; },
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  ${d.key}: ${JSON.stringify(d.prior)} → ${JSON.stringify(d.value)}`) : h.c.amber(`  ${d.error}`)) },
  { key: 'raid.parked', repo: false, usage: 'raid parked', about: 'what the officiator holds back: the agents\' wait (no agent answered) and each staged drop\'s tries, why, and when it is tried next',
    req: () => ({ system: 'cortex', method: 'GET', path: '/api/raid/officiator' }),
    print: (d, a, h) => {
      if (d.agents) console.log(`  ${h.c.amber('agents waiting')} until ${new Date(d.agents.until).toLocaleTimeString()} — ${d.agents.reason || ''}${(d.agents.tried || []).length ? h.c.dim(` (tried ${d.agents.tried.join(', ')})`) : ''}`);
      for (const x of d.drops || []) console.log(`  ${x.parked ? h.c.amber('parked ') : h.c.dim('waiting')} ${x.id.slice(0, 12)}  ${x.n}/${d.maxAttempts} · next ${new Date(x.nextTry).toLocaleString()}${(x.tried || []).length ? h.c.dim(` · ${x.tried.join(', ')}`) : ''}\n          ${h.c.dim(String(x.reason || '').slice(0, 140))}`);
      if (!d.agents && !(d.drops || []).length) console.log(h.c.gray('  nothing held back'));
    } },
  { key: 'raid.unpark', repo: false, usage: 'raid unpark [<drop id or prefix>]', about: 'clear what the officiator holds back: one drop (by id or its first characters), or everything (the agents\' wait included) — tried on the next tick',
    req: (a) => ({ system: 'cortex', method: 'POST', path: '/api/raid/officiator/unpark', body: a.args[0] ? { id: a.args[0] } : {} }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} cleared ${(d.cleared || []).length}: ${(d.cleared || []).map(x => x.slice(0, 12)).join(', ') || 'nothing was held back'}`) },
  // 0.60.74 COSA10 — James: "i figure cos could be helpfui for managing my projects so im not so overwhelmed." Every project,
  // newest activity first: questions and todos waiting, phases done/total, what is in progress or next (idearium/lib/projects.cjs)
  { key: 'projects', repo: false, usage: 'projects', about: 'every project of yours on one list: what is waiting on you, what is next, what moved last',
    req: () => ({ method: 'GET', path: '/api/my-projects' }),
    print: (d, a, h) => {
      const c = d.counts || {};
      console.log(h.c.dim(`  ${c.projects || 0} projects · ${c.questions || 0} questions · ${c.todos || 0} todos · ${c.inProgress || 0} in progress`));
      for (const p of d.projects || []) {
        const when = p.lastActivity && p.lastActivity.ts ? new Date(p.lastActivity.ts).toISOString().slice(0, 10) : '—';
        const ph = p.phases ? `${p.phases.complete}/${p.phases.total} phases` : 'no phasemap';
        console.log(`  ${h.c.mint(p.name)}  ${h.c.dim(`${when} · ${ph}`)}`);
        for (const x of p.attention || []) console.log(`      ${x}`);
        for (const e of p.errors || []) console.log(`      ${h.c.amber('!')} ${e}`);
      }
      if (!(d.projects || []).length) console.log(h.c.gray('  no projects yet'));
    } },
  // 0.60.5 — the component store from the command line and for every agent (lib/project-decompose.js)
  { key: 'components', repo: false, usage: 'components [--q words] [--limit n] [--verified] [--project name]', about: 'the component store: every stored component, or those matching words; --verified: only the primitives a project\'s own tests proved',
    req: (a) => ({ method: 'GET', path: `/api/components${a.flags.q ? `?q=${encodeURIComponent(a.flags.q)}&limit=${parseInt(a.flags.limit, 10) || 25}` : `?${a.flags.verified ? 'verified=1&' : ''}${a.flags.project ? `project=${encodeURIComponent(a.flags.project)}` : ''}`}` }),
    print: (d, a, h) => { for (const c of (d.components || []).slice(0, 200)) console.log(`  ${c.tested === 'verified' ? h.c.mint('✓') : c.tested === 'failed' ? h.c.amber('✗') : ' '} ${c.id}${c.latest ? h.c.dim(` @${c.latest}`) : ''}  ${h.c.dim(c.path || '')}`); const s = d.stats || {}; console.log(h.c.dim(`\n  ${s.components != null ? s.components : (d.components || []).length} component(s)${s.verified != null ? ` · ${s.verified} verified · ${s.testedFailed} failed their tests · ${s.untested} untested` : ''}`)); } },
  // CS0 expanded (0.60.420) — James, 2026-11-06: "i want at some point to haveprimitives built and tested autonomously". --test runs the project's own tests
  { key: 'components.decompose', repo: false, usage: 'components decompose <folder> [--project name] [--test] [--timeout ms]', about: 'decompose a project folder into the component store: every code file a component, its requires resolved, its npm packages named; --test runs each of its tests alone in a copy and marks the modules they prove as verified primitives',
    need: (a) => (a.args[0] ? null : '<folder>'),
    req: (a) => ({ method: 'POST', path: '/api/components/decompose', timeoutMs: 30 * 60000, body: { dir: a.args.join(' '), ...(a.flags.project ? { project: a.flags.project } : {}), ...(a.flags.test ? { test: true } : {}), ...(a.flags.timeout ? { timeoutMs: parseInt(a.flags.timeout, 10) } : {}) } }),
    print: (d, a, h) => { const s = d.stats || {}; console.log(`${h.c.mint('✓')} ${d.project}: ${s.components} component(s), ${s.created} new, ${s.unresolved} unresolved require(s), ${s.skipped} skipped`); if ((d.npm || []).length) console.log(h.c.dim(`  npm: ${d.npm.join(', ')}`));
      if (d.tested) { const t = d.tested.stats; console.log(`  tests ${t.passed}/${t.tests} passed · ${h.c.mint(`${t.verified} verified primitives`)} · ${t.failedModules} failed · ${t.untested} untested${t.needsNpm.length ? h.c.amber(` · needs npm: ${t.needsNpm.join(', ')}`) : ''}`);
        for (const r of d.tested.results.filter(x => !x.ok)) console.log(h.c.dim(`    ✗ ${r.test} — ${r.why}`)); } } },
  { key: 'components.bundle', repo: false, usage: 'components bundle <id>', about: 'one component and everything it requires as one organized zip (component.json, package.json, README, files at their project paths)',
    need: (a) => (a.args[0] ? null : '<id> (idearium components --q words)'),
    req: (a) => ({ method: 'GET', path: `/api/components/${encodeURIComponent(a.args[0])}/bundle?save=1` }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} ${d.file}\n${h.c.dim(`  ${d.closure.length} component(s): ${d.closure.join(', ')}`)}`) },
  { key: 'activity', repo: false, usage: 'activity [--kind k] [--actor a] [--status failed] [--q words] [--limit n]', about: 'every compartment\'s activity log at once (what BrainOS shows)',
    req: (a) => ({ method: 'GET', path: `/api/activity${qs(a.flags, LOG_FLAGS)}` }),
    print: (d, a, h) => printLog(d, h, d.names || {}) },

  // ── its phases and its versions (0.45.0 CM3) — James: "next make sure these are all commands first, api routes if applicaple.
  //    also where is the background tasks? it hasnt built any phase yet." ─────────────────────────────────────────────
  { key: 'repo.phasemap', repo: true, usage: 'repo phasemap <repo> [--ready] [--map name]', about: 'every phase of the repo\'s phasemaps: done, ready to build, blocked — and its last run',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/phases`, timeoutMs: 30000 }),
    print: (d, a, h) => {
      let ph = d.phases || [];
      if (a.flags.map) ph = ph.filter(p => String(p.map).includes(a.flags.map));
      if (a.flags.ready) ph = ph.filter(p => p.ready && p.status !== 'complete');
      const s = d.summary || {};
      console.log(h.c.dim(`  ${s.complete ?? '?'} of ${s.total ?? ph.length} complete · ${(d.maps || []).length} phasemap(s) · ${s.runs || 0} run(s)`));
      let map = '';
      for (const p of ph) {
        if (p.map !== map) { map = p.map; console.log(`\n  ${h.c.bold(String(map).split('/').pop())}`); }
        const icon = p.status === 'complete' ? h.c.mint('✓') : p.ready ? h.c.sky('▸') : (p.blocked_by || []).length ? h.c.coral('⊘') : h.c.gray('·');
        console.log(`  ${icon} ${String(p.phase_key).padEnd(10)} ${String(p.title || p.name || '').slice(0, 80)}${p.ready && p.status !== 'complete' ? h.c.sky('  ready') : ''}${(p.blocked_by || []).length && p.status !== 'complete' ? h.c.dim(`  after ${p.blocked_by.join(', ')}`) : ''}${p.lastRun ? h.c.dim(`  · last ${p.lastRun.state || ''}`) : ''}`);
      }
      console.log(h.c.dim('\n  build one: idearium repo phase <repo> <phase> build'));
    } },
  // §0.60.147 DG2 — James, 2026-10-18: "each phase, has to have a dependany graph before executing."
  // 0.60.199 SD17 — James: "so i can import a project and have it continue?" A project's own roadmap, imported as a Nexus phasemap
  { key: 'repo.roadmaps', repo: true, usage: 'repo roadmaps <repo>', about: 'the roadmaps a project brought with it (phases.json, roadmap.json, PHASEMAP.md, ROADMAP.md), and whether each is imported as a phasemap yet',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/roadmaps` }),
    print: (d, a, h) => { h.header(`${a.repo.name} — its own roadmaps`); if (!(d.roadmaps || []).length) console.log(h.c.dim('  none (phases.json, roadmap.json, PHASEMAP.md or ROADMAP.md)')); for (const r of d.roadmaps || []) console.log(`  ${r.imported ? h.c.mint('✓ imported') : h.c.amber('· not yet ')}  ${[r.json, r.md].filter(Boolean).join(' + ')}  ${h.c.dim(`→ ${r.target}`)}`); console.log(''); } },
  { key: 'repo.lift-root', repo: true, usage: 'repo lift-root <repo> [--apply]', about: 'a project imported inside its own folder (before 0.60.200) lifted to the repo\'s root, so a phase\'s paths (lib/title.js) are where the build looks; without --apply it only says what would move; a root copy at a taken path is archived first, nothing deleted',
    req: (a) => ({ method: a.flags.apply ? 'POST' : 'GET', path: `/api/repos/${a.repo.uuid}/lift-root` }),
    print: (j, a, h) => console.log('  ' + (j.wrapper ? `${j.applied ? 'lifted' : 'would lift'} ${j.wrapper}/ to the root — ${j.applied ? `${j.moved} moved, ${(j.archived || []).length} root copies archived${(j.failed || []).length ? `, ${j.failed.length} failed: ${j.failed.map(f => `${f.path} (${f.error})`).join('; ')}` : ''}` : `${j.moves} file(s); ${(j.collisions || []).length} root copies would be archived (${(j.collisions || []).map(c => c.path).join(', ') || 'none'}) — run with --apply`}` : `nothing to lift — ${j.why}`)) },
  { key: 'repo.roadmap-import', repo: true, usage: 'repo roadmap-import <repo> [<dir>] [--replace]', about: 'import a project\'s own roadmap as a Nexus phasemap beside it: its ids, states, percent, what blocks what (each edge says which file it came from), exit criteria as proof — so the project continues from where it is',
    req: (a) => ({ method: 'POST', path: `/api/repos/${a.repo.uuid}/roadmaps/import`, body: { ...(a.args[0] != null ? { dir: a.args[0] === '.' ? '' : a.args[0] } : {}), ...(a.flags.replace ? { replace: true } : {}) } }),
    print: (d, a, h) => { console.log(`${h.c.mint('✓')} ${d.map}: ${d.phases} phases (${d.done} done) from ${(d.from || []).join(' + ')}`); for (const n of d.next || []) console.log(`  next  ${n.id}${n.waiting ? h.c.dim(`  · ${n.waiting} wait on it`) : ''}`); for (const w of d.said || []) console.log(h.c.dim(`  said: ${w}`)); console.log(''); } },
  { key: 'repo.phase-graph', repo: true, usage: 'repo phase-graph <repo> <phase> [--map name]', about: 'a phase\'s dependency graph, the one a build is refused without: the files it changes, what they use, who uses them (what a change can break), the systems, any crossing between systems, what it waits on, its specs',
    need: (a) => (a.args[0] ? null : '<phase>'),
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/phases/graph?phase=${encodeURIComponent(a.args[0])}${a.flags.map ? `&map=${encodeURIComponent(String(a.flags.map))}` : ''}` }),
    print: (d, a, h) => { for (const l of d.lines || []) console.log(/^(NEW CROSSING|  missing)|NO DEPENDENCY GRAPH/.test(l) ? `  ${h.c.amber(l)}` : `  ${l}`); } },
  { key: 'repo.phase', repo: true, usage: 'repo phase <repo> <phase> [build [--map name] [--provider ollama|claude-code|claude|…] [--note "…"] [--replan] [--anyway] [--rebuild]]', about: 'one phase: its runs (and why one stopped), or build it now as a background task (a build started again keeps its saved plan and resumes; --replan plans it again; --rebuild builds a complete phase again)',
    need: (a) => (a.args[0] ? null : '<phase>'),
    req: (a) => (a.args[1] === 'build'
      ? { method: 'POST', path: `/api/repos/${a.repo.uuid}/phases/build`, body: { startedBy: 'person:cli', phase: a.args[0], ...(a.flags.map ? { map: a.flags.map } : {}), ...(a.flags.provider ? { provider: a.flags.provider } : {}), ...(a.flags.note ? { note: a.flags.note } : {}), ...(a.flags.replan ? { replan: true } : {}), ...(a.flags.anyway ? { anyway: true } : {}), ...(a.flags.rebuild ? { rebuild: true } : {}) }, timeoutMs: 120000 }
      : { method: 'GET', path: `/api/repos/${a.repo.uuid}/phases/runs?phase=${encodeURIComponent(a.args[0])}` }),
    print: (d, a, h) => {
      if (a.args[1] === 'build') {
        console.log(`${h.c.mint('▸')} building ${h.c.bold(a.args[0])} in ${d.targetName || a.repo.name} — run ${String(d.runId || '').slice(0, 12)} · snapshot ${String(d.snapshot || '—').slice(0, 10)}${d.ladder ? h.c.dim(` · ladder ${d.ladder.rungs.join(' → ')}`) : ''}`);
        if (d.statusNote) console.log(h.c.dim(`  ${d.statusNote}`));
        console.log(h.c.dim(`  watch it: idearium repo tasks ${a.repo.name} --running · idearium repo phase ${a.repo.name} ${a.args[0]}`));
        return;
      }
      const runs = (d.runs || []).slice().sort((x, y) => (x.ts || 0) - (y.ts || 0));
      if (!runs.length) { console.log(h.c.gray(`  ${a.args[0]} has never run — idearium repo phase ${a.repo.name} ${a.args[0]} build`)); return; }
      for (const r of runs) console.log(`  ${h.c.dim(when(r.ts))} ${r.state === 'failed' || r.state === 'blocked' ? h.c.coral(r.state) : r.state === 'complete' || r.state === 'proved' ? h.c.mint(r.state) : h.c.sky(r.state || '?')}  ${h.c.dim(r.provider || '')}${r.startedBy ? h.c.dim(` · by ${r.startedBy.who}${r.startedBy.whence === 'declared' ? '' : ` (${r.startedBy.whence})`}`) : ''}${r.error ? `  ${String(r.error).slice(0, 140)}` : ''}`);
    } },
  // 0.60.7 — the same command, now the whole index (lib/repo-history.js): VR1's commits are its snapshots; backups,
  // staging, imported history and the work surface's revisions beside them. --kind snapshot is the old list.
  { key: 'repo.versions', repo: true, usage: 'repo versions <repo> [--limit n] [--kind snapshot|backup|staging|history|revision]', about: 'every version of the repo, newest first: snapshots (VR1: every change a commit), backups, staging, imported history, work-surface revisions',
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/versions`, timeoutMs: 30000 }),
    print: (d, a, h) => {
      const l = (d.entries || []).filter(e => !a.flags.kind || e.kind === a.flags.kind).slice(0, parseInt(a.flags.limit || '25', 10) || 25);
      if (!l.length) { console.log(h.c.gray('  no versions yet')); return; }
      for (const e of l) console.log(`  ${h.c.amber(String(e.id).slice(0, 12).padEnd(12))} ${h.c.dim(when(e.at))} ${e.kind.padEnd(8)} ${String(e.message || '').slice(0, 90)}${e.fileCount != null ? h.c.dim(`  · ${e.fileCount} files`) : ''}`);
      const c = d.counts || {};
      console.log(h.c.dim(`\n  ${Object.keys(c).map(k => `${c[k]} ${k}`).join(' · ')}`));
    } },

  // 0.60.41 RN1 — James: "i want idearium to have releases and a changelog for each version." A release is a Versionium
  // tag on the repo's head with the commits since the last one (lib/repo-releases.js).
  { key: 'repo.releases', repo: true, usage: 'repo releases <repo> [--cut] [--version x.y.z] [--quote "…"] [--notes "…"]', about: 'the repo\'s releases, newest first (Versionium tags with the commits since each last one); --cut releases the head now',
    req: (a) => a.flags.cut ? { method: 'POST', path: `/api/repos/${a.repo.uuid}/releases`, timeoutMs: 60000, body: { ...(a.flags.version ? { version: String(a.flags.version) } : {}), ...(a.flags.quote ? { quote: String(a.flags.quote) } : {}), ...(a.flags.notes ? { notes: String(a.flags.notes) } : {}) } }
      : { method: 'GET', path: `/api/repos/${a.repo.uuid}/releases` },
    print: (d, a, h) => {
      const l = d.release ? [d.release] : (d.releases || []);
      if (!l.length) { console.log(h.c.gray(`  no releases yet — idearium repo releases ${a.repo.name} --cut`)); return; }
      for (const r of l) {
        console.log(`  ${h.c.mint(r.tag.padEnd(10))} ${h.c.dim(when(r.at))} ${h.c.amber(String(r.commitId || '').slice(0, 12))}  ${(r.commits || []).length} commit(s)${r.already ? h.c.dim('  (already released)') : ''}`);
        if (r.quote) console.log(`    ${h.c.sky(String(r.quote).slice(0, 160))}`);
        if (d.release && r.notes) console.log(h.c.dim(String(r.notes).split('\n').slice(0, 12).map(x => `    ${x}`).join('\n')));
      }
    } },
  // ── its desktop, like VMware ──────────────────────────────────────────────────────────────────────────────────────
  { key: 'repo.desktop', repo: true, usage: 'repo desktop <repo> [status | start | stop | pause | resume | checkpoint [--label "…"] | checkpoints | rewind <tag>]', about: 'the repo\'s desktop VM: power, pause, live checkpoints, rewind',
    req: (a) => { const v = a.args[0] || 'status', base = `/api/repos/${a.repo.uuid}/desktop`;
      if (v === 'status') return { method: 'GET', path: base };
      if (v === 'start') return { method: 'POST', path: base, body: {}, timeoutMs: 120000 };
      if (v === 'stop') return { method: 'DELETE', path: base };
      if (v === 'checkpoints') return { method: 'GET', path: `${base}/checkpoints` };
      if (v === 'rewind' && !a.args[1]) return { error: 'usage: idearium repo desktop <repo> rewind <tag> (idearium repo desktop <repo> checkpoints)' };
      if (['pause', 'resume', 'checkpoint', 'rewind'].includes(v)) return { method: 'POST', path: `${base}/${v}`, body: { ...(a.args[1] ? { tag: a.args[1] } : {}), ...(a.flags.label ? { label: a.flags.label } : {}) }, timeoutMs: 120000 };
      return { error: `unknown desktop action: ${v}` }; },
    print: (d, a, h) => {
      const v = a.args[0] || 'status';
      if (v === 'checkpoints') { const l = d.checkpoints || []; if (!l.length) { console.log(h.c.gray('  no checkpoints')); return; } for (const c of l) console.log(`  ${h.c.amber('⟲')} ${c.tag}  ${c.label || ''}  ${h.c.dim(when(c.ts))}${c.present === false ? h.c.coral('  (gone from the VM)') : ''}`); return; }
      if (v === 'checkpoint') { console.log(`${h.c.mint('✓')} checkpoint ${h.c.bold(d.checkpoint.tag)}`); return; }
      if (v === 'rewind') { console.log(`${h.c.mint('✓')} the desktop is back at ${h.c.bold(d.checkpoint.tag)}${d.checkpoint.label ? h.c.dim(` — ${d.checkpoint.label}`) : ''}`); return; }
      console.log(`${h.c.bold(d.state || d.status || 'ok')}${d.ports && d.ports.wsPort ? h.c.dim(` · vnc :${d.ports.vncPort} · ws :${d.ports.wsPort}`) : ''}${d.viewer ? h.c.dim(` · ${d.viewer}`) : ''}${d.error ? h.c.coral(` — ${d.error}`) : ''}`);
    } },

  // ── a Nexus system: its processes, through its supervisor ─────────────────────────────────────────────────────────
  { key: 'repo.system', repo: true, usage: 'repo system <repo> [status | restart | stop | start] [--process name]', about: 'a Nexus system repo\'s processes, controlled through autopilot (never the system itself)',
    personOnly: (a) => ((a.args[0] || 'status') === 'status' ? null : 'stopping, starting or restarting a Nexus system is the person\'s — ask them (the Control view, or: idearium repo system <repo> restart)'),
    req: (a) => { const v = a.args[0] || 'status'; return v === 'status' ? { method: 'GET', path: `/api/repos/${a.repo.uuid}/system` }
      : ['restart', 'stop', 'start'].includes(v) ? { method: 'POST', path: `/api/repos/${a.repo.uuid}/system/${v}`, body: a.flags.process ? { process: a.flags.process } : {} } : { error: `unknown system action: ${v}` }; },
    print: (d, a, h) => {
      if ((a.args[0] || 'status') !== 'status') { console.log(`${h.c.mint('✓')} ${d.op} ${d.process} — ${d.status || 'asked'}${d.note ? h.c.dim(` (${d.note})`) : ''}`); return; }
      h.header(`${d.system} — through ${d.supervisor || 'its supervisor'}`);
      if (d.error) console.log(h.c.coral(`  ${d.error}`));
      if (d.note) console.log(h.c.dim(`  ${d.note}`));
      for (const p of d.processes || []) console.log(`  ${h.c.bold(p.name.padEnd(22))} ${p.status.padEnd(12)} ${h.c.dim(`pid ${p.pid || '—'} · :${p.port || '—'} · ${p.restarts || 0} restart(s)${p.crashesInWindow ? ` · ${p.crashesInWindow} crash(es)` : ''}`)}`);
      console.log('');
    } },

  // ── the machine ───────────────────────────────────────────────────────────────────────────────────────────────────
  { key: 'perf', repo: false, usage: 'perf', about: 'memory, heap and CPU as the resource monitor sees them (orchestrator)',
    req: () => ({ system: 'orchestrator', method: 'GET', path: '/api/perf' }),
    print: (d, a, h) => {
      const r = d.report || d.monitor || d; const s = (r.current && r.current.system) || {};
      console.log(`${h.c.bold(r.level || '?')}${(r.reasons || []).length ? h.c.dim(` — ${r.reasons.join('; ')}`) : ''}`);
      if (s.totalMem) console.log(`  memory  ${(s.freeMem / 1073741824).toFixed(1)}GB free of ${(s.totalMem / 1073741824).toFixed(1)}GB (${(s.freeMemPct * 100).toFixed(1)}%)`);
      if (s.cpuPct != null) console.log(`  cpu     ${(s.cpuPct * 100).toFixed(0)}%`);
      const p = r.current && r.current.process; if (p && p.heapLimitPct != null) console.log(`  heap    ${(p.heapLimitPct * 100).toFixed(1)}% of its limit`);
      if (r.transitions != null) console.log(h.c.dim(`  ${r.transitions} level change(s) reported · ${r.samples} sample(s)`));
    } },
  { key: 'repo.blanks', repo: true, usage: 'repo blanks <repo> [complete [--section id]] [--path spec/x.spec]', about: 'the spec\'s blank sections and empty files — complete drafts each one as a workshop proposal you accept',
    req: (a) => (a.args[0] === 'complete'
      ? { method: 'POST', path: `/api/repos/${a.repo.uuid}/spec/complete`, body: { ...(a.flags.section ? { section: a.flags.section } : {}), ...(a.flags.path ? { path: a.flags.path } : {}) }, timeoutMs: 600000 }
      : { method: 'GET', path: `/api/repos/${a.repo.uuid}/spec/blanks${a.flags.path ? `?path=${encodeURIComponent(a.flags.path)}` : ''}` }),
    print: (d, a, h) => {
      if (a.args[0] === 'complete') {
        if (!(d.results || []).length) { console.log(h.c.gray(`  ${d.note || 'nothing to complete'}`)); return; }
        for (const r of d.results) console.log(`  ${r.ok ? h.c.mint('✓') : h.c.coral('✗')} ${r.section}  ${r.ok ? `${r.proposals} proposal(s)` : r.error}`);
        console.log(h.c.dim(`\n  review and accept them in the workshop ${d.workshopId} (idearium workshop show ${d.workshopId}), then save`));
        return;
      }
      console.log(h.c.dim(`  ${d.specPath} · ${d.sections} section(s)`));
      if (!(d.blank || []).length && !(d.emptyFiles || []).length) { console.log(h.c.mint('  nothing is blank')); return; }
      for (const b of d.blank || []) console.log(`  ${h.c.amber('○')} ${b.id}  ${h.c.dim(b.title || '')}`);
      for (const f of d.emptyFiles || []) console.log(`  ${h.c.amber('○')} ${f}  ${h.c.dim('0 bytes')}`);
      console.log(h.c.dim(`\n  draft them: idearium repo blanks ${a.repo.name} complete`));
    } },
  { key: 'repo.history', repo: true, usage: 'repo history <repo> <path> [--tag kind:edit|run:id|by:who|inject:id]', about: 'the commits that touched one file — when, who, why (VR1), newest first; --tag filters by their labels (CV4)',
    need: (a) => (a.args[0] ? null : '<path>'),
    req: (a) => ({ method: 'GET', path: `/api/repos/${a.repo.uuid}/history?path=${encodeURIComponent(a.args[0])}${a.flags.tag && a.flags.tag !== true ? `&tag=${encodeURIComponent(a.flags.tag)}` : ''}`, timeoutMs: 30000 }),
    print: (d, a, h) => {
      const l = d.commits || [];
      if (!l.length) { console.log(h.c.gray(`  no commit names ${d.path}${d.untracked ? ` (${d.untracked} older commit(s) do not say what they touched)` : ''}`)); return; }
      for (const c of l) console.log(`  ${h.c.amber(String(c.commitId).slice(0, 10))} ${h.c.dim(when(c.ts))} ${c.op === 'delete' ? h.c.coral('deleted') : 'changed'}  ${String(c.message || '').slice(0, 90)}${(c.provenance.refs || []).length ? h.c.dim(`  · ${c.provenance.refs.join(', ')}`) : ''}${(c.labels || []).length ? h.c.dim(`  [${c.labels.map(l => [l.kind, l.action, l.by].filter(Boolean).join(' ')).join('; ')}]`) : ''}`);
    } },
  // §OP3 0.57.0 — James: "i prefer options over hard coded … anything high leverage, or that removes the need to understand code".
  // A system's options through Idearium's proxy (GET/POST /api/systems/:system/options → the system's own /api/options).
  { key: 'options', repo: false, usage: 'options <system> [<group.key> <value> | <group.key> --reset] [--actor copilot]', about: 'a system\'s options — every value its code reads, with its default, range and source; set or reset one',
    need: (a) => a.args[0] ? null : 'a system (guardian, …)',
    req: (a) => {
      const [sys, id, value] = a.args, base = `/api/systems/${encodeURIComponent(sys)}/options`;
      if (id && (value !== undefined || a.flags.reset)) return { method: 'POST', path: base, body: { id, ...(a.flags.reset ? { reset: true } : { value }), actor: a.flags.actor === 'copilot' ? 'copilot' : 'user' } };
      return { method: 'GET', path: base };
    },
    print: (d, a, h) => {
      if (d.id || d.value !== undefined && !d.options) { console.log(`${h.c.mint('✓')} ${a.args[1]} = ${h.c.bold(String(d.value))}${d.old !== undefined ? h.c.dim(`  (was ${d.old})`) : ''}${d.note ? `\n  ${h.c.amber(d.note)}` : ''}`); return; }
      if (!d.declared) { console.log(h.c.dim(`  ${d.note || 'no options declared yet'}`)); return; }
      const want = a.args[1];
      let group = null;
      for (const o of (d.options || []).filter(o => !want || o.id === want || o.group === want)) {
        if (o.group !== group) { group = o.group; console.log(`\n  ${h.c.sky(group)}`); }
        const src = o.source === 'env' ? h.c.amber(`env ${o.overriddenBy}`) : o.source === 'file' ? h.c.mint('set') : h.c.dim('default');
        console.log(`    ${o.key.padEnd(24)} ${h.c.bold(String(o.value)).padEnd(12)} ${src}${o.unit ? h.c.dim(` ${o.unit}`) : ''}${h.c.dim(`  default ${o.default}${o.min != null ? ` · ${o.min}–${o.max}` : ''}`)}`);
        if (want) console.log(h.c.dim(`      ${o.description}`));
      }
      console.log('');
    } },
  // §IA2 0.58.0 — James: "what about a app password style login in idearium from clearglass panel, then we could accounts
  // per hat/repo?" Who this caller is; app passwords, each scoped to repos, capabilities and a hat. Making and revoking is
  // the person's — an agent asks.
  { key: 'access', repo: false, usage: 'access', about: 'who Idearium sees you as, and its access mode (open · origin · password)',
    req: () => ({ method: 'GET', path: '/api/access/me' }),
    print: (d, a, h) => console.log(`  mode ${h.c.bold(d.mode)} · ${d.signedIn ? `signed in as ${h.c.mint(d.who.label)}${d.who.hat ? ` (hat ${d.who.hat})` : ''} · ${d.who.caps.join(', ')} · repos ${Array.isArray(d.who.repos) ? d.who.repos.join(', ') : d.who.repos}` : h.c.dim('not signed in — this machine, full access')}`) },
  { key: 'access.keys', repo: false, usage: 'access keys', about: 'the app passwords: label, hat, repos, capabilities, last used (never the password)',
    req: () => ({ method: 'GET', path: '/api/access/keys' }),
    print: (d, a, h) => {
      if (!(d.keys || []).length) { console.log(h.c.dim('  no app passwords yet — idearium access new <label> [--hat h] [--repos a,b] [--caps read_ideas,write_ideas]')); return; }
      for (const k of d.keys) console.log(`  ${k.revokedAt ? h.c.coral('revoked') : h.c.mint('live   ')} ${h.c.amber(k.id)} ${k.label}${k.hat ? h.c.sky(`  hat ${k.hat}`) : ''}${h.c.dim(`  ${k.caps.join(',')} · repos ${Array.isArray(k.repos) ? k.repos.join(',') : k.repos}${k.lastUsedAt ? ` · used ${when(k.lastUsedAt)}` : ''}`)}`);
    } },
  { key: 'access.new', repo: false, usage: 'access new <label> [--hat h] [--repos a,b] [--caps read_ideas,write_ideas,admin]', about: 'make an app password — shown once; save it in Clear Glass to be signed in everywhere',
    need: (a) => (a.args.length ? null : '<label>'),
    personOnly: () => 'making an app password is the person\'s — ask them (Settings → Access, or: idearium access new <label>)',
    req: (a) => ({ method: 'POST', path: '/api/access/keys', body: { label: a.args.join(' '), ...(a.flags.hat ? { hat: a.flags.hat } : {}), ...(a.flags.repos ? { repos: a.flags.repos } : {}), ...(a.flags.caps ? { caps: a.flags.caps } : {}) } }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} ${d.key.label} (${d.key.id})\n\n  ${h.c.bold(d.password)}\n\n  ${h.c.amber('shown once')} — ${d.note}`) },
  { key: 'access.revoke', repo: false, usage: 'access revoke <id>', about: 'revoke an app password — its sign-ins end at once',
    need: (a) => (a.args[0] ? null : '<id>'),
    personOnly: () => 'revoking an app password is the person\'s — ask them (Settings → Access, or: idearium access revoke <id>)',
    req: (a) => ({ method: 'POST', path: `/api/access/keys/${encodeURIComponent(a.args[0])}/revoke`, body: {} }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} revoked ${d.key.label} (${d.key.id})${d.note ? h.c.dim(` — ${d.note}`) : ''}`) },
  // §FN1 0.59.0 — James: "Can you make the commands for the interaction field and maybe integrate it with nexus nerve?"
  // The field (clear-glass/src/page/field.js) through Clear Glass's own driver door (:7702 /cli/driver): number the page,
  // ask what is under a point, show a target, act on one. --on <window> picks the window (default: the main one).
  { key: 'field', repo: false, usage: 'field [--on <window>] [--overlay] [--all] [--limit n]', about: 'the interaction field: every clickable thing in a Clear Glass window, numbered, with x, y and z (0 = on top) — --overlay draws the numbers on the page',
    req: (a) => _fieldReq(a, { action: 'field', overlay: !!a.flags.overlay, all: !!a.flags.all, ...(a.flags.limit ? { limit: +a.flags.limit } : {}) }),
    print: (d, a, h) => { const f = d.result || {}; console.log(h.c.dim(`  ${d.agentId} · ${f.url || ''} · ${Array.isArray(f.targets) ? f.targets.length : f.targets} target(s)${f.overlay ? ' · drawn on the page' : ''}`)); console.log(f.text || h.c.dim('  (no targets)')); console.log(h.c.dim(`\n  next: idearium field show <n> · idearium field point <n> click${f.overlay ? ' · idearium field off' : ''}`)); } },
  { key: 'field.off', repo: false, usage: 'field off [--on <window>]', about: 'take the field\'s numbers (and any spotlight) off the page',
    req: (a) => _fieldReq(a, { action: 'fieldOff' }),
    print: (d, a, h) => console.log(`${h.c.mint('✓')} the field is off in ${d.agentId}`) },
  { key: 'field.at', repo: false, usage: 'field at <x> <y> [--on <window>]', about: 'what is under one point, top first — what a click there would hit',
    need: (a) => (a.args.length >= 2 && a.args.slice(0, 2).every(v => Number.isFinite(+v)) ? null : '<x> <y> (viewport pixels)'),
    req: (a) => _fieldReq(a, { action: 'at', x: +a.args[0], y: +a.args[1] }),
    print: (d, a, h) => { const st = (d.result && d.result.stack) || []; (Array.isArray(st) ? st : [st]).forEach((e, i) => console.log(`  ${i === 0 ? h.c.mint('z0') : h.c.dim(`z${i}`)} ${e.tag || ''}${e.name ? ` "${e.name}"` : ''}${e.id ? h.c.dim(`  #${e.id}`) : ''}${h.c.dim(`  (${e.x},${e.y}) ${e.w}×${e.h}`)}`)); } },
  { key: 'field.show', repo: false, usage: 'field show <n|selector> [label…] [--on <window>] [--off]', about: 'spotlight a target — a ring on it and the page dimmed around it, with a label',
    need: (a) => (a.flags.off || a.args[0] ? null : '<n> (a number from `idearium field`) or a CSS selector'),
    req: (a) => _fieldReq(a, a.flags.off ? { action: 'spotlight', off: true } : { action: 'spotlight', ...(/^\d+$/.test(a.args[0]) ? { n: +a.args[0] } : { selector: a.args[0] }), ...(a.args.length > 1 ? { label: a.args.slice(1).join(' ') } : {}) }),
    print: (d, a, h) => console.log(d.result && d.result.ok === false ? h.c.coral(`  ${d.result.error || 'not shown'}`) : `${h.c.mint('✓')} ${a.flags.off ? 'spotlight off' : `showing ${a.args[0]}`} in ${d.agentId}`) },
  { key: 'field.point', repo: false, usage: 'field point <n> [click|double|right|move|scroll|type] [--text t] [--via native|eros] [--on <window>]', about: 'act on a numbered target, the way a person\'s pointer would — a covered target is said, never clicked through',
    need: (a) => (/^\d+$/.test(a.args[0] || '') ? (!a.args[1] || ['click', 'double', 'right', 'move', 'scroll', 'type'].includes(a.args[1]) ? null : 'what to do: click, double, right, move, scroll or type') : '<n> (a number from `idearium field`)'),
    req: (a) => _fieldReq(a, { action: 'pointer', n: +a.args[0], do: a.args[1] || 'click', ...(a.flags.text ? { text: String(a.flags.text) } : {}), ...(a.flags.via ? { via: a.flags.via } : {}) }),
    print: (d, a, h) => { const r = d.result || {}; console.log(`${h.c.mint('✓')} ${a.args[1] || 'click'} #${a.args[0]} in ${d.agentId}${r.under && r.under[0] ? h.c.dim(`  (hit ${r.under[0].tag || ''}${r.under[0].name ? ` "${r.under[0].name}"` : ''})`) : ''}${r.note ? `\n  ${h.c.amber(r.note)}` : ''}`); } },
  // §0.59.2 — James: "can you make it so i can use guardian element picker for claude code". The elements he sent with
  // → CLAUDE CODE in the Guardian picker: selector, page, text, a slice of the HTML — what Claude Code needs to act on it.
  { key: 'picks', repo: false, usage: 'picks [--last] [--html]', about: 'the elements James handed to the agents with the Guardian picker (→ CLAUDE CODE): selector, page, text — newest first',
    req: () => ({ system: 'clear-glass', method: 'GET', path: '/cli/picks' }),
    print: (d, a, h) => {
      const ps = (d.picks || []).slice(0, a.flags.last ? 1 : 25);
      if (!ps.length) { console.log(h.c.dim('  nothing picked yet — in Clear Glass: the picker, an element, → CLAUDE CODE')); return; }
      for (const p of ps) {
        console.log(`  ${h.c.amber(`#${p.n}`)} ${h.c.dim(new Date(p.at).toLocaleTimeString('en-GB', { hour12: false }))} ${p.label ? h.c.bold(p.label) + ' ' : ''}${h.c.sky(p.selector)}`);
        console.log(h.c.dim(`      ${p.tag || ''}${p.rect ? ` (${p.rect.x},${p.rect.y}) ${p.rect.w}×${p.rect.h}` : ''} · ${p.title || ''} · ${p.url || ''}`));
        if (p.text) console.log(`      "${p.text.slice(0, 160)}"`);
        if (a.flags.html && p.html) console.log(h.c.dim(`      ${p.html.slice(0, 600)}`));
      }
    } },
  // §0.60.12 — James: "the logins for the agent providers needs to be all the same. the accounts and sign in, isn't wired into
  // the provider tabs in clearglass." A provider tab runs as the provider's default account (Accounts & sign-in). This brings
  // one tab, or every provider's, to it, and says what it did to each. Agents get what the Provider tabs page's button gives a person.
  { key: 'glass.signin', repo: false, usage: 'glass signin [provider]', about: 'bring a provider tab (or every one) to its default account\'s saved sign-in in Clear Glass; says what it did per provider',
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: a.args[0] ? `/providers/${encodeURIComponent(a.args[0])}/account/sync` : '/providers/account/sync', body: {} }),
    print: (d, a, h) => {
      const rows = d.results || [d];
      for (const r of rows) console.log(`  ${r.ok === false ? h.c.coral('✗') : h.c.mint('✓')} ${(r.provider || a.args[0] || '').padEnd(11)} ${r.action || ''}${r.accountId ? h.c.dim(`  as ${r.accountId}`) : ''}${r.why || r.error ? h.c.dim(`  ${r.why || r.error}`) : ''}`);
    } },
  // §0.60.175 PM5 — James: "parse the dom, index each element as blocks … synthesize a fucking map in relation to the weboage to use as a
  // map or reference point for inputs from the cli or the intent. learns over time." Same route as `field` (POST /cli/driver).
  { key: 'page', repo: false, usage: 'page [--on <window>] [--max n]', about: 'the page map of a Clear Glass window: regions, forms (fields, required, submit), actions and headings as short lines, and what changed since the last visit to this kind of page (it learns per site)',
    req: (a) => _fieldReq(a, { action: 'pageMap', ...(a.flags.max ? { maxBlocks: +a.flags.max } : {}) }),
    print: (d, a, h) => { const m = d.result || {}; console.log(h.c.dim(`  ${d.agentId} · ${m.site || m.url || ''} · ${(m.stats && m.stats.blocks) || 0} blocks · visit ${m.visits || 1} · ${m.feel || ''}`)); for (const l of m.lines || []) console.log(`  ${l}`); if (m.note) console.log(h.c.amber(`  ${m.note}`)); console.log(h.c.dim('\n  next: idearium page find <intent…> · idearium page chunks [query] · idearium page scrape')); } },
  { key: 'page.find', repo: false, usage: 'page find <intent…> [--on <window>] [--fresh]', about: 'intent → the blocks on the page to act on, ranked, each with its selector, address, centre (x,y) and why (words, kind, covered, stable here, worked before)',
    need: (a) => (a.args.length ? null : '<intent> (e.g. "type my email", "click apply")'),
    req: (a) => _fieldReq(a, { action: 'pageFind', intent: a.args.join(' '), fresh: !!a.flags.fresh }),
    print: (d, a, h) => { const r = d.result || {}; console.log(h.c.dim(`  ${r.site || ''} · "${r.intent}"${(r.verbs || []).length ? ` · wants ${r.verbs.join('/')}` : ''}`)); (r.targets || []).forEach((t, i) => console.log(`  ${i === 0 ? h.c.mint('→') : ' '} ${h.c.bold(`${t.role}${t.name ? ` "${t.name}"` : ''}`)}  ${h.c.dim(`${t.cx != null ? `(${t.cx},${t.cy}) ` : ''}${t.selector || ''}  ${t.score}`)}\n      ${h.c.dim(`${t.id} · ${t.why.join(' · ')}`)}`)); if (!(r.targets || []).length) console.log(h.c.dim('  (nothing matches)')); console.log(h.c.dim(`\n  after acting: idearium page outcome "${r.intent}" <id> ok|fail`)); } },
  { key: 'page.outcome', repo: false, usage: 'page outcome <intent> <block-id> ok|fail [--on <window>]', about: 'tell the page map what happened when a found block was acted on — it learns for this intent on this kind of page',
    need: (a) => (a.args.length >= 3 ? null : '<intent> <block-id> ok|fail'),
    req: (a) => _fieldReq(a, { action: 'pageOutcome', intent: a.args.slice(0, -2).join(' '), id: a.args[a.args.length - 2], ok: !/^(fail|failed|no|false|0)$/i.test(a.args[a.args.length - 1]) }),
    print: (d, a, h) => { const r = d.result || {}; console.log(r.ok ? h.c.mint(`  learned: "${r.intent}" → ${r.blockId} (${r.score > 0 ? '+' : ''}${r.score})`) : h.c.amber(`  ${r.why}`)); } },
  { key: 'page.chunks', repo: false, usage: 'page chunks [query…] [--on <window>] [--max-chars n]', about: 'the page as chunks of text by section — or only the chunks a query hits (reading, analysing, reverse engineering)',
    req: (a) => _fieldReq(a, { action: 'pageChunks', ...(a.args.length ? { query: a.args.join(' ') } : {}), ...(a.flags['max-chars'] ? { maxChars: +a.flags['max-chars'] } : {}) }),
    print: (d, a, h) => { const r = d.result || {}; for (const c of r.chunks || []) { console.log(h.c.bold(`  ${c.id} ${c.title}`) + h.c.dim(`  ${c.blocks.length} block(s)`)); console.log(String(c.text || '').split('\n').slice(0, 8).map(l => `    ${l}`).join('\n')); } if (!(r.chunks || []).length) console.log(h.c.dim('  (no chunks)')); } },
  { key: 'page.scrape', repo: false, usage: 'page scrape [--json] [--on <window>] [--out file]', about: 'the whole page as markdown by section (or --json: blocks + chunks + map) — the web scraper; --out writes it to a file',
    req: (a) => _fieldReq(a, { action: 'pageScrape', format: a.flags.json ? 'json' : 'md' }),
    print: (d, a, h) => { const r = d.result || {}; const text = r.markdown != null ? r.markdown : JSON.stringify(r, null, 2); if (a.flags.out && a.flags.out !== true) { require('fs').writeFileSync(String(a.flags.out), text); console.log(h.c.mint(`  written: ${a.flags.out} (${text.length} chars)`)); } else console.log(text); } },
  { key: 'field.windows', repo: false, usage: 'field windows', about: 'what the field is doing in each Clear Glass window: its last map, spotlight and pointer, and how lately the page changed',
    req: () => ({ system: 'clear-glass', method: 'GET', path: '/cli/attention' }),
    print: (d, a, h) => _printWindows(d.windows || [], h) },
  // §0.60.219 SP1/SP5 — James, 2026-10-23: "I need site specific settings for the autofill, macros, workflows, passwords/accounts, snowflake,
  // resume state. Cleardriver, agentmesh and guardian setting. Also need a processes screen for background tabs and activity."
  { key: 'site', repo: false, usage: 'site <url> [set <key> <value> | clear <key> | keys]', about: 'one site\'s settings for every Clear Glass feature (autofill, macros, workflows, passwords, network, resume, ClearDriver, Co-pilot, Guardian): each value and where it comes from',
    need: (a) => (!a.args[0] ? '<url> (or keys)' : a.args[1] === 'set' && a.args.length < 4 ? '<url> set <key> <value>' : a.args[1] === 'clear' && !a.args[2] ? '<url> clear <key>' : null),
    personOnly: (a) => (['set', 'clear'].includes(a.args[1]) && ['driver.allowed', 'mesh.enabled', 'guardian.listen', 'guardian.capture', 'network.via'].includes(a.args[2]) ? `${a.args[2]} limits what agents may do on a site: he changes it in Clear Glass (Site settings).` : null),
    req: (a) => {
      const cg = (method, path, body) => ({ system: 'clear-glass', method, path, ...(body ? { body } : {}) });
      if (a.args[0] === 'keys') return cg('GET', '/cli/site-profile');
      const url = /^[a-z]+:\/\//i.test(a.args[0]) ? a.args[0] : `https://${a.args[0]}/`;
      if (a.args[1] === 'set') { const raw = a.args.slice(3).join(' '); let value = raw; try { value = JSON.parse(raw); } catch (_) {} return cg('PUT', '/cli/site-profile', { url, key: a.args[2], value }); }
      if (a.args[1] === 'clear') return cg('DELETE', `/cli/site-profile?url=${encodeURIComponent(url)}&key=${encodeURIComponent(a.args[2])}`);
      return cg('GET', `/cli/site-profile?url=${encodeURIComponent(url)}`);
    },
    print: (d, a, h) => {
      if (d.ok === false) return console.log(h.c.amber(`  ${d.why || d.error}`));
      if (d.keys && !d.origin) { for (const k of d.keys) console.log(`  ${h.c.bold(k.key.padEnd(22))} ${k.type}${k.values ? ` (${k.values.join('|')})` : ''}  ${h.c.dim(k.does)}`); return; }
      if (d.key) return console.log(h.c.mint(`  ${d.origin || d.host}: ${d.key} = ${JSON.stringify(d.value === undefined ? null : d.value)}`));
      if (d.via) return console.log(h.c.mint(`  ${d.host}: network ${d.via}`));
      if (!d.origin) return console.log(h.c.dim('  not a website: no site settings'));
      console.log(h.c.bold(`  ${d.origin}`));
      for (const f of ['autofill', 'macros', 'workflows', 'passwords', 'resume', 'driver', 'mesh', 'guardian']) for (const [k, v] of Object.entries(d[f] || {})) { const from = (d.from || {})[`${f}.${k}`]; console.log(`  ${`${f}.${k}`.padEnd(22)} ${JSON.stringify(v)}  ${from === 'site' ? h.c.mint('this site') : h.c.dim(from)}`); }
      console.log(`  ${'network.via'.padEnd(22)} ${(d.network || {}).via}  ${(d.network || {}).rule ? h.c.mint('this site') : h.c.dim('default')}`);
    } },
  // §JA3 0.60.230 — James, 2026-10-19: "if he doesn't understand, have the element picker popup for me to select the element for him.
  // saves to per site settings ... and updates the autofill." The pick waits on the person in the application's tab.
  { key: 'autofill.pick', repo: false, usage: 'autofill pick <fieldType> [--agent <tab>] [--profile <id>]', about: 'the element picker on a field the autofill missed: he clicks the box for <fieldType> in the application tab; it is checked, saved for that site, and the page is filled again',
    need: (a) => (!a.args[0] ? '<fieldType> (e.g. github, linkedin)' : null),
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: '/cli/autofill/pick', timeoutMs: 5 * 60000, body: { fieldType: a.args[0], agentId: a.flags.agent || 'default', ...(a.flags.profile ? { profileId: a.flags.profile } : {}) } }),
    print: (d, a, h) => {
      if (!d.ok) return console.log(h.c.amber(`  ${d.cancelled ? 'cancelled' : 'not saved'}: ${d.error}`));
      console.log(h.c.mint(`  ${d.origin}: "${d.fieldKey}" → ${d.fieldType}`) + (d.warning ? h.c.amber(`  (${d.warning})`) : ''));
      const f = d.fill || {}; if (f.filled) console.log(`  filled ${f.filled.length}${(f.needsPick?.unplaced || []).length ? ` · still unplaced: ${f.needsPick.unplaced.join(', ')}` : ''}`); else if (f.error) console.log(h.c.amber(`  refill: ${f.error}`));
    } },
  { key: 'autofill.learn', repo: false, usage: 'autofill learn <fieldKey> <fieldType> [--url <page>] [--agent <tab>]', about: 'teach the autofill a field by name: the field\'s label/name/id → what goes there, saved for that site',
    need: (a) => (a.args.length < 2 ? '<fieldKey> <fieldType>' : null),
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: '/cli/autofill/learn', body: { fieldKey: a.args.slice(0, -1).join(' '), fieldType: a.args[a.args.length - 1], agentId: a.flags.agent || 'default', ...(a.flags.url ? { url: a.flags.url } : {}) } }),
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  ${d.origin}: "${d.fieldKey}" → ${d.fieldType}`) : h.c.amber(`  ${d.error}`)) },
  // §JA4 0.60.231 — what the autofill was taught, per site, and its undo (§0.3 reversible)
  { key: 'autofill.learned', repo: false, usage: 'autofill learned [<url>]', about: 'the fields the autofill was taught, per site (by the picker or by name): field → what goes there',
    req: (a) => ({ system: 'clear-glass', method: 'GET', path: `/cli/autofill/learned${a.args[0] ? `?url=${encodeURIComponent(/^[a-z]+:\/\//i.test(a.args[0]) ? a.args[0] : `https://${a.args[0]}/`)}` : ''}` }),
    print: (d, a, h) => { const l = d.learned || []; if (!l.length) return console.log(h.c.dim('  nothing learned yet')); let o = null; for (const r of l) { if (r.origin !== o) { o = r.origin; console.log(h.c.bold(`  ${o}`)); } console.log(`    "${r.fieldKey}" → ${r.fieldType}`); } } },
  { key: 'autofill.forget', repo: false, usage: 'autofill forget <url> <fieldKey>', about: 'forget one taught field on one site: the next fill asks again',
    need: (a) => (a.args.length < 2 ? '<url> <fieldKey>' : null),
    req: (a) => { const url = /^[a-z]+:\/\//i.test(a.args[0]) ? a.args[0] : `https://${a.args[0]}/`; return { system: 'clear-glass', method: 'POST', path: '/cli/autofill/forget', body: { url, fieldKey: a.args.slice(1).join(' ') } }; },
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  ${d.origin}: forgot "${d.fieldKey}"`) : h.c.amber(`  ${d.error}`)) },
  // §0.60.762 — James, 2026-12-06: "create autofill target ... linked to the bookmark/account" · "wire copilot up while you're at it": the
  // elements he made targets with the picker, per site, and their links to an account or a bookmark
  { key: 'autofill.targets', repo: false, usage: 'autofill targets [<url>]', about: 'the autofill targets made with the element picker, per site: uuid, element, its link, account and bookmark',
    req: (a) => ({ system: 'clear-glass', method: 'GET', path: `/cli/autofill/targets${a.args[0] ? `?url=${encodeURIComponent(/^[a-z]+:\/\//i.test(a.args[0]) ? a.args[0] : `https://${a.args[0]}/`)}` : ''}` }),
    print: (d, a, h) => { const l = d.targets || []; if (!l.length) return console.log(h.c.dim('  no targets yet: pick an element, then + AUTOFILL TARGET')); for (const t of l) console.log(`  ${t.uuid.slice(0, 8)}  ${t.label || t.tag || ''}  ${t.selector || t.xpath}\n    ${t.url}${t.account ? `  account ${t.account}` : ''}${t.bookmark ? `  bookmark ${t.bookmark}` : ''}`); } },
  { key: 'autofill.targets.link', repo: false, usage: 'autofill targets link <url> <uuid> [--account <id>] [--bookmark <id>]', about: 'link an autofill target to an account or a bookmark',
    need: (a) => (a.args.length < 2 ? '<url> <uuid>' : null),
    req: (a) => { const url = /^[a-z]+:\/\//i.test(a.args[0]) ? a.args[0] : `https://${a.args[0]}/`; return { system: 'clear-glass', method: 'POST', path: '/cli/autofill/targets/link', body: { url, uuid: a.args[1], ...(a.flags.account !== undefined ? { account: a.flags.account } : {}), ...(a.flags.bookmark !== undefined ? { bookmark: a.flags.bookmark } : {}) } }; },
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  ${d.target.uuid.slice(0, 8)} linked${d.target.account ? ` · account ${d.target.account}` : ''}${d.target.bookmark ? ` · bookmark ${d.target.bookmark}` : ''}`) : h.c.amber(`  ${d.error}`)) },
  { key: 'autofill.targets.forget', repo: false, usage: 'autofill targets forget <url> <uuid>', about: 'forget one autofill target on one site',
    need: (a) => (a.args.length < 2 ? '<url> <uuid>' : null),
    req: (a) => { const url = /^[a-z]+:\/\//i.test(a.args[0]) ? a.args[0] : `https://${a.args[0]}/`; return { system: 'clear-glass', method: 'POST', path: '/cli/autofill/targets/forget', body: { url, uuid: a.args[1] } }; },
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  forgot ${d.uuid.slice(0, 8)}`) : h.c.amber(`  ${d.error}`)) },
  // §AT2 0.60.256 — James, 2026-10-26: "i want to be able to import and export the data." The autofill data as one .autofill file
  // (clear-glass/src/autofill/transfer.js): profiles, the fields learned per site, the last gig. An import merges; undo puts back what it replaced.
  { key: 'autofill.export', repo: false, usage: 'autofill export [--out <file.autofill>]', about: 'the autofill data as one .autofill file (YAML): profiles, the fields learned per site, the last gig; --out writes it, else it is printed',
    req: () => ({ system: 'clear-glass', method: 'GET', path: '/cli/autofill/export' }),
    print: (d, a, h) => { if (!d.ok) return console.log(h.c.amber(`  ${d.error}`)); if (a.flags.out) { require('fs').writeFileSync(String(a.flags.out), d.text); console.log(h.c.mint(`  wrote ${a.flags.out}: ${d.counts.profiles} profile(s), ${d.counts.learned} learned field(s)${d.counts.gig ? ', the gig' : ''}`)); } else console.log(d.text); } },
  { key: 'autofill.import', repo: false, usage: 'autofill import <file.autofill> | autofill import undo', about: 'merge an .autofill file into Clear Glass (a profile is replaced only by a newer copy; learned fields set; the gig taken), keeping what it replaced; `undo` puts that back',
    need: (a) => (!a.args[0] ? '<file.autofill> or undo' : null),
    req: (a) => { if (a.args[0] === 'undo') return { system: 'clear-glass', method: 'POST', path: '/cli/autofill/import/undo', body: {} }; const fs = require('fs'); if (!fs.existsSync(a.args[0])) return { error: `no such file: ${a.args[0]}` }; return { system: 'clear-glass', method: 'POST', path: '/cli/autofill/import', body: { text: fs.readFileSync(a.args[0], 'utf8'), by: 'command' } }; },
    print: (d, a, h) => { if (!d.ok) return console.log(h.c.amber(`  ${d.error}`)); if (d.restored) return console.log(h.c.mint(`  undone: ${d.restored.profiles} profile(s), ${d.restored.learned} learned field(s)${d.restored.gig ? ', the gig' : ''} put back`)); const c = d.counts; console.log(h.c.mint(`  ${c.profilesAdded} added · ${c.profilesReplaced} replaced (newer) · ${c.profilesKept} kept · ${c.learned} learned · ${c.gig ? 'the gig' : 'no gig'}`)); for (const r of d.refused || []) console.log(h.c.amber(`  not taken: ${r.what} ${r.item} — ${r.why}`)); for (const w of d.warnings || []) console.log(h.c.dim(`  ${w}`)); } },
  // §PF 0.60.334 — James, 2026-10-30: "No md. Nodes you can upload and import to the settings page." The .portfolio node as rows, so nexus.command (every agent) can list / import / export it (finishing the backend chain: backend → route → command → UI).
  { key: 'portfolio', repo: false, usage: 'portfolio', about: 'the portfolios (.portfolio nodes) in Clear Glass: name, project count and headline',
    req: () => ({ system: 'clear-glass', method: 'GET', path: '/cli/portfolio' }),
    print: (d, a, h) => { const l = (d && d.portfolios) || []; if (!l.length) return console.log(h.c.dim('  no portfolio — import a .portfolio file in Settings › Autofill › Portfolio')); for (const p of l) console.log(`  ${h.c.gray(String(p.id).slice(0, 12))} ${p.name || ''}  ${h.c.dim(`${(p.items || []).length} project(s)${p.headline ? ' · ' + p.headline : ''}`)}`); } },
  { key: 'portfolio.export', repo: false, usage: 'portfolio export [--out <file.portfolio>]', about: 'the portfolios as one .portfolio file (YAML); --out writes it, else it is printed',
    req: () => ({ system: 'clear-glass', method: 'GET', path: '/cli/portfolio/export' }),
    print: (d, a, h) => { if (!d.ok) return console.log(h.c.amber(`  ${d.error}`)); if (a.flags.out) { require('fs').writeFileSync(String(a.flags.out), d.text); console.log(h.c.mint(`  wrote ${a.flags.out}: ${d.count} portfolio(s)`)); } else console.log(d.text); } },
  { key: 'portfolio.import', repo: false, usage: 'portfolio import <file.portfolio>', about: 'import a .portfolio file into Clear Glass (upsert by id, newer copy wins)',
    need: (a) => (!a.args[0] ? '<file.portfolio>' : null),
    req: (a) => { const fs = require('fs'); if (!fs.existsSync(a.args[0])) return { error: `no such file: ${a.args[0]}` }; return { system: 'clear-glass', method: 'POST', path: '/cli/portfolio/import', body: { text: fs.readFileSync(a.args[0], 'utf8') } }; },
    print: (d, a, h) => { if (!(d.imported && d.imported.length)) return console.log(h.c.amber(`  ${d.error || (d.errors && d.errors[0] && d.errors[0].error) || 'nothing imported'}`)); console.log(h.c.mint(`  ${d.imported.length} portfolio(s): ${d.imported.map(x => x.name + (x.updated ? ' (updated)' : x.kept ? ' (kept)' : '')).join(', ')}`)); for (const e of d.errors || []) console.log(h.c.amber(`  refused: ${e.name} — ${e.error}`)); } },
  // §AD4 0.60.251 — James, 2026-10-25: "need clearglass' fiverr, job application automation, autofill and macros working fully,
  // including with the agents and copilot." The fill, the gig and macros as rows, so nexus.command (every agent) has them.
  { key: 'autofill.profiles', repo: false, usage: 'autofill profiles', about: 'the autofill profiles in Clear Glass: id and label (the identity a fill types in)',
    req: () => ({ system: 'clear-glass', method: 'GET', path: '/cli/autofill/profiles' }),
    print: (d, a, h) => { const l = d.profiles || []; if (!l.length) return console.log(h.c.dim('  no autofill profiles — add one in Settings › Autofill')); for (const p of l) console.log(`  ${h.c.gray(String(p.id).slice(0, 12))} ${p.label || p.name || ''}  ${h.c.dim(`${Object.keys(p.fields || {}).length} fields`)}`); } },
  { key: 'autofill.detect', repo: false, usage: 'autofill detect [--agent <tab>] [--profile <id>]', about: 'preview the fill of the application/form in a tab: which field gets what and how confident; touches nothing',
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: '/cli/autofill/detect', body: { agentId: a.flags.agent || 'default', ...(a.flags.profile ? { profileId: a.flags.profile } : {}) } }),
    print: (d, a, h) => { if (d.error) return console.log(h.c.amber(`  ${d.error}`)); for (const m of d.matches || []) console.log(`  ${String(m.fieldType).padEnd(14)} ${h.c.dim(m.confidence)}  ${m.label || m.name || m.cgId || ''}`); const u = (d.needsPick && d.needsPick.unplaced) || []; if (u.length) console.log(h.c.amber(`  no field takes: ${u.join(', ')} — autofill pick <type>`)); } },
  { key: 'autofill.fill', repo: false, usage: 'autofill fill [--agent <tab>] [--profile <id>] [--min high|medium|low]', about: 'fill the application/form in a tab from an autofill profile and what was taught for that site; sets values only, never submits',
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: '/cli/autofill/fill', body: { agentId: a.flags.agent || 'default', minConfidence: a.flags.min || 'medium', ...(a.flags.profile ? { profileId: a.flags.profile } : {}) } }),
    print: (d, a, h) => { if (d.error) return console.log(h.c.amber(`  ${d.error}`)); console.log(h.c.mint(`  filled ${(d.filled || []).length} of ${d.totalFields || 0}`) + `  ${(d.filled || []).map(f => f.fieldType).join(', ')}`); if ((d.failed || []).length) console.log(h.c.amber(`  failed: ${d.failed.map(f => `${f.fieldType} (${f.error})`).join(', ')}`)); const u = (d.needsPick && d.needsPick.unplaced) || []; if (u.length) console.log(h.c.amber(`  no field took: ${u.join(', ')} — autofill pick <type>`)); } },
  { key: 'gig.fill', repo: false, usage: 'gig fill [--agent <tab>] [--offer "<one line>"] [--profile <id>]', about: 'fill the Fiverr gig editor in a tab: the gig already written, else one written from the Fiverr profile and the offer; never saves or publishes',
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: '/cli/autofill/gig/autofill', timeoutMs: 180000, body: { agentId: a.flags.agent || 'default', offer: a.flags.offer || a.args.join(' ') || '', ...(a.flags.profile ? { profileId: a.flags.profile } : {}) } }),
    print: (d, a, h) => { if (!d.ok) return console.log(h.c.amber(`  ${d.error}`)); console.log(h.c.mint(`  "${d.title}": filled ${(d.filled || []).map(f => f.key).join(', ') || 'nothing'}`) + (d.drafted ? h.c.dim('  (written just now)') : '')); if ((d.leftToCopy || []).length) console.log(h.c.dim(`  left to copy: ${d.leftToCopy.join(', ')}`)); } },
  { key: 'gig.detect', repo: false, usage: 'gig detect [--agent <tab>]', about: 'preview which parts of the written gig the Fiverr editor in a tab would take; touches nothing',
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: '/cli/autofill/gig/detect', body: { agentId: a.flags.agent || 'default' } }),
    print: (d, a, h) => { if (d.error) return console.log(h.c.amber(`  ${d.error}`)); for (const m of d.matches || []) console.log(`  ${String(m.key).padEnd(14)} ${h.c.dim(m.confidence || '')}`); if ((d.leftToCopy || []).length) console.log(h.c.dim(`  left to copy: ${d.leftToCopy.join(', ')}`)); } },
  { key: 'macro.list', repo: false, usage: 'macro list', about: 'the Clear Glass macros: name, url pattern, steps, params',
    req: () => ({ system: 'clear-glass', method: 'GET', path: '/cli/macros' }),
    print: (d, a, h) => { const l = d.macros || []; if (!l.length) return console.log(h.c.dim(d.error ? `  ${d.error}` : '  no macros yet')); for (const m of l) console.log(`  ${String(m.name).padEnd(28)} ${h.c.dim(`${m.urlPattern || '*'} · ${typeof m.steps === 'number' ? m.steps : (m.steps || []).length} steps${(m.params || []).length ? ` · {{${m.params.join('}} {{')}}}` : ''}`)}`); } },
  { key: 'macro.show', repo: false, usage: 'macro show <name>', about: 'one macro: its steps and params',
    need: (a) => (!a.args.length ? '<name>' : null),
    req: (a) => ({ system: 'clear-glass', method: 'GET', path: `/cli/macros/${encodeURIComponent(a.args.join(' '))}` }),
    print: (d, a, h) => { const m = d.macro || d; if (d.error) return console.log(h.c.amber(`  ${d.error}`)); console.log(h.c.bold(`  ${m.name}`) + h.c.dim(`  ${m.urlPattern || '*'}`)); (m.steps || []).forEach((s, i) => console.log(`  ${String(i + 1).padStart(3)}. ${s.action} ${h.c.dim(JSON.stringify(s.data || {}).slice(0, 100))}`)); } },
  { key: 'macro.run', repo: false, usage: 'macro run <name> [key=value ...] [--agent <tab>]', about: 'replay a macro in a tab with its {{params}}: checks its url pattern, snapshots first, stops at the first failed step',
    need: (a) => (!a.args.filter(x => !/^[\w.-]+=/.test(x)).length ? '<name>' : null),
    req: (a) => { const params = {}, name = []; for (const x of a.args) { const m = /^([\w.-]+)=(.*)$/.exec(x); if (m) params[m[1]] = m[2]; else name.push(x); } return { system: 'clear-glass', method: 'POST', path: `/cli/macros/${encodeURIComponent(name.join(' '))}/run`, timeoutMs: 5 * 60000, body: { agentId: a.flags.agent || 'default', params } }; },
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  ${d.macro}: ${d.stepsCompleted} steps done`) : h.c.amber(`  ${d.error}${d.failedAtStep != null ? ` (step ${d.failedAtStep + 1})` : ''}`)) },
  { key: 'macro.record', repo: false, usage: 'macro record [<name>] [--agent <tab>]', about: 'start recording what is done in a tab as a macro (a .macro node from the first second); `macro stop` ends it',
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: '/cli/macros/record/start', body: { agentId: a.flags.agent || 'default', name: a.args.join(' ') || undefined } }),
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  recording "${d.name}" → ${d.file}`) : h.c.amber(`  ${d.error}`)) },
  { key: 'macro.stop', repo: false, usage: 'macro stop [--agent <tab>]', about: 'stop recording a tab: the steps it made (passwords become a {{password}} param) and the .macro file',
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: '/cli/macros/record/stop', body: { agentId: a.flags.agent || 'default' } }),
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  ${(d.steps || []).length} steps → ${d.file}`) + ((d.params || []).length ? h.c.dim(`  params: ${d.params.join(', ')}`) : '') : h.c.amber(`  ${d.error}`)) },
  // 0.60.858 ClearDriver's run (BM2) — James, 2026-12-10: "Clear driver." · 2026-12-06: "like we only load a bookmark by url and the system knows
  // what to do with the request." A job to a bookmark: opened, filled, stopped before submit (never a click); as an agent, so a site's
  // "agents may drive" holds. Switching a site on is his, on Settings › ClearDriver.
  { key: 'glass.cleardriver', repo: false, usage: 'glass cleardriver sites | run (--bookmark <id> | --url <u>) [--account a] [--agent id] name=value… | pick <name> [--agent id]',
    about: 'ClearDriver: the bookmarks and whether each site is on; send a job to a bookmark (opened in its account\'s window, filled, then held or submitted as his settings say, global or per site); pick the field for a name on the page open now',
    need: (a) => { const v = (a.args || [])[0]; if (v === 'sites') return null; if (v === 'pick') return a.args[1] ? null : 'pick <name>';
      if (v === 'run') return (a.flags.bookmark || a.flags.url) && a.args.slice(1).some(x => x.includes('=')) ? null : 'run (--bookmark <id> | --url <u>) name=value…';
      return 'sites | run | pick'; },
    req: (a) => { const [v, ...rest] = a.args;
      if (v === 'sites') return { system: 'clear-glass', method: 'GET', path: '/cli/cleardriver/sites' };
      if (v === 'pick') return { system: 'clear-glass', method: 'POST', path: '/cli/cleardriver/pick', body: { name: rest.join(' '), ...(a.flags.agent ? { agentId: String(a.flags.agent) } : {}) } };
      return { system: 'clear-glass', method: 'POST', path: '/cli/cleardriver/run', body: { text: rest.join('\n'),
        ...(a.flags.bookmark ? { bookmark: String(a.flags.bookmark) } : {}), ...(a.flags.url ? { url: String(a.flags.url) } : {}),
        ...(a.flags.account ? { account: String(a.flags.account) } : {}), ...(a.flags.agent ? { agentId: String(a.flags.agent) } : {}) } }; },
    print: (d, a, h) => { if (d.ok === false) { console.log(h.c.red(d.why || d.error)); return; }
      if (d.bookmarks) { for (const b of d.bookmarks) console.log(`  ${b.allowed ? h.c.mint('on ') : h.c.dim('off')}  ${b.title || b.url}  ${h.c.dim(b.id)}`); return; }
      if (d.fieldKey) { console.log(`${h.c.mint('✓')} "${d.name}" is the field ${d.fieldKey} on ${d.origin}`); return; }
      console.log(`${h.c.mint('✓')} ${d.url}: filled ${(d.filled || []).map(f => f.key).join(', ') || 'nothing'}; ${d.held}`);
      if ((d.failed || []).length) console.log(h.c.red(`  failed: ${d.failed.map(f => `${f.key} (${f.error})`).join(', ')}`));
      if ((d.gaps || []).length) console.log(`  never picked here: ${d.gaps.join(', ')}  ${h.c.dim('(glass cleardriver pick <name>)')}`);
      if ((d.missing || []).length) console.log(`  picked, not on this page: ${d.missing.map(m => m.key).join(', ')}`); } },
  // AC18 0.60.861 — James, 2026-12-10: "adding in the copiliot settings all the provider logins, each login add to the models to can switch to under
  // the chat bar" · "guardian needs to be retired". The provider logins and their models, and asking one (in its own window, no Guardian).
  // Signing in, out and renaming are his, in the chat's ⚙ › Logins.
  { key: 'glass.ai', repo: false, usage: 'glass ai logins | models | ask <web:account> <prompt…>',
    about: 'the provider logins (ChatGPT, Gemini, …) Clear Glass holds, the signed-in ones as models (web:<account>), and asking one in its own window',
    need: (a) => { const v = (a.args || [])[0]; if (v === 'logins' || v === 'models') return null; if (v === 'ask') return a.args[1] && a.args[2] ? null : 'ask <web:account> <prompt…>'; return 'logins | models | ask'; },
    req: (a) => { const [v, m, ...rest] = a.args;
      if (v === 'logins') return { system: 'clear-glass', method: 'GET', path: '/cli/ai/logins' };
      if (v === 'models') return { system: 'clear-glass', method: 'GET', path: '/cli/ai/models' };
      return { system: 'clear-glass', method: 'POST', path: '/cli/ai/ask', body: { model: String(m), prompt: rest.join(' ') } }; },
    print: (d, a, h) => { if (d.ok === false) { console.log(h.c.red(d.why || d.error)); return; }
      if (d.logins) { for (const l of d.logins) { console.log(`${l.name}${l.askable ? '' : h.c.dim('  (sign-in only)')}`); for (const x of l.accounts) console.log(`  ${x.signedIn ? h.c.mint('signed in') : h.c.dim('signed out')}  ${x.label}  ${h.c.dim(x.id)}`); } return; }
      if (d.models) { for (const m of d.models) console.log(`  ${m.label}  ${h.c.dim(m.id)}`); if (!d.models.length) console.log(h.c.dim('  no signed-in login yet')); return; }
      console.log(`${h.c.dim(d.label + ':')} ${d.text}`); } },
  // JA9 0.60.857 — James, 2026-12-07: "like bookmarks. urls in clearglass. wyas to make it easy." Set a bookmark's whole tag list (tag a job
  // board "jobs" and JA6's boards finds it); no tags clears them. The screen is Library › Bookmarks' Tags box.
  { key: 'glass.bookmark-tags', repo: false, usage: 'glass bookmark-tags <bookmark id> [tag…]', about: 'set a Clear Glass bookmark\'s tags (the whole list; none clears them). Tag job boards "jobs" for opp boards',
    need: (a) => ((a.args || []).length ? null : '<bookmark id> [tag…]'),
    req: (a) => ({ system: 'clear-glass', method: 'PUT', path: `/cli/bookmarks/${encodeURIComponent(a.args[0])}/tags`, body: { tags: a.args.slice(1).join(' ').split(/[\s,]+/).filter(Boolean) } }),
    print: (d, a, h) => { if (d.error) { console.log(h.c.red(d.error)); return; } console.log(`${h.c.mint('✓')} ${d.bookmark.title || d.bookmark.url}: ${(d.tags || []).join(', ') || h.c.dim('no tags')}`); } },
  { key: 'glass.about', repo: false, usage: 'glass about [--check]', about: 'which Nexus, Clear Glass and Electron are running; --check asks whether a newer Electron, Clear Glass or Nexus exists (read-only, installs nothing)',
    req: (a) => ({ system: 'clear-glass', method: 'GET', path: a.flags && a.flags.check ? '/cli/about/check' : '/cli/about' }),
    print: (d, a, h) => {
      const i = d.info || d; console.log(h.c.bold(`  Nexus ${i.nexus || '?'} · Clear Glass ${i.clearGlass || '?'} · Electron ${i.electron || '?'} (Chrome ${i.chrome || '?'}, Node ${i.node || '?'}) · ${i.platform || ''}`));
      for (const k of ['electron', 'clearGlass', 'nexus']) { const x = d[k]; if (!x || typeof x !== 'object') continue; console.log(`  ${k.padEnd(11)} ${x.error ? 'could not check: ' + x.error : (x.newer ? h.c.yellow(`newer: ${x.latest} (you have ${x.current})`) : `up to date (${x.latest})`)}`); }
    } },
  // 0.60.275 KB2 — James, 2026-10-28: "any way you can add all of that to the keybindings. like elements to keys, per site?"
  { key: 'glass.keys', repo: false, usage: 'glass keys [<site url>] | glass keys bind <site url> <keys> click|choose|key|macro [--selector s] [--option o] [--key k] [--macro name] [--part gig-part] | glass keys unbind <site url> <keys>',
    about: 'keys bound to elements, per site: on that site the key clicks the element, chooses an option in its dropdown, presses a key in the page, or runs a macro (it wins over a global shortcut there)',
    req: (a) => {
      const [op, url, accel, what] = a.args || [];
      if (op === 'bind') return { system: 'clear-glass', method: 'POST', path: '/cli/site-keys', body: { url, accel, binding: { do: what, selector: a.flags.selector, option: a.flags.option, key: a.flags.key, macro: a.flags.macro, label: a.flags.label, part: a.flags.part } } };
      if (op === 'unbind') return { system: 'clear-glass', method: 'POST', path: '/cli/site-keys/remove', body: { url, accel } };
      return { system: 'clear-glass', method: 'GET', path: `/cli/site-keys${op ? `?url=${encodeURIComponent(op)}` : ''}` };
    },
    print: (d, a, h) => {
      if (d.error) return console.log(h.c.amber(`  ${d.error}`));
      if (d.ok && d.accel) return console.log(h.c.mint(`  ${d.origin} · ${d.accel}${d.binding ? ` → ${d.binding.do}` : ' removed'}`));
      const all = d.siteKeys || {}; const sites = Object.keys(all);
      if (!sites.length) return console.log(h.c.gray('  no keys bound to elements yet'));
      for (const o of sites) { console.log(h.c.bold(`  ${o}`)); for (const [k, b] of Object.entries(all[o])) console.log(`    ${h.c.mint(k.padEnd(14))} ${b.do}${b.option ? ` "${b.option}"` : ''}${b.key ? ` ${b.key}` : ''}${b.macro ? ` ${b.macro}` : ''}${b.selector ? h.c.dim(`  ${b.selector}`) : ''}`); }
    } },
  // 2026-10-30 UG4 — James: "it needs to be universal for all dom elements ... per site settings, macros and automation features."
  // 2026-10-30 AC2 — James: "look at the accessability. needs to actually hook into the back end settings." An agent has what the popup has.
  { key: 'glass.a11y', repo: false, usage: 'glass a11y | glass a11y keep <class:name|attr:name|rule:selector> [--off] | glass a11y open <n>',
    about: "the accessibility look of the page open in Clear Glass, traced to the rules that paint it and what switches them on; keep one off on the site (its setting accessibility.keepOff, applied at every load), or open the site's own accessibility control",
    req: (a) => {
      const [op, ...rest] = a.args || []; const f = a.flags || {};
      if (op === 'keep') return { system: 'clear-glass', method: 'POST', path: '/cli/site-a11y', body: { op: 'keep', entry: rest.join(' '), on: !f.off } };
      if (op === 'open') return { system: 'clear-glass', method: 'POST', path: '/cli/site-a11y', body: { op: 'open', n: Number(rest[0]) } };
      return { system: 'clear-glass', method: 'POST', path: '/cli/site-a11y', body: { op: 'trace' } };
    },
    print: (d, a, h) => {
      if (d.ok === false || d.error) return console.log(h.c.amber(`  ${d.error}`));
      if (d.opened) return console.log(h.c.mint(`  opened ${d.opened}`));
      if (d.entry) return console.log(h.c.mint(`  ${d.origin} · ${d.entry} ${d.on ? 'kept off' : 'no longer kept off (reloaded)'} · keepOff: ${d.keepOff.join(' | ') || 'none'}`));
      if (d.link) console.log(`  link: ${d.link.color} on ${d.link.background}${d.forced && d.forced.colors ? h.c.amber('  (system forced colours on)') : ''}`);
      for (const t of d.triggers || []) console.log(`  ${t.kind}:${t.name}${t.value ? `=${t.value}` : ''} on ${t.on}${(d.keepOff || []).includes(`${t.kind}:${t.name}`) ? h.c.mint('  kept off') : ''}`);
      for (const r of d.rules || []) console.log(`  rule:${r.selector}  ${Object.keys(r.props).join(',')}  ${h.c.gray(r.sheet)}`);
      for (const c of d.controls || []) console.log(`  control ${c.n}: ${c.label} (${c.kind})`);
      if (!(d.triggers || []).length && !(d.rules || []).length) console.log(h.c.gray(`  no readable rule paints the links this way${(d.unreadable || []).length ? ` (${d.unreadable.length} sheet(s) unreadable)` : ''}`));
    } },
  { key: 'glass.gates', repo: false, usage: 'glass gates [<site url>] | glass gates add <site url> --selector s [--value v | --equals v | --matches /re/ | --shows o | --checked true|false | --text t | --visible true | --gone true] [--page glob] [--label name] | glass gates remove <site url> <id> | glass gates check [--id id]',
    about: 'gates on any element, per site or page: blocks your pipelines, workflows and macros wait on (a pipeline task gate, Wait at a gate, a macro step gate use:<id>); check runs yours on the page open in Clear Glass',
    req: (a) => {
      const [op, url, id] = a.args || [];
      const f = a.flags || {}, b = (v) => (v === 'true' ? true : v === 'false' ? false : v);
      if (op === 'add') { const gate = {}; for (const k of ['selector', 'value', 'equals', 'matches', 'shows', 'text', 'page', 'label']) if (f[k] != null) gate[k] = String(f[k]); for (const k of ['checked', 'visible', 'gone']) if (f[k] != null) gate[k] = b(String(f[k])); return { system: 'clear-glass', method: 'POST', path: '/cli/site-gates', body: { url, gate } }; }
      if (op === 'remove') return { system: 'clear-glass', method: 'POST', path: '/cli/site-gates/remove', body: { url, id } };
      if (op === 'check') return { system: 'clear-glass', method: 'POST', path: '/cli/site-gates/check', body: f.id ? { id: String(f.id) } : {} };
      return { system: 'clear-glass', method: 'GET', path: `/cli/site-gates${op ? `?url=${encodeURIComponent(op)}` : ''}` };
    },
    print: (d, a, h) => {
      if (d.error) return console.log(h.c.amber(`  ${d.error}`));
      if (d.open !== undefined && d.checks !== undefined) return console.log(d.open ? h.c.mint(`  open · ${d.checks} gate(s) · ${d.saw}`) : h.c.amber(`  closed · ${d.saw}`));
      if (d.ok && d.gate) return console.log(h.c.mint(`  ${d.origin} · ${d.gate.id} saved`));
      if (d.ok && d.id) return console.log(h.c.mint(`  ${d.origin} · ${d.id} removed`));
      const all = d.siteGates || {}; const sites = Object.keys(all);
      if (!sites.length) return console.log(h.c.gray('  no gates of yours yet (pick an element › Gate this element)'));
      for (const o of sites) { console.log(`  ${o}`); for (const g of all[o]) console.log(`    ${g.id}  ${g.label || ''}  ${JSON.stringify(Object.fromEntries(Object.entries(g).filter(([k]) => !['id', 'label'].includes(k))))}`); }
    },
  },
  { key: 'glass.processes', repo: false, usage: 'glass processes', about: 'what is running in Clear Glass: each process with its tabs and background tabs, memory and CPU (ending one is his, in the Processes window)',
    req: () => ({ system: 'clear-glass', method: 'GET', path: '/cli/processes' }),
    print: (d, a, h) => {
      const t = d.totals || {}; console.log(h.c.bold(`  ${t.processes || 0} processes · ${t.memoryMB || 0} MB · ${t.cpu || 0}% CPU · ${t.backgroundTabs || 0} background tabs`)); if (d.why) console.log(h.c.amber(`  ${d.why}`));
      for (const r of d.rows || []) { console.log(`  ${String(r.pid).padStart(6)} ${r.kind.padEnd(15)} ${String(r.memoryMB == null ? '?' : r.memoryMB).padStart(7)} MB ${String(r.cpu == null ? '?' : r.cpu).padStart(5)}%  ${h.c.dim(r.title || r.url || '')}`); for (const tb of (r.tabs || []).slice(1)) console.log(h.c.dim(`         └ ${tb.kind} ${tb.title || tb.url || ''} (page ${tb.webContentsId})`)); }
    } },
  { key: 'glass.activity', repo: false, usage: 'glass activity [--kind nav|bgtab|driver|macro|workflow|download|error|process] [--origin https://site] [--limit n]', about: 'what just happened in Clear Glass, newest first: pages loaded, background tabs, the driver, macros, workflows, downloads, errors',
    req: (a) => ({ system: 'clear-glass', method: 'GET', path: `/cli/activity?limit=${+a.flags.limit || 50}${a.flags.kind ? `&kind=${encodeURIComponent(a.flags.kind)}` : ''}${a.flags.origin ? `&origin=${encodeURIComponent(a.flags.origin)}` : ''}` }),
    print: (d, a, h) => { for (const e of d.events || []) console.log(`  ${new Date(e.ts).toLocaleTimeString()} ${(e.level === 'error' ? h.c.amber : (x) => x)(e.kind.padEnd(13))} ${e.what}  ${h.c.dim(e.by)}`); if (!(d.events || []).length) console.log(h.c.dim('  (nothing yet)')); } },
  // §FN2 0.59.0 — Nexus Nerve, the attention layer (lib/nerve, served by cortex): the field's regime, which systems are
  // present, and each Clear Glass window's focus. Read-only — Nerve shows, it never acts.
  { key: 'nerve', repo: false, usage: 'nerve', about: 'Nexus Nerve: the field\'s regime, which systems are present, and where each window\'s attention is',
    req: () => ({ system: 'cortex', method: 'GET', path: '/nerve/snapshot' }),
    print: (d, a, h) => {
      const f = ((d.nodes || [])[0] || {}).health || {};
      console.log(`  ${h.c.bold(f.regime || 'stable')} · coherence ${(+f.coherence || 0).toFixed(2)} · friction ${(+f.friction || 0).toFixed(2)} · entropy ${(+f.entropy || 0).toFixed(2)}${(d.stresses || []).length ? h.c.amber(` · ${d.stresses.length} stress`) : ''}`);
      const pres = (d.nodes || []).map(n => `${(n.presence && n.presence.status) === 'live' ? h.c.mint('●') : h.c.dim('○')} ${n.id}`);
      if (pres.length) console.log(`  ${pres.join('  ')}`);
      _printWindows(d.windows || [], h);
    } },
  // §0.59.1 — James: "all of the over 1000 specs, map onto whats done, and what isn't or make a tool to check."
  // §0.59.3 — James: "maybe even like a raw idea dump. like where i can type it all or send it from a cli or copilot". Into the
  // Void through the running Idearium, his words verbatim (the Void never rewrites an idea). Several ideas at once: one per
  // line with --lines. Copilot reaches it through nexus.command ("dump …").
  { key: 'dump', repo: false, usage: 'dump <text…> [--lines]', about: 'drop an idea (or many, one per line with --lines) into the Void — verbatim, sorted later',
    need: (a) => (a.args.join(' ').trim() ? null : '<text>'),
    req: (a) => {
      const text = a.args.join(' ').trim();
      const many = a.flags.lines ? text.split(/\s*(?:\n|\\n|;;)\s*/).map(t => t.trim()).filter(Boolean) : [text];
      if (many.length === 1) return { method: 'POST', path: '/api/void/idea', body: { text: many[0] } };
      return { method: 'POST', path: '/api/void/ideas', body: { texts: many } };
    },
    print: (d, a, h) => { const n = d.ideas ? d.ideas.length : 1; console.log(`${h.c.mint('✓')} ${n} idea${n === 1 ? '' : 's'} in the Void${d.idea ? h.c.dim(`  ${d.idea.uuid}`) : ''}`); } },
  { key: 'census', repo: false, usage: 'census [--verdict claimed|verified|contradicted|built?|open] [--specs built|partial|unbuilt|doc|unregistered|all] [--limit n] [--report]',
    about: 'every phase and spec checked against the tree: done and proven, done and only claimed, done but its files are gone, open but looks built; specs built / partial / unbuilt',
    req: (a) => ({ method: 'GET', timeoutMs: 60000, path: `/api/census${qs(a.flags, ['verdict', 'specs', 'limit', 'report'])}` }),
    print: (d, a, h) => {
      if (a.flags.report) { process.stdout.write(d.report || ''); return; }
      console.log(`  ${d.text}`);
      const ph = d.phases || {}, sp = d.specs || {};
      const show = (title, rows, fmt) => { if (!rows || !rows.length) return; console.log(`\n  ${h.c.bold(title)} (${rows.length})`); for (const r of rows) console.log(`    ${fmt(r)}`); };
      show('done, but files it names are gone', ph.contradicted, p => `${h.c.coral(p.id)} ${h.c.dim(p.map)} — ${p.evidence.missing.slice(0, 3).join(', ')}`);
      show('open, but looks built (check, then mark)', ph.builtMaybe, p => `${h.c.amber(p.id)} ${h.c.dim(p.map)} — ${p.evidence.testsFound.join(', ')}`);
      show(`phases: ${a.flags.verdict}`, ph.rows, p => `${p.id} ${h.c.dim(p.map)}`);
      show(`specs: ${a.flags.specs}`, sp.rows, s => `${s.path} ${h.c.dim(`${s.system} · ${s.verdict}${s.registered ? '' : ' · not registered'}`)}`);
      console.log(h.c.dim('\n  full report: idearium census --report'));
    } },
  { key: 'store', repo: false, usage: 'store', about: 'the shared memory store by its files: each table\'s size, append segments, cap and archive (cortex)',
    req: () => ({ system: 'cortex', method: 'GET', path: '/api/store' }),
    print: (d, a, h) => {
      const mb = (b) => `${(b / 1048576).toFixed(1)}MB`;
      for (const t of (d.tables || []).slice(0, parseInt(a.flags.limit || '25', 10) || 25)) console.log(`  ${String(t.table).padEnd(34)} ${mb(t.baseBytes + t.segmentBytes).padStart(8)}${t.segments ? h.c.dim(`  ${t.segments} segment(s)`) : ''}${t.cap ? h.c.sky(`  cap ${t.cap}`) : ''}${t.archiveDays ? h.c.dim(`  archive ${t.archiveDays} day(s) ${mb(t.archiveBytes)}`) : ''}`);
      if (d.totals) console.log(h.c.dim(`\n  ${mb(d.totals.bytes)} live · ${mb(d.totals.archiveBytes)} archived · ${d.dir}`));
    } },
  { key: 'ollama.tape', repo: false, usage: 'ollama tape [<run>] [--chars n]', about: 'every Ollama call recorded: the runs, or one run\'s macro — each call asked and answered, in order',
    req: (a) => ({ system: 'ollama', method: 'GET', path: a.args[0] ? `/api/tape/${encodeURIComponent(a.args[0])}${a.flags.chars ? `?chars=${a.flags.chars}` : ''}` : '/api/tape' }),
    print: (d, a, h) => {
      if (!a.args[0]) {
        if (d.replaying) console.log(h.c.amber(`  replaying from the tape: ${d.replaying}`));
        if (!(d.runs || []).length) { console.log(h.c.gray('  nothing recorded yet')); return; }
        for (const r of d.runs) console.log(`  ${h.c.amber(String(r.run).slice(0, 14).padEnd(14))} ${h.c.dim(when(r.last))}  ${String(r.calls).padStart(3)} call(s)${r.failed ? h.c.coral(` ${r.failed} failed`) : ''}  ${h.c.dim(`${(r.ms / 1000).toFixed(1)}s · ${r.models.join(', ')} · ${r.hat || r.callers.join(', ')}`)}`);
        console.log(h.c.dim(`\n  one run: idearium ollama tape <run> · replay it without Ollama: NEXUS_OLLAMA_REPLAY=<run>`));
        return;
      }
      (d.steps || []).forEach((s, i) => {
        console.log(`\n  ${h.c.bold(`${i + 1}.`)} ${h.c.dim(when(s.at))} ${s.op} ${h.c.sky(s.model)} ${h.c.dim(`seed ${s.seed} · ${s.caller}`)}${s.timings && s.timings.tokensPerSec ? h.c.dim(` · ${s.timings.tokensPerSec} tok/s`) : ''}${s.ok ? '' : h.c.coral(` ✗ ${s.error}`)}`);
        if (s.prompt) console.log(`     ${h.c.dim('asked')}  ${String(s.prompt).replace(/\s+/g, ' ').slice(0, 300)}`);
        if (s.answer) console.log(`     ${h.c.dim('answer')} ${String(s.answer).replace(/\s+/g, ' ').slice(0, 300)}`);
        if (s.toolCalls) console.log(`     ${h.c.dim('tools')}  ${s.toolCalls.map(t => t.name).join(', ')}`);
      });
    } },
  { key: 'models', repo: false, usage: 'models', about: 'the Ollama models installed, their sizes, what is loaded — and which fit in memory now',
    req: () => ({ system: 'ollama', method: 'GET', path: '/api/models' }),
    print: (d, a, h) => {
      const RM = require('../../../../lib/resource-monitor.js');
      for (const m of d.models || []) {
        const size = d.sizes && d.sizes[m]; const fit = RM.fitsModel({ model: m, bytes: size, loaded: d.loaded || [] });
        const loaded = (d.loaded || []).some(x => x.name === m);
        console.log(`  ${fit.fits ? h.c.mint('✓') : h.c.coral('✗')} ${m.padEnd(48)} ${h.c.dim(size ? `${(size / 1073741824).toFixed(1)}GB` : '?')}${loaded ? h.c.sky(' loaded') : ''}${m === d.active ? h.c.amber(' default') : ''}${fit.fits ? '' : h.c.dim(`  ${fit.why}`)}`);
      }
    } },
  // ── 0.59.12 — James: "the nexus> is for you. not me. give yourself the tools using nexus>. dude...." What the agent in a
  //    chat Clear Glass watches needs to work on his machine: show him a page, and read (never write) logs, files and the
  //    tree. `local` rows run in the process that hears the line (lib/nexus-read.js); secrets refused, keys redacted. ──
  // §ER2/ER4 0.60.253 — James, 2026-10-25: "can you hook erosmanceros into snowflake, accounts manager, and the dom mutator."
  { key: 'eros.open', repo: false, usage: 'eros open <url> [--snowflake | --account <accountId>]', about: 'a page for ErosmancerOS to drive like a person: through Snowflake, signed in as one of his accounts (at its pace), or plain — opened by Clear Glass, then Eros attaches to exactly that page',
    need: (a) => (!a.args[0] ? '<url>' : null),
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: '/cli/eros/open', timeoutMs: 150000, body: { url: /^[a-z]+:\/\//i.test(a.args[0]) ? a.args[0] : `https://${a.args[0]}`, via: a.flags.snowflake ? 'snowflake' : a.flags.account ? 'account' : 'plain', ...(a.flags.account ? { accountId: String(a.flags.account) } : {}) } }),
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  ${d.agentId}`) + h.c.dim(`  ${d.via}${d.accountId ? ` ${d.accountId}` : ''} · Eros tab ${String(d.tabId).slice(0, 8)} · pace ${d.profile} · ${d.url}`) : h.c.amber(`  ${d.error}`)) },
  { key: 'eros.tabs', repo: false, usage: 'eros tabs', about: 'ErosmancerOS\'s tabs: each with the Clear Glass agent it is (or none) and the pace it moves at',
    req: () => ({ system: 'clear-glass', method: 'GET', path: '/cli/eros/tabs' }),
    print: (d, a, h) => { if (!d.ok) return console.log(h.c.amber(`  ${d.error}`)); for (const t of d.tabs || []) console.log(`  ${h.c.gray(String(t.targetId).slice(0, 8))} ${(t.agentId || h.c.dim('(no agent)')).toString().padEnd(22)} ${h.c.dim(`${t.profile || ''} ${t.url}`)}`); } },
  { key: 'eros.pace', repo: false, usage: 'eros pace <accountId> <precise|cautious|exploratory|turbo|default>', about: 'the pace ErosmancerOS moves at in that account\'s pages (its pointer and its keys); default clears it',
    need: (a) => (a.args.length < 2 ? '<accountId> <pace>' : null),
    req: (a) => ({ system: 'clear-glass', method: 'PUT', path: `/cli/accounts/${encodeURIComponent(a.args[0])}`, body: { updates: { erosProfile: a.args[1] === 'default' ? null : a.args[1] } } }),
    print: (d, a, h) => console.log(d.error ? h.c.amber(`  ${d.error}`) : h.c.mint(`  ${d.label || d.id}: ${d.erosProfile || 'default'}`)) },
  // 2026-11-05 ES1/ES3 — James: "can you expand erosmanceros. add as much human ledgible options as possible, inscluding adding typescripts,
  //   threats, etc, all cli first, then into the browser.html." Its options and its threats in plain words, through Clear Glass's door.
  { key: 'eros.options', repo: false, usage: 'eros options', about: 'every ErosmancerOS option in plain words: what it does, its value, its default, and whether a change applies now or at the next connect',
    req: () => ({ system: 'clear-glass', method: 'GET', path: '/cli/eros/options' }),
    print: (d, a, h) => { if (!d.ok) return console.log(h.c.amber(`  ${d.error}`)); let sec = null;
      for (const o of d.options || []) { if (o.section !== sec) { sec = o.section; console.log(h.c.mint(`\n  ${sec}`)); }
        console.log(`  ${h.c.gray(o.key.padEnd(30))} ${o.words}: ${Array.isArray(o.value) ? o.value.join(' > ') : o.value}${o.changed ? h.c.amber(' (yours)') : h.c.dim(' (default)')}${o.when === 'live' ? '' : h.c.dim(' · at connect')}`);
        console.log(h.c.dim(`  ${''.padEnd(30)} ${o.does}`)); }
      if ((d.fixed || []).length) { console.log(h.c.mint('\n  Fixed in its code (Edit ErosmancerOS to change)')); for (const f of d.fixed) console.log(`  ${h.c.gray(f.key.padEnd(30))} ${JSON.stringify(f.value)}  ${h.c.dim(f.does)}`); } } },
  { key: 'eros.set', repo: false, usage: 'eros set <option> <value | default>', about: 'set one ErosmancerOS option (eros options lists them); default puts it back; a bad value is refused with the allowed ones',
    need: (a) => (a.args.length < 2 ? '<option> <value>' : null),
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: '/cli/eros/options', body: a.args[1] === 'default' ? { key: a.args[0], reset: true } : { key: a.args[0], value: a.args.slice(1).join(' ') } }),
    print: (d, a, h) => console.log(d.ok ? h.c.mint(`  ${d.words || d.key}: ${Array.isArray(d.value) ? d.value.join(' > ') : d.value}`) + h.c.dim(`  ${d.applied ? `applied ${d.applied}` : d.note}`) : h.c.amber(`  ${d.error}`)) },
  { key: 'eros.threats', repo: false, usage: 'eros threats', about: 'what ErosmancerOS sees on its pages that is hostile (Cloudflare, CAPTCHAs, rate limits, fingerprinting), in plain words; a check a person answers pauses a running macro and is handed to him — nothing is done to get past it',
    req: () => ({ system: 'clear-glass', method: 'GET', path: '/cli/eros/threats' }),
    print: (d, a, h) => { if (!d.ok) return console.log(h.c.amber(`  ${d.error}`)); if (!(d.threats || []).length) return console.log(h.c.dim('  nothing hostile seen'));
      for (const t of d.threats) { console.log(`  ${h.c.gray(String(t.tab).slice(0, 8))} ${t.level} (${t.score}/100)`); for (const s of t.signals) console.log(`    ${s.what}${h.c.dim(` — ${s.then}`)}`); } } },
  { key: 'glass.open', repo: false, usage: 'glass open <url>', about: 'show James a page in Clear Glass: the window already on that site comes to the front, else the main window goes there, else a new one',
    need: (a) => (a.args[0] ? null : '<url>'),
    req: (a) => ({ system: 'clear-glass', method: 'POST', path: '/cli/open', body: { url: /^[a-z][\w+.-]*:\/\//i.test(a.args[0]) ? a.args[0] : `${/^(?:localhost|127\.|\d+\.\d+\.\d+\.\d+)/.test(a.args[0]) ? 'http' : 'https'}://${a.args[0]}` } }),   // a local system is plain http
    print: (d) => console.log(`  ${d.reused ? 'brought to the front' : d.navigated ? 'the main window went to' : 'opened'} ${d.url}${d.agentId ? `  (window ${d.agentId})` : ''}`) },
  // §RC1 0.60.261 — James, 2026-10-26: "what if we have a tool for the agents to capture the recent event ledger or orchastrator? using the
  // .response nodes, chat ledgers for the repo, and log for context. for persistent memory?" The same read as nexus.recall.tool
  { key: 'recall', repo: false, usage: 'recall [--sources activity,runs,ledger,responses,chats,log] [--repo <uuid>] [--agent a] [--grep w] [--log errors|autopilot] [--limit n] [--budget chars]', about: 'what just happened, in one compact read: the event ledger, a repo\'s runs, the orchestrator ledger, the newest agent replies, the chat ledgers, a log; each source says ok or why not',
    maxChars: 30000,
    local: async (a) => require('../../../../inference/agent-tools/tools/nexus/recall.js').recall({ sources: a.flags.sources ? String(a.flags.sources).split(',') : null, repo: a.flags.repo, agent: a.flags.agent, grep: a.flags.grep, log: a.flags.log, limit: a.flags.limit, budget: a.flags.budget, failedOnly: !!a.flags.failed }),
    print: (d) => console.log(d.text) },
  { key: 'log', repo: false, usage: 'log [autopilot|errors|<path>.log] [--lines n] [--grep pattern]', about: 'the end of a Nexus log (autopilot by default; errors = data/error.log), keys redacted',
    maxChars: 8000,
    local: (a) => require('../../../../lib/nexus-read.js').tailLog(a.args[0] || 'autopilot', { lines: a.flags.lines, grep: a.flags.grep }),
    print: (d) => console.log(d.text) },
  { key: 'file', repo: false, usage: 'file <path> [--from n] [--lines n]', about: 'read a file (or list a folder) of the Nexus tree, numbered — never a secret, under data/ only logs',
    need: (a) => (a.args[0] ? null : '<path>'), maxChars: 8000,
    local: (a) => require('../../../../lib/nexus-read.js').readFile(a.args[0], { from: a.flags.from, lines: a.flags.lines }),
    print: (d) => console.log(d.text) },
  { key: 'grep', repo: false, usage: 'grep <pattern> [--path dir] [--limit n]', about: 'search the Nexus code for a pattern: file:line: text (no node_modules, data or archive)',
    need: (a) => (a.args[0] ? null : '<pattern>'), maxChars: 8000,
    local: (a) => require('../../../../lib/nexus-read.js').grep(a.args.join(' '), { path: a.flags.path, limit: a.flags.limit }),
    print: (d) => console.log(d.text) },
  // §0.60.60 NP9 — James, 2026-10-15: "add support for snowflake, using cli, then you can add the commands to the agents, or make agent tools."
  // Routes and the Snowflake/Tor transport (clear-glass/src/net). Reading is open to agents; CHANGING a route or the transport is a person's act
  // (an agent that could remove a rule could quietly send his traffic direct), so personOnly refuses it for the nexus.command tool.
  // §0.60.85 PI5b — James, 2026-10-16: "build it." The chat crawler (clear-glass/src/chats/): CLI first, then Settings. Starting it is a person's act.
  { key: 'chat-crawl', repo: false, usage: 'chat-crawl <status|start|stop> [<provider:accountId>]', about: 'the personal-chat crawler: reads an account\'s chat list, then each chat once, then only new or changed ones; off until the account\'s switch is on in Settings > Chat capture',
    need: (a) => { const v = a.args[0] || 'status'; if ((v === 'start' || v === 'stop') && !a.args[1]) return '<provider:accountId> (like chatgpt:a1)'; return null; },
    personOnly: (a) => (['start', 'stop'].includes(a.args[0]) ? 'starting the crawler visits his own account\'s chats at volume: it is his call, per account. Ask him to run it or switch the account on in Settings > Chat capture.' : null),
    req: (a) => { const v = a.args[0] || 'status'; const cg = (method, path, body) => ({ system: 'clear-glass', method, path, ...(body ? { body } : {}) });
      if (v === 'start') return cg('POST', '/cli/chats/crawl/start', { account: a.args[1], ...(a.flags.partition ? { partition: String(a.flags.partition) } : {}) });
      if (v === 'stop') return cg('POST', '/cli/chats/crawl/stop', { account: a.args[1] });
      return cg('GET', '/cli/chats/crawl/status' + (a.args[1] ? `?account=${encodeURIComponent(a.args[1])}` : '')); },
    print: (d, a, h) => {
      if (d.ok === false) { console.log(`${h.c.amber('✗')} ${d.error || 'failed'}`); return; }
      const one = (x) => { const au = x.audit || {}; console.log(`  ${(x.account || '').padEnd(16)} ${x.running ? 'running' : 'idle   '} ${String(x.phase || '').padEnd(10)} ${x.status || ''}${x.pausedReason ? ` (${x.pausedReason})` : ''} · listed ${au.listed || 0} · logged ${au.logged || 0} · failed ${(au.failed || []).length} · pending ${(au.pending || []).length}${au.nothingMissed ? ' · nothing missed' : ''}`); };
      if (d.started) console.log(`  started ${d.started}`); else if (d.stopping) console.log(`  stopping ${d.stopping}`); else if (d.accounts) { if (!d.accounts.length) console.log('  no crawler has been started in this session'); d.accounts.forEach(one); } else one(d); } },
  { key: 'nexus-release', repo: false, usage: 'nexus-release <status|fetch>', about: 'the latest Nexus release and COS: status says what is out, what COS has and what a fetch would do (downloads nothing); fetch puts the zip in COS\'s inbox, checked against the published SHA256SUMS. COS\'s update policy decides what happens next',
    need: () => null,
    personOnly: (a) => (a.args[0] === 'fetch' ? 'fetching a release puts new code on his machine (COS then installs it, and switches by itself under update.policy auto). It is his call: ask him to run it.' : null),
    req: (a) => { const v = a.args[0] || 'status'; if (v === 'fetch') return { system: 'clear-glass', method: 'POST', path: '/cli/releases/fetch', body: {}, timeoutMs: 600000 }; return { system: 'clear-glass', method: 'GET', path: '/cli/releases/status', timeoutMs: 30000 }; },
    print: (d, a, h) => {
      if (d.ok === false) { console.log(`${h.c.amber('✗')} ${d.error || 'failed'}`); return; }
      if (d.action) { console.log(d.action === 'delivered' ? `  delivered ${d.version} (${(d.bytes / 1048576).toFixed(1)} MB) · ${d.reason}` : `  nothing to do: ${d.reason}`); return; }
      console.log(`  latest ${d.latest}${d.publishesChecksum ? '' : ' (publishes no SHA256SUMS)'} · COS has ${d.installed.length ? d.installed.join(', ') : 'nothing'}${d.current ? ` (current ${d.current})` : ''} · inbox ${d.inboxPending} waiting\n  a fetch would: ${d.would}`); } },
  // AB4 (0.60.183) — James, 2026-10-21: "can you make a full adblocker". The blocker's lists, sites and switch; `rules` (his own filters) is his.
  { key: 'adblock', repo: false, usage: 'adblock <status|on|off|lists|list <id> on|off|update [id|all]|import <file|folder|url> [--title T]|remove <id>|allow <site>|disallow <site>|check <url> [page]|rules "<filters>">',
    about: 'Clear Glass content blocker: status and rule counts, turn it on/off, choose filter lists (easylist, easyprivacy, peter-lowe, ublock, annoyances, cookies, builtin), update them, allow a site, test a URL. Rules are person-only.',
    personOnly: (a) => (a.args[0] === 'rules' ? 'his own filters are his to write: ask him (idearium adblock rules …, or the Ad Blocker page in the 🧩 panel)' : null),
    build: (a) => {
      const v = String(a.args[0] || 'status');
      if (v === 'on' || v === 'off') return { system: 'clear-glass', method: 'POST', path: '/cli/adblock/enabled', body: { on: v === 'on' } };
      if (v === 'list') return { system: 'clear-glass', method: 'POST', path: '/cli/adblock/list', body: { id: String(a.args[1] || ''), on: String(a.args[2] || 'on') !== 'off' }, timeoutMs: 120000 };
      if (v === 'update') return { system: 'clear-glass', method: 'POST', path: '/cli/adblock/update', body: { id: String(a.args[1] || 'all') }, timeoutMs: 180000 };
      if (v === 'allow' || v === 'disallow') return { system: 'clear-glass', method: 'POST', path: '/cli/adblock/allow', body: { site: String(a.args[1] || ''), on: v === 'allow' } };
      // AB5 (0.60.184) — his own lists: a file, a folder, or a list's URL; `remove <id>` drops one
      if (v === 'import') { const src = a.args.slice(1).join(' '); return /^https?:\/\//i.test(src) ? { system: 'clear-glass', method: 'POST', path: '/cli/adblock/import', body: { url: src, title: a.flags.title ? String(a.flags.title) : undefined }, timeoutMs: 120000 } : { system: 'clear-glass', method: 'POST', path: '/cli/adblock/import', body: { paths: [require('path').resolve(src)] }, timeoutMs: 120000 }; }
      if (v === 'remove') return { system: 'clear-glass', method: 'POST', path: '/cli/adblock/remove', body: { id: String(a.args[1] || '') } };
      if (v === 'check') return { system: 'clear-glass', method: 'GET', path: `/cli/adblock/check?url=${encodeURIComponent(String(a.args[1] || ''))}&page=${encodeURIComponent(String(a.args[2] || ''))}` };
      if (v === 'rules') return { system: 'clear-glass', method: 'POST', path: '/cli/adblock/rules', body: { text: a.args.slice(1).join(' ').replace(/\\n/g, '\n'), person: true } };
      return { system: 'clear-glass', method: 'GET', path: '/cli/adblock/status' };
    } },
  // EE3a (0.60.416) — James, 2026-11-06: "It needs to have a full page to edit, change and add. Like it needs to be fully featured." Everything
  // the Element Engine page does that `adblock` and `eros` do not: element-hiding rules across every site, his ErosmancerOS copy, Pick, the page.
  // Changing his filters or his copy is his (personOnly); reading is open.
  { key: 'element-engine', repo: false, usage: 'element-engine <overview|hidden|hide <site|*> <selector>|unhide "<rule>"|copy|copy-read <file.ts>|export|diff|import|pick|open [section]|signin [<provider>] [on|off|reset|paths <p…>|elements <css…>]>',
    about: 'the Element Engine (ad blocking, the Guardian picker, ErosmancerOS): what it holds, every element-hiding rule by site (add, remove), his ErosmancerOS copy (files, read, export, show changes, import with its checks), start the picker in the browser window, open its full page',
    personOnly: (a) => (['hide', 'unhide', 'import'].includes(a.args[0]) ? 'his filters and his ErosmancerOS code are his to change: ask him (the Element Engine page, or he runs it)' : (a.args[0] === 'signin' && a.args.slice(1).some(x => /^(on|off|reset|paths|elements)$/.test(String(x)))) ? 'sign-in detection is his to switch: ask him (Element Engine › Sign-in detection, or he runs it)' : null),
    build: (a) => {
      const v = String(a.args[0] || 'overview'); const C = (method, p, body, t) => ({ system: 'clear-glass', method, path: `/cli/element-engine${p}`, ...(body ? { body } : {}), ...(t ? { timeoutMs: t } : {}) });
      // EE5 (2026-11-15) — James: "can you migrrate it to the element engine with a way to enable and disable it?" signin [provider] [on|off|reset|paths …|elements …]
      if (v === 'signin') {
        const rest = a.args.slice(1).map(String); const verbs = /^(on|off|reset|paths|elements)$/;
        const prov = rest[0] && !verbs.test(rest[0]) ? rest.shift().toLowerCase() : null; const verb = rest.shift();
        if (!verb) return C('GET', prov ? `/signin?provider=${encodeURIComponent(prov)}` : '/signin');
        const body = { person: true, ...(prov ? { provider: prov } : {}) };
        if (verb === 'on' || verb === 'off') body.enabled = verb === 'on';
        else if (verb === 'reset') body.reset = true;
        else if (verb === 'paths') body.paths = rest;
        else if (verb === 'elements') body.elements = rest.join(' ').split(/s*,s*/).filter(Boolean);
        return C('POST', '/signin', body);
      }
      if (v === 'hidden') return C('GET', '/hidden');
      if (v === 'hide') return C('POST', '/hidden', { op: 'add', site: a.args[1] === '*' ? '' : String(a.args[1] || ''), selector: a.args.slice(2).join(' '), person: true });
      if (v === 'unhide') return C('POST', '/hidden', { op: 'remove', rule: a.args.slice(1).join(' '), person: true });
      if (v === 'copy') return C('GET', '/copy');
      if (v === 'copy-read') return C('GET', `/copy/file?file=${encodeURIComponent(String(a.args[1] || ''))}`);
      if (v === 'export' || v === 'diff') return C('POST', `/copy/${v}`, {});
      if (v === 'import') return C('POST', '/copy/import', { person: true }, 180000);
      if (v === 'pick') return C('POST', '/pick', {});
      if (v === 'open') return C('POST', '/open', { area: a.args[1] ? String(a.args[1]) : undefined });
      return C('GET', '/overview');
    } },
  // BS7 (0.60.179) — James: "can you build a import for firefox profiles and cookies for clearglass.?" Listing is open; importing is his (cookies are sign-ins).
  { key: 'firefox', repo: false, usage: 'firefox <profiles|import [profile name or folder] [--no-cookies] [--bookmarks] [--persona] [--into default|ncp-<provider>]>',
    about: 'Firefox profiles on this machine, and a real import into Clear Glass: cookies (into the everyday session or a provider tab), bookmarks, and the profile\'s user agent',
    personOnly: (a) => (a.args[0] === 'import' ? 'importing Firefox cookies brings in his sign-ins: a person\'s act. Ask him to run it.' : null),
    req: (a) => {
      const v = a.args[0] || 'profiles'; const f = a.flags;
      if (v === 'import') return { system: 'clear-glass', method: 'POST', path: '/cli/firefox/import', body: { profile: a.args.slice(1).join(' '), cookies: !f['no-cookies'], bookmarks: !!f.bookmarks, persona: !!f.persona, into: f.into ? String(f.into) : 'default' }, timeoutMs: 120000 };
      return { system: 'clear-glass', method: 'GET', path: '/cli/firefox/profiles' };
    },
    print: (d, a, h) => {
      if (d.ok === false && !d.cookies) { console.log(`${h.c.amber('✗')} ${d.error || (d.errors || []).join('; ') || 'failed'}`); return; }
      if ((a.args[0] || 'profiles') === 'profiles') {
        for (const p of d.profiles || []) console.log(`  ${p.isDefault ? h.c.mint('●') : ' '} ${p.name.padEnd(24)} ${['cookies', 'places', 'prefs'].filter(k => p.has && p.has[k]).join(' ')}\n      ${h.c.dim(p.path)}`);
        if (!(d.profiles || []).length) console.log(h.c.dim(`  no Firefox profile found; looked in:\n    ${(d.looked || []).join('\n    ')}`));
        return;
      }
      const c = d.cookies, b = d.bookmarks;
      console.log(`${h.c.mint('✓')} ${d.profile} → ${d.into}`);
      if (c) console.log(`  cookies   ${c.imported} of ${c.read} imported · skipped: ${Object.entries(c.skipped).filter(([, n]) => n).map(([k, n]) => `${n} ${k}`).join(', ') || 'none'}`);
      if (b) console.log(`  bookmarks ${b.added} added, ${b.existing} already there`);
      if (d.persona) console.log(`  persona   ${d.persona.userAgent ? 'user agent applied' : 'no user agent override'}${d.persona.languages ? ` · languages ${d.persona.languages}` : ''}`);
      for (const e of d.errors || []) console.log(h.c.amber(`  ${e}`));
    } },
  { key: 'net', repo: false, usage: 'net <status|routes|lists|import <file|folder> [--via transport|direct|block] [--list name]|unlist <name>|resolve <url>|add <id> --via V [--provider p] [--url pattern] [--origin host] [--caller c] [--protocols https,wss] [--on-failure block]|rm <id>|default <via>|start|stop [--wipe]|detect|bridge <line>|bridges|builtin|use <n>|https-only on|off|check|quarantine|release <id>|discard <id>|handoff <id>|on-disconnect block|kill_tabs|kill_compartment|qbit [check] [--url U] [--user U] [--pass P]|paths --tor P --snowflake P|test>',
    about: 'network routes and the Snowflake transport: which way each request goes (direct, block, transport, socks5://h:p), per provider, url, site or caller; start/stop the transport; fail closed',
    need: (a) => { const v = a.args[0] || 'status'; if (v === 'resolve' && !a.args[1]) return '<url>'; if (v === 'add' && (!a.args[1] || !a.flags.via)) return '<id> --via direct|block|transport|socks5://host:port'; if (v === 'rm' && !a.args[1]) return '<id>'; if (v === 'default' && !a.args[1]) return '<via>'; if (v === 'bridge' && !a.args[1]) return '<snowflake bridge line>'; if (v === 'use' && !a.args[1]) return '<n> (a number from net bridges)'; if (v === 'https-only' && !['on', 'off'].includes(a.args[1])) return 'on|off'; if (['release', 'discard', 'handoff'].includes(v) && !a.args[1]) return '<id> (from net quarantine)'; if (v === 'on-disconnect' && !['block', 'kill_tabs', 'kill_compartment'].includes(a.args[1])) return 'block|kill_tabs|kill_compartment'; return null; },
    personOnly: (a) => (['add', 'rm', 'import', 'unlist', 'default', 'start', 'stop', 'bridge', 'paths', 'use', 'https-only', 'builtin', 'release', 'discard', 'handoff', 'on-disconnect', 'qbit'].includes(a.args[0]) ? 'changing routes or the transport (or asking the Tor Project for bridges, which contacts it directly) is a person\'s act: an agent that could remove a rule could send his traffic direct. Ask him to run it.' : null),
    req: (a) => {
      const v = a.args[0] || 'status'; const f = a.flags; const cg = (method, path, body, timeoutMs) => ({ system: 'clear-glass', method, path, ...(body ? { body } : {}), ...(timeoutMs ? { timeoutMs } : {}) });
      if (v === 'status') return cg('GET', '/cli/net/status');
      if (v === 'routes') return cg('GET', '/cli/net/routes');
      if (v === 'resolve') return cg('POST', '/cli/net/resolve', { url: a.args[1], provider: f.provider, caller: f.caller });
      if (v === 'add') return cg('POST', '/cli/net/routes', { id: a.args[1], via: String(f.via), match: { ...(f.provider ? { provider: String(f.provider) } : {}), ...(f.url ? { urlPattern: String(f.url) } : {}), ...(f.origin ? { origin: String(f.origin) } : {}), ...(f.caller ? { caller: String(f.caller) } : {}) }, ...(f.protocols ? { protocols: String(f.protocols).split(',') } : {}), ...(f['on-failure'] ? { onFailure: String(f['on-failure']) } : {}), ...(f.incognito ? { incognito: true } : {}), ...(f.note ? { note: String(f.note) } : {}) });
      if (v === 'rm') return cg('POST', '/cli/net/routes/rm', { id: a.args[1] });
      // SF8 (0.60.184) — a host list (file or folder) as sites routed one way, transport unless --via says; `lists`, `unlist <name>`
      if (v === 'import') return { ...cg('POST', '/cli/net/routes/import', { paths: [require('path').resolve(a.args.slice(1).join(' '))], via: f.via ? String(f.via) : 'transport', ...(f.list ? { list: String(f.list) } : {}) }), timeoutMs: 120000 };
      if (v === 'lists') return cg('GET', '/cli/net/routes/lists');
      if (v === 'unlist') return cg('POST', '/cli/net/routes/lists/rm', { list: a.args.slice(1).join(' ') });
      if (v === 'default') return cg('POST', '/cli/net/default', { via: a.args[1] });
      if (v === 'start' || v === 'stop' || v === 'detect') return cg('POST', '/cli/net/transport', { action: v, wipe: !!f.wipe }, 30000);
      if (v === 'bridge') return cg('POST', '/cli/net/bridge', { line: a.args.slice(1).join(' ') });
      if (v === 'paths') return cg('POST', '/cli/net/paths', { ...(f.tor ? { torPath: String(f.tor) } : {}), ...(f.snowflake ? { snowflakePath: String(f.snowflake) } : {}) });
      if (v === 'bridges') return cg('GET', '/cli/net/bridge/find');   // SF2 (0.60.178): real lines found on this machine, numbered
      if (v === 'builtin') return cg('POST', '/cli/net/bridge/builtin', {}, 30000);
      if (v === 'use') return cg('POST', '/cli/net/bridge/use', { n: Number(a.args[1]) });
      if (v === 'https-only') return cg('POST', '/cli/net/https-only', { on: a.args[1] === 'on' });
      if (v === 'check') return cg('POST', '/cli/net/check', {}, 60000);   // SF5: does the circuit exit through Tor (check.torproject.org)
      if (v === 'quarantine') return cg('GET', '/cli/net/quarantine');   // CD5 (0.60.179): what routed windows downloaded, and the magnets they met
      if (v === 'release') return cg('POST', '/cli/net/quarantine/release', { id: a.args[1] });
      if (v === 'discard') return cg('POST', '/cli/net/quarantine/discard', { id: a.args[1] });
      if (v === 'handoff') return cg('POST', '/cli/net/magnet/handoff', { id: a.args[1] }, 30000);
      if (v === 'on-disconnect') return cg('POST', '/cli/net/on-disconnect', { rung: a.args[1] });
      if (v === 'qbit') return a.args[1] === 'check' ? cg('POST', '/cli/net/qbit/check', {}, 30000) : cg('POST', '/cli/net/qbit', { ...(f.url ? { url: String(f.url) } : {}), ...(f.user !== undefined ? { user: String(f.user) } : {}), ...(f.pass !== undefined ? { pass: String(f.pass) } : {}) });
      if (v === 'test') return cg('POST', '/cli/net/test', {});
      return cg('GET', '/cli/net/status');
    },
    print: (d, a, h) => {
      if (d.ok === false) { console.log(`${h.c.amber('✗')} ${d.error || 'failed'}`); return; }
      const v = a.args[0] || 'status';
      if (v === 'status') { const t = d.transport || {}; console.log(`  default ${d.default} · ${d.rules} rule${d.rules === 1 ? '' : 's'} · transport ${t.state}${t.state === 'bootstrapping' ? ` ${t.progress}%` : ''}${t.socksPort ? ` (socks 127.0.0.1:${t.socksPort})` : ''}${t.error ? h.c.amber(`  ${t.error}`) : ''}`); const m = (d.detect || {}).missing || []; if (m.length) console.log(h.c.dim(`  to start the transport, still needed: ${m.join(', ')}`)); console.log(h.c.dim(`  ${d.verifiedWhy ? 'not verified: ' + d.verifiedWhy : ''}\n  ${d.note || ''}`)); return; }
      if (v === 'routes') { console.log(`  default → ${d.default}`); for (const r of d.rules || []) console.log(`  ${r.id.padEnd(18)} ${r.via.padEnd(22)} ${Object.entries(r.match).map(([k, x]) => `${k}=${x}`).join(' ')}${r.protocols ? ` [${r.protocols.join(',')}]` : ''}`); if (!(d.rules || []).length) console.log(h.c.dim('  no rules: nothing is routed, everything goes direct')); return; }
      if (v === 'resolve') { console.log(d.ok ? `  ${a.args[1]} → ${d.via}   ${h.c.dim(d.why)}` : `  ${h.c.amber('collision')}: ${d.why}`); return; }
      if (v === 'bridges' || v === 'builtin') { for (const c of d.lines || []) console.log(`  ${String(c.n).padStart(2)}  ${c.source.padEnd(20)} ${c.line.slice(0, 70)}${c.line.length > 70 ? '…' : ''}\n      ${h.c.dim(c.path || '')}`); if (!(d.lines || []).length) console.log(h.c.dim('  no Snowflake bridge line on this machine: install Tor Browser, run net setup, or ask the Tor Project with net builtin')); else console.log(h.c.dim('  net use <n> sets one')); if (d.torBrowser) console.log(h.c.dim(`  Tor Browser at ${d.torBrowser.dir}`)); return; }
      if (v === 'quarantine') { for (const q of d.items || []) console.log(`  ${q.id.padEnd(18)} ${q.kind.padEnd(7)} ${String(q.state).padEnd(12)} ${q.filename}${q.via ? h.c.dim(`  via ${q.via}`) : ''}`); if (!(d.items || []).length) console.log(h.c.dim('  nothing quarantined')); console.log(h.c.dim(`  on disconnect: ${d.onDisconnect}${(d.kills || []).length ? ` · last kill ${new Date(d.kills[0].at).toLocaleString()} (${d.kills[0].rung})` : ''}`)); return; }
      if (v === 'check') { console.log(d.ok ? (d.isTor ? `${h.c.mint('✓')} exits through Tor (${d.ip})` : `${h.c.amber('✗')} NOT through Tor: check.torproject.org saw ${d.ip}`) : `${h.c.amber('✗')} ${d.error}`); return; }
      console.log(`${h.c.mint('✓')} ${JSON.stringify(d).slice(0, 300)}`);
    } },
];

/**
 * ASK — the plain words that mean a row (0.59.11 TN2). James: "make it useful like; hooked into copilot so you can talk to
 * nexus". copilot/lib/nexus-ask.js matches a message against these, in this order, and runs the row: no model, so it
 * answers with Ollama down. Each entry: re (tested against the whole message), flags(m, text)/args(m, text) → what the
 * words imply. Only rows named here are reachable by plain words; the one that writes (dump) needs his "idea:" first.
 * Attached to the rows as row.ask, so the table stays the one place a command is described.
 */
export const ASK = {
  'dump': { re: /^\s*(?:new\s+)?idea\s*[:\-–]\s*([\s\S]+)$|^\s*(?:dump|save (?:this )?idea|remember (?:this )?idea)\s*[:\-–]\s*([\s\S]+)$/i,
    args: (m) => [(m[1] || m[2]).trim()] },
  'census': { re: /\bcensus\b|\b(?:what(?:'s| is| are)|which|show(?: me)?|list|how many)\b[^?.!\n]{0,30}\b(?:specs?|phases?)\b|\b(?:specs?|phases?)\b[^?.!\n]{0,20}\b(?:built|unbuilt|done|open|contradicted|claimed|verified|partial|status)\b|\bwhat(?:'s| is) (?:un)?built\b|\bunbuilt\b|\bwhat(?:'s| is) left(?: to (?:build|do))?\b/i,
    flags: (m, t) => {
      const f = { limit: 10 };
      if (/\bunbuilt|not built|isn'?t built\b/i.test(t)) f.specs = 'unbuilt';
      else if (/\bpartial|half/i.test(t)) f.specs = 'partial';
      else if (/\bunregistered|not (?:in )?(?:the )?registry\b/i.test(t)) f.specs = 'unregistered';
      else if (/\bcontradict|gone|missing files?\b/i.test(t)) f.verdict = 'contradicted';
      else if (/\bopen (?:phases?|work)\b|\bphases?\b[^?.!\n]{0,12}\bopen\b|\bwhat(?:'s| is) left\b/i.test(t)) f.verdict = 'open';
      else if (/\bclaimed|unproven|not proven\b/i.test(t)) f.verdict = 'claimed';
      return f;
    } },
  'models': { re: /\b(?:what|which|list|show(?: me)?)\b[^?.!\n]{0,20}\b(?:(?:ollama|llm|local) models?|models)\b|\b(?:ollama )?models?\b[^?.!\n]{0,12}\b(?:installed|loaded|fit|available)\b/i },
  'perf': { re: /\b(?:how(?:'s| is| much)|what(?:'s| is))\b[^?.!\n]{0,20}\b(?:memory|ram|cpu|heap|load)\b|\b(?:memory|ram|cpu|heap)\b[^?.!\n]{0,12}\b(?:usage|free|left|use)\b|\bperf(?:ormance)?\b|\bhow(?:'s| is) (?:the |my )?(?:machine|computer|pc|box)\b/i },
  'activity': { re: /\bwhat(?:'s| has)? (?:been )?happen(?:ing|ed)\b|\brecent activity\b|\bactivity log\b|\bwhat (?:did|have) (?:the )?agents? (?:do|done|been doing)\b|\bwhat failed\b/i,
    flags: (m, t) => ({ limit: 15, ...(/\bfail/i.test(t) ? { status: 'failed' } : {}) }) },
  'nerve': { re: /\bnerve\b|\bwhich systems (?:are )?(?:up|live|present|running|online)\b|\bwhat(?:'s| is) (?:up|running|online)\b|\bis (?:everything|nexus) (?:up|running|online)\b/i },
  'store': { re: /\b(?:memory |shared )?store\b[^?.!\n]{0,12}\b(?:size|big|tables?)\b|\bhow big is (?:the )?(?:store|memory)\b|\btable sizes?\b/i },
  'picks': { re: /\bwhat (?:did|have) i (?:pick|picked|hand(?:ed)?)\b|\b(?:my|the) picks\b|\bpicked elements?\b/i },
  'access': { re: /\bwho am i\b|\baccess mode\b|\bam i signed in\b/i },
  'ollama.tape': { re: /\bollama (?:tape|calls|runs|history)\b|\bwhat (?:did|has) ollama (?:do|done|say|said)\b/i },
  'field.windows': { re: /\bwhat(?:'s| is) (?:each|every) window (?:doing|showing|on)\b|\bfield windows\b|\bwhere(?:'s| is) (?:the )?attention\b/i },
};
for (const [k, ask] of Object.entries(ASK)) { const row = SPEC.find(r => r.key === k); if (row) row.ask = ask; }

function printLog(d, h, names) {
  const rows = d.rows || [];
  if (!rows.length) { console.log(h.c.gray('  nothing logged')); return; }
  let day = '';
  for (const r of rows) {
    const t = new Date(r.ts); const dk = t.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    if (dk !== day) { console.log(h.c.dim(`\n  ${dk}`)); day = dk; }
    const icon = r.status === 'failed' ? h.c.coral('✗') : ICON[r.status] || '·';
    console.log(`  ${h.c.dim(t.toLocaleTimeString('en-GB', { hour12: false }))} ${icon} ${h.c.dim(String(r.kind).padEnd(18))}${names ? ` ${h.c.sky(String(names[r.compartment] || r.compartment.slice(0, 14)).padEnd(16))}` : ''} ${String(r.title || '').slice(0, 110)}  ${h.c.gray(r.actor || '')}`);
  }
  if (d.more) console.log(h.c.dim(`\n  older: --before ${rows[rows.length - 1].ts}`));
}

/** §FN1 — one request shape for every field row: Clear Glass's driver, the window from --on */
function _fieldReq(a, payload) {
  return { system: 'clear-glass', method: 'POST', path: '/cli/driver', timeoutMs: 30000, body: { agentId: a.flags.on && a.flags.on !== true ? String(a.flags.on) : 'default', ...payload } };
}
function _ago(ts) { if (!ts) return 'never'; const s = Math.round((Date.now() - ts) / 1000); return s < 60 ? `${s}s ago` : s < 3600 ? `${Math.round(s / 60)}m ago` : `${Math.round(s / 3600)}h ago`; }
// §0.60.173 UP3 — one upload as he answers it: where each file would go, why, how sure, its system, and what it touches
function _printUpload(d, h) {
  const p = d.plan || {}; const st = p.stats || {};
  console.log(`  ${d.state === 'needs-you' ? h.c.amber('⚑ needs you') : h.c.dim(d.state || '')}  ${d.uuid}  ${d.name || ''}  ${h.c.dim(`"${d.intent || ''}"`)}`);
  console.log(h.c.dim(`  ${st.files || 0} file(s): ${st.create || 0} new · ${st.replace || 0} replace · ${st.identical || 0} identical · ${st.learned || 0} by his earlier answers${st.conflicts ? ` · ${st.conflicts} conflict(s)` : ''}${p.strip && p.strip.wrapper ? ` · wrapper "${p.strip.wrapper}/" stripped` : ''}${(p.intentSystems || []).length ? ` · the intent names ${p.intentSystems.join(', ')}` : ''}`));
  for (const r of p.rows || []) {
    const sure = r.confidence >= 0.8 ? h.c.mint : r.confidence >= 0.5 ? h.c.amber : h.c.coral;
    console.log(`  ${sure(r.action.padEnd(9))} ${r.from} → ${h.c.bold(r.to)}  ${h.c.dim(`[${r.system}${r.systemExists ? '' : ' (new system)'}] ${r.why} ${Math.round(r.confidence * 100)}%`)}${r.conflict ? h.c.coral(`  same path as ${r.conflict}`) : ''}`);
    if (r.risk) console.log(h.c.amber(`      ${r.risk}`));
    for (const w of r.warnings || []) console.log(h.c.amber(`      ${w}`));
    if ((r.requiredBy || []).length) console.log(h.c.dim(`      required by ${r.requiredBy.slice(0, 4).join(', ')}${r.requiredBy.length > 4 ? ` +${r.requiredBy.length - 4}` : ''}`));
    if ((r.alternatives || []).length) console.log(h.c.dim(`      or: ${r.alternatives.slice(0, 3).map(x => `${x.to} (${x.why})`).join(' · ')}`));
  }
  for (const s of p.skipped || []) console.log(h.c.dim(`  – ${s.from}: ${s.why}`));
  if (d.state === 'needs-you') console.log(h.c.dim(`\n  next: idearium repo upload-answer <repo> ${d.uuid}  [--to "from=path"] [--skip "from"]`));
}

function _printWindows(ws, h) {
  if (!ws.length) { console.log(h.c.dim('  no window has used the field or changed lately')); return; }
  for (const w of ws) {
    const f = w.focus || {};
    const bits = [f.field ? `field ${f.field.targets} target(s) ${_ago(f.field.at)}` : null, f.spotlight ? `showing "${f.spotlight.label || '?'}" ${_ago(f.spotlight.at)}` : null,
      f.pointer ? `${f.pointer.do} ${f.pointer.n != null ? `#${f.pointer.n}` : `(${f.pointer.x},${f.pointer.y})`} ${_ago(f.pointer.at)}` : null].filter(Boolean);
    console.log(`  ${w.idle ? h.c.dim('○') : h.c.mint('●')} ${h.c.sky(w.agentId)}${f.url ? h.c.dim(`  ${String(f.url).slice(0, 60)}`) : ''}${bits.length ? `  ${bits.join(' · ')}` : ''}${w.mutationCount ? h.c.dim(`  · ${w.mutationCount} page change(s), last ${_ago(w.lastMutation)}`) : ''}`);
  }
}

/** _system(name, method, path) — another Nexus system's API (lib/nexus-client resolves its port from the one config) */
async function _system(name, method, path, timeoutMs = 8000, body = undefined) {
  // §FN1 0.59.0 — Clear Glass is not in the ports block (it is the browser, not an orchestrated service); its IPC port is
  // the one the agent tools already use (CLEARGL_IPC_PORT, 7702). A POST's body is now sent (it was dropped).
  if (name === 'clear-glass') return _clearGlass(method, path, body, timeoutMs);
  const NC = require('../../../../lib/nexus-client.js');
  return NC.call(name, method, path, body, { timeout: timeoutMs });
}
function _clearGlass(method, path, body, timeoutMs) {
  const http = require('http'), port = parseInt(process.env.CLEARGL_IPC_PORT || '7702', 10);
  const data = body == null ? null : JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port, path, method, timeout: timeoutMs, headers: data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {} }, (rs) => {
      let d = ''; rs.on('data', c => { d += c; }); rs.on('end', () => { let j = null; try { j = JSON.parse(d); } catch (_) { return reject(new Error(`Clear Glass ${method} ${path} → ${rs.statusCode}, not JSON`)); } resolve(j); });
    });
    r.on('timeout', () => { r.destroy(); reject(new Error(`Clear Glass ${method} ${path} timed out after ${timeoutMs} ms`)); });
    r.on('error', (e) => reject(new Error(`Clear Glass unreachable at :${port} — ${e.message} (is Clear Glass open?)`)));
    if (data) r.write(data); r.end();
  });
}

/**
 * makeRouteCommands(h) -> { [key]: handler } — h: { api(method, path, body, timeoutMs), findRepo, shortRepo, die,
 * header, port, c: { sky, mint, amber, coral, violet, bold, dim, gray } }. One runner for every row of SPEC.
 */
/** _lines('12-40') → { from, to } · '12' → { from: 12, to: 12 } · nothing → null · anything else → { error } */
function _lines(v) {
  if (v == null || v === true) return null;
  const m = /^(\d+)(?:-(\d+))?$/.exec(String(v).trim());
  if (!m) return { error: `lines as a-b (e.g. 12-40), not ${v}` };
  const from = +m[1], to = +(m[2] || m[1]);
  return from >= 1 ? { from: Math.min(from, to), to: Math.max(from, to) } : { error: 'lines start at 1' };
}
// 0.60.286 FA9 — --answer id=value (once or many) and --answers '{"id":"value"}' → { id: value }
function _answersOf(flags = {}) {
  const out = {};
  if (flags.answers) { try { Object.assign(out, JSON.parse(flags.answers)); } catch (_) { /* not JSON: ignored, --answer still read */ } }
  for (const x of [].concat(flags.answer || [])) { const s = String(x); const i = s.indexOf('='); if (i > 0) out[s.slice(0, i).trim()] = s.slice(i + 1).trim(); }
  return out;
}
function _printSurface(d, a, h) {
  if (!d.open) console.log(h.c.gray('  no file open'));
  else console.log(`  ${h.c.bold(d.open)}${d.sel ? h.c.dim(`  lines ${d.sel.from}–${d.sel.to}`) : ''}${d.chunk ? h.c.dim(`  chunk ${d.chunk}`) : ''}`);
  if (d.lines) console.log(d.lines.text.split('\n').map((l, i) => `${h.c.dim(String(d.lines.from + i).padStart(5))}  ${l}`).join('\n'));
  if ((d.pending || []).length) { console.log(h.c.dim(`  ${d.pending.length} proposal${d.pending.length === 1 ? '' : 's'} waiting:`)); for (const p of d.pending.slice(0, 20)) console.log(`    ${ICON.proposed} ${p.op === 'delete' ? 'delete ' : ''}${p.path}  ${h.c.gray(p.uuid)}`); }
  if (d.run) console.log(h.c.dim(`  run ${d.run.status} · attempt ${d.run.attempt} · ${d.run.steps} steps — ${d.run.goal}${d.run.next ? ` · next: ${d.run.next}` : ''}`));
  console.log(h.c.dim(`  set by ${d.by || 'nobody yet'}${d.updatedAt ? ` · ${when(d.updatedAt)}` : ''} · rev ${d.rev || 0}`));
}

export function makeRouteCommands(h) {
  const out = {};
  for (const row of SPEC) {
    out[row.key] = async (os, { positional = [], flags = {} } = {}) => {
      const repo = row.repo ? (positional[0] ? h.findRepo(positional[0]) : h.die(`usage: idearium ${row.usage}`)) : null;
      const a = { repo, args: row.repo ? positional.slice(1) : positional, flags };
      const missing = row.need ? row.need(a) : null;
      if (missing) h.die(`${missing} is needed — usage: idearium ${row.usage}`);
      if (row.local) { const d = await row.local(a); if (d && d.error) h.die(d.error); if (flags.json) { process.stdout.write(`${JSON.stringify(d, null, 2)}\n`); return; } row.print(d, a, h); return; }   // 0.59.12
      const rq = row.req(a);
      if (rq.error) h.die(rq.error);
      let d;
      try { d = rq.system ? await _system(rq.system, rq.method, rq.path, rq.timeoutMs || 8000, rq.body) : await h.api(rq.method, rq.path, rq.body || null, rq.timeoutMs || 15000); }
      catch (e) { h.die(`${e.message}${/ECONNREFUSED|unreachable/.test(e.message) ? ` — is ${rq.system || `idearium (:${h.port})`} running?` : ''}`); }
      if (d && d.ok === false) h.die(d.error || 'refused');
      if (flags.json) { process.stdout.write(`${JSON.stringify(d, null, 2)}\n`); return; }
      row.print(d && d.data && !d.tasks && !d.rows ? { ...d, ...d.data } : d, a, h);
      // 0.60.286 FA9 — a row may follow its answer with another request (repo do asks each gap, then runs again with the answers)
      for (let round = 0; row.follow && round < 6; round++) {
        const next = await row.follow(d && d.data && !d.tasks && !d.rows ? { ...d, ...d.data } : d, a, h);
        if (!next) break;
        try { d = await h.api(next.method, next.path, next.body || null, next.timeoutMs || 15000); } catch (e) { h.die(e.message); }
        if (d && d.ok === false) h.die(d.error || 'refused');
        row.print(d && d.data && !d.tasks && !d.rows ? { ...d, ...d.data } : d, a, h);
      }
    };
  }
  return out;
}

/**
 * renderText(row, d, a) → the row's own print(), as plain text (0.59.11 TN1). Outside the terminal a command's answer was
 * raw JSON; the pane, a watched chat and an agent now read what the terminal shows, without colour. print() is
 * synchronous: console.log and stdout are captured for its call only. A printer that throws gives null (the caller keeps
 * the JSON).
 */
const _plain = new Proxy({}, { get: () => (s) => String(s) });
export function renderText(row, d, a = { repo: null, args: [], flags: {} }) {
  const out = [];
  const h = { c: _plain, header: (t) => out.push(String(t)), shortRepo: (u) => String(u || '').split('-repo-')[1] || String(u || '').slice(0, 8),
    die: (m) => { throw new Error(m); }, port: process.env.IDEARIUM_PORT || 4800, api: () => { throw new Error('not here'); }, findRepo: () => null };
  const log = console.log, write = process.stdout.write;
  console.log = (...x) => out.push(x.join(' '));
  process.stdout.write = (chunk) => { out.push(String(chunk).replace(/\n$/, '')); return true; };
  try { row.print(d && d.data && !d.tasks && !d.rows ? { ...d, ...d.data } : d, { repo: null, args: [], flags: {}, ...a }, h); }
  catch (_) { return null; }
  finally { console.log = log; process.stdout.write = write; }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]+$/gm, '').trim();
}

/** helpLines() — one line per command group, for `idearium help` */
export function helpLines() { return SPEC.map(r => [r.usage, r.about]); }
