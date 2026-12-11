'use strict';
/**
 * login/window-chrome-preload.js
 * Login windows load a real third-party page (chatgpt.com, gemini.google.com)
 * with no preload-exposed API of our own beyond this — frame:false means
 * that page has no OS titlebar, so without this it would be undraggable
 * and unclosable except by OS shortcut. This injects one small, unobtrusive
 * floating bar: a drag region + a close button. Same category of DOM
 * injection this whole project's userscript pipeline already does
 * elsewhere, just fixed content instead of a user-authored script.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('warpLoginChrome', {
  close: () => ipcRenderer.send('login-window:close'),
});

window.addEventListener('DOMContentLoaded', () => {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed; top: 0; left: 0; right: 0; height: 34px;
    background: #0F1A2B; z-index: 2147483647;
    display: flex; align-items: center; justify-content: flex-end;
    -webkit-app-region: drag;
    font-family: -apple-system, sans-serif;
  `;
  const closeBtn = document.createElement('button');
  closeBtn.textContent = '×';
  closeBtn.style.cssText = `
    -webkit-app-region: no-drag;
    width: 34px; height: 34px; border: none; background: transparent;
    color: #EDF3F8; font-size: 18px; cursor: pointer;
  `;
  closeBtn.addEventListener('mouseenter', () => (closeBtn.style.background = '#C2604A'));
  closeBtn.addEventListener('mouseleave', () => (closeBtn.style.background = 'transparent'));
  closeBtn.addEventListener('click', () => window.warpLoginChrome.close());
  bar.appendChild(closeBtn);
  document.body.appendChild(bar);
  document.body.style.marginTop = '34px';
});
