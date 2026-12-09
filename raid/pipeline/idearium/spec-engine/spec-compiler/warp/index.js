'use strict';
/**
 * idearium/spec-engine/spec-compiler/warp/index.js — the spec compiler on WARP 2, James Brooks's own, in place of SISO (his mentor's).
 * James, 2026-12-02: "i want siso replaced asap. like emerge needs to use it for code. like siso. siso speeds up coding. i feel like the spec
 * compiler in idearium needs to be using emerge primitives now." · "warp 2 is more important right?"
 *
 * The primitives are Pillar's and WARP 2's (pillar/contracts/contracts.eg; emerge/emerge/field/warp.eg, MOD-CRF-WARP), not SISO's:
 *   Event   pillar:event — a datum flowing; its type is its signature, its data anything (frozen). Here it also carries its link and its cause.
 *   Gate    pillar:gate  — recognises one type of event and transforms it into another; its signature is a unique key.
 *   Stream  WARP 2's engine: every event is a LINK in Emerge's field (warp.eg link), caused by the event whose gate made it; nothing exists
 *           without its cause except the first, marked a root. expect(type, within) declares, before anything happens, that the root must
 *           cause an event of that type within n events; one not met is BROKEN, a gap naming both ends (warp.eg broken), in sampleHere().gaps.
 *   StreamLog the causal ledger: every entry with its link, its cause, and the gate that took it (levels as before: OFF | EVENTS | DEEP | DATA).
 * The surface the compiler's gates already use (register, emit, sampleHere, transform(event, stream), Event | Event[] | null) is kept, so each
 * gate's work is unchanged while what runs it changes: causality is recorded, not inferred. A gate's stream argument is its own scope: what it
 * emits there, or returns, is caused by the event it was given, even when the compiler's async driver runs it later.
 */
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
let WARP = null;
function warp() {
  if (WARP) return WARP;
  const RT = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js'));
  const dir = path.join(ROOT, 'emerge', 'emerge', 'field', 'eg-build');
  WARP = require(path.join(dir, 'warp.js'))(RT.createRuntime({ file: path.join(dir, 'warp.eg'), loadModule: (abs, r) => require(abs.replace(/\.eg$/, '.js'))(r) }));
  return WARP;
}
const plain = (v) => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : typeof x === 'function' ? undefined : x)));

class Event {
  constructor(type, data = {}) {
    this.type = type;
    this.data = data;
    Object.freeze(this.data);
    this.link = null;      // its link in the field, set when it is emitted
    this.causedBy = null;  // the link of the event whose gate made it; null for the root
  }
}

class Gate {
  constructor(signature) { this.signature = signature; }
  /** Override. Return Event | Event[] | null. null = consumed. */
  transform(event, stream) {}
}

const LEVELS = { OFF: 0, EVENTS: 1, DEEP: 2, DATA: 3 };
let streamIds = 0;
class StreamLog {
  constructor(level = 'EVENTS') { this.level = level; this.entries = []; this.seq = 0; }
  record({ streamId, parentStreamId, eventType, gateClaimed, eventData, link, cause }) {
    const lvl = LEVELS[this.level] || 0; if (lvl === 0) return;
    const entry = { seq: this.seq++, time: Date.now(), type: eventType, claimed: gateClaimed, link, cause };
    if (lvl >= 2) { entry.streamId = streamId; if (parentStreamId != null) entry.parentStreamId = parentStreamId; }
    if (lvl >= 3) entry.data = eventData;
    this.entries.push(entry);
  }
  nextStreamId() { return ++streamIds; }
  sample() { return { level: this.level, count: this.entries.length, entries: [...this.entries] }; }
  clear() { this.entries = []; this.seq = 0; }
}

