'use strict';
/**
 * login/state.js — UI-only metadata: which accounts exist, per provider,
 * and when they connected. NOT where sessions live — that's Electron's
 * own session.fromPartition, same split clear-glass-lite documents.
 */
const fs = require('fs');
const path = require('path');
const { getUserDataPath } = require('../paths');

function statePath() {
  return path.join(getUserDataPath(), 'login-state.json');
}

function load() {
  const p = statePath();
  if (!fs.existsSync(p)) return { accounts: [] };
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); }
  catch { return { accounts: [] }; }
}

function save(state) {
  fs.writeFileSync(statePath(), JSON.stringify(state, null, 2));
}

function listAccounts(providerId) {
  const state = load();
  return providerId ? state.accounts.filter((a) => a.providerId === providerId) : state.accounts;
}

function addAccount(providerId, label) {
  const state = load();
  const accountId = 'acct-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  const account = { providerId, accountId, label: label || `${providerId} account`, connectedAt: Date.now() };
  state.accounts.push(account);
  save(state);
  return account;
}

function removeAccount(accountId) {
  const state = load();
  state.accounts = state.accounts.filter((a) => a.accountId !== accountId);
  save(state);
}

function hasAnyAccount() {
  return load().accounts.length > 0;
}

function renameAccount(accountId, label) {
  const state = load();
  const account = state.accounts.find((a) => a.accountId === accountId);
  if (!account) throw new Error(`[login/state] no account '${accountId}'`);
  account.label = label;
  save(state);
  return account;
}

function getAccount(accountId) {
  return load().accounts.find((a) => a.accountId === accountId) || null;
}

module.exports = { listAccounts, addAccount, removeAccount, renameAccount, getAccount, hasAnyAccount };
