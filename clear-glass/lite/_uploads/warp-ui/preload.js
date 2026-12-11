'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('warpUI', {
  getConfig: () => ipcRenderer.invoke('config:get'),
  setConfig: (key, value) => ipcRenderer.invoke('config:set', key, value),
  logTail: (n) => ipcRenderer.invoke('log:tail', n),
  logClear: () => ipcRenderer.invoke('log:clear'),
  enginePort: () => ipcRenderer.invoke('engine:port'),

  listLoginProviders: () => ipcRenderer.invoke('login:list-providers'),
  listAccounts: () => ipcRenderer.invoke('login:accounts'),
  openLogin: (providerId, existingAccountId) => ipcRenderer.invoke('login:open', providerId, existingAccountId),
  removeAccount: (accountId) => ipcRenderer.invoke('login:remove', accountId),
  renameAccount: (accountId, label) => ipcRenderer.invoke('login:rename', accountId, label),
  onAccountAdded: (cb) => ipcRenderer.on('login:account-added', (_e, account) => cb(account)),

  minimizeWindow: () => ipcRenderer.send('window:minimize'),
  closeWindow: () => ipcRenderer.send('window:close'),
  navigate: (page) => ipcRenderer.invoke('nav:go', page),
});
