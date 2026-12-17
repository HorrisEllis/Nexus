# docs/2026-12-03-cos-copilot-front-door-phasemap.spec
# COS hosts a small front door for the Co-pilot chat, and every engine's network part is placed in COS: who owns it, what gates it, whether
# the front door uses it. Expands SV1-SV5 (docs/2026-10-24-cos-services-phasemap.spec); it does not replace them. Spec: cos/spec/cos-services.spec
# and cos/spec/network.spec get an ADDENDUM when a phase is built. MAPPED 2026-12-03, before building (docs/CLAUDE.md rule 1).
# STATUS: DRAFT. Nothing here is built. Two decisions below are his (D1, D2); D3 was decided by his axioms. The phases that depend on one say so.

origin:
  date: 2026-12-03
  james: >-
    "https://copilot.anonymousservers.info/ This should be resolving to copilot. Look in cos ui" · "I need cos to host a mini webserver for
    copilot Chat. Can you spec integration for the network components from all the engines?"
  context: >-
    Read from the tree on 2026-12-03 (a read-only clone; nothing run). Co-pilot already serves its own chat (copilot/chat/server.js, on :3750)
    and already limits what a request through Cloudflare's tunnel may reach (CHAT_PATHS, isChat), asking COS whether a sign-in is needed
    (POST /api/cos/network/chat-signin). COS has a Network page (cos/ui/network/page.js), a settings store with a gate in front of every engine
    that reaches outside (cos/manager/network-settings.js, REACH) and its own cloudflared tunnel (cos/manager/tunnel.js). The anonymous
    service's 27 engines are in cos/services/anonymous (SV0, built). What is NOT there: SV1 (stack.js), SV2-SV4, and any route from the name
    copilot.anonymousservers.info to Co-pilot. The proxy engine maps <engine>.<domain> only for its own engines that claim a port, and its
    default vhosts are the root site and admin.<domain>.

axioms: ["§0.1 reality is authority (every claim below names its file)", "§1.2 nothing silently fails (a closed gate says why)",
  "§3.3 map before build", "§4.3 enterprise-grade security (TLS required inbound, keys only, nothing open by default)",
  "§5.9-5.16 sovereignty (Co-pilot declares its own public door; COS reads it, never copies it)", "§5.12 the UI is disposable",
  "§8.6 reuse before build", "§17.12 every change recorded in Versionium"]

constraints:
  CW-001: "Exactly the paths Co-pilot declares as its public door cross the front door. Everything else (/api/prompt, its tool loop, every other route of :3750) is refused at the door, and the list is Co-pilot's own, read from its registry, never a copy."
  CW-002: "A request that arrives through the front door is treated by the chat as remote: path limit and sign-in apply. Today the chat decides this only from Cloudflare's cf-connecting-ip header (copilot/chat/server.js:227); a request from COS's own proxy has no such header and would be treated as local. Read in the code, not run: copilot/server.js:2886 calls server.listen(PORT, ...) with no host, so :3750 listens on every interface, and any request without that header, from anyone who can reach the port, is let through as local. A plain marker header from the door would be forgeable the same way, so the door proves itself with a signature (a per-stack secret over method, path and time), and the chat trusts only that."
  CW-003: "Nothing opens until a person turns it on in Network settings (NET-001, NET-003). An agent proposes."
  CW-004: "No default public vhost to another Nexus system. The proxy's shipped default sends admin.<domain> to 127.0.0.1:9000, which on this machine is the Nexus orchestrator; COS writes the front door's conf and never uses that default."
  CW-005: "One public path per hostname: a hostname is served by the Cloudflare tunnel or by the front door, never both."
  CW-006: "The chat's streaming and polling routes (/say, /live, /history) are never cached, compressed in a way that buffers, or rate-limited like page loads."

