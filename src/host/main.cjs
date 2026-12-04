'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const policy = require('./policy.cjs'), storage = require('./storage.cjs');
const { installLinuxMetadataBridge } = require('../platform-bridge.cjs');
const { preparePlaybackRuntime } = require('./playback-runtime.cjs');
const REQUIRED = ['main.cjs', 'policy.cjs', 'storage.cjs', 'preload.cjs', 'playback-runtime.cjs', 'status.html'];
const STATUS = new Set(['PRELOAD_READY', 'PAGE_ERROR', 'PAGE_REJECTION', 'LUNA_SYSTEM_INFO_CALL', 'LUNA_SYSTEM_INFO_OK',
  'LUNA_SYSTEM_INFO_FAILED', 'LUNA_DEVICE_ID_CALL', 'LUNA_DEVICE_ID_FAILED', 'LUNA_UNSUPPORTED_ROUTE_CALL', 'LUNA_UNSUPPORTED_ROUTE_FAILED']);
function check() {
  const missing = REQUIRED.filter(name => !fs.existsSync(path.join(__dirname, name)));
  if (!fs.existsSync(path.join(__dirname, '../platform-bridge.cjs'))) missing.push('../platform-bridge.cjs');
  return { status: missing.length ? 'resources-missing' : 'resources-ready', missing, mediaEnabled: true,
    entry: policy.ENTRY, accountCompletionVerified: false, playbackVerified: false };
}
async function launch() {
  process.umask(0o077);
  const { app, BrowserWindow, WebContentsView, session, components, ipcMain, screen } = require('electron');
  app.enableSandbox(); app.setName('ANT1+ TV for Linux');
  const directory = storage.privateDirectory(storage.location());
  app.setPath('userData', storage.privateDirectory(path.join(directory, 'chromium')));
  app.setPath('crashDumps', storage.privateDirectory(path.join(directory, 'crash-dumps')));
  app.commandLine.appendSwitch('disable-logging'); app.commandLine.appendSwitch('log-level', '3');
  app.commandLine.appendSwitch('disable-crash-reporter');
  if (!app.requestSingleInstanceLock()) { app.quit(); return; }
  let window, view, resizeTimer, observationTimer;
  const diagnostic = { schemaVersion: 1, mediaEnabled: true, sandbox: true, nodeIntegration: false, contextIsolation: true,
    accountCompletionVerified: false, playbackVerified: false, counters: {}, playbackRuntime: 'CHECKING' };
  let saveTimer;
  function flush() { saveTimer = null; storage.writePrivate(path.join(directory, 'diagnostic.json'), JSON.stringify(diagnostic, null, 2) + '\n'); }
  function count(code) { diagnostic.counters[code] = Math.min(100000, (diagnostic.counters[code] || 0) + 1); if (!saveTimer) saveTimer = setTimeout(flush, 150); }
  app.on('second-instance', () => { if (window && !window.isDestroyed()) { window.show(); window.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.on('before-quit', () => { if (saveTimer) clearTimeout(saveTimer); flush(); });
  await app.whenReady();
  const work = screen.getPrimaryDisplay().workAreaSize;
  window = new BrowserWindow({ width: Math.max(640, Math.min(1280, work.width - 32)), height: Math.max(360, Math.min(720, work.height - 48)),
    useContentSize: true, minWidth: 320, minHeight: 180, resizable: true, maximizable: true, fullscreenable: true,
    fullscreen: process.argv.includes('--fullscreen'), title: 'ANT1+ TV for Linux', backgroundColor: '#050505', autoHideMenuBar: true,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, webviewTag: false, devTools: false } });
  window.setMenu(null); window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', event => event.preventDefault());
  window.webContents.on('will-attach-webview', event => event.preventDefault());
  function shortcut(event, input) { if (input.type === 'keyDown' && input.key === 'F11') { event.preventDefault(); window.setFullScreen(!window.isFullScreen()); } }
  function layout() {
    if (window.isDestroyed() || !view || view.webContents.isDestroyed()) return;
    const [width, height] = window.getContentSize(), viewport = policy.viewport(width, height);
    view.setBounds(viewport.bounds); view.webContents.setZoomFactor(viewport.zoom);
  }
  function resized() { layout(); clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, 120); }
  function showStatus(text) { if (!window.isDestroyed()) window.webContents.executeJavaScript(`document.getElementById('status').textContent=${JSON.stringify(text)}`).catch(() => {}); }
  window.webContents.on('before-input-event', shortcut);
  for (const event of ['resize', 'enter-full-screen', 'leave-full-screen']) window.on(event, resized);
  window.on('closed', () => { clearTimeout(resizeTimer); clearInterval(observationTimer); if (view && !view.webContents.isDestroyed()) view.webContents.close(); view = null; });
  await window.loadFile(path.join(__dirname, 'status.html'));
  if (window.isDestroyed()) return;
  const readiness = await preparePlaybackRuntime({ components, configDir: app.getPath('userData'), runtimeVersion: process.versions.electron,
    onProgress: code => { diagnostic.playbackRuntime = code; count('PLAYBACK_STAGE'); } });
  diagnostic.playbackRuntime = readiness.code; flush();
  if (window.isDestroyed()) return;
  if (readiness.status === 'restart-required') { app.exit(75); return; }
  if (readiness.status !== 'ready') { showStatus('Δεν ήταν δυνατή η προετοιμασία του player.'); process.stderr.write(readiness.code + '\n'); return; }
  const preload = path.join(directory, 'preload.cjs');
  storage.writePrivate(preload, policy.buildPreload(fs.readFileSync(path.join(__dirname, 'preload.cjs'), 'utf8'), installLinuxMetadataBridge,
    { model: 'Linux ' + process.arch, release: os.release() }));
  const remoteSession = session.fromPartition('persist:ant1plus-tv');
  remoteSession.webRequest.onBeforeRequest({ urls: ['<all_urls>'] }, (details, callback) => {
    const allowed = policy.resource(details.url, details.method, details.resourceType);
    if (!allowed) count('RESOURCE_BLOCKED'); callback({ cancel: !allowed });
  });
  remoteSession.webRequest.onCompleted({ urls: ['<all_urls>'] }, details => { if (details.statusCode >= 400) count('HTTP_ERROR'); });
  remoteSession.webRequest.onErrorOccurred({ urls: ['<all_urls>'] }, () => count('RESOURCE_ERROR'));
  remoteSession.on('will-download', event => { event.preventDefault(); count('DOWNLOAD_BLOCKED'); });
  remoteSession.setPermissionCheckHandler((_contents, name, origin) => policy.permission(name, origin));
  remoteSession.setPermissionRequestHandler((contents, name, callback) => callback(policy.permission(name, contents.getURL())));
  view = new WebContentsView({ webPreferences: { session: remoteSession, preload, sandbox: true, contextIsolation: true,
    nodeIntegration: false, webSecurity: true, allowRunningInsecureContent: false, webviewTag: false,
    devTools: false, navigateOnDragDrop: false, safeDialogs: true, autoplayPolicy: 'user-gesture-required' } });
  window.contentView.addChildView(view); layout();
  const contents = view.webContents;
  contents.setAudioMuted(false); contents.setWindowOpenHandler(() => ({ action: 'deny' }));
  contents.on('will-attach-webview', event => event.preventDefault());
  for (const event of ['will-navigate', 'will-redirect']) contents.on(event, (e, url) => { if (!policy.navigation(url)) { e.preventDefault(); count('NAVIGATION_BLOCKED'); } });
  contents.on('before-input-event', shortcut);
  contents.on('console-message', event => { event.preventDefault(); if (event.level === 'error' || event.level === 3) count('CONSOLE_ERROR'); });
  contents.on('preload-error', () => count('PRELOAD_ERROR'));
  contents.on('render-process-gone', () => { count('RENDERER_GONE'); if (!window.isDestroyed()) window.setTitle('ANT1+ — Renderer stopped'); });
  contents.on('page-title-updated', event => event.preventDefault());
  contents.on('did-fail-load', (_event, code, _text, _url, isMainFrame) => { if (isMainFrame && code !== -3) count('MAIN_LOAD_FAILED'); });
  ipcMain.on('ant1:status', (event, code) => {
    try { if (!contents.isDestroyed() && event.sender === contents && event.senderFrame === contents.mainFrame && STATUS.has(code)) count(code); } catch {}
  });
  ipcMain.on('ant1:player-error', (event, code) => {
    try {
      if (contents.isDestroyed() || event.sender !== contents || event.senderFrame !== contents.mainFrame ||
          !Number.isInteger(code) || code <= 0 || code > 1000000) return;
      if (!diagnostic.playerErrorCodes) diagnostic.playerErrorCodes = [];
      if (diagnostic.playerErrorCodes.length < 32 && !diagnostic.playerErrorCodes.includes(code)) diagnostic.playerErrorCodes.push(code);
      count('PLAYER_ERROR');
    } catch {}
  });
  let observing = false;
  observationTimer = setInterval(async () => {
    if (observing || contents.isDestroyed()) return;
    observing = true;
    try {
      const snapshot = await contents.executeJavaScript('(' + function () {
        const hash = location.hash;
        const route = /^#!?\/login(?:[/?]|$)/.test(hash) ? 'LOGIN' : /^#!?\/profiles?(?:[/?]|$)/.test(hash) ? 'PROFILES' :
          /^#!?\/browse(?:[/?]|$)/.test(hash) ? 'CATALOG' : /^#!?\/(?:player|playback)(?:[/?]|$)/.test(hash) ? 'PLAYER' : 'OTHER';
        const whole = (value, max) => Number.isInteger(value) && value >= 0 && value <= max ? value : null;
        return { route, video: [...document.querySelectorAll('video')].slice(0, 4).map(video => {
          let frames = null; try { frames = whole(video.getVideoPlaybackQuality().totalVideoFrames, 2147483647); } catch {}
          return { ready: whole(video.readyState, 4), width: whole(video.videoWidth, 32768), height: whole(video.videoHeight, 32768),
            paused: video.paused === true, error: video.error ? whole(video.error.code, 4) : null, frames };
        }) };
      }.toString() + ')()');
      // Retain only the latest scalar snapshot, never route strings or URLs.
      if (snapshot && ['LOGIN', 'PROFILES', 'CATALOG', 'PLAYER', 'OTHER'].includes(snapshot.route) && Array.isArray(snapshot.video) && snapshot.video.length <= 4) {
        const whole = (value, max) => value === null || Number.isInteger(value) && value >= 0 && value <= max;
        if (snapshot.video.every(v => v && Object.keys(v).sort().join(',') === 'error,frames,height,paused,ready,width' &&
          whole(v.ready, 4) && whole(v.width, 32768) && whole(v.height, 32768) && typeof v.paused === 'boolean' && whole(v.error, 4) && whole(v.frames, 2147483647))) {
          diagnostic.observation = { route: snapshot.route, video: snapshot.video.map(v => ({ ready: v.ready, width: v.width, height: v.height, paused: v.paused, error: v.error, frames: v.frames })) };
          count('OBSERVATION');
        }
      }
    } catch { if (!contents.isDestroyed()) count('OBSERVATION_FAILED'); }
    finally { observing = false; }
  }, 5000);
  try {
    await contents.loadURL(policy.ENTRY);
    if (!contents.isDestroyed() && !window.isDestroyed()) { resized(); contents.focus(); count('FRONTEND_LOADED'); }
  } catch { count('ENTRY_LOAD_FAILED'); if (!window.isDestroyed()) window.setTitle('ANT1+ — Load failed'); }
}
module.exports = { check, launch };
const electronEntry = process.type === 'browser' && typeof process.versions.electron === 'string';
if (require.main === module || electronEntry) {
  if (process.argv.includes('--check')) { const result = check(); process.stdout.write(JSON.stringify(result) + '\n'); if (electronEntry) require('electron').app.exit(result.missing.length ? 1 : 0); else process.exitCode = result.missing.length ? 1 : 0; }
  else if (electronEntry) launch().catch(() => { process.stderr.write('ANT1_HOST_START_FAILED\n'); require('electron').app.exit(1); });
}
