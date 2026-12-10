'use strict';
/**
 * clear-glass/src/site-settings/keys.js — the per-site keys every feature reads (SP1, 0.60.215).
 * Spec: clear-glass/spec/site-profile.spec MOD-SP-KEYS · Map: docs/2026-10-23-site-profile-processes-phasemap.spec SP1
 *
 * James, 2026-10-23: "I need site specific settings for the autofill, macros, workflows, passwords/accounts, snowflake, resume state.
 * Cleardriver, agentmesh and guardian setting."
 *
 * One table: what each key is, its type and allowed values, its default (today's behaviour — decision SP_D2), and the feature that reads it.
 * The same table validates a write, draws the Site Settings controls and answers the CLI's help. The network route is not here: it is a
 * netPolicy origin rule (SP-003), shown and edited through profile.js.
 * A default may come from a global option (driver timeouts, Guardian): `global` names that option's path.
 */

const KEYS = Object.freeze([
  { key: 'autofill.enabled',     feature: 'autofill',  type: 'bool',     default: true,   does: 'Offer and fill forms on this site' },
  { key: 'autofill.profileId',   feature: 'autofill',  type: 'string',   default: null,   does: 'The autofill profile used on this site (none: ask)' },
  // §PF2 0.60.299 — James, 2026-10-30: "add per site support" (for the .portfolio node, same as autofill/macros/pipeline)
  { key: 'portfolio.enabled',    feature: 'portfolio', type: 'bool',     default: true,   does: 'Offer and fill the portfolio on this site' },
  { key: 'portfolio.id',         feature: 'portfolio', type: 'string',   default: null,   does: 'The portfolio (.portfolio node) used on this site (none: ask)' },
  { key: 'macros.enabled',       feature: 'macros',    type: 'bool',     default: true,   does: 'Macros may run on this site' },
  { key: 'macros.autoRun',       feature: 'macros',    type: 'string[]', default: [],     does: 'Macros run when a page of this site loads' },
  { key: 'workflows.enabled',    feature: 'workflows', type: 'bool',     default: true,   does: 'Workflows triggered by visiting a page run on this site' },
  { key: 'passwords.offer',      feature: 'passwords', type: 'enum',     values: ['ask', 'never'], default: 'ask', does: 'Offer to save a password on this site' },
  { key: 'passwords.autofill',   feature: 'passwords', type: 'bool',     default: true,   does: 'Fill a saved password on this site' },
  { key: 'passwords.accountId',  feature: 'passwords', type: 'string',   default: null,   does: 'The account that signs in on this site' },
  { key: 'resume.restore',       feature: 'resume',    type: 'enum',     values: ['off', 'scroll', 'scroll+forms'], default: 'off', does: 'On a revisit, put back where you were' },
  { key: 'driver.allowed',       feature: 'driver',    type: 'bool',     default: true,   global: 'driver.agentsMayDrive', does: 'Agents may drive this site (ClearDriver)' },
  { key: 'driver.navTimeoutMs',  feature: 'driver',    type: 'int',      min: 1000, max: 300000, default: 30000, global: 'driver.navTimeoutMs', does: 'How long a navigation may take' },
  { key: 'driver.waitTimeoutMs', feature: 'driver',    type: 'int',      min: 500,  max: 120000, default: 10000, global: 'driver.waitTimeoutMs', does: 'How long a wait for an element may take' },
  // 0.60.841 ClearDriver's jobs (BM2) — James, 2026-12-10: "Can you add options for all of that. Like turning it global or per site. This is an
  // autonous system. I'm not a baby sitter". Each has its global option (Settings › ClearDriver); a site's own value wins. Defaults are 0.60.840's.
  { key: 'cleardriver.allowed',    feature: 'cleardriver', type: 'bool', default: false, global: 'cleardriver.allowed', does: 'ClearDriver fills jobs on this site' },
  { key: 'cleardriver.submit',     feature: 'cleardriver', type: 'enum', values: ['hold', 'auto'], default: 'hold', global: 'cleardriver.submit', does: 'After filling: hold for you, or submit by itself when every value went in' },
  { key: 'cleardriver.humanCheck', feature: 'cleardriver', type: 'enum', values: ['stop', 'wait', 'ignore'], default: 'stop', global: 'cleardriver.humanCheck', does: 'A captcha or human check on the page: stop, wait for it to clear, or fill anyway' },
  { key: 'cleardriver.waitMs',     feature: 'cleardriver', type: 'int', min: 5000, max: 600000, default: 120000, global: 'cleardriver.waitMs', does: 'How long "wait" waits for a human check to clear' },
  { key: 'cleardriver.gaps',       feature: 'cleardriver', type: 'enum', values: ['report', 'pick'], default: 'report', global: 'cleardriver.gaps', does: 'A name never picked here: report it, or open the element picker during the run' },
  // 0.60.844 AC18 a2 — James, 2026-12-10: "bookmarks that link to the prodiver login with a macro or script that runa". Asking a provider's page
  // from Copilot's chat runs the login bookmark's macro, then reads the answer where these say. Seeded for ChatGPT and Gemini at login; his to change.
  { key: 'cleardriver.answer',     feature: 'cleardriver', type: 'string', default: null, does: 'Where the answers are on this page (a selector): an ask from Copilot\'s chat reads the newest' },
  { key: 'cleardriver.busy',       feature: 'cleardriver', type: 'string', default: null, does: 'What shows this page is still answering (a selector): the answer is read once it is gone' },
  { key: 'mesh.enabled',         feature: 'mesh',      type: 'bool',     default: true,   does: 'Co-pilot and the agent mesh work on this site' },
  { key: 'mesh.agent',           feature: 'mesh',      type: 'string',   default: null,   does: 'The agent that answers Co-pilot on this site (none: the mesh decides)' },
  { key: 'guardian.listen',      feature: 'guardian',  type: 'bool',     default: true,   global: 'guardian.listen', does: "Guardian's listeners run on this site" },
  // 0.60.273 FG1 — James, 2026-10-28: "need the accessability settings, per site. look at picture 2." (his Fiverr page after a Tab)
  { key: 'accessibility.tabMode', feature: 'accessibility', type: 'enum', values: ['site', 'off'], default: 'site', does: 'What the site turns on when Tab is pressed (its keyboard / accessibility look): Site leaves it, Off undoes it (Tab still moves focus)' },
  // 2026-10-30 AC2 — James: "look at the accessability. needs to actually hook into the back end settings." What turns this site's look on,
  // as traced (keyboard-mode.js traceScript), kept off at every load: 'class:<name>', 'attr:<name>' or 'rule:<selector>'.
  { key: 'accessibility.keepOff', feature: 'accessibility', type: 'string[]', default: [], maxLen: 400, panel: 'a11y', does: "What turns this site's accessibility look on, kept off at every load (classes, attributes, style rules found by Find what turns it on)" },
  // 2026-10-30 PL6/PL10 — James: "gates are for the pipelines for macro atuomation" · "with the option for per site pipelines". A gate block's timing
  // on this site, and whether this site's pipelines run (0.60.292's gates.enabled / gates.retries, for the archived write gates, are gone).
  { key: 'gates.settleMs',       feature: 'gates',     type: 'int',      min: 0,    max: 10000,  default: 400,  does: 'How long the page settles before a gate block is read again' },
  // 2026-10-30 GT4 — James: "more timing in between drop down menus." The pause after one dropdown holds, before the next is opened (then the
  // DOM must go quiet and the next dropdown show).
  { key: 'gates.betweenDropdownsMs', feature: 'gates', type: 'int',    min: 0,    max: 15000,  default: 1200, does: 'How long to wait after one dropdown holds before the next is opened' },
  { key: 'gates.timeoutMs',      feature: 'gates',     type: 'int',      min: 100,  max: 60000,  default: 2500, does: 'How long a gate block waits to open, unless the step says' },
  { key: 'pipelines.enabled',    feature: 'pipelines', type: 'bool',     default: true,   does: 'Pipelines may run on this site, including the ones that run when a page of it opens' },
  { key: 'guardian.capture',     feature: 'guardian',  type: 'bool',     default: true,   global: 'guardian.capture', does: 'Chats on this site are captured' },
  // SP7 2026-11-30 — James: "Like when you download a file and choose where. And make the file type that directory, not all downloads. Per site
  // downloads, or per file extension." A file type's own folder (Clear Glass's options, downloadsByType) comes first; then this site's.
  { key: 'downloads.folder',     feature: 'downloads', type: 'string',   default: null,   does: "The folder this site's downloads are saved in (none: the file type's folder, else the downloads folder)" },
  { key: 'downloads.ask',        feature: 'downloads', type: 'bool',     default: false,  does: 'Ask where to save each download from this site' },
]);
const FEATURES = Object.freeze(['autofill', 'portfolio', 'macros', 'workflows', 'passwords', 'network', 'resume', 'accessibility', 'driver', 'cleardriver', 'gates', 'pipelines', 'mesh', 'guardian', 'downloads']);
const BY_KEY = new Map(KEYS.map(k => [k.key, k]));