class Stream {
  constructor({ log = null, parentStreamId = null } = {}) {
    this.gates = new Map();
    this.pending = [];
    this.eventCount = 0;
    this.log = log;
    this.streamId = log ? log.nextStreamId() : null;
    this.parentStreamId = parentStreamId;
    this.field = null;      // WARP 2's field: the links, their causes, the expectations
    this.refused = [];      // links the field refused (a cause that would close a cycle, or none), each with why
    this._expect = [];      // declared before the root: { type, within }
  }
  register(gate) {
    if (this.gates.has(gate.signature)) throw new Error(`Signature collision: '${gate.signature}'`);
    this.gates.set(gate.signature, gate);
  }
  /** declared before anything happens: the root must cause an event of this type within n events */
  expect(type, within) { this._expect.push({ type, within }); return this; }
  emit(event) { return this._emitFrom(event, null); }
  _link(event, cause) {
    const W = warp();
    if (!this.field) this.field = { nodes: {}, relations: [], constraints: [], history: [], observations: [] };   // field.eg's field({}, [])
    const id = `${event.type}#${this.eventCount}`;
    const values = cause ? { type: event.type } : { type: event.type, root: true, why: 'the first event of this run' };
    const r = plain(W.link(this.field, cause, id, values));
    if (r.verdict && r.verdict.admitted) {
      this.field = r.field;
      if (!cause) for (const x of this._expect) this.field = plain(W.expecting(this.field, id, x.type, x.within, this.eventCount));
      return id;
    }
    this.refused.push({ link: id, cause, why: (r.verdict && r.verdict.why) || 'refused' });
    return null;
  }
  _emitFrom(event, cause) {
    this.eventCount++;
    const link = this._link(event, cause);
    event.link = link; event.causedBy = cause;
    const gate = this.gates.get(event.type);
    if (this.log) this.log.record({ streamId: this.streamId, parentStreamId: this.parentStreamId, eventType: event.type, gateClaimed: gate ? gate.signature : null, eventData: event.data, link, cause });
    if (!gate) { this.pending.push(event); return; }
    // the gate's own scope: what it emits there is caused by this event, now or later (the compiler's async driver defers transforms)
    const scope = Object.create(this); scope.emit = (e) => this._emitFrom(e, link || cause);
    const result = gate.transform(event, scope);
    if (result instanceof Event) this._emitFrom(result, link || cause);
    else if (Array.isArray(result)) { for (const e of result) if (e && e.type) this._emitFrom(e, link || cause); }
  }
  /** the expectations not met: each a gap naming both ends (warp.eg broken), judged now (after eventCount events) */
  gaps() {
    if (!this.field) return [];
    // warp.eg fulfils an expectation by a direct effect of its cause; a pipeline's ("the root must reach compiler.complete") runs through
    // several links, so here one is met when a link of its type has the expectation's cause in its chain (the causes are recorded, not guessed)
    const met = (e) => ((this.field.history) || []).some((h) => h.admitted && String(h.id || '').startsWith(e.type + '#') && this.chain(h.id).includes(e.cause));
    const open = ((this.field.expectations) || []).filter((e) => e.state === 'open' && !met(e));
    return open.filter((e) => this.eventCount > e.at + e.within || this._done).map((e) => ({ variable: e.type, constraint: `expected within ${e.within} events`, caused_by: e.cause,
      why: `${e.cause} was to cause ${e.type} within ${e.within} events; it did not` }));
  }
  /** the run is over (the driver settled): an expectation still open is broken now, whatever its window */
  done() { this._done = true; return this.gaps(); }
  /** the causes of a link back to its root, oldest first */
  chain(linkId) {
    const out = []; let at = linkId; const seen = new Set();
    const hist = (this.field && this.field.history) || [];
    while (at && !seen.has(at)) { seen.add(at); out.unshift(at); const h = hist.find((x) => x.id === at); at = h ? h.cause : null; }
    return out;
  }
  sampleHere() {
    return { pending: [...this.pending], eventCount: this.eventCount, gateCount: this.gates.size, gaps: this.gaps(), refused: [...this.refused] };
  }
}

module.exports = { Event, Gate, Stream, StreamLog, LEVELS, by: 'WARP 2 (James Brooks), on Emerge\'s field: emerge/emerge/field/warp.eg' };
