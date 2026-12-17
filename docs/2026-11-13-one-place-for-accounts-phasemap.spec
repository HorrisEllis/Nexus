# docs/2026-11-13-one-place-for-accounts-phasemap.spec — every account, cookie, sign-in and login in one place.
# Mapped only; nothing built by this map. The ask is James's; the census and the readings are the coder's.

origin:
  date: 2026-11-13
  james: '"also gemini doewsnt seem like it needs to be signed in. also all of the accounts, cookies, sign in, all of the logins needs to be in one place. its fragmented." (2026-11-13, with two screenshots: Clear Glass''s Claude and ChatGPT tabs, ChatGPT signed out, the Guardian picker asking for the input box on both)'
  done_the_same_day: "Gemini registered loginOptional (clear-glass/src/providers/registry.js and guardian/lib/provider-attention.js LOGIN_OPTIONAL), 0.60.505"

census_2026_11_13: >-
  Read from the tree (git ls-files; code only), about 40 files in five systems:
  Clear Glass — sign-in: src/accounts/login-portal.js, for-site.js, idearium-login.js, src/contexts/google-signin.js, src/preload/google-signin.js;
  cookies: src/cookies/vault.js, src/cookies/session-hub.js, src/providers/account-switch.js; passwords: src/passwords/service.js,
  src/passwords/vault.js, src/main/passwords-wiring.js, src/preload/passwords.js, plugins/passwords; the key: src/security/vault-key.js; pages:
  renderer/library/sections/accounts.js, passwords.js, renderer/settings/sections/accounts.js, renderer/shell/passwords.js.
  COS — a secrets vault: cos/vault/ (index, store, crypto, audit-log), cos/vaultd/ (daemon, server, config), cos/nodes/vault.js, vaultd.js,
  cos/host/gates/vault.js, cos/cli/commands/vault.js, vaultd.js.
  Guardian — guardian/lib/account-routing.js, cg-account-authority.js, provider-login.js, and accounts inside guardian/lib/agent-registry.js.
  lib/ — lib/account-registry.js, lib/account-identity-index.js, lib/agent-tools/tools/accounts/account-manage.js.
  Orchestrator — orchestrator/auth (3 files).
  So: three vaults (cookies, passwords, COS's secrets), at least four lists of accounts (Clear Glass's portal, Guardian's agent registry,
  lib/account-registry.js, the identity index), and two copies of which agents work signed out (Clear Glass's registry and Guardian's
  LOGIN_OPTIONAL, which says it "mirrors" the first).
  An earlier phase (FM economy, docs/2026-10-02-emerge-field-memory-build-phasemap.spec, the coder's wording): "Clear Glass keeps owning
  sign-in and the vaults; Guardian publishes each account as a node (E13)." COS's vault came after and was not joined.

read_2026_11_13_the_vault: >-
  cos/vault/ (index 250 lines, store, crypto, audit-log): an encrypted store keyed by entry id holding only { iv, authTag, ciphertext }; the
  names, scopes and grants live apart (SystemMap.vaultKeys), "value is NEVER present in SystemMap or any log"; scopes global, compartment,
  shared (by grant), blueprint. cos/vaultd/ (daemon, server, config): the same vault over local HTTP as its own detached process. Reached
  today by the old `cos vault` CLI; COS's manager (cos/manager/server.js) serves no vault route, so no system can reach it through COS.

decisions:
  AC_D1_where_the_one_place_is:
    status: "DECIDED 2026-11-13 (his): b, COS's vault"
    chosen: '"COS''s vault" — asked with the three readings side by side and the coder''s recommendation (b).'
    by: "his; AXIOMS §5.9 (one owner), §5.15 (Clear Glass down breaks no other's accounts), PC_D12 (COS is the meta-system)"
    status_before: "OPEN — his to settle (do not guess)"
    readings:
      a_clear_glass: >-
        The browser owns every account, cookie, password and sign-in (one vault, its key); Guardian, lib/ and the Orchestrator read through
        Clear Glass's routes; COS's vault keeps only system secrets or folds in. For: sign-in and cookies already live there, nothing moves far.
        Against: Clear Glass down (it is the heaviest system, often held back for memory) means no account for anything.
      b_cos_vault: >-
        COS's vault (encrypted, with an audit log, already a daemon) holds every account, cookie, password and secret; Clear Glass keeps the
        sign-in pages and its live cookie jar but saves and loads through COS's vault routes; Guardian routes by accounts read from COS.
        For: COS is up before any system it starts, so accounts are there when nothing else is; one key, one audit log; matches his
        "cos is the meta system" (PC_D12). Against: cookies change often, so Clear Glass writes through a route, and the move is larger.
      c_its_own_system: "An Accounts system (sovereign, its own server.js and data). Against: a fifteenth system, and his \"COS must not become a blob\" read the other way."
    coder_recommendation: "b, COS's vault: accounts must be there when Clear Glass is not, and one key and one audit log is the 'one place' he describes. Said, not chosen."
    superseded_2026_11_13: >-
      James, straight after: "that adds dependancy." Right -- AC_D1 as first written had every system call COS's manager over HTTP for every
      account read, which makes COS a new runtime dependency for things that used to need nothing (exactly what AC_D1's own reading (b) had
      flagged as its "against"). Kept whole (par 0.3), corrected here: "COS's vault" stays the answer, but as a LIBRARY, not a service. Every
      system requires cos/vault/*.js directly, in its own process -- no HTTP call, no COS process has to be running. What COS's manager
      gains instead (AC1, revised) is a thin route onto the SAME files, for its own Accounts page and audit -- showing, never gating.
      This is PIL_D2's own precedent applied here ("a library with a CLI... no server.js, no door", pillar/spec/2026-11-06-pillar-phasemap.spec):
      the vault is the kind of system that is not a process.
  AC_D2_one_list_of_agents_signed_out:
    status: "DECIDED by the axioms (§8.6 one source): whichever place AC_D1 picks, which agents work signed out is said once there; Guardian's LOGIN_OPTIONAL copy is read from it, not kept."
  AC_D3_an_encrypted_compartment_not_a_service:
    status: "DECIDED 2026-11-13 (his), by the superseded_2026_11_13 note above"
    chosen: "what about a encrypted compartment as a database like snowflake uses."
    chosen_full: >-
      Read and agreed as: records are never changed once written (each write is a new encrypted file; a small manifest points at the
      current ones -- history for free, no separate snapshot step); sharing a record means wrapping ITS key with the other system's key,
      never copying the value; one key per system, a key tree under one root. Built this slice: the root-key half only (AC6, the key
      slots a root key is wrapped under). NOT built: the per-record key tree, the append-only manifest, or sharing by key-wrap -- cos/
      vault/store.js still rewrites its one store.json file in place. Said, not silently dropped: real further work, mapped as AC1's
      remaining proof, not finished with AC6.
  AC_D4_sign_in_unlocks_it:
    status: "DECIDED 2026-11-13 (his)"
    chosen: "what about a sign in like an account? then cos' vault keeps a backup of the key?"
    chosen_full: >-
      Yes -- built as AC6. "what about an encrypted file that can use github as a backup? or windows authentication? backup codes? like
      rsa2048? or a keypair?" read as key SLOTS (BitLocker/LUKS's own idea, named to him and agreed): any one slot's secret opens the same
      root key, so losing one costs nothing while another still works. Built (AC6): a password slot and a recovery-code slot (the backup
      codes he asked about), generic -- openSlots tries a secret against every slot, not by a slot's name, so a slot added later needs no
      new unlock code. NOT built, said: a Windows Hello/DPAPI slot (needs a native hook outside plain Node -- cos/vault/crypto.js's own
      header already flags the same gap for TPM/DPAPI binding of today's single key file); a recovery-keypair slot (X25519, the coder's
      reading -- smaller, faster than RSA, the modern default; RSA-3072 the floor if it must be RSA; to confirm); GitHub as a backup
      TARGET for the encrypted files (AC_D5).
  AC_D5_backups_the_rewind_system_and_a_finding:
    status: "DECIDED 2026-11-13 (his), with a real finding along the way"
    chosen: "okay, so use the rewind system to take backups"
    reading_to_confirm: >-
      Clear Glass already has a system called rewind (clear-glass/src/rewind/engine.js): a browser session's time machine -- it snapshots
      a tab's URL, cookies and storage every few seconds so a tab can step back. It is NOT the whole-system VM-style rewind he described
      elsewhere (RW1, docs/2026-10-02-workshop-codex-rewind-phasemap.spec, LATER -- that code does not exist). The coder's reading of "use
      the rewind system" here: not literally clear-glass/src/rewind/engine.js (wrong tool, see the finding below), but its IDEA -- never
      overwrite, keep points you can go back to -- applied as AC_D3's append-only compartment (history for free from never overwriting a
      record) and as real off-machine backups: the encrypted compartment's files (never an unwrapped key) copied to a private GitHub repo
      and to a second local copy. NOT built this slice.
    found: >-
      clear-glass/src/rewind/engine.js's own header says it now persists full localStorage/sessionStorage to its snapshot file -- "auth
      tokens/app state in storage are now persisted to disk in the snapshot file" -- in PLAIN JSON, no encryption. That is itself a leak
      of the exact sessions AC2 is meant to protect, independent of anything else in this map. Not fixed in this slice: tracked as AC9.

phases:
  AC0_what_each_piece_holds:
    layer: foundation
    status: OPEN
    james: '"all of the accounts, cookies, sign in, all of the logins needs to be in one place. its fragmented." · "COS''s vault" (2026-11-13)'
    depends_on: [AC_D1_where_the_one_place_is]
    files: [cos/vault/index.js, cos/spec/vault.spec, docs/atlases/cos-atlas.md]
    does: >-
      Before anything moves: each of the ~40 files read for what it keeps (an account, a site's cookies, a login and password, a provider's
      sign-in state, an API key or token, which agents work signed out), where on disk, its shape, who writes and who reads it. One record
      type per kind in COS's vault with its scope (a provider account: shared, granted to Clear Glass and Guardian; a password: Clear Glass;
      a system secret: that system's compartment). Written as cos/spec/vault.spec; nothing changes on disk.
    proof: "every file of the census named with what it keeps and the vault record it becomes; no kind left without a record type"
  AC1_the_vault_as_a_library:
    layer: backend
    status: "OPEN -- AC6 (its key-slot half) BUILT 0.60.507; the record read/write/scope/audit layer below it still to build"
    depends_on: [AC0_what_each_piece_holds, AC6_key_slots]
    files: [cos/vault/index.js, cos/manager/server.js, cos/manager/contract.json, idearium/cli/route-commands.js, tests/modules/test-cos-vault-routes.test.js]
    does: >-
      AC_D3/AC_D1 superseded: every system requires cos/vault/*.js directly (no HTTP, no COS process needed to read or write an account)
      -- read, write, list and delete by record type and scope, the system asking named every time; a system reads only its own and what
      a grant allows; every write and read on the audit log, every write recorded in Versionium without its value. COS's manager gains a
      route onto the SAME files for its own Accounts page (AC5) and the audit view -- showing, never the only way in. Command rows
      `cos vault ...` for a person, reading the same library.
    proof: "a system reads its own and granted records and is refused another's with no COS process running; a value never appears in the ledger, a log or Versionium; COS's Accounts page shows the same records a direct read does"
  AC6_key_slots:
    layer: backend
    status: "BUILT 0.60.507 -- cos/vault/key-slots.js, cos/vault/keyring.js; crypto.js gained encryptWithKey/decryptWithKey/primeMasterKey (additive, its existing encrypt/decrypt unchanged)"
    depends_on: []
    files: [cos/vault/key-slots.js, cos/vault/keyring.js, cos/vault/crypto.js, cos/foundation/constants.js, tests/modules/test-cos-vault-key-slots.test.js]
    does: >-
      AC_D4: the vault's real root key is never a plain file (cos/vault/crypto.js's own header already named this as the vault's one
      honest weakness). It is wrapped under key slots -- a password slot and a recovery-code slot built now, a future slot (Windows
      Hello, a recovery keypair) the same shape. unlock({password}) migrates an existing plain master.key with no re-encryption (the AES
      key's bytes are unchanged, only how it is stored changes) or creates a fresh vault; openSlots tries one secret against every slot,
      never by a slot's name, so a slot added later needs no new unlock code (a real bug, found and fixed before it shipped: an earlier
      version matched a secret to a slot by name, so a third slot could never open at all).
    proof: "test-cos-vault-key-slots.test.js KS-01..06, KR-01..07, 13/13: wrong secret fails closed with one generic reason; a tampered slot never decrypts; the recovery code opens the same key as the password, independently; migrating a plain master.key keeps every entry already encrypted under it readable; a corrupted keyring file is refused, never silently overwritten; a slot added after the fact opens with its own new secret"

  AC2_clear_glass_keeps_through_cos:
    layer: integration
    status: OPEN
    depends_on: [AC1_the_vault_as_a_library]
    files: [clear-glass/src/cookies/vault.js, clear-glass/src/cookies/session-hub.js, clear-glass/src/passwords/vault.js, clear-glass/src/passwords/service.js, clear-glass/src/accounts/login-portal.js, clear-glass/src/security/vault-key.js, clear-glass/src/providers/account-switch.js]
    does: >-
      Clear Glass keeps the sign-in pages and its live browser sessions, but saves and loads accounts, cookies and passwords through cos/vault's
      library (AC1), in its own process -- no COS route required. A migration first (§0.3): every record in Clear Glass's two vaults copied into COS's, checked by count and hash, the old
      files kept read-only until he says they can go. Clear Glass's own vault key retires once nothing reads it.
    proof: "after the migration COS's vault holds every account, cookie set and password Clear Glass had (counts equal); a sign-in saved in Clear Glass is read back from COS; the old vault files untouched"
  AC3_one_list_of_accounts:
    layer: integration
    status: OPEN
    depends_on: [AC1_the_vault_as_a_library]
    files: [guardian/lib/agent-registry.js, guardian/lib/account-routing.js, guardian/lib/cg-account-authority.js, guardian/lib/provider-login.js, guardian/lib/provider-attention.js, clear-glass/src/providers/registry.js, lib/account-registry.js, lib/account-identity-index.js, lib/agent-tools/tools/accounts/account-manage.js]
    does: >-
      One list: every account (provider, name, which is the default, which agents work signed out) is a record in cos/vault; Guardian's
      agent registry, account routing and the "Clear Glass account authority" read it from COS; lib/account-registry.js and the identity
      index move or retire (SW_D5, lib is not a system). Which agents work signed out is said once there (AC_D2): Guardian's LOGIN_OPTIONAL
      copy and Clear Glass's flag both read it.
    proof: "adding an account or marking an agent login-optional is one write, seen by Clear Glass and Guardian; no second list left (grep)"
  AC4_system_secrets:
    layer: integration
    status: OPEN
    depends_on: [AC1_the_vault_as_a_library, SW5_orchestrator_into_the_supervisor]
    files: [orchestrator/auth, cos/vaultd/server.js, cos/vaultd/daemon.js]
    does: >-
      The Orchestrator's auth and any API keys or tokens a system keeps move into cos/vault under that system's compartment scope, with
      the Orchestrator's move into the supervisor (SW5). vaultd stays as the second way in for the CLI, the same vault.
    proof: "no secret left in a system's files (a scan for keys and tokens finds none outside the vault); each system still authenticates"
  AC5_the_accounts_page:
    layer: ui
    status: OPEN
    depends_on: [AC2_clear_glass_keeps_through_cos, AC3_one_list_of_accounts]
    files: [cos/ui/accounts/index.html, cos/ui/accounts/page.js, cos/ui/accounts/page.css, cos/manager/contract.json]
    does: >-
      One page in COS: every account and its provider, the default per provider, which agents work signed out, each site's saved sign-in,
      and the audit of who read what. A value is never shown; it can be replaced. Tested in Clear Glass.
    proof: "in Clear Glass, an account added on the page is used by the next job; the audit shows the read"
  AC7_fallback_routing_and_one_popup:
    layer: integration
    status: OPEN
    james: 'his 2026-11-13 "fallback routing, popup for the login missing, im sick of logins being seperated. can this be optional?"'
    depends_on: [AC1_the_vault_as_a_library, AC3_one_list_of_accounts]
    files: [guardian/lib/dispatch-ladder.js, clear-glass/src/providers/attention.js, guardian/lib/provider-attention.js, cos/vault/index.js]
    does: >-
      A job asking for an agent reads the vault for which accounts are actually signed in right now and falls back to the next ready one
      instead of surfacing a popup first; the popup (already real, clear-glass/src/providers/attention.js) becomes the last resort, one
      flow fired from the vault's own missing-credential event, not a different popup per system. Optional per provider (his question,
      answered yes): a flag on the account record, default auto-fallback, settable to always-ask.
    proof: "ChatGPT signed out, Claude and Gemini ready: a job completes on one of them with no popup; a provider flagged always-ask still asks; the popup fires once for a given missing credential, from whichever system noticed first"
  AC8_credential_types:
    layer: integration
    status: OPEN
    james: 'his 2026-11-13 "i meant like login with google, apple, github,etc. though i do want support for api keys."'
    depends_on: [AC1_the_vault_as_a_library]
    files: [cos/vault/index.js, clear-glass/src/contexts/google-signin.js, guardian/lib/provider-login.js]
    does: >-
      Each account record is typed: a browser session (cookies -- the result of a normal sign-in, OR of "Continue with Google/Apple/
      GitHub" at the provider's OWN page, which Clear Glass already drives, src/contexts/google-signin.js exists), or an app password/
      API key (his ask, preferred over scraping a session where the provider supports one -- fewer session failures, revocable without
      touching the real password). Nexus does not become an OAuth CLIENT of Google/Apple/GitHub itself -- reading to confirm: "login with
      google/apple/github" is the provider's own federated sign-in button, already reachable by the browser automation that exists; the
      vault's job is to hold the resulting session the same as any other, not to run a second sign-in flow of its own.
    proof: "a provider account signed in through its own Google button is one vault record, read back like a password-based one; an API-key record is used for a job with no browser tab at all"
  AC9_rewinds_plaintext_tokens:
    layer: library
    status: "BUILT 0.60.508 -- rewind encrypts through cos/vault when COS_VAULT_PASSWORD is set (his: 'just enough to get it integrated'); plain JSON unchanged when it is not; an old plain snapshot still loads"
    james: "found answering his 2026-11-13 'use the rewind system to take backups' -- AC_D5"
    depends_on: []
    files: [clear-glass/src/rewind/engine.js]
    does: >-
      clear-glass/src/rewind/engine.js writes full localStorage/sessionStorage, which can hold auth tokens, to a plain JSON file per
      agent under its rewind folder. Once cos/vault is reachable as a library (AC1) with no COS process required, rewind's writer
      encrypts through it instead of fs.writeFileSync -- a real, independent fix, not blocked on the rest of this map.
    proof: "a rewind snapshot file on disk holds no readable token or cookie value; restoring a tab from it still works"
order: "AC0 → AC6 (built) → AC1 → AC2, AC3, AC9 side by side → AC7, AC8 → AC5; AC4 with SW5."

# ── ADDENDUM 2026-11-15 — AC2 expanded: the live session is the one truth; the login loop in ChatGPT ──
# James, 2026-11-15: "the cookies supposed to be one source of truth for all of clearglass" · "can you have guardian and the agents use the
# primary accounts and cookies. also a single source of truth. im sick of the login loop in chatgpt"
# Read on his machine (Clear Glass :7702 /providers/chatgpt/account and CDP :9333, cookie names, expiry and hashes only, never values):
#   - persist:ncp-chatgpt and the default session hold the identical session token (same hash): the hub mirrors, one jar per provider holds.
#   - chatgpt.com sends that token to /auth/login: dead at OpenAI. "ChatGPT 1" is current and dispatch (the primary: its only account).
#   - the loop, in clear-glass/src/providers/account-switch.js: providerHost.beforeLoad runs sync() before EVERY load of the provider tab;
#     with the tab "not signed in" (auth 0, as every page of a sign-in in progress is) it restores the account's saved copy, replace:true,
#     over the sign-in being made, and the page lands on "Log in" again. And settled() counts a present cookie as signed in, so the dead
#     token is saved back as "ChatGPT 1" (seen: saved 18:54 while the tab sat on /auth/login).
# Built, by his rule (one source of truth) and the axioms (§8.6 one source; REVERSIBILITY a snapshot before anything is cleared; §1.2 said):
#   - sync(): when the tab already runs as the dispatch account, its live session IS that account's sign-in: never restored over, signed in
#     or not; a signed-out one says "sign in once in the tab". The saved copy is used only to switch to a different account.
#   - _tabAuth(): a provider window on its own sign-in page is signed out, whatever cookies it holds (the site's word over the cookie's).
#     So settled() stops saving a dead token; it snapshots the account's saved copy and removes it, as it already does on a sign-out.
# Guardian and the agents: they already dispatch as resolveAccountForDispatch's account (explicit, else the default, else the earliest
# linked); for chatgpt that is "ChatGPT 1". Unchanged. AC2 (storage through COS's vault) and AC3 (one list of accounts) stay open.

# ── 2026-11-17 — his: Clear Glass works like a normal browser: one cookie jar, a different one only for a different profile ──
# James, 2026-11-17: "im saying it should switch accounts in clearglass. like cookies, accounts, logins, stop being seperate, and work like a
# normal browser. it should not have different cookies unless its a different profile." · "this is meant to be a system to replace claude."
# What is there today (read 2026-11-15/17): a jar per provider (persist:ncp-<provider>) mirrored live into the default session for that
# provider's sites; account windows in their own jars (persist:agent-acct-<id>); a vault that swaps an account's cookies into the provider jar.
# His model, as the coder reads it (to confirm when mapped): ONE jar for every tab and agent (like Chrome's one profile); a second jar only for
# a second profile; switching account = switching profile, not swapping cookies inside one jar. Fits AC_D1 (one place: COS's vault) and AC2/AC3.
# Not built. Recorded with today's live picture: ChatGPT and DeepSeek signed out, so the build's ladder left them off.

# ── ADDENDUM 2026-11-18 — his: profiles the source of truth; bookmarks route chats; hats per page and per site (recorded only; after Ollama and gates) ──
# James, 2026-11-18: "what if we use clearglass to use agent chats as a cli interface. like a iframe or api? Like the way idearium has a hat per repo.
# cos ui has one per page in cos iu? that way copilot is aware of the page it's on. like hats could become location based models. like i want to be
# able to set urls for chats. like claude code. what if we interconnect bookmarks that hook into the account for the website and the urls for chats.
# we could bookmarks as a chat routing system. like bookmarks have a bookmark id or uuid that the system can use to id the bookmark which hooks into
# an account or profile id. account or cookie id or login id in clearglass. like need one source of truth for all cookies, logins, accounts, etc per
# profile also like firefox. the profiles are the source of truth. multiprofile setup is already in clearglass. each profile has a id, each account
# or login has an id. how ever firefox profiles work but with ids or uuids for the backend for nexus and guardian to route to for intent and
# fallback. the ui shouldn't use a different profile. profiles can be compartments, which can link to hats, which can also have per site models to
# make the agents aware per site. this should drastically improve the agents. then the ui needs consolidating. bookmarks and login detection need
# updating. accounts can be used across profiles. need bookmark folders and manager like firefoxs'" · "first ollama, intelligent gates that compound."
# The coder's reading, to confirm before any phase is written (do not guess):
#   - a profile (its uuid) is the one source of truth for its cookies, logins and accounts; an account (its uuid) can be used by several profiles;
#   - a bookmark (its uuid, in folders, a manager like Firefox's) names a URL, the account and profile it opens with, and can be a chat route:
#     Guardian and Nexus route an intent to a bookmark, with fallbacks;
#   - an agent chat in Clear Glass reachable as a command line (iframe or API: which is his to say);
#   - a hat per COS page and per site ("location based models"), so Copilot knows where it is; a profile can be a compartment linked to hats;
#   - the UI uses the same profile as the agents; UI consolidation, bookmark and login detection updated after.
# Order (his): after Ollama and intelligent gates that compound.

# ── ADDENDUM 2026-11-22 (map, before code) — AC_D1 changed by him: Clear Glass owns cookies and accounts; a profile is their source of truth (AC10) ──
# James, 2026-11-22: "i just clearglass to have one source of truth for cookies and accounts, hooked into the profiles". Asked Clear Glass or COS's vault
# (his 2026-11-13 AC_D1), with what each costs: "yes clearglass." AC_D1 is kept (§0.3) and superseded: AC1 to AC3's "through COS's vault" no longer apply to
# accounts and cookies. Stands on his 2026-11-17 ("it should not have different cookies unless its a different profile") and 2026-11-18 ("the profiles are
# the source of truth ... each profile has a id, each account or login has an id ... accounts can be used across profiles"). Found: Clear Glass has no
# browser profile today ("profiles" in its code are autofill profiles and per-account provider tabs).
decisions_addendum_2026_11_22:
  AC_D6_clear_glass_owns_it:
    status: "DECIDED 2026-11-22 (his): Clear Glass, superseding AC_D1 for cookies and accounts"
    cost_said: "other systems cannot read accounts while Clear Glass is down, unless an encrypted backup to COS's vault is added later"
phases_addendum_2026_11_22:
  AC10_profiles_the_source_of_truth:
    status: OPEN
    depends_on: [AC_D6_clear_glass_owns_it]
    james: '"i just clearglass to have one source of truth for cookies and accounts, hooked into the profiles" · "yes clearglass." (2026-11-22)'
    files: [clear-glass/src/profiles/profiles.eg, clear-glass/src/profiles/built, clear-glass/src/profiles/test/profiles.test.eg, clear-glass/src/options/store.js, clear-glass/src/main/index.js, idearium/cli/route-commands.js]
    does: >-
      Slice a: a profile is a record with an id, one jar and its accounts. The rules are Emerge's (profiles.eg); Clear Glass's account store keeps the
      answer; routes /profiles. On first read every account is placed: in Default (the normal session), or in its own profile when Default already holds
      that provider, since one jar holds one sign-in per site. No cookie moves. Slice b (after his yes on a preview): the Profiles screen. Slice c: every
      tab, provider tab and agent runs in its profile's jar, each sign-in copied in first, old jars kept until he confirms. Slice d: Guardian routes to a
      profile id, and the other account lists read Clear Glass's.
    proof: "a: eg test; the store and routes on a throwaway store; c: on his machine, every signed-in provider still signed in after the move"
    axioms: "§10.3 one truth per kind of data, §5.15 one owner, §0.3 old jars kept, §8.6 his account store and per-account tabs reused"
  AC11_accounts_per_login_per_site:
    status: OPEN
    depends_on: [AC10_profiles_the_source_of_truth]
    expands: ID1_identities
    james: '"it should be new profile. accounts are per cookie/login, which are per per site. like firefox. then we can have ids per profile, per account linked to the cookies/logins for each website. uuids that way guardian can identify where to route without needing the login or cookie info." · "just like any other browser." (2026-11-23)'
    files: [clear-glass/src/profiles/profiles.eg, clear-glass/src/profiles/built, clear-glass/src/profiles/test/profiles.test.eg, clear-glass/src/options/store.js, clear-glass/src/ipc/bridge.js, clear-glass/renderer/settings/sections/profiles.js, clear-glass/renderer/settings/sections/accounts.js]
    does: >-
      A profile (uuid) is one jar. An account (uuid) is one login on one site group inside it (Google covers google.com and youtube.com), found when you sign in, never made by hand.
      A second login on a site is a new profile. His 8 account ids are kept. If the signed-in identity changes or cannot be confirmed, the account is marked to check and is not routed to.
    proof: "eg test; signing in on a throwaway jar makes one account per site group; the existing ids survive"
    axioms: "§10.3 one truth per kind of data, §5.15 one owner, §8.6 reuse"
  AC12_one_browser_identity_per_profile:
    status: OPEN
    depends_on: [AC11_accounts_per_login_per_site]
    expands: TB7_human_tabs_never_spoofed
    james: '"also the fingerprint engine with routing" (2026-11-23)'
    files: [clear-glass/src/fingerprint/engine.js, clear-glass/src/contexts/manager.js, clear-glass/src/net/compartment.js, clear-glass/renderer/settings/sections/profiles.js]
    does: >-
      Everything signed in through a profile presents that profile's one browser identity, so a site never sees one login from two browsers. The default is the real browser (TB7: a person's tab is never spoofed).
      A compartment or sandbox gets its own fingerprint from the engine, chosen per job, with no access to the profile's jar (AC_D7).
    proof: "userAgent, userAgentData and Sec-CH-UA agree across a profile's tabs and agents; a compartment reads none of its cookies"
    axioms: "§5.9 sovereignty, §8.6 the fingerprint engine reused"
  AC13_intent_routes_to_ids:
    status: OPEN
    depends_on: [AC11_accounts_per_login_per_site, AC12_one_browser_identity_per_profile]
    expands: ID1_identities
    james: '"and intent routing for raid. so we can have intent based routing to accounts. like this is for the agents." · "raid it the agent routing. maybe have it connect to the agent mesh" · "just don''t want coupeling. and plugins are for keeping the lines of seperation between with the gate. like anything that needs external dependancy should be a plugin" (2026-11-23)'
    files: [clear-glass/plugins/raid-routing, clear-glass/src/mesh/agent-mesh.js, cortex/boot.js, cortex/core/raid, guardian/lib/provider-routing.js, guardian/lib/account-routing.js, guardian/lib/profile-lanes.js, guardian/lib/dispatcher.js, idearium/cli/route-commands.js]
    does: >-
      RAID is the one agent router, and neither side knows the other. The mesh emits one gate, agent.route, with the job's intent, hat and repo and its candidates: opaque ids, provider, signed-in state and health. Never a cookie or password.
      A Clear Glass plugin, raid-routing, is the only code that speaks to RAID. It carries that request over RAID's route, found by its nexus:// name with no port, and returns { candidate, why }. RAID's contract takes a request and a candidate list: it holds no Clear Glass code, shape or address.
      With the plugin off or RAID down, Clear Glass still browses, and an agent job fails with the reason, or uses a route he set by hand. Guardian asks through its own connector for the same contract. Guardian's existing rules move into RAID with nothing lost. In-place account swapping retires (hazard H1).
    proof: "delete the plugin folder: Clear Glass boots and browses. Swap RAID for a stub that honours the contract: jobs still route. No file in clear-glass/src names RAID, Cortex or a port for this. No store or log holds a cookie or password."
    axioms: "§5.9-§5.16 sovereignty, §5.10 contracts only, §5.11 a handshake at each boundary, §5.14 every layer replaceable, AC_D8"
  AC14_nexus_addresses_in_the_browser:
    status: OPEN
    depends_on: []
    james: '"also the nexus:// for using the systems on nexus." (2026-11-23) · "this is why we need to use nexus:// for each system instead of a port" (2026-11-19)'
    files: [clear-glass/plugins/nexus-addresses, clear-glass/src/main/index.js, clear-glass/renderer/browser.js, lib/nexus-uri.js, cos/manager/server.js, idearium/cli/route-commands.js]
    does: >-
      Typing nexus://guardian or nexus://<system>.<surface> in the address bar opens that system. Clear Glass already registers nexus:// links (lib/nexus-uri.js, with actions for repo, repo-chunk and compartment): this expands that door with system names and the address bar. It asks COS's existing addressOf resolver through a plugin (AC_D8) and hardcodes no port. Agents use the same names.
    proof: "nexus://idearium opens Idearium in a tab; a stopped or unknown system says so in the page"
    axioms: "§5.16 the system registry connects systems"
  AC15_passwords_and_autofill_chip_per_profile:
    status: OPEN
    depends_on: [AC11_accounts_per_login_per_site]
    expands: [PW1_service, AF1_active_profile_and_fill_one]
    expanded_2026_11_24: >-
      His words: "the autofill needs to save from the input fields, like firefox does. and hook the saved passwords in the plugin so i can autofill
      passwords from the plugin" · "can you have it import the autofill and password from firefox also? into the plugin and autofill, and chip."
      Found the same day: clear-glass/src/import/firefox.js (BS1, 0.60.179) imports cookies, bookmarks and the persona, not logins or form data.
      Firefox keeps logins in logins.json, encrypted with the key in key4.db (no primary password: read with Node's own crypto, from a COPY, as
      the cookie import does; with one, he is asked for it, never stored); addresses in autofill-profiles.json; form entries in formhistory.sqlite.
      The import puts logins into the Password Manager plugin's vault (passwords/vault.js) under the profile, each to its site, and autofill
      profiles into autofill/store.js; the chip under a field offers both. Saving from the input fields: the page script already captures a
      submitted login (preload/passwords.js pw:capture, 0.60.186); to check in his Clear Glass why no offer to save showed, before anything new.
      Also found: his only autofill profiles are two left by a test run on 2026-11-20 ("First", first@x.com, and "Second"), which is why
      first@x.com was typed into OpenAI's sign-in; his real profile is still in .clear-glass/autofill-profiles.json (2026-10-26). Restoring it
      and removing the test ones is his yes.
    james: '"hook in the password manager also. and the autofill chip. just like firefox" (2026-11-23)'
    files: [clear-glass/src/passwords/vault.js, clear-glass/src/passwords/service.js, clear-glass/src/main/passwords-wiring.js, clear-glass/src/autofill/suggest.js, clear-glass/src/ipc/bridge.js, clear-glass/src/preload/index.js, clear-glass/renderer/autofill-inline.js, clear-glass/renderer/autofill-inline.css, clear-glass/renderer/settings/sections/profiles.js]
    does: >-
      The existing password vault and offer are tied to the profile and account: a saved login belongs to one account in one profile, and existing entries keep their account or go to Default.
      The existing chip under each field also lists this profile's saved logins for this exact site; choosing one fills username and password. Autofill data follows the browser profile, and today's data stays in Default.
      A password is filled only on a person's click, only for the exact origin (PW-002), and never into a compartment, sandbox or agent. Guardian and agents never receive one.
    proof: "a login saved in one profile is not offered in another; a look-alike origin and a compartment are refused; an agent cannot read or trigger a password fill"
    axioms: "§5.9 sovereignty, §8.6 the vault, offer and chip reused, §10.3 one truth per kind of data"
  AC17_firefox_userscript_fallback:
    status: OPEN
    depends_on: []
    james: '"also, making a tamper script for firefox as a fallback. just needs to account for cors, and user" (2026-11-24)'
    found: "2026-11-24: Google refuses Clear Glass's sign-in (accounts.google.com/v3/signin/rejected, recorded live), so ChatGPT cannot be signed in inside Clear Glass yet; in his own Firefox it can."
    reading: "the coder's, to confirm: a Tampermonkey userscript for his Firefox, on chatgpt.com, doing what the ChatGPT provider userscript does in Clear Glass (take a prompt from Nexus, send it in the page, return the answer); 'cors': it reaches Nexus with GM_xmlhttpRequest and @connect 127.0.0.1, which a page's own fetch cannot; 'user': it runs only as him, in his signed-in session, never with a stored password, and Nexus sees which account answered."
    files: [clear-glass/userscripts/, guardian/userscripts/, clear-glass/spec/]
    does: >-
      The ChatGPT provider keeps working when Clear Glass cannot sign in: the same userscript, packaged for Tampermonkey in Firefox, talks to
      Nexus through the same route the provider tab uses, so RAID can route a prompt to ChatGPT in Firefox as it would to the tab in Clear Glass.
    proof: "a prompt sent from Nexus is answered from his signed-in ChatGPT in Firefox, and the answer comes back to Nexus with the account named"
  AC16_everything_belongs_to_its_profile:
    status: OPEN
    depends_on: [AC10_profiles_the_source_of_truth, AC11_accounts_per_login_per_site]
    expanded_2026_11_24_one_profile: >-
      His words: "should only be one profile" · "yes one profile for all of clearglass, unless i add another one, then it switched to that profile,
      can also be per tab" · "also need a profile ui page for creating a new profile" (2026-11-24). Read: Clear Glass runs as one active
      profile, everywhere (every window, tab, provider and import); creating a profile makes it the active one; a tab can be opened in another
      profile (per tab, AC10's "Per tab, shared window"). A Profiles page of its own (list, create, rename, delete, which is active) replaces the
      pane folded into Accounts (0.60.639); preview first. Done the same day: his second profile "Claude — Account 2" removed at his word (its
      account entry deleted; its jar folder and vault copy stay on disk); found doing it: a deleted account's stale id blocked the profile's
      removal, fixed in profiles.eg (delete and unlink are told which accounts exist). The Import page's Into lists only his profiles.
    expands: [ID3_bookmarks_carry_the_identity, TB5_site_and_account_nodes]
    james: '"yes. like everything uses its relative profile as a source of truth. each tab, bookmark, can be hooked into the account and state of the browser." (2026-11-23)'
    files: [clear-glass/src/profiles/profiles.eg, clear-glass/src/profiles/built, clear-glass/src/main/index.js, clear-glass/src/ipc/bridge.js, clear-glass/src/preload/index.js, clear-glass/src/bookmarks/store.js, clear-glass/src/history/store.js, clear-glass/src/downloads/store.js, clear-glass/src/site-settings/store.js, clear-glass/src/autofill/store.js, clear-glass/src/fingerprint/engine.js, clear-glass/src/rewind/engine.js, clear-glass/renderer/browser.js, clear-glass/renderer/browser.html]
    does: >-
      Every tab carries { profileId, accountId } and loads in that profile's jar; a tab opened from it inherits them. Read today: a normal tab's page uses the default session (Default's jar), a <webview> can be given a partition when it is created, and a bookmark already stores an accountId and a state snapshot (linkState), but nothing opens it in a profile.
      A bookmark, history row, download, site setting, autofill profile, fingerprint and rewind snapshot belongs to one profile. A row with no profileId belongs to Default, so nothing is rewritten and nothing is lost. A bookmark opens in its profile, signed in as its account, at its saved state when it has one.
      Global, not per profile: app settings, plugins, adblock lists, connections.
    proof: "on a throwaway userData in real Electron: two profiles hold different logins, bookmarks and history; a bookmark opens in its own profile; every row from before the change is still in Default"
    axioms: "§10.3 one truth per kind of data, §5.15 one owner, §0.3 nothing lost, §8.6 linkState and the stores reused"
  AC18_provider_logins_are_models:
    status: BUILT slices a (0.60.861) and a2 (0.60.862); slices b (inference and RAID routing) and c (Guardian retired) OPEN; the live sign-in and ask OPEN (his machine)
    james: >-
      2026-12-10: "can you integrate this into copilot chat." (warp-ui and clear-glass-lite, uploaded) · "into inference and into copilot chat as
      models to use. when signed in, they apprear on the model menu under the chat bar. like using them to add models to copilot and riad which
      can route them" · "okay but guardian needs to be retired. imagine implimenting. like adding in the copiliot settings all the provider
      logins, each login add to the models to can switch to under the chat bar" · a2: "do it. maybe upgrade it using the current clearglass>
      cleardriver? bookmarks that link to the prodiver login with a macro or script that runa" · "emerge code only" · "how much js did you write?
      run it through the compiler" · "the emerge compiler. never were supposed to make js files."
    depends_on: [AC11_accounts_per_login_per_site, AC16_everything_belongs_to_its_profile]
    requires: [Clear Glass running (it owns the windows and the logins), the chat (raid/copilot/chat) running]
    files: [clear-glass/src/ai/logins.eg, clear-glass/src/ai/ask.eg, clear-glass/src/ai/login.eg, clear-glass/src/ai/door.eg,
      clear-glass/src/ai/pages.node, clear-glass/src/ai/test/logins.test.eg, clear-glass/src/ai/test/ask.test.eg, clear-glass/src/ai/test/door.test.eg,
      clear-glass/src/ai/built/door.js, clear-glass/src/ai/built/logins.js, clear-glass/src/ai/built/ask.js, clear-glass/src/ai/built/login.js,
      clear-glass/src/ai/built/pages.node, clear-glass/src/driver/index.js, lib/agent-tools/tools/browser/browser-action.js,
      clear-glass/src/site-settings/keys.js, clear-glass/src/preload/index.js, clear-glass/renderer/browser.js,
      clear-glass/renderer/library/sections/bookmarks.js, clear-glass/src/main/index.js, clear-glass/src/ipc/bridge.js,
      raid/pipeline/idearium/cli/route-commands.js, raid/copilot/chat/server.js, raid/copilot/chat/index.html, tests/modules/test-ai-logins.test.js,
      tests/modules/run-all.js]
    does: >-
      What the uploads bring, placed by sovereignty (§5.15): clear-glass-lite's login hub (one button per provider; signed in, the button
      splits into the account rows and "+ Add another account") and warp-ui's ask (type the prompt once into the provider's page, wait for the
      answer to settle, read it back; its selectors are lifted from Guardian's userscripts). Not through Guardian (his: "guardian needs to be
      retired"): each login is a Clear Glass account linked to its provider (NexusOptions, the account authority), signed in once in its own
      window (acct-<id>, its own jar), and asked there. Clear Glass owns the windows and the logins and serves them on its routes
      (/cli/ai/logins, /cli/ai/models, /cli/ai/login, /cli/ai/logout, /cli/ai/ask); which logins are models, and what an answer is, are
      rules in Emerge (logins.eg). The chat asks those routes: its settings (⚙) gain Logins beside Personalities; the menu under the chat bar
      gains SIGNED IN, one model per signed-in login; picking one answers through it. Found and fixed on the way: an account window's page
      ran in Clear Glass's default session (only routed windows gave the page their partition), so "signed in as that account" never reached
      the page; the page now runs in the account's own jar.
    slices: >-
      a (0.60.861): the above. a2 (0.60.862): each login is a Clear Glass bookmark on the provider, linked to the account and tagged "model",
      bound to a macro ("ask <provider>": wait for the chat box, paste his words, send), and its site's ClearDriver settings say where the
      answers are (cleardriver.answer, cleardriver.busy; ClearDriver switched on for that site at login, his act). Asking is a ClearDriver run
      on that bookmark: its window, the answers counted, the bound macro run with his words, the page read until a new answer settles. Any
      provider whose bookmark he binds a macro to is a model; ChatGPT and Gemini are seeded (pages.node). The door is Emerge, built by eg
      build (door.eg, ask.eg, login.eg); door.js and pages.js are removed. Emerge cannot wait, so each step is an act the bridge carries out
      and hands back (_aiRun, _aiAct): no decision in JS. The driver gains paste (his own words, at once; all other input stays paced). Only
      his words are sent to a login (the page keeps its own thread). A bookmark's macro that needs his words waits when the bookmark is opened
      by hand. b: the same models in inference's model list (the model server's door asks Clear Glass's /cli/ai/ask for a
      web model's job, through its route) so RAID's routing can choose them; RAID's choice among them. c: Guardian's other users moved off it,
      then Guardian retired (its own phase in this map's order, his "guardian needs to be retired").
    proof: "logins.test.eg 5/5, ask.test.eg 3/3, door.test.eg 5/5 (each step of login, ask, sign out, rename); tests/modules/test-ai-logins.test.js
      9/9: the bridge's own methods carrying out door.eg's acts on stand-in stores, a stand-in ChatGPT page streaming its reply, the seeded
      macro run on it, the driver's paste, the chat's menu and settings rendered; the live sign-in and ask are his machine's (no Electron here)."
    axioms: "§5.15 one owner (Clear Glass's windows and logins; the chat asks its routes), §8.6 reuse (accounts, account windows, the
      sign-in test isAuthCookie, Guardian's selectors as warp-ui lifted them), §17.13 rules in Emerge, §8.8 newer wins (Guardian retired)"
# ADDENDUM 2026-11-22 (0.60.636) — AC10: James: "okay profiles are in clearglass. no coupline". The first slice started Emerge's toolchain from Emerge's folder at run time.
# Now the rules are compiled once (eg build --standalone) into clear-glass/src/profiles/built and run in Clear Glass's own process: no other system's folder is read,
# Emerge may be absent. Rebuild after changing profiles.eg. Other systems reach profiles only through Clear Glass's /profiles routes.
# Found the same day, read from its store (counts only): on 2026-11-20 at 13:17 a Clear Glass process wrote its defaults over the store: accounts 8→0, listeners 1→0, shortcuts 2→0.
# The last good copy (2026-11-18, 8 accounts) is still in the store's journal. Not restored yet: his yes first.
# ADDENDUM 2026-11-22 (0.60.637) — AC10 slice b. James, 2026-11-22: "i just clearglass to have one source of truth for cookies and accounts, hooked into the profiles" · "okay profiles are in clearglass. no coupline" · "Yes, build it".
# Built: the Profiles screen in Clear Glass Settings (renderer/settings/sections/profiles.js, .css; IPC profiles:*; preload cg.profiles). No Open button until slice c moves tabs and agents onto profile jars.
# The 2026-11-20 wipe, cause found: tests/modules/test-guardian-agent-registry.js moved only HOME, but on Windows the store path comes from APPDATA, so the test opened his real store. Its unread store saved its defaults over everything (the agent it saved, persist-check @ d.com, is that test's).
# The coder repeated the fault on 2026-11-22: running tests/modules/clear-glass-accounts.test.js twice added 11 test accounts to his real store. Found within minutes; the restore removed them.
# Fixed: a test process cannot open the real Clear Glass store or import its legacy file (src/storage/jaa.js), and a store that was never read cannot save over what is on disk (src/options/store.js).
# Restored from the last record before the wipe: accounts 8, listeners 1, shortcuts 2. Backup: %APPDATA%/.clear-glass/backups/options-before-restore-2026-11-22. Not restored: other settings that test removed (url bar sizes, pinned and disabled plugins, chatCapture, floatCli, netPolicy); his call.
# ADDENDUM 2026-11-22 (0.60.638) — AC10, Logins. James, 2026-11-22: "Now all of the rest of them. You know... like an actual browser." · "I didn’t say account providers. I said logins."
# Each profile lists every site with a sign-in cookie in its jar or a saved password, with a sign-out per site. The rule is logins()/signs_in() in src/profiles/profiles.eg (names only, compiled into src/profiles/built).
# Door: IPC profiles:logins, profiles:signOut; routes GET /profiles/:id/logins, DELETE /profiles/:id/logins/:site (a person's only); command clear-glass.profile-logins.
# Limits: sign-in is judged from cookie names, so a listed site may be expired and an unusual one may be missed. Passwords are not created: only what the vault holds is shown. Sign-out on a provider's site also reaches its provider tab through the session hub.
# ADDENDUM 2026-11-22 (map, before code) — AC10 slice c, one jar per profile. James, 2026-11-22: "Once source of truth." · earlier, 2026-11-17: "it should not have different cookies unless its a different profile."
# What exists today: normal tabs in the default session; persist:agent-<id> per tab; persist:ncp-<provider> per provider, with the session hub mirroring sign-ins; persist:ncp-<provider>~<account>; old persist:mesh-*; and the vault's encrypted copies. 412 jars, 9 holding data.
# Hazards read from the code, each a condition of the build:
#  H1. account-switch restores with replace:true, which clears the whole session. On a profile's jar that would erase every login in it. In a profile jar an account is never swapped: a job for another account goes to the profile holding that account (profile-tabs and Guardian's profile-lanes already run a tab per account).
#  H2. ProviderHost sets the session's one onHeadersReceived listener. On a shared jar it would replace the listener of whatever else uses that session, so the hooks must be composed first (as requestHook already does for sent headers).
#  H3. ctxMgr sets a persona user agent per partition. One jar must present one browser identity, or sites see one sign-in from two browsers.
#  H4. The session hub's mirror has no job once there is one jar; it is retired only after the move is confirmed.
# Order: c1 the jar resolver (Emerge rule, one door) and compose the hooks; c2 tabs, provider tabs, mesh and login portal ask the resolver; c3 copy each sign-in into its profile jar, old jars untouched; c4 he confirms, then the hub and old jars retire. Proof on a real Electron session with a throwaway userData before any deploy.
# AC_D7 (OPEN, his): do agents share the Default profile with his personal logins (email, Facebook, GitHub), or run in their own Agents profile holding only the AI logins? Both are one source of truth per profile. Coder's recommendation: an Agents profile, so a page an agent reads cannot act with his personal sign-ins (§5.9 sovereignty).
# ADDENDUM 2026-11-22 — AC_D7 CLOSED, his: "Shared. Just have them use a compartment or sandbox for their work surface by default. Have settings for this in the settings. Then consolidate any repetition and meaningless redundancy in the settings ui"
# (He first wrote "in the backend" and corrected it to "in the settings ui" in the same breath: the consolidation is the Settings UI.) The coder's recommendation of an Agents profile was not taken.
# So: agents share the profile's one jar for their sign-ins. The pages they work on open by default in a compartment or sandbox, without that jar. A setting chooses this. The Settings rail is consolidated after his yes on a preview (preview before build).
# ADDENDUM 2026-11-23 (0.60.639) — AC11 slice a and the Settings consolidation, after his yes on the preview. James, 2026-11-23: "I like the old settings. just need the accounts, logins, cookies, and repition consolidated." · "accounts are per cookie/login, which are per per site. like firefox."
# Built: site_accounts() in profiles.eg: one account per login per site group, its uuid kept on the profile, a provider's first id its existing account's. Profiles, logins and saved passwords are a part of Accounts, logins & cookies. The Per site pointers and the second set of decay controls are gone. Import lists his profiles.
# Kept on purpose until the cookie move: each provider's + button, because a new profile cannot open tabs yet and it is the only way to add a second provider login.
# Not built: AC11's "to check" mark when the signed-in identity changes; the one-jar move (AC10 c); AC12 to AC15. The preview's inert controls for those were not shipped.
# ADDENDUM 2026-11-23 — AC_D8, his law for this map: "just don't want coupeling. and plugins are for keeping the lines of seperation between with the gate. like anything that needs external dependancy should be a plugin"
# Applied to AC12 to AC15: whatever reaches outside Clear Glass (RAID, COS's addresses for nexus://, Versionium, a remote service) is a plugin behind a gate. A browser feature with no outside dependency (profiles, the jar, the chip) stays in Clear Glass.
# Read today, not fixed by this map: clear-glass/src/mesh/agent-mesh.js requires copilot/lifeline.js, lib/agent-router.js and lib/automation/engine.js and hardcodes Cortex's and Guardian's ports; src/ipc/bridge.js requires 11 lib modules; src/options/store.js requires lib/versionium-record.js; src/storage/jaa.js requires lib/jaa-store.js, and lib/test-sandbox.js since the coder's 0.60.637.
# The plugin host's gates use Clear Glass's fork of SISO, his mentor's. New gates must not add to it: their contract is Pillar's pillar:gate (CLAUDE.md, Ownership and credit).
# ADDENDUM 2026-11-23 — AC_D9 (OPEN, his): can one window hold tabs from different profiles (each tab marked with its profile's colour, like Firefox containers), or does each profile get its own window (like Firefox profiles)? Coder's recommendation: tabs, because agents and accounts route per tab. Both keep one source of truth per profile. The tab mark is UI: a preview comes first.
# ADDENDUM 2026-11-23 — AC_D9 CLOSED, his: "Per tab, shared window". One window holds tabs from different profiles, each marked with its profile; a tab opened from it inherits its profile. The tab mark is previewed before it is built.
# ADDENDUM 2026-11-23 — AC16, his answer to the tab preview: "nope. do not change the ui." The preview's tab colours, profile chip, new-tab menu, reopen menu and bookmark fields are dropped.
# AC16 and the one-jar move (AC10 c) are backend only: the tab bar, address bar and bookmark dialog stay as they are. A tab still carries { profileId, accountId } underneath and inherits them from the tab that opened it; with no choice made, that is Default. Any later UI for this needs his ask first.
# ADDENDUM 2026-11-23 (0.60.640) — AC10 slice c built, backend only. James, 2026-11-22: "Once source of truth." · 2026-11-23: "everything uses its relative profile as a source of truth" · "see this needs to use my login for chatgpt."
# A provider tab, its sign-in window and the mesh run in their account's profile jar (Default is the session normal tabs use). The per-provider mirror is off. A sign-in the profile already holds is left alone; if it has none, the first one in the old jars is copied in, that provider's sites only. The old jars are read, never changed. CG_ONE_JAR=0 goes back to them.
# Hazards closed: H1 a profile's jar cannot be cleared whole, replaced by a saved copy, or swapped to another account; H2 response hooks compose; sign-out, capture and snapshots are limited to the provider's sites. Found while building: a provider's download capture would have claimed every normal download, so in a profile jar it counts only a provider's own windows.
# Limits: a mesh background tab's downloads in a profile jar are not announced as provider artifacts. H3 (one browser identity) is AC12: normal and provider tabs already share the clean UA, while persist:agent-<id> personas are not moved. Not run yet inside the full Clear Glass app.
# ADDENDUM 2026-11-23 (0.60.641) — AC10 c, the login loop. James, 2026-11-23: "the login loop thats never been fixed. still happenign".
# Read in his jars, cookie names and dates only: the normal jar and the old ChatGPT jar held the same fresh session token, but different oai-did and cf_clearance. The old mirror copied only "sign-in" cookies, so a token reached a jar without the device cookies it was issued with. This is the likely cause; it is proved only when his ChatGPT opens signed in.
# 0.60.640 made it visible: its move left a sign-in already in the profile alone, without checking that the rest of the login had come with it. Now a login moves as its whole set on its sites. Same token, different set: the issuing set comes across. A different token is another login and is left alone unless a person asks (take).
# ADDENDUM 2026-11-23 — AC10 c, proved on his machine for ChatGPT. Asked whether ChatGPT opens signed in after 0.60.641 and the whole-login move: "Yes, signed in".
# What this proves: the whole set from the jar he signed in with works in the profile's jar. It took the explicit take route, because the main jar's token had already diverged. Not yet confirmed by him: Claude, Gemini and DeepSeek in the shared jar. The old jars stay until he confirms those.
# ADDENDUM 2026-11-23 — AC_D10, his: "the agent compartments should be the profiles." This replaces a separate compartment or sandbox kind for an agent's work surface (AC_D7, AC12): an agent's compartment is a profile, with its own uuid, jar, accounts and browser identity.
# Not built. He put the pipeline first: "continue". When AC12 is built, which profile an agent works in is read from here; whether one profile per agent, per job or per hat is not decided and is asked then.
# ADDENDUM 2026-11-24 — ChatGPT signed out after a restart, found in his running Clear Glass (read-only, his ask: "first confirm the chatgpt bug was fixed. the loop. check it yourself." · "Yes, find the cause").
# Seen: the ChatGPT provider page (wc:30) stays on chatgpt.com/auth/login ("Log in or sign up"); loading chatgpt.com once lands there again and stays, no bounce. The account status: partition default, 25 live
# cookies, 2 of them sign-in cookies, which ChatGPT rejects. Timeline (PST, from his store): 17:54 the last automatic save (it runs only while signed in and off the sign-in page); 18:15 Clear Glass restarts;
# 18:18:09 a normal tab (agent 31ab7e31) gets its fingerprint, a Firefox 157 user agent; 18:19:31 that tab opens chatgpt.com and is sent to /auth/login 1.3 s later. The provider page says Chrome 148.
# Probable cause (not proven; the server's reason is not visible): since AC (0.60.640, one jar per profile) every tab of a profile shares the provider's sign-in, but each tab still gets its own randomized
# fingerprint (Firefox, even Linux, on a Windows machine), so one ChatGPT session token is presented by two different browsers, and the site ends it. Before 0.60.640 the provider had its own jar, so
# the identities never met. Ruled out on the way: the restore (cookieSetArgs keeps host-only and __Host- cookies; a shared jar is only filled when it has no sign-in) and the save guard (counts only
# chatgpt.com and openai.com cookies, and a tab on the sign-in page counts as signed out). The "authCookies: 0" in the saved records is a field the automatic save never writes, not evidence.
# The coder's own probe made a fingerprint record for wc:30 (the driver's cookie reader opens a context of that name); the page itself kept its Chrome user agent.
# Fix (his call): one identity per profile, the same for every tab and provider page in it, as the cookies are (his 2026-11-22: "everything uses its relative profile as a source of truth"); or no spoofing on sign-in sites.
# CORRECTION 2026-11-24 (same day, read before any code) — the probable cause above is withdrawn. Read in the code: a person's tab is a <webview> on Electron's default session, whose UA is the
# clean Chrome (main/index.js 1316); the Firefox persona of ctxMgr.create() lands on the window frame's own partition (persist:agent-<id>) and its spoof script on the frame, not on the page; the tab preload
# (webview-bridge.js) applies no persona. So ChatGPT never saw Firefox from a person's tab. Also withdrawn: "signed in at 17:54" — the save guard counts _puid as a sign-in cookie, so a save proves nothing.
# Read in his cookie database (a copy, names and dates only, Clear Glass closed): .chatgpt.com cf_clearance issued 17:54 PST was written again at 18:27 PST, one minute after the 18:26 restart, with its
# 17:54 expiry: Clear Glass restored ChatGPT cookies from its saved copy at startup. At 00:37 PST (the next restart) auth.openai.com set its sign-in-flow cookies (oai-client-auth-info, unified_session_manifest,
# usc_*): the provider page went to OpenAI's login as Clear Glass started. The session-token cookies (.0/.1) were set at 02:23 PST by the coder's one test load: a fresh signed-out session.
# Reading now: the startup restore is involved (a dead or old token put back, or cookies restored in a form the site rejects); not proven. The test that settles it needs him signed in: list the jar's
# ChatGPT cookies (names, dates), restart Clear Glass, list again, and see what the restore wrote. AC12 stays his direction (one identity per profile) but is not this fix.
# Also 2026-11-24 ~02:33 PST: Clear Glass stopped (no process, nothing in its error folder) during the coder's read-only driver checks; cause unknown; not restarted without his yes.
# FOUND 2026-11-24 (PST 02:43, recorded live while he signed in; his: "tried it. see should load the homepage. not the login screen."): the loop is Google refusing Clear Glass.
# Page wc:6: auth.openai.com email steps, then "Continue with Google" -> accounts.google.com/v3/signin/accountchooser -> 2 s later /v3/signin/rejected ("Couldn't sign you in. This browser or
# app may not be secure"), Try again -> the chooser -> back to auth.openai.com/log-in-or-create-account. Nothing in Clear Glass reloads it: Google says no. contexts/google-signin.js (2026-10-16) is on
# every session and page (Firefox UA and no client hints on Google sign-in hosts; Firefox 157, the right version for the date) and Google refuses anyway. Not yet checked, the likeliest signal left:
# the TLS handshake is still Chromium's while the page says Firefox; Clear Glass's TLS layer (cg-tls-helper, TLS3) gives a Firefox handshake to agent personas only, not to the default session.
# The earlier readings today (fingerprint per tab; the startup restore) are superseded by this. The 23 Nov sign-in worked because 0.60.641 moved an existing login in (no Google sign-in in Clear Glass).
# His asks the same message: "the autofill needs to save from the input fields, like firefox does. and hook the saved passwords in the plugin so i can autofill passwords from the plugin" (to map: PW).

# ADDENDUM 2026-11-24 (0.60.646) — one profile, and a deleted account no longer blocks a profile. James, 2026-11-24: "this needs to be built, importing all of it from firefox." · "can you have it import the autofill and password from firefox also? into the plugin and autofill, and chip." · "yes one profile for all of clearglass, unless i add another one, then it switched to that profile, can also be per tab"
# profiles.eg: delete and unlink are told which accounts exist (the store passes info), so a deleted account's stale id is dropped, not
# counted as stranded; test in profiles.test.eg. Done in his Clear Glass before the fix: his autofill restored (one profile, James Brooks,
# from 2026-10-26; the two test profiles removed); "Claude — Account 2"'s account entry deleted at his word; the profile itself is removed
# once 0.60.646 runs (the old rule still counts the stale id).

# ── ADDENDUM 2026-12-05 (0.60.724) — AC14: the Windows registration fixed; the address bar waits on his reading ──
# Found from his screenshot "Error launching app · Unable to find Electron app at …\clear-glass\nexus:\cos": Clear Glass runs as
# electron.exe <its folder>, and registered nexus:// as electron.exe "%1" (read from HKCU\Software\Classes\nexus), so Windows gave Electron the
# link as the app's folder. Now registered with the folder before the link (clear-glass/src/main/index.js); the wrong registration is replaced at
# Clear Glass's next start. A nexus://<system> link then reaches lib/nexus-uri.js, which has no route for a system name yet.
# His, the same day, on how a name is resolved: "emerge only. each systems emerge.exe? or raid i think". RAID's resolver is already Emerge
# (raid/reasoning/resolve.eg, 0.60.592); native Emerge has localhost sockets (net_open) and starts processes. Typing nexus:// in the address bar
# needs Clear Glass's own JavaScript (renderer/browser.js) until Clear Glass runs on Emerge (AD19, EGX): his call, asked.

# ── ADDENDUM 2026-12-05 (0.60.725) — AC14 built for names; his next: through emerge.exe and the ui folder ──
# James, 2026-12-05: "nexus://cortex nexus://versionium nexus://inference nexus://raid none of these workl". Built: lib/nexus-uri.js route
# 'system'; Clear Glass resolves a name through COS's list and RAID's resolve.eg; a system with a declared page (raid's Idearium) opens it,
# started first; every other opens its cockpit in COS; nexus://cos opens COS. Typed in the address bar or from a Windows link alike.
# His, the same hour: "the protocol needs to use the emerge.exe and the ui folder". Read from the code: emerge/emerge/door.eg (CIE10) is the
# Emerge system's door built by emerge.exe (door.exe [port] [root]); it serves node files and routes, not a ui folder. ui folders today:
# cos/ui, loom/ui (index.html), intelligence/ui, raid/idearium/ui, cortex/ui (empty). COS's own pages call its manager (/api/cos/*) through
# cos/ui/serve.js, so a plain file server does not run them. The reading to confirm: each system's door.exe (AD11, his "each system an
# adaptive exe") serves that system's ui folder, and nexus://<system> opens that door's address, the name resolved by RAID as now.

# ── ADDENDUM 2026-12-05 (0.60.726) — AC11: bookmarks read the profiles' accounts ──
# James, 2026-12-05, with Library > Bookmarks' account list showing only provider accounts: "can you wire these into the actual source of
# truth for accounts not only providers." Library > Bookmarks now lists each profile's accounts per login per site (profiles:list,
# profiles:logins; AC10, AC11), the bookmark's own site first, other sites next, provider accounts last. A bookmark bound to an account in the
# default profile opens in the default window. Open, AC10 slice c: an agent window inside another profile's jar; until then such a bookmark
# says so and opens in the default window. His "add options and settings for all of those like actions for those in erosmancer. in relation
# to" is not yet read: asked.

# ── ADDENDUM 2026-12-05 (0.60.728) — AC11: the ☆ dialog defaults to this page's login ──
# James, 2026-12-05: "i want bookmark when linking to an account default to the current pages logins or accounts." The ☆ dialog lists the
# profiles' accounts for this site first and a new bookmark takes the one signed in; it opens in this window (a window per profile: AC10 c).

# ── ADDENDUM 2026-12-06 (0.60.766) — AC10 c turned off by default: the backend goes back to the old provider jars ──
# James, 2026-12-06, with ErosmancerOS disconnected on screen, after "i cant even get into my email" · "any of my accounts" · "IT WORKED
# BEFORE. im confused": "can we migrate back to that cookie store? at least for the backed". His newer word wins over 2026-11-23's
# "everything uses its relative profile as a source of truth" (§8.8). Found on disk: both profile jars (profile-60775520…, profile-919e0b3b…)
# are empty (20 KB), while the old provider jars still hold logins (ncp-chatgpt 68 KB, ncp-gemini 48 KB, ncp-claude 40 KB, ncp-perplexity
# 36 KB), last written 2026-11-23, the day AC10 c went on. src/cookies/session-hub.js oneJarOn() is now off unless CG_ONE_JAR=1 (it was on
# unless CG_ONE_JAR=0): provider tabs, sign-in windows, account switching and the mesh run in persist:ncp-<provider> and their mesh jars
# again; normal tabs stay on the default store. No jar is deleted or copied; AC10 c's profile jars stay as they are. The session hook does
# not pass a declaration's env, so the default is flipped in code rather than CG_ONE_JAR=0 set in clear-glass/compartment.eg.
# Not yet: checked live (Clear Glass and the COS window that hosts the session hook were both down at release). Separately, ErosmancerOS
# exits with code 1 because body-parser, accepts and array-flatten are missing from node_modules (Express needs them): open.

# ADDENDUM 2026-12-10 (AC18, 0.60.861) — provider logins are models; Guardian not used
# James, 2026-12-10, with warp-ui and clear-glass-lite uploaded: "can you integrate this into copilot chat." · "into inference and into copilot chat as
# models to use. when signed in, they apprear on the model menu under the chat bar. like using them to add models to copilot and riad which can route
# them" · then, to the coder's question whether Guardian's scripts or the upload's should answer: "okay but guardian needs to be retired. imagine
# implimenting. like adding in the copiliot settings all the provider logins, each login add to the models to can switch to under the chat bar"
# Built (slice a): Copilot chat's ⚙ has Logins beside Personalities (each provider; Log in, or the logins with Open / Sign in, Rename, Sign out and
# "+ Add another account": clear-glass-lite's hub); the menu under the chat bar has SIGNED IN, one model per signed-in login; picking one, each
# message is typed into that login's own window and its answer read back (warp-ui's ask, its page functions Guardian's as warp-ui lifted them).
# Clear Glass owns it all (src/ai: logins.eg, pages.js, door.js; /cli/ai/*; command glass ai); the chat only asks its routes.
# Found and fixed: an account window's page ran in Clear Glass's default session (only routed windows gave their page their partition), so the
# sign-in restored into the account's jar never reached the page. Every account window's page (the bookmarks bar's too, and 0.60.859–842's)
# now runs in the account's own jar: it is signed in as that account only, once signed in there or restored from the vault.
# Not brought in from the uploads: warp-ui's contract builder (drafting a Drawbridge contract), clear-glass-lite's guardian-lite capture API,
# userscripts runner and CLI. Asked of him, unanswered: whether any of them is wanted.
# Left as found: Clear Glass's provider registry still refreshes its list from Guardian when Guardian answers, its built-in list otherwise.
# ADDENDUM 2026-12-10 (0.60.862) — AC18 slice a2. James, 2026-12-10: "do it. maybe upgrade it using the current clearglass> cleardriver? bookmarks that link to the prodiver login with a macro or script that runa" · "emerge code only" · "the emerge compiler. never were supposed to make js files."
# Built: each login is a bookmark (linked to its account, tagged "model") bound to its "ask <provider>" macro; asking is a ClearDriver run on it. The door is Emerge (door.eg, ask.eg, login.eg, pages.node), built by eg build; door.js and pages.js (0.60.861) are removed.
# Emerge cannot call a function it is handed, or wait (checked: "only fn values can be called"; no async). So door.eg returns one act at a time and the bridge carries it out: _aiRun, _aiAct, _aiWorld in clear-glass/src/ipc/bridge.js, each act one store or window call, no decision there. That is JS in an existing file; building waiting into Emerge would remove it.
# The driver gains paste: his own words at once. His rule of 2026-10-30 paces "any input not from me"; his chat message is from him (the coder's reading, said to him). insertText and type stay paced.
# Found by the tests: in Emerge "{{" is an escaped brace, so the seeded macro held {prompt} and his words would never have gone in. Fixed ("\{\{prompt\}\}"), and AC18-05 now checks the length.
# Changed from Guardian's selectors (the coder's): ChatGPT busy no longer includes [class*="loading"], and Gemini's no longer [aria-label*="Stop"] (both match parts that are always on the page, so an ask would never settle); ChatGPT's stop button added. Not checked on the live sites.
# Not done: slices b and c; the live sign-in and ask (his machine); his existing ChatGPT/Gemini logins made in 0.60.861 have no bookmark yet: Open / Sign in on each, under Copilot's ⚙ › Logins, makes it.
# ADDENDUM 2026-12-11 — AC18 superseded as the road by CGE5's Clear Glass Lite (his: "clearglass isn't meant to need the renderer" · "like app logins.
# opens/runs clearglass to login to add it the model server. so we can use it for copilot"). Slices a and a2 stay (§0.3); slice b (inference and RAID
# routing) is built through the model server's web models instead (docs/2026-11-26-clear-glass-engine-phasemap.spec, ADDENDUM 2026-12-11).

