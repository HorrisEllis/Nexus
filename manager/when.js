'use strict';
/**
 * cos/manager/when.js — COS's one way to say a time to him: in his time zone, set once in cos/nexus.config.json ("timeZone").
 * James, 2026-12-09: "also fixing the timezone in cos. im in pacific standard time"
 * Found the same day: COS said every time with toISOString() (UTC), eight hours ahead of him, in its status, its supervisor's records and its
 * messages; and its day files (cos events, YYYY-MM-DD.jsonl) were named by the UTC date, so after 4 pm his time a day's events went into
 * tomorrow's file. Stored timestamps stay as they are (ms, or ISO with Z: unambiguous, a record); what is said to him, and what is named by a
 * day, uses this. Daylight saving follows the zone (PST in winter, PDT in summer): the zone is named, never an hour offset.
 *   zone()            → the time zone COS speaks in (the config's timeZone, else the machine's)
 *   local(ms)         → "2026-12-09 11:29:51 PST"
 *   day(ms)           → "2026-12-09", the date in his zone (day files)
 *   stamp(ms)         → "2026-12-09T11-29-51-PST", for a folder or file name
 *   clock(ms)         → "11:29:51"
 */
const fs = require('fs');
const path = require('path');

let _zone = null;
function zone() {
  if (_zone) return _zone;
  let z = null;
  try { z = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'nexus.config.json'), 'utf8')).timeZone || null; } catch (_) { z = null; }
  try { if (z) new Intl.DateTimeFormat('en-US', { timeZone: z }); } catch (e) { console.error(`[cos][ERROR] when.js: timeZone "${z}" in cos/nexus.config.json is not a time zone (${e.message}); the machine's is used`); z = null; }
  _zone = z || Intl.DateTimeFormat().resolvedOptions().timeZone;
  return _zone;
}

function parts(ms) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: zone(), year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZoneName: 'short' });
  const o = {};
  for (const p of f.formatToParts(new Date(Number(ms)))) o[p.type] = p.value;
  return o;
}

function day(ms) { const p = parts(ms); return `${p.year}-${p.month}-${p.day}`; }
function clock(ms) { const p = parts(ms); return `${p.hour}:${p.minute}:${p.second}`; }
function local(ms) { const p = parts(ms); return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second} ${p.timeZoneName}`; }
function stamp(ms) { const p = parts(ms); return `${p.year}-${p.month}-${p.day}T${p.hour}-${p.minute}-${p.second}-${p.timeZoneName}`; }

module.exports = { zone, local, day, stamp, clock };
