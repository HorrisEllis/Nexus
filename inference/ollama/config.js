'use strict';
/**
 * ollama/config.js — real, distinct config, not inline constants scattered
 * across ollama/server.js and every other file that independently hardcodes
 * a model tag. Matches the shape already established by
 * intelligence/config.js — same pattern, same reasoning: a real, single
 * file a person can open and change, not a value to grep for across a
 * dozen files and hope none were missed.
 *
 * §HISTORY worth keeping visible, not just in a commit message: on
 * 2026-07-04 this bridge's own model constants were wrong (requesting a
 * tag that was never pulled), and the real fix required FIVE separate
 * files to independently agree on the correct one — because there was no
 * single place to fix. On 2026-08-23, changing the model again meant
 * re-discovering that same list by hand. This file exists so the next
 * change is one line, in one place, not an archaeology exercise.
 *
 * Every real value below is env-overridable, matching the convention
 * already used throughout this codebase (INTELLIGENCE_PORT,
 * OLLAMA_MAX_CONCURRENT, etc.) — a person can override any single setting
 * for one run without editing this file, or change the real default here
 * for good.
 */
const path = require('path');

// OA1 (0.60.533) — found on James's PC, 2026-11-14, when COS's Console asked Ollama and copilot answered "ollama unavailable" with Ollama
// running: his OLLAMA_HOST is 0.0.0.0:11434. That variable is Ollama's own, and tells its SERVER where to listen (0.0.0.0: every interface).
// Nexus read the same variable as the address to DIAL, and 0.0.0.0 is not an address a client can reach on Windows. A listen-everywhere
// address is dialled on this machine's loopback; any other value is used as given.
function clientAddress(raw) {
  let s = String(raw || '').trim() || '127.0.0.1:11434';
  if (!/^https?:\/\//i.test(s)) s = `http://${s}`;
  try {
    const u = new URL(s);
    if (u.hostname === '0.0.0.0' || u.hostname === '[::]' || u.hostname === '::') u.hostname = '127.0.0.1';
    return `${u.protocol}//${u.host}${u.pathname.replace(/\/+$/, '')}`;
  } catch (_) { return s; }
}

module.exports = {
  clientAddress,
  // ── Network ────────────────────────────────────────────────────────────
  PORT: parseInt(process.env.OLLAMA_BRIDGE_PORT || '3749', 10),
  OLLAMA_HOST: clientAddress(process.env.OLLAMA_HOST),
  ORCH_URL: process.env.ORCHESTRATOR_URL || 'http://127.0.0.1:9000',
  CX_URL:   process.env.CORTEX_URL || 'http://127.0.0.1:3748',

  // ── Storage ────────────────────────────────────────────────────────────
  DATA_DIR: require('../../lib/data-home.js').dir('ollama-bridge'),   // 0.60.209 DL3: ollama/data

  // ── Models — the one real place this codebase's model tags live ──────────
  // James, 2026-08-23: "now using huihui_ai/qwen2.5-coder-abliterate:3b for
  // ollama/co-pilot." Real tag, verified against ollama.com before it was
  // ever written down (1.9GB, Q4_K_M, real arch qwen2).
  // 0.60.10 — James, after his models were wiped: "new models. qwen3.5:9b qwen2.5-coder:7b". The coder answers by default;
  // qwen3.5:9b (a thinking model) is the fallback. The abliterated tags stay in ollama/abliterated-catalog.js.
  DEFAULT_MODEL:  process.env.OLLAMA_DEFAULT_MODEL  || 'qwen2.5-coder:7b',
  // §FIX 2026-09-03 — James, from a real screenshot of his own Ollama
  // model list: "no mistral." FALLBACK_MODEL was never updated in the
  // 2026-08-23 change above — DEFAULT_MODEL got the real, actually-pulled
  // model; this one was left at the old 'mistral:7b-instruct-q4_K_M',
  // which does not exist in his real install at all (confirmed directly
  // against the screenshot: glm-5.3(:cloud), deepseek-v4-flash:cloud,
  // gemma4:31b-cloud/26b, huihui_ai/qwen2.5-coder-abliterate,
  // huihui_ai/qwen3-abliterated — no mistral anywhere in the list).
  // Real fallback needs to be a DIFFERENT real, locally-runnable model
  // than DEFAULT_MODEL (a fallback that's identical to the primary isn't
  // a real fallback) — huihui_ai/qwen3-abliterated is the other real,
  // non-cloud model actually present in his install.
  // §UPDATED 2026-09-08 — James confirmed the new models are done
  // downloading. Real mapping, not arbitrary: idearium/agent-suite/
  // index.js's generateWithOllama() defaults to THIS constant
  // (FALLBACK_MODEL, not DEFAULT_MODEL — checked directly), and
  // idearium's real use case (async spec-chunk writing) is exactly
  // where the earlier real tradeoff discussion favored the 7B —
  // "handling multi-file reasoning and refactoring far better than 3B
  // models" matters more than latency for a one-shot chunk write.
  // DEFAULT_MODEL stays the 3B — copilot/lifeline.js's own real,
  // historical bugfix comment confirms copilot defers to THIS constant
  // (never hardcodes a model), and copilot's interactive tool loop is
  // where the earlier latency tradeoff favored staying fast.
  FALLBACK_MODEL: process.env.OLLAMA_FALLBACK_MODEL || 'qwen3.5:9b',   // 0.60.10 — see DEFAULT_MODEL

  // ── Concurrency ────────────────────────────────────────────────────────
  // 1 is the honest default for a single-GPU/single-box install: it
  // serialises rather than thrashing, and the real queue already absorbs
  // the wait. The number was never measured, it was assumed — raise it
  // deliberately once there's real headroom to raise it INTO.
  MAX_CONCURRENT: parseInt(process.env.OLLAMA_MAX_CONCURRENT || '1', 10),

  // ── Timeouts — every real magic number that was living inline in
  // ollama/server.js, now with a name and an env override ─────────────────
  CHAT_TOOLS_TIMEOUT_MS:   parseInt(process.env.OLLAMA_CHAT_TOOLS_TIMEOUT_MS   || '60000', 10),
  RAW_GENERATE_TIMEOUT_MS: parseInt(process.env.OLLAMA_RAW_GENERATE_TIMEOUT_MS || '45000', 10),
  DEFAULT_JOB_TIMEOUT_MS:  parseInt(process.env.OLLAMA_JOB_TIMEOUT_MS         || '45000', 10),
  HEALTH_CHECK_TIMEOUT_MS: parseInt(process.env.OLLAMA_HEALTH_TIMEOUT_MS      || '3000', 10),
  DEFAULT_MAX_TOKENS:      parseInt(process.env.OLLAMA_DEFAULT_MAX_TOKENS     || '4096', 10),   // §0.39.289 was 2048: a file longer than ~2k tokens was cut every time; past this, the reply is continued
  // §0.39.289 — RAW_GENERATE_TIMEOUT_MS is now an IDLE timeout (no token for that long); this caps the whole generation
  // §0.39.364 — the wait for the FIRST token: the model loading and the prompt being read are not idleness
  // 2026-11-18 — NM1's test-first: deepseek-coder-v2:16b (10.5 GB) loading cold with 6 GB free sent nothing for 120 s (metrics node turn-…-2);
  // 300 s for the first token, the env still overrides. James: "get it working please."
  // 0.60.617 — James, 2026-11-20: "Maybe keep deekseek stay loaded." How long Ollama keeps a model after a call (its keep_alive): a load is paid
  // once per build, not per call (DeepSeek 16b loads in ~38 s on his PC). OLLAMA_KEEP_ALIVE overrides; '' leaves Ollama's own default (5 min).
  KEEP_ALIVE:              process.env.OLLAMA_KEEP_ALIVE != null ? process.env.OLLAMA_KEEP_ALIVE : '30m',
  // 0.60.620 — James, 2026-11-20: "yes do that, smallest first." Measured the same hour: DeepSeek 16b kept loaded held 7 GB of his 16 GB and left
  // 0.4 GB free; the PC paged and even the 3b could not answer in 60 s. A model at or under KEEP_ALIVE_MAX_B billion parameters (read from its tag:
  // ":3b", ":16b", ":30b") stays loaded for KEEP_ALIVE; a bigger one is unloaded as soon as it answers (KEEP_ALIVE_BIG, '0'). OLLAMA_KEEP_ALIVE_MAX_B
  // and OLLAMA_KEEP_ALIVE_BIG override.
  KEEP_ALIVE_MAX_B:        parseFloat(process.env.OLLAMA_KEEP_ALIVE_MAX_B || '4'),
  KEEP_ALIVE_BIG:          process.env.OLLAMA_KEEP_ALIVE_BIG != null ? process.env.OLLAMA_KEEP_ALIVE_BIG : '0',
  RAW_FIRST_TOKEN_MS:      parseInt(process.env.OLLAMA_RAW_FIRST_TOKEN_MS     || '300000', 10),
  // 2026-11-29 admission (PC18): an engine starts only when its model file + this floor fits in free memory; a call waits up to ADMIT_WAIT_MS
  // for it, then is refused with the numbers. To move into the model server's settings (Queue / Memory) when the bridge moves in (PC25).
  ADMIT_FLOOR_MB:          parseInt(process.env.NEXUS_ADMIT_FLOOR_MB          || '1500', 10),
  ADMIT_WAIT_MS:           parseInt(process.env.NEXUS_ADMIT_WAIT_MS           || '120000', 10),
  RAW_GENERATE_TOTAL_MS:   parseInt(process.env.OLLAMA_RAW_GENERATE_TOTAL_MS  || '600000', 10),
  CONTINUE_MAX_ROUNDS:     parseInt(process.env.OLLAMA_CONTINUE_MAX_ROUNDS    || '3', 10),

  // ── Identity (not tunable — real, fixed values, kept here so a reader
  // checking "what does this bridge think it is" has one place to look,
  // not two) ─────────────────────────────────────────────────────────────
  SYSTEM_ID: 'ollama',
  VERSION:   '1.1.0',   // 0.39.356 LS1 — job.partial
};
