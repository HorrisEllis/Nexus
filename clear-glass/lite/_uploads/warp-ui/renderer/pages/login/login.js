'use strict';
window.WarpModules.networkBackground.init();

function $(id) { return document.getElementById(id); }

function renderProviderBlock(provider, accounts) {
  const block = document.createElement('div');
  block.className = 'provider-block';

  const header = document.createElement('div');
  header.className = 'provider-block__header';
  header.innerHTML = `
    <span class="provider-row__swatch" style="background:${provider.color};color:${provider.color}"></span>
    <span class="provider-row__name">${provider.name}</span>
  `;
  block.appendChild(header);

  if (accounts.length === 0) {
    const loginBtn = document.createElement('button');
    loginBtn.className = 'provider-row__action';
    loginBtn.textContent = 'Log in';
    loginBtn.addEventListener('click', () => window.warpUI.openLogin(provider.id));
    block.appendChild(loginBtn);
    return block;
  }

  const rows = document.createElement('div');
  rows.className = 'account-rows';
  for (const acct of accounts) {
    rows.appendChild(renderAccountRow(provider, acct));
  }
  block.appendChild(rows);

  const addBtn = document.createElement('button');
  addBtn.className = 'add-account-btn';
  addBtn.textContent = '+ Add another account';
  addBtn.addEventListener('click', () => window.warpUI.openLogin(provider.id));
  block.appendChild(addBtn);

  return block;
}

function renderAccountRow(provider, account) {
  const row = document.createElement('div');
  row.className = 'account-row';

  const label = document.createElement('span');
  label.className = 'account-row__label';
  label.textContent = account.label;
  row.appendChild(label);

  const openBtn = document.createElement('button');
  openBtn.className = 'account-row__btn';
  openBtn.textContent = 'Open';
  openBtn.addEventListener('click', () => window.warpUI.openLogin(provider.id, account.accountId));
  row.appendChild(openBtn);

  const renameBtn = document.createElement('button');
  renameBtn.className = 'account-row__btn';
  renameBtn.textContent = 'Rename';
  renameBtn.addEventListener('click', () => startRename(row, label, account));
  row.appendChild(renameBtn);

  const signOutBtn = document.createElement('button');
  signOutBtn.className = 'account-row__btn account-row__btn--danger';
  signOutBtn.textContent = 'Sign out';
  signOutBtn.addEventListener('click', async () => {
    await window.warpUI.removeAccount(account.accountId);
    refresh();
  });
  row.appendChild(signOutBtn);

  return row;
}

function startRename(row, label, account) {
  const input = document.createElement('input');
  input.className = 'account-row__rename-input';
  input.value = account.label;
  row.replaceChild(input, label);
  input.focus();
  input.select();

  let done = false;
  const commit = async () => {
    if (done) return;
    done = true;
    const newLabel = input.value.trim() || account.label;
    await window.warpUI.renameAccount(account.accountId, newLabel);
    refresh();
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') commit();
    if (e.key === 'Escape') { done = true; refresh(); }
  });
  input.addEventListener('blur', commit);
}

async function refresh() {
  const providers = await window.warpUI.listLoginProviders();
  const accounts = await window.warpUI.listAccounts();
  const container = $('provider-rows');
  container.innerHTML = '';
  for (const provider of providers) {
    const providerAccounts = accounts.filter((a) => a.providerId === provider.id);
    container.appendChild(renderProviderBlock(provider, providerAccounts));
  }
  $('login-next-btn').disabled = accounts.length === 0;
}

$('login-next-btn').addEventListener('click', () => window.warpUI.navigate('builder'));
window.warpUI.onAccountAdded(() => refresh());

refresh();
