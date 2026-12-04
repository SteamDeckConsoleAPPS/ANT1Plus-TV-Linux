'use strict';
const { contextBridge, ipcRenderer } = require('electron');
const install = /*__INSTALL_BRIDGE__*/null;
const metadata = /*__METADATA__*/null;
contextBridge.executeInMainWorld({ func: install, args: [metadata] });
// Only fixed aggregate diagnostic codes cross into the host. No console text,
// player metadata, account identifiers, manifests or licence bodies are sent.
const codes = new Set(['LUNA_SYSTEM_INFO_CALL', 'LUNA_SYSTEM_INFO_OK', 'LUNA_SYSTEM_INFO_FAILED',
  'LUNA_DEVICE_ID_CALL', 'LUNA_DEVICE_ID_FAILED', 'LUNA_UNSUPPORTED_ROUTE_CALL', 'LUNA_UNSUPPORTED_ROUTE_FAILED']);
window.addEventListener('__dptvBridgeStatus', event => { if (codes.has(event.detail)) ipcRenderer.send('ant1:status', event.detail); });
window.addEventListener('error', () => ipcRenderer.send('ant1:status', 'PAGE_ERROR'));
window.addEventListener('unhandledrejection', () => ipcRenderer.send('ant1:status', 'PAGE_REJECTION'));
window.addEventListener('__ant1PlayerCode', event => {
  if (Number.isInteger(event.detail) && event.detail > 0 && event.detail <= 1000000) ipcRenderer.send('ant1:player-error', event.detail);
});
contextBridge.executeInMainWorld({ func: () => {
  const getter = Object.getOwnPropertyDescriptor(CustomEvent.prototype, 'detail').get;
  let remaining = 128;
  document.addEventListener('onShakaError', event => {
    if (--remaining < 0) return;
    try {
      const error = Reflect.apply(getter, event, []);
      if (!error || typeof error !== 'object') return;
      const code = Object.getOwnPropertyDescriptor(error, 'code');
      if (code && Object.prototype.hasOwnProperty.call(code, 'value') && Number.isInteger(code.value) && code.value > 0 && code.value <= 1000000)
        window.dispatchEvent(new CustomEvent('__ant1PlayerCode', { detail: code.value }));
    } catch {}
  });
} });
ipcRenderer.send('ant1:status', 'PRELOAD_READY');
