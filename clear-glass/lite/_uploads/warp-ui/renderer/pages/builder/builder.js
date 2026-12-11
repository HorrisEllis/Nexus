'use strict';
window.WarpModules.networkBackground.init();

(function () {
  function $(id) { return document.getElementById(id); }

  let baseUrl = null;
  let lastContract = null;
  let lastProjectName = null;

  function setEngineStatus(ok) {
    $('engine-dot').className = 'dot ' + (ok ? 'dot--on' : 'dot--off');
    $('engine-label').textContent = ok ? 'engine: running' : 'engine: unreachable';
  }

  async function api(path, opts) {
    const res = await fetch(baseUrl + path, opts);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || `request to ${path} failed (${res.status})`);
    return body;
  }

  function showFieldsSkeleton() {
    $('card-empty').hidden = true;
    $('card-fields').hidden = false;
    for (const el of document.querySelectorAll('#card-fields .leaf')) {
      el.style.animation = 'none';
      el.style.opacity = '0';
    }
  }

  function revealField(name, text, delayMs) {
    setTimeout(() => {
      const target = document.getElementById('field-' + name);
      if (!target) return;
      target.textContent = text;
      const leaf = target.closest('.leaf');
      leaf.style.animation = 'leaf-in 0.4s ease forwards';
    }, delayMs);
  }

  function renderContractStaggered(contract) {
    showFieldsSkeleton();
    revealField('goal', contract.goal, 60);
    revealField('expects', contract.expects, 220);
    revealField('end_state', contract.end_state, 380);
    revealField('schema', JSON.stringify(contract.schema, null, 2), 540);
    revealField('version', contract.version, 700);
    $('save-btn').hidden = false;
  }

  async function refreshContractList() {
    try {
      const { contracts } = await api('/contracts');
      const { leaves } = await api('/verdict');
      const leafByName = Object.fromEntries((leaves || []).map((l) => [l.projectName, l.pass]));
      const names = Object.keys(contracts || {});
      const list = $('contract-list');
      list.innerHTML = '';
      if (names.length === 0) {
        list.innerHTML = '<li class="empty-note">Nothing saved yet.</li>';
        return;
      }
      for (const name of names) {
        const li = document.createElement('li');
        const pass = leafByName[name];
        li.innerHTML = `<span>${name}</span><span class="${pass ? 'status-pass' : 'status-fail'}">${pass ? 'PASS' : 'FAIL'}</span>`;
        list.appendChild(li);
      }
    } catch {
      // engine unreachable — status dot already reflects this
    }
  }

  function wireButtons() {
    $('draft-btn').addEventListener('click', async () => {
      const projectName = $('project-name').value.trim();
      const intent = $('intent').value.trim();
      const draftError = $('draft-error');
      draftError.hidden = true;
      if (!intent) {
        draftError.textContent = 'Describe an intent first.';
        draftError.hidden = false;
        return;
      }
      const btn = $('draft-btn');
      btn.disabled = true;
      btn.textContent = 'Drafting…';
      try {
        const { contract } = await api('/draft', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ intent, projectName }),
        });
        lastContract = contract;
        lastProjectName = projectName || 'unnamed';
        renderContractStaggered(contract);
      } catch (e) {
        draftError.textContent = e.message;
        draftError.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Draft Contract';
      }
    });

    $('save-btn').addEventListener('click', async () => {
      if (!lastContract) return;
      const draftError = $('draft-error');
      try {
        await api('/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ projectName: lastProjectName, contract: lastContract }),
        });
        await refreshContractList();
      } catch (e) {
        draftError.textContent = e.message;
        draftError.hidden = false;
      }
    });
  }

  async function init() {
    wireButtons();
    const port = await window.warpUI.enginePort();
    baseUrl = `http://127.0.0.1:${port}`;
    try {
      await api('/health');
      setEngineStatus(true);
    } catch {
      setEngineStatus(false);
    }
    await refreshContractList();

    try {
      const es = new EventSource(baseUrl + '/channel');
      es.addEventListener('contract.saved', refreshContractList);
    } catch {
      // SSE optional
    }
  }

  init();
})();
