'use strict';
/**
 * config.js — the one place app-wide settings live, and the backing store
 * for the Options panel in the renderer.
 *
 * §BUILT 2026-07-19 — "config to bake into the options." Real schema below
 * isn't exhaustive on purpose — "completely capable of whatever a project
 * demands" means arbitrary custom keys are allowed through untouched
 * (see set()) rather than rejected for not being in DEFAULTS. The DEFAULTS
 * object documents what THIS app reads; it doesn't gate what you can store.
 */
const fs   = require('fs');
const path = require('path');
const { getUserDataPath } = require('./paths');

const CONFIG_FILE = path.join(getUserDataPath(), 'config.json');

const DEFAULTS = {
  guardianLiteEnabled: true,
  guardianLitePort: 7823,
  // §GUARDIAN OPTIONS 2026-07-19 — "some configs and options for
  // guardian." 0 = unlimited, matches the original unbounded behavior —
  // a real number caps each table's row count, oldest rows trimmed first,
  // enforced in guardian-lite/server.js after every insert.
  guardianLiteRetentionLimit: 0,
  // infer/engine.js — the inference engine's port (127.0.0.1 only). The model server asks it as clear-glass-lite.
  enginePort: 7712,
  userscriptsEnabled: true,
  // Per-provider on/off — a project that only cares about Claude and
  // ChatGPT shouldn't have to see Gemini/Perplexity rows in the hub.
  enabledProviders: { claude: true, chatgpt: true, gemini: true, perplexity: true },
};

function load() {
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')); }
  catch (_) { /* first run, or unreadable — defaults only, not an error */ }
  return { ...DEFAULTS, ...saved };
}

function save(config) {
  try {
    fs.mkdirSync(path.dirname(CONFIG_FILE), { recursive: true });
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf8');
    return true;
  } catch (e) {
    console.error('[config] save failed:', e.message);
    return false;
  }
}

function get(key) {
  const config = load();
  return key ? config[key] : config;
}

/**
 * ensureConfigFile() — writes real defaults to disk if no config.json
 * exists yet. §BUG FOUND 2026-07-19 — load() never had a side effect (by
 * design, kept below), which meant NO config.json ever existed until a
 * user opened Options and clicked Save at least once — a real user
 * looking for their config file before ever touching Options would
 * genuinely find nothing there. Called once at boot (main.js and cli.js
 * both call this, not just main.js — a CLI-only user should get the same
 * real file). Idempotent and safe to call every boot: does nothing if a
 * file already exists, never overwrites real saved settings.
 */
function ensureConfigFile() {
  try {
    fs.readFileSync(CONFIG_FILE, 'utf8');
    return false; // already exists — untouched
  } catch (_) {
    save({ ...DEFAULTS });
    return true; // just created it
  }
}

/**
 * set(key, value) — merges one key into the saved config and persists.
 * Deliberately doesn't validate `key` against DEFAULTS — a userscript or
 * a custom CLI command may legitimately want to stash its own config
 * under a namespaced key (e.g. "myProject.apiKey") without this file
 * needing to know about every possible project in advance.
 */
function set(key, value) {
  const config = load();
  config[key] = value;
  save(config);
  return config;
}

function reset() {
  save({ ...DEFAULTS });
  return { ...DEFAULTS };
}

module.exports = { DEFAULTS, load, save, get, set, reset, ensureConfigFile, CONFIG_FILE };
