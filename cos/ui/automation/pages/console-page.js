'use strict';
// cos/ui/automation/pages/console-page.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
// ════ console ════
const KW = /^(const|let|var|function|return|if|else|for|while|of|in|new|class|extends|import|export|from|default|async|await|try|catch|throw|typeof|require|module|exports|true|false|null|undefined|this|fn|gives|takes|when|use|test|expect)$/;
function hl(line) { let o = '', i = 0, m; const re = /(\/\/.*$|#.*$)|('(?:\\.|[^'\\])*'?|"(?:\\.|[^"\\])*"?|`(?:\\.|[^`\\])*`?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)|([{}()[\];,.=<>+\-*/!?:&|]+)/g;
  while ((m = re.exec(line))) { o += esc(line.slice(i, m.index)); i = re.lastIndex; o += m[1] ? `<span class="c">${esc(m[1])}</span>` : m[2] ? `<span class="s">${esc(m[2])}</span>` : m[3] ? `<span class="n">${esc(m[3])}</span>`
    : m[4] ? `<span class="${KW.test(m[4]) ? 'k' : 'f'}">${esc(m[4])}</span>` : m[5] ? (KW.test(m[5]) ? `<span class="k">${esc(m[5])}</span>` : esc(m[5])) : `<span class="p">${esc(m[6])}</span>`; if (!m[0]) re.lastIndex++; } return o + esc(line.slice(i)); }
function text(t, running) { const ls = String(t || '').split('\n'); let code = !/```/.test(t), h = ''; ls.forEach((ln, i) => { const c = i === ls.length - 1 && running ? '<span class="caret"></span>' : '';
  if (/^\s*```/.test(ln)) { code = !code; h += `<div class="l fence">${esc(ln)}${c}</div>`; } else h += code ? `<div class="l">${hl(ln)}${c}</div>` : `<div class="l prose">${esc(ln)}${c}</div>`; }); return h; }
function consoleHtml(full) {
  if (S.callsShut && !full) { const n = S.D ? jobs().filter((x) => /running|queued/.test(x.status)).length : 0; return `<div class="console" id="console" style="flex:0 0 30px;min-height:30px;display:flex;align-items:center;gap:8px;padding:0 12px;cursor:pointer;border-top:1px solid var(--edge)" data-calls-open title="Open the model calls"><span style="color:var(--sky)">▸</span><b style="font:11px var(--mono);letter-spacing:.08em;color:var(--text2)">MODEL CALLS</b><span style="font:11px var(--mono);color:var(--text3)">${n} running</span></div>`; }
  if (!S.D) return `<div class="console${full ? ' full' : ''}" id="console"><div class="empty">Reading…</div></div>`;
  const js = jobs(); if (!(S.pinned && job())) { const j = js.find((x) => x.status === 'running') || js[0]; S.job = j ? j.id : null; } const j = job();
  const act = js.filter((x) => /running|queued/.test(x.status)), done = js.filter((x) => !/running|queued/.test(x.status));
  const row = (x) => `<button class="crow ${esc(x.status)} ${x.id === S.job ? 'sel' : ''}" data-job="${esc(x.id)}"><span class="sd ${x.status === 'running' ? 'running' : ''}"></span><span class="nm">${esc(jname(x))}</span><span class="tm">${x.status === 'queued' ? 'queued' : dur(x.ms)}</span><span class="sub">${esc(model(x.model))} · ${kfmt(x.chars)} chars${x.end ? ' · ' + ago(x.end) : ''}</span></button>`;
  const list = (act.length ? `<div class="grp">Active</div>${act.map(row).join('')}` : '') + (done.length ? `<div class="grp">Finished</div>${done.slice(0, 40).map(row).join('')}` : '') || `<div class="empty"><b>No model calls yet.</b>${S.all ? '' : 'Right-click for background checks.'}</div>`;
  const tps = j && j.ms > 0 ? (j.chars / 4 / (j.ms / 1000)).toFixed(1) : null;
  const view = j ? `<div class="view"><div class="vh"><span class="sd ${j.status === 'running' ? 'running' : ''}" style="background:${j.status === 'running' ? '' : col(j.status)}"></span><b>${esc(jname(j))}</b><span class="sep">·</span>${esc(model(j.model))}<span class="sep">·</span>${dur(j.ms)}<span class="sep">·</span>${kfmt(j.chars)} chars${tps ? ` <span class="sep">·</span> ${tps} tok/s` : ''}${S.pinned ? ' <span class="sep">·</span> <span style="color:var(--sky)">pinned</span>' : ''}<span class="grow"></span><button class="icon-btn" id="callMenu">${icon('more')}</button></div>
      ${S.think && j.thinking ? `<div class="think">${esc(j.thinking)}</div>` : ''}<div class="code ${S.wrap ? '' : 'nowrap'}" id="code">${j.text ? text(j.text, j.status === 'running') : `<div class="l prose">${j.status === 'queued' ? 'Waiting for Ollama…' : j.status === 'running' ? 'Loading the model…' : j.error ? '✗ ' + esc(j.error) : '(no output)'}${j.status === 'running' ? '<span class="caret"></span>' : ''}</div>`}</div></div>`
    : '<div class="view"><div class="empty" style="margin:auto">Nothing to show.</div></div>';
  return `<div class="console${full ? ' full' : ''}" id="console" style="${full ? '' : `flex-basis:${Math.round((1 - S.split) * 100)}%`}"><div class="calls"><div class="ph" style="display:flex;align-items:center;gap:6px"><span data-calls-shut title="Collapse the model calls" style="cursor:pointer;color:var(--sky)">▾</span>Model calls</div><div class="list">${list}</div></div>${view}</div>`;
}
function bindConsole() {
  const w = $('work'), cm = (e) => { e.preventDefault(); menu(fromActions(MENUS.call), { x: e.clientX, y: e.clientY }); };
  w.querySelectorAll('[data-job]').forEach((b) => { b.onclick = () => { S.job = b.dataset.job; S.pinned = true; draw(); }; b.oncontextmenu = (e) => { S.job = b.dataset.job; S.pinned = true; draw(); cm(e); }; });
  const c = w.querySelector('#console'); if (c) c.oncontextmenu = (e) => { if (!e.target.closest('[data-job]')) cm(e); };
  const b = $('callMenu'); if (b) b.onclick = (e) => dropdown(e.currentTarget, fromActions(MENUS.call));
}