decisions:
  D1_what_hosts_the_chat:
    his: true
    status: OPEN
    reading_A: "A reverse-proxy front door: COS's proxy engine answers copilot.<domain> and forwards the chat's paths to Co-pilot on :3750. Co-pilot keeps serving the page and the API. Smallest change; one process serves the chat."
    reading_B: "COS serves the chat page itself, like cos/ui/serve.js serves the cockpit (static files from COS, only an allowlist forwarded to Co-pilot, Origin and Host checks on writes). The webserver engine (:7700) would be that mini server. More to build; COS owns the page, so Co-pilot's chat can be down and the page still loads with a clear message."
    coder_recommends: "A first, B as a later phase if he wants the page to survive Co-pilot being down. Same stack, same gates, same constraints either way."
  D2_who_answers_the_name:
    his: true
    status: OPEN (this is SV5's open question, carried here)
    reading_A: "Cloudflare stays in front: a named tunnel with a public hostname for copilot.<domain> pointing at localhost:3750 (or at the front door). Our name servers are not needed for this."
    reading_B: "Our name servers answer for the domain (dns.js on 53, ddns.js keeps the address, glue at the registrar is his to set, an outward act). Port 53 open to the internet is a security cost; an open resolver is refused by default."
  D3_chat_sign_in:
    his: false
    status: DECIDED by his axioms (the coder applies them, docs/CLAUDE.md 2026-10-17 correction); he can overturn it by a dated addendum
    decided: >-
      Keep COS's optional passphrase and its place (outbound.tunnel.chatPass, checked by COS, a cookie in the chat; his, 2026-11-30: "just make
      it optional" · "in the network settings"), and change only how it is kept: salted scrypt (Node's own crypto, the way the auth engine
      hashes) in place of salted SHA-256, which is a fast hash and can be guessed offline if network.json leaks. A hash already stored still
      verifies until the passphrase is set again. No new engine in the door.
    axioms: ["§4.3 enterprise-grade security", "§8.6 reuse before build (no second sign-in system)", "§5.12 the check stays COS's, the UI disposable"]

