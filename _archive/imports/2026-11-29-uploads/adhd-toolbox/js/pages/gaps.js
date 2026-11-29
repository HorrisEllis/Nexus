// Gaps — real, countable sets shown as a shape. No invented gaps.
const { $, esc, js, icon } = TB;

function addGapSet() {
  const label = $('gp-label').value.trim(); if (!label) return TB.toast('Name the set');
  const size = parseInt($('gp-size').value, 10) || null;
  const members = $('gp-members').value.split(',').map(s => s.trim()).filter(Boolean).map(text => ({ id: TB.uid(), text, done: false }));
  TB.update(s => { s.gaps.unshift({ id: TB.uid(), label, size: size ? Math.max(size, members.length) : null, members }); }, 'gaps.set.added', { label, size });
  ['gp-label', 'gp-size', 'gp-members'].forEach(i => $(i).value = '');
}

function render() {
  $('gp-list').innerHTML = TB.S.gaps.length ? TB.S.gaps.map(g => {
    const done = g.members.filter(m => m.done).length;
    const closed = g.size && done >= g.size;
    const cells = g.size ? Array.from({ length: g.size }, (_, i) => `<div class="cell ${i < done ? 'f' : 'g'}"></div>`).join('') : '';
    const unnamed = g.size ? Math.max(0, g.size - g.members.length) : 0;
    const gid = js(g.id);
    return `<div class="card ${closed ? 'c' : 'p'}" style="margin-bottom:1rem">
      <div class="row"><div class="title grow">${esc(g.label)}</div>
        <span class="mono ${closed ? '' : 'muted'}" style="${closed ? 'color:var(--neon3)' : ''}">${g.size ? `${done} / ${g.size}` : `${done} / ${g.members.length} · open-ended`}</span>
        <button class="btn ghost sm" title="delete set" onclick="delGap(${gid})">${icon('trash')}</button></div>
      ${cells ? `<div class="gap-shape">${cells}</div>` : ''}
      ${g.members.map(m => `<label class="member ${m.done ? 'f' : ''}"><input type="checkbox" ${m.done ? 'checked' : ''} onchange="toggleMember(${gid},${js(m.id)})"><span>${esc(m.text)}</span>
        <button class="btn ghost sm" style="margin-left:auto" title="remove" onclick="event.preventDefault();delMember(${gid},${js(m.id)})">${icon('x')}</button></label>`).join('')}
      ${unnamed ? `<div class="mono muted" style="margin:.3rem 0">${unnamed} slot${unnamed > 1 ? 's' : ''} not named yet</div>` : ''}
      <div class="row" style="margin-top:.4rem"><input type="text" class="grow" placeholder="add member" onkeydown="if(event.key==='Enter'){addMember(${gid},this.value)}"></div>
    </div>`;
  }).join('') : `<div class="empty">No sets yet</div>`;
}

const gapIn = (s, id) => s.gaps.find(g => g.id === id);
function toggleMember(gid, mid) {
  let closed = false;
  TB.update(s => {
    const g = gapIn(s, gid), m = g && g.members.find(x => x.id === mid); if (!m) return;
    m.done = !m.done;
    closed = g.size && g.members.filter(x => x.done).length >= g.size;
  }, 'gaps.member.toggled', { gid, mid });
  // §11: a completed pattern just sits there, complete — no confetti. The event exists for other pages, not for applause.
  if (closed) TB.emit('gaps.set.closed', { gid });
}
function delMember(gid, mid) { TB.update(s => { const g = gapIn(s, gid); if (g) g.members = g.members.filter(m => m.id !== mid); }, 'gaps.member.deleted', { gid, mid }); }
function addMember(gid, text) {
  text = text.trim(); if (!text) return;
  TB.update(s => {
    const g = gapIn(s, gid); if (!g) return;
    g.members.push({ id: TB.uid(), text, done: false });
    if (g.size && g.members.length > g.size) g.size = g.members.length;
  }, 'gaps.member.added', { gid });
}
function delGap(id) { if (!confirm('Delete this set?')) return; TB.update(s => { s.gaps = s.gaps.filter(g => g.id !== id); }, 'gaps.set.deleted', { id }); }

TB.mount('gaps', { render, watch: ['gaps.*', 'state.*'] });