function byFeature(feature) { return KEYS.filter(k => k.feature === feature); }
function get(key) { return BY_KEY.get(key) || null; }

/** validate(key, value) → { ok, value } | { ok:false, why } — coerces '1'/'true', numbers from strings, one id or a list */
function validate(key, value) {
  const k = BY_KEY.get(key);
  if (!k) return { ok: false, why: `unknown site key "${key}" — known: ${KEYS.map(x => x.key).join(', ')}` };
  switch (k.type) {
    case 'bool': {
      if (typeof value === 'boolean') return { ok: true, value };
      if (value === 'true' || value === '1' || value === 1) return { ok: true, value: true };
      if (value === 'false' || value === '0' || value === 0) return { ok: true, value: false };
      return { ok: false, why: `${key} is on or off (true / false)` };
    }
    case 'enum':
      return k.values.includes(value) ? { ok: true, value } : { ok: false, why: `${key} is one of ${k.values.join(', ')} (got ${JSON.stringify(value)})` };
    case 'int': {
      const n = Number(value);
      if (!Number.isInteger(n)) return { ok: false, why: `${key} is a whole number` };
      if ((k.min != null && n < k.min) || (k.max != null && n > k.max)) return { ok: false, why: `${key} is between ${k.min} and ${k.max} (got ${n})` };
      return { ok: true, value: n };
    }
    case 'string':
      if (value == null || value === '') return { ok: true, value: null };
      return typeof value === 'string' && value.length <= 200 ? { ok: true, value } : { ok: false, why: `${key} is a short text (an id)` };
    case 'string[]': {
      const list = Array.isArray(value) ? value : String(value || '').split(/[\s,]+/).filter(Boolean);
      if (list.some(x => typeof x !== 'string' || x.length > (k.maxLen || 200)) || list.length > 50) return { ok: false, why: `${key} is a list of ids (at most 50)` };
      return { ok: true, value: list };
    }
    default: return { ok: false, why: `${key}: no rule for type ${k.type}` };
  }
}

module.exports = { KEYS, FEATURES, byFeature, get, validate };