engines:
  # every engine in cos/services/anonymous/engines, its default port from the code, what it does on a network, and where it lands in COS.
  # gate = the switch(es) in Network settings (REACH in network-settings.js; "NEW" = no entry yet, CW3 adds it). door = used by the front door.
  proxy:       { port: "80/443 (8443 fallback)", role: "reverse proxy, Host-header routes, auto-maps <engine>.<domain>",           door: core,     gate: "NEW inbound.enabled + inbound.frontdoor.enabled" }
  tls:         { port: "none of its own",        role: "ACME HTTP-01 / DNS-01, self-signed fallback, SNI certs",                    door: core,     gate: "NEW outbound.enabled + tls.acme.enabled (it reaches the CA); fills tls.certPath/keyPath, the settings stay the owner" }
  firewall:    { port: "none",                   role: "in-process rate limit, auto-ban, allow/deny lists; feeds proxy",           door: core,     gate: "does not reach outside; host firewall rules (sysfw) stay off (SV-002)" }
  signal:      { port: "none",                   role: "bot / scanner / probe filtering, heuristics only",                         door: core,     gate: "does not reach outside" }
  monitor:     { port: 4004,                     role: "polls engines and vhosts, uptime, alerts; status data",                    door: core,     gate: "does not reach outside, except alert mail or webhook (off)" }
  webserver:   { port: "7700 (cache 7701)",      role: "vhosts: static, PHP, Node proxy, access log",                              door: "D1 B",   gate: "does not reach outside; behind proxy" }
  dns:         { port: "5353 default, 53 real",  role: "authoritative zone; hot-swapped by ddns",                                  door: "D2 B",   gate: "NEW inbound.enabled + inbound.dns.enabled (answers the internet)" }
  ddns:        { port: none,                     role: "watches the public address, updates dns or a provider",                    door: "D2",     gate: "REACH.ddns exists (inbound.ddns.enabled); COS's ddns settings are the owner, the engine is the worker" }
  autodns:     { port: 7802,                     role: "registrar APIs (GoDaddy etc.) to point the domain at us",                  door: "D2 B",   gate: "NEW outbound.enabled + outbound.registrar.enabled; an outward change, a person's act" }
  glue:        { port: 4009,                     role: "glue / NS delegation wizard and checks",                                  door: "reads",  gate: "NEW outbound.enabled (it asks public DNS); read-only" }
  registrar:   { port: 4007,                     role: "RDAP/WHOIS, domain portfolio, expiry",                                     door: "later",  gate: "NEW outbound.enabled" }
  tunnel:      { port: 7801,                     role: "zero-config strategies: direct, UPnP, PCP, Cloudflare, ngrok, serveo",     door: "no",     gate: "REACH.tunnel exists; cloudflared is COS-native (cos/manager/tunnel.js), the engine is not run for it (CW-005)" }
  upnp:        { port: none,                     role: "router port mapping",                                                       door: "optional", gate: "REACH.upnp exists (inbound.mapping.enabled)" }
  relay:       { port: 7443,                     role: "encrypted TCP tunnel edge <-> origin",                                     door: "no",     gate: "REACH.relay exists (outbound.rendezvous.enabled)" }
  peer:        { port: 7800,                     role: "discovery and NAT traversal through third-party bootstrap peers",           door: "no",     gate: "NEW outbound.enabled + outbound.rendezvous.enabled; off" }
  ssh:         { port: none,                     role: "wrapper over the OS's OpenSSH, keys only",                                 door: "no",     gate: "REACH.ssh exists" }
  ftp:         { port: 2121,                     role: "plain FTP over the sites folder",                                          door: "no",     gate: "NEW inbound.enabled + inbound.ftp.enabled; plain FTP stays refused while tls.requiredInbound is fixed on" }
  smtp:        { port: "2525 / 587",             role: "mail transport",                                                           door: "no",     gate: "NEW inbound.enabled + inbound.smtp.enabled" }
  auth:        { port: 4001,                     role: "JWT, API keys, sessions, scrypt hashing",                                  door: "D3 B",   gate: "does not reach outside" }
  cache:       { port: 4002,                     role: "LRU edge cache by vhost",                                                  door: "bypassed for chat (CW-006)", gate: "does not reach outside" }
  optimizer:   { port: 4006,                     role: "compression, image work, scoring",                                         door: "bypassed for chat (CW-006)", gate: "does not reach outside" }
  billing:     { port: 4003,                     role: "tenants, plans, metering",                                                 door: "no",     gate: "does not reach outside (webhook receiver aside)" }
  provisioner: { port: 4008,                     role: "account -> tenant -> subdomain -> vhost -> TLS",                           door: "no",     gate: "does not reach outside; would add public vhosts, so it is not in the front-door stack" }
  catalog:     { port: 4005,                     role: "one-click app installer (downloads)",                                      door: "no",     gate: "NEW outbound.enabled (it downloads)" }
  builder:     { port: none,                     role: "archive -> install/build/deploy, never runs a build on its own",           door: "no",     gate: "does not reach outside until a build runs" }
  storage:     { port: 9100,                     role: "S3-compatible object store",                                               door: "no",     gate: "does not reach outside" }
  queue:       { port: none,                     role: "jobs, cron, webhook delivery",                                             door: "no",     gate: "NEW outbound.enabled for webhook delivery" }
  ui:          { port: 9000,                     role: "NexusPanel for the stack",                                                 door: "no",     gate: "its default :9000 is the Nexus orchestrator's port; SV1 gives each stack free ports and this one never takes 9000" }
  components:  { access-log: "reuse for the door's request log", detect-stack: "builder only", sysfw: "host firewall, off (SV-002)", unzip: "builder only", upnp: "see upnp" }

