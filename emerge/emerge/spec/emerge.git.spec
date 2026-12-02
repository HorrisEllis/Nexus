spec:

  # emerge.git.spec — git in Emerge, pinned
  # James, 2026-12-02: "copilot i meant to have a extensive git tool. to pull into a new compartment. to inspect or import. all emerge. no
  # external code. 100% emerge." · "i don't need a git tool but spec it anyways. put a pin in it for now" · "emerge.git.spec for the spec."
  # On the cryptography (asked what a TLS needs): "what about encrypted payloads via aes265-gcm to end to end to encrypt. its already
  # decomposed, so just chunking it like we do in the pipeline?" · "what about a schema for the certficate maybe rsa-2048bit encrypted keys." ·
  # "what about openssl or cloudflare?" · "ed25519 and 1,000,000 diveration, it probably doesn't need to be that high. also i have
  # anonymousservers.info as domain."
  # Mapped first (his rule): Idearium's funnel (POST /api/repos/nexus-id-repo-329783cf/funnel, intent spec, 2026-12-02) found nothing in Nexus
  # that does this (its matches shared words only) and stopped at "a phase is mapped first". Idearium's repo import
  # (idearium/repo/import-pipeline.js) already imports repositories, in JavaScript; COS's archetypes (cos/archetype/registry.js) already
  # make compartments. This spec is the Emerge version of the first, delivered into the second.
  # The decisions are his. The order, the sizes and the security notes are the coder's, named as such.

  meta:
    name:        emerge.git
    version:     0.0.1
    author:      james-brooks
    created_at:  2026-12-02T00:00:00Z
    status:      pinned (spec only; his "put a pin in it for now")
    language_stack: [emerge]
    purpose: >
      Copilot pulls a git repository into a new COS compartment, to inspect it or import it into Nexus, with every line of the tool in Emerge.
      No git binary, no OpenSSL, no library in another language. The operating system is called the way the surface calls user32 (random
      numbers from BCryptGenRandom, sockets from ws2_32); nothing else outside Emerge is used.

  decisions:
    G_D0_lift_the_pin:
      status: "OPEN (his: \"put a pin in it for now\", 2026-12-02)"
      text: Until he lifts the pin, no phase here is built. GIT0 and GIT5, the first ones, wait on this decision, so the build queue holds all seven.
    G_D1_all_emerge:
      status: DECIDED
      text: '"all emerge. no external code. 100% emerge." (his, 2026-12-02). OpenSSL is used only as a test oracle, never shipped (the
        way tools/oracle/egx_oracle.py checks EmergentGraphics without being part of it).'
    G_D2_own_protocol_for_own_systems:
      status: DECIDED
      text: >-
        Between his own systems (Nexus to Nexus, Bridge peers, compartment to compartment): his own protocol: X25519 key exchange, then the
        payload in chunks under AES-256-GCM (his "just chunking it like we do in the pipeline"). Each chunk's nonce comes from a counter and is
        never reused under one key; each chunk carries its number and a last-chunk flag in its authenticated data, so chunks cannot be
        reordered, dropped or cut off unseen. AES through the CPU's AES-NI and PCLMULQDQ instructions, as Emerge already uses the SHA
        instructions (cpu_sha): fast and without timing leaks.
    G_D3_own_certificates:
      status: DECIDED
      text: >-
        His own certificate is a schema'd node (ALL_DATA_ARE_NODES): name, public key, valid from, valid until, signer, signature. Signed with
        Ed25519 (his pick over RSA-2048; it shares its curve math with X25519). The private key is kept on disk under AES-256-GCM with a key
        derived from a passphrase (PBKDF2-HMAC-SHA-256). The iteration count is a field of the key's node, not a constant: his "1,000,000 …
        probably doesn't need to be that high". The coder's default is 600,000 (OWASP's 2023 figure for PBKDF2-SHA-256), measured on his
        machine and raised as machines get faster.
    G_D4_his_domain:
      status: DECIDED
      text: 'anonymousservers.info (his, 2026-12-02): the name his own certificates are issued under, when his systems talk across
        the internet.'
    G_D5_github_is_theirs:
      status: "OPEN (his pick when the pin is lifted: SSH or HTTPS)"
      text: >-
        GitHub only speaks its own protocols, so his own protocol cannot be used to reach it. Two routes, his to pick when the pin is lifted:
        SSH, with GitHub's published host key pinned (no X.509; needs his SSH key on his GitHub account, even for public repositories), or
        HTTPS with TLS 1.3 and full X.509 checking. SSH reuses X25519, Ed25519 and the cipher from G_D2 and G_D3, so almost nothing is built
        twice.
    G_D6_cloudflare:
      status: DECIDED
      text: 'Cloudflare is a service, not code in the tool. It may front anonymousservers.info later; it does not remove speaking
        TLS or SSH to GitHub.'

  security: >-
    The coder's notes, kept beside the decisions. Two places fail in real systems: certificate or host-key checking (a bug that accepts a bad
    one lets anyone pretend to be GitHub and hand the tool poisoned code), and timing (cryptography whose time depends on the secret leaks
    it). Every primitive is gated by its published test vectors before anything uses it: RFC 3174 and NIST (SHA-1), RFC 1950/1951 (zlib,
    inflate), RFC 8439 (ChaCha20-Poly1305), NIST SP 800-38D (AES-GCM), RFC 7748 (X25519), RFC 8032 (Ed25519), RFC 5869 (HKDF), RFC 8018
    (PBKDF2), RFC 8448 (a whole TLS 1.3 handshake, byte by byte), Wycheproof (inputs that must be refused). A pulled repository is untrusted
    data: it lands in its own compartment and is read, never run.

  phases:
    GIT0_sha1_and_inflate:
      status: "LATER (pinned: waits on G_D0_lift_the_pin, his)"
      depends_on: [G_D0_lift_the_pin]
      files: [emerge/emerge/lib/git/sha1.eg, emerge/emerge/lib/git/inflate.eg]
      james: '"to inspect or import. all emerge." (2026-12-02)'
      does: SHA-1 (git names every object by it) and inflate (git compresses every object), each in Emerge. About 100 and 300 lines.
      proof: "the RFC and NIST vectors pass; a loose object from a real repository inflates and hashes to its own name"
    GIT1_read_a_repository:
      status: "LATER (pinned: waits on G_D0_lift_the_pin, his)"
      depends_on: [GIT0_sha1_and_inflate]
      files: [emerge/emerge/lib/git/objects.eg, emerge/emerge/lib/git/pack.eg, emerge/emerge/lib/git/refs.eg, emerge/emerge/lib/git/index.eg]
      does: >-
        A .git folder read in Emerge: loose objects, pack files and their index, deltas applied, refs, the index file; log, tree and file
        contents. Enough to inspect or import any repository already on disk, with no network. About 1,000 lines.
      proof: "Nexus's own repository: the log, trees and files match what git itself reports, on every commit of the last month"
    GIT2_pull_into_a_compartment:
      status: "LATER (pinned: waits on G_D0_lift_the_pin, his)"
      depends_on: [GIT1_read_a_repository]
      files: [emerge/emerge/lib/git/compartment.eg]
      does: >-
        Copilot's tool: a repository (a folder) is copied into a new COS compartment, made from a COS archetype, then inspected (its atlas
        and graph, the way Idearium's import makes them) or imported into Nexus. Untrusted: read, never run.
      proof: "a repository on disk appears in its own compartment; Copilot answers questions about it; nothing of it runs"
    GIT3_primitives_for_the_wire:
      status: "LATER (pinned: waits on G_D0_lift_the_pin, his)"
      depends_on: [GIT0_sha1_and_inflate]
      files: [emerge/emerge/lib/crypto/random.eg, emerge/emerge/lib/crypto/chacha20poly1305.eg, emerge/emerge/lib/crypto/aesgcm.eg, emerge/emerge/lib/crypto/x25519.eg, emerge/emerge/lib/crypto/ed25519.eg, emerge/emerge/lib/crypto/hkdf.eg, emerge/emerge/lib/crypto/pbkdf2.eg]
      does: >-
        The cryptographic primitives, each its own gate with its vectors: random numbers from the OS, ChaCha20-Poly1305, AES-256-GCM
        (AES-NI), X25519, Ed25519, HKDF, PBKDF2. The same pieces serve his own protocol (G_D2, G_D3) and SSH (G_D5). About 1,500 lines.
      proof: "every vector set named in security passes; Wycheproof's must-refuse inputs are all refused"
    GIT4_his_own_protocol:
      status: "LATER (pinned: waits on G_D0_lift_the_pin, his)"
      depends_on: [GIT3_primitives_for_the_wire]
      files: [emerge/emerge/lib/crypto/channel.eg, emerge/emerge/lib/crypto/cert.eg]
      does: "G_D2 and G_D3 built: the chunked AES-256-GCM channel and his node certificates under anonymousservers.info."
      proof: "two compartments exchange a file through the channel; a reordered, dropped or cut-off chunk is refused; a certificate signed by a key not trusted is refused"
    GIT5_sockets:
      status: "LATER (pinned: waits on G_D0_lift_the_pin, his)"
      depends_on: [G_D0_lift_the_pin]
      files: [emerge/emerge/lang/native/rt_win.eg]
      does: Native sockets on Windows (ws2_32). The same missing piece as CIE10, the door in Emerge; built once, shared.
      proof: "a native Emerge program opens a TCP connection to a local server and exchanges bytes"
    GIT6_reach_github:
      status: "LATER (pinned: waits on G_D0_lift_the_pin, his)"
      depends_on: [GIT3_primitives_for_the_wire, GIT5_sockets, GIT1_read_a_repository]
      files: [emerge/emerge/lib/git/remote.eg]
      does: >-
        G_D5, by his pick: SSH with GitHub's host key pinned, or HTTPS with TLS 1.3 and X.509 (then checked against openssl s_server and
        RFC 8448 first). Then git's own protocol: refs listed, a pack fetched, written as a repository GIT1 reads.
      proof: "a public repository cloned by Emerge matches the same clone made by git, object for object"
