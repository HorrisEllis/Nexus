'use strict';
/**
 * src/downloads/adapter.js — will-download wiring for agent sessions
 * UUID: cg-downloads-adapter-v1-0000-0000-000000000008
 *
 * Same session.on('will-download', ...) shape download-capture.js
 * already uses (read directly before writing this) — different job:
 * records into the real local DownloadsStore (so the UI has something
 * to show regardless of whether Guardian is reachable) and honors a
 * real configured download directory via item.setSavePath(), which
 * download-capture.js never did (it only observes, per its own header,
 * "NOTHING IS APPLIED HERE").
 *
 * §HONEST LIMIT — traced against Electron's real, documented
 * DownloadItem API (getFilename/getURL/getMimeType/getTotalBytes/
 * setSavePath/getSavePath, 'updated' and 'done' events). Same
 * session.fromPartition access pattern already proven elsewhere. Not
 * live-run — no Electron runtime in this sandbox, same caveat as every
 * other adapter this session built.
 */

const path = require('path');
const { emit } = require('../core/bus');

/**
 * saveRule({ filename, pageUrl, agentId, listeners, site, fallback, askAll }) → { dir, ask, why }   pure (SP7, 2026-11-30)
 * James: "Like when you download a file and choose where. And make the file type that directory, not all downloads. Per site downloads, or
 * per file extension." · "it needs to download through the download listener also". The file type's folder is a download listener
 * (options' downloadListeners, 2026-08-28: a filename pattern and where to route it), with a folder target { type: 'folder', path };
 * before this nothing applied them. In order: the first enabled listener whose pattern ("*.response", case-insensitive) and agent match,
 * the site's folder (its site profile's downloads.folder), the downloads folder (downloadDirectory), else Electron's default (dir null).
 * ask: the site's or Clear Glass's "ask where" — the save dialog opens on the chosen folder.
 */
const _glob = (p) => new RegExp('^' + String(p).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
function saveRule({ filename = '', pageUrl = null, agentId = null, listeners = [], site = null, fallback = null, askAll = false } = {}) {
  const ask = !!askAll || !!(site && site.ask);
  for (const l of listeners || []) {
    if (!l || l.enabled === false || !l.linkTarget || l.linkTarget.type !== 'folder' || !l.linkTarget.path) continue;
    if (l.agentId && l.agentId !== agentId) continue;
    if (l.filenamePattern && !_glob(l.filenamePattern).test(String(filename))) continue;
    return { dir: l.linkTarget.path, ask, why: `download listener ${l.filenamePattern || '(every file)'}` };
  }
  if (site && site.folder) return { dir: site.folder, ask, why: `site ${(() => { try { return new URL(pageUrl).host; } catch (_) { return pageUrl; } })()}` };
  if (fallback) return { dir: fallback, ask, why: 'downloads folder' };
  return { dir: null, ask, why: 'default' };
}

function attach({ session, agentId, store, getDownloadDirectory, getRules, log = console.log } = {}) {
  if (!session || typeof session.on !== 'function') throw new Error('downloads/adapter.attach needs a real Electron session');
  if (!store) throw new Error('downloads/adapter.attach needs a DownloadsStore');

  const handler = (event, item, webContents) => {
    let pageUrl = null; try { pageUrl = webContents && webContents.getURL ? webContents.getURL() : null; } catch (_) {}
    let rules = {}; try { rules = typeof getRules === 'function' ? (getRules(pageUrl) || {}) : {}; } catch (err) { log(`[downloads/adapter] rules unreadable, using the downloads folder: ${err.message}`); }
    const fallback = typeof getDownloadDirectory === 'function' ? getDownloadDirectory() : null;
    const r = saveRule({ filename: item.getFilename(), pageUrl, agentId, listeners: rules.listeners, site: rules.site, fallback, askAll: rules.askAll });
    try {
      if (r.ask) item.setSaveDialogOptions({ title: 'Save download', defaultPath: r.dir ? path.join(r.dir, item.getFilename()) : item.getFilename() });   // no save path: Electron asks
      else if (r.dir) { require('fs').mkdirSync(r.dir, { recursive: true }); item.setSavePath(path.join(r.dir, item.getFilename())); }
    } catch (err) { log(`[downloads/adapter] the ${r.why} folder (${r.dir}) failed, using the default: ${err.message}`); }

    const record = store.add({
      agentId,
      filename: item.getFilename(),
      url: item.getURL(),
      savePath: item.getSavePath(),
      mimeType: item.getMimeType(),
      bytes: item.getTotalBytes(),
      state: 'in_progress',
    });

    item.on('updated', (_e, state) => {
      if (state === 'interrupted') store.updateState(record.id, 'interrupted');
      else if (state === 'progressing' && item.isPaused()) store.updateState(record.id, 'paused');
    });

    item.once('done', (_e, state) => {
      const updated = store.updateState(record.id, state === 'completed' ? 'completed' : state, {
        bytes: item.getReceivedBytes(),
        savePath: item.getSavePath(),
      });
      // §2026-08-28 — James: "maybe a download listener for artifacts."
      // Real prerequisite this adapter never had: it tracked every
      // download into DownloadsStore, but never emitted a real event on
      // completion — nothing could react to a download finishing even in
      // principle. Emits on 'done' only (not 'updated'), matching how a
      // real artifact listener would want to fire once the file is
      // actually usable, not on every progress tick. Real completion
      // state carried through, not assumed 'completed' regardless of
      // what actually happened (cancelled/interrupted are real, distinct
      // outcomes a listener should be able to tell apart).
      try {
        emit('downloads.completed', {
          agentId, id: record.id, filename: item.getFilename(), url: item.getURL(),
          savePath: item.getSavePath(), mimeType: item.getMimeType(),
          bytes: item.getReceivedBytes(), state: state === 'completed' ? 'completed' : state,
        });
      } catch (err) { log(`[downloads/adapter] completion event emit failed: ${err.message}`); }
    });
  };

  session.on('will-download', handler);
  log(`[downloads/adapter] armed for agent ${agentId}`);
  return { detach() { try { session.removeListener('will-download', handler); } catch (_) {} } };
}

module.exports = { attach, saveRule };