phases:

  CW0_the_three_decisions:
    layer: foundation
    status: OPEN
    depends_on: []
    files: []
    does: "He answers D1 and D2. The phases below that depend on an answer say which."
    proof: "each decision has his answer and its date in this file"

  CW1_copilot_declares_its_public_door:
    layer: backend
    status: OPEN
    depends_on: []
    files: [copilot/registry-components.js, copilot/interaction-contract.json, copilot/chat/server.js]
    does: >-
      Co-pilot's own component registry lists the chat's public routes (today the hard-coded CHAT_PATHS and the /upload and /core/ prefixes in
      chat/server.js), and isChat reads that list, so there is one list and it is Co-pilot's (§5.16). The chat also learns to treat a request
      carrying the front door's signature as remote (CW-002), and to refuse the rest of :3750 to anything that is not loopback or signed.
      Related, not the same work: HN1/HN3 (raid/spec/2026-11-30-each-hat-a-mini-nexus-phasemap.spec) also touch copilot/chat/server.js, for the
      chat's hat and reach; this phase changes only who may reach the chat and which paths.
    expands: none found (the ledger's covers check names HN1 and HN3 for the same file, different intent)
    proof: "a signed request with a non-chat path is refused; an unsigned request from another machine's address is refused; the same from loopback is unchanged; the contract file lists the routes"

  CW2_the_engine_map_in_cos:
    layer: backend
    status: OPEN
    depends_on: [SV1_a_stack_per_root]
    files: [cos/services/engine-map.json, cos/manager/system-config.js]
    does: "The engines table above as data COS reads: engine, default port, role, gate, whether the front door uses it. Shown in COS's settings as each system's are (SV5)."
    proof: "every engine file in cos/services/anonymous/engines has a row; a missing row fails the test"

  CW3_the_gate_covers_every_listener:
    layer: backend
    status: OPEN
    expands: CA3_network_settings   # docs/2026-11-02-cos-the-application-phasemap.spec; log as "expanded", not "written" (his 2026-11-03 rule)
    depends_on: [CW2_the_engine_map_in_cos]
    files: [cos/manager/network-settings.js, cos/spec/network.spec]
    does: >-
      REACH gets the rows marked NEW (proxy, tls, dns, autodns, glue, registrar, peer, ftp, smtp, catalog, queue) with their switches and rules,
      all off by default. gate(engine) today answers "does not reach outside" for any engine not in REACH, which includes proxy, dns and smtp
      although they accept connections from the internet; that is what this closes.
    proof: "with every setting at its default, gate() is closed for each NEW engine and says which switch opens it"

  CW4_the_front_door_stack:
    layer: integration
    status: OPEN
    depends_on: [SV1_a_stack_per_root, CW1_copilot_declares_its_public_door, CW3_the_gate_covers_every_listener, "D1"]
    files: [cos/services/front-door.js, cos/services/stack.js]
    does: >-
      One small stack in its own root: proxy, tls, firewall, signal, monitor (and webserver if D1 is B). COS writes its conf: one vhost,
      copilot.<domain> -> 127.0.0.1:3750, the paths from CW1, no admin vhost (CW-004), cache and optimizer bypassed (CW-006), ports from the free
      range. It starts only when the gate is open and stops with COS.
    proof: "a request for the chat page and /say through the door reaches Co-pilot and answers; /api/prompt through the door is refused; the stack's processes are in process-runner's list"

  CW5_one_public_path_per_hostname:
    layer: backend
    status: OPEN
    expands: SC22_remote_connections_and_the_tunnel   # docs/2026-11-02-cos-console-phasemap.spec (with CA3); log as "expanded"
    depends_on: [CW4_the_front_door_stack, "D2"]
    files: [cos/manager/network-settings.js, cos/manager/tunnel.js, cos/ui/network/page.js]
    does: >-
      Network settings gain a hostname per system (today there is one "Tunnel hostname" and a named tunnel serves whatever Cloudflare says), and
      each hostname says which path serves it: the Cloudflare tunnel or the front door. A hostname set for both is refused (CW-005).
    proof: "setting copilot.<domain> for the tunnel and the door together is refused with the reason; each system's public address is listed on the Network page"

  CW6_why_it_does_not_resolve:
    layer: integration
    status: OPEN
    depends_on: [CW4_the_front_door_stack, "D2"]
    files: [cos/services/anonymous/engines/glue.js, cos/services/anonymous/engines/monitor.js, cos/manager/notices.js]
    does: >-
      A check COS runs for a front-door hostname and shows in plain steps: is there a record for the name, does it point at this machine's public
      address, is the delegation complete (glue.js), does the port answer from outside, is there a certificate. The first failing step is the
      answer. This is the screen that was missing when the name did not resolve.
    proof: "with the record missing, the first line says so; with it set and the port closed, the line moves to the port"

  CW7_sign_in_and_certificate:
    layer: backend
    status: OPEN
    expands: CA3_network_settings   # the chat sign-in (his 2026-11-30) and TLS settings live there; log as "expanded"
    depends_on: [CW4_the_front_door_stack]
    files: [cos/manager/network-settings.js, cos/services/anonymous/engines/tls.js]
    does: "The chat sign-in as D3 settles it. The door's certificate comes from the tls engine into tls.certPath/keyPath, renewed before expiry, and a near-expiry or failed renewal becomes a bell notice (notices.js)."
    proof: "a wrong passphrase is refused and a right one signs in through the door; an expired test certificate raises a notice"

  CW8_the_door_in_cos_ui:
    layer: ui
    status: OPEN
    expands: CA3_network_settings   # the Network page (cos/ui/network) is CA3's screen, with SC22's tunnel panel; log as "expanded"
    depends_on: [CW5_one_public_path_per_hostname, CW6_why_it_does_not_resolve, CW7_sign_in_and_certificate]
    files: [cos/ui/network/page.js, cos/ui/network/index.html, cos/manager/contract.json]
    does: "A Front door section on the Network page: the hostname, the system it serves, on/off behind the gate, the CW6 steps, the certificate, and each engine's gate from the map. No command to type (his, 2026-11-17)."
    proof: "in Clear Glass: turn the door on, see each gate open, see the steps go green"

  CW9_proof_from_outside:
    layer: proof
    status: OPEN
    depends_on: [CW8_the_door_in_cos_ui]
    files: [tests/modules/test-cos-front-door.test.js]
    does: "End to end plus the refusals: the chat loads and a message is answered through the door; a spoofed marker header from outside is not trusted; a non-chat path is refused; the default proxy conf is never used; with the gate closed nothing listens."
    proof: "the suite passes in the COS test environment; a stranger can run it"

open_questions_for_him:
  - "D1: A (proxy to Co-pilot) or B (COS serves the page too)?"
  - "D2: Cloudflare stays in front, or our name servers answer? (SV5's question)"
problems_for_him:
  # what the axioms do not settle: a cost he would want to know before it is paid
  - "CW1 will make Co-pilot refuse :3750 to anything that is not loopback or signed. Does anything reach :3750 from another machine today (a phone on the LAN, another computer)? If so it needs the signature too, or a LAN allowance he names."
  - "The finding itself: as the code reads, :3750 answers anyone who can reach the port, with no sign-in, and only Cloudflare-tunnelled requests are limited. Not run or tested here; worth a look on his machine before the door is opened."

decided_by_his_axioms:
  - "New files are Emerge (§17.13, and his 2026-11-07 rule: no new JS unless it replaces JS); edits to existing JavaScript modules (network-settings.js, tunnel.js, the Network page) stay JavaScript. Where Emerge cannot yet do what a file needs (starting processes, sockets: CIE13, CIE10), that is said in the phase and the phase that closes it is named. Whether Emerge can write the stack's conf and start it today is not checked here."
  - "D3 as written above."

not_done_in_this_pass:
  - "No row was added to docs/SPEC-REGISTRY.spec and nothing was logged in docs/SESSION-LEDGER.jsonl or the phase ledger, and nothing was committed (a read-only attach: this session cannot push)."
  - "The phase DAG and .phase/.graph files were not generated (phase-specs.cjs writes files beside each owning system); they come before any code."
  - "Not read: the proxy engine's request-forwarding code for path allowlists, header handling and response buffering (CW4 and CW-006 depend on it)."
  - "Not checked: whether DNS for copilot.anonymousservers.info exists today; that lives at the registrar or Cloudflare."

registry_row_to_add: "`docs/2026-12-03-cos-copilot-front-door-phasemap.spec` | 0.1.0 draft: COS's front door for the Co-pilot chat and every anonymous engine's network part placed in COS (gate, owner, use). CW0-CW9 open; two decisions his (D1, D2). James: \"I need cos to host a mini webserver for copilot Chat. Can you spec integration for the network components from all the engines?\""
