'use strict';
window.WarpModules.networkBackground.init();

document.getElementById('begin-btn').addEventListener('click', () => {
  window.warpUI.navigate('login');
});
