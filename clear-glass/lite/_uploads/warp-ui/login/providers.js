'use strict';
/**
 * login/providers.js
 * Deliberately just the two asked for — "least amount of explicit the
 * better" means no config UI for this list, just the two entries.
 * Adding a third later is one object in this array, same convention
 * clear-glass-lite used ("Adding a fifth provider").
 *
 * authCookieHints / cookieDomains: used to detect a REAL login (cookie
 * presence) instead of just matching the URL's host, which is also true
 * on the logged-OUT landing page. HONEST CAVEAT: these are the commonly
 * documented cookie names for each provider's session (NextAuth for
 * ChatGPT, Google's own session cookies for Gemini) but have not been
 * confirmed against a live logged-in session in this sandbox — no
 * display server or real account here to check against. If a provider
 * changes its auth cookie naming, this hint list needs updating.
 */
module.exports = [
  {
    id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com',
    hosts: ['chatgpt.com', 'chat.openai.com'], color: '#10A37F',
    cookieDomains: ['chatgpt.com', '.chatgpt.com'],
    authCookieHints: ['next-auth.session-token'],
  },
  {
    id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com',
    hosts: ['gemini.google.com'], color: '#4285F4',
    cookieDomains: ['.google.com', 'gemini.google.com'],
    authCookieHints: ['__Secure-1PSID', 'SAPISID', 'HSID'],
  },
];
