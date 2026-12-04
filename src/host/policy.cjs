'use strict';

const net = require('node:net');
const ENTRY = 'https://prod.antennaplus.gr/lg/';
const ORIGIN = new URL(ENTRY).origin;
const METHODS = new Set(['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);
function publicHost(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const kind = net.isIP(host);
  if (kind === 4) {
    const [a, b] = host.split('.').map(Number);
    return !(a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19)));
  }
  // Do not admit literal IPv6 addresses. A provider DNS hostname can still
  // resolve through IPv6 normally; this is URL screening, not DNS containment.
  if (kind === 6) return false;
  if (!host.includes('.') || host.endsWith('.') ||
      /(?:^|\.)(?:localhost|local|internal|lan|home|invalid|test)$/.test(host)) return false;
  return host.length <= 253 && host.split('.').every(label =>
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label));
}
function publicResource(value) {
  try {
    const url = new URL(value);
    return ['https:', 'wss:'].includes(url.protocol) && !url.username && !url.password &&
      !url.port && publicHost(url.hostname);
  } catch { return false; }
}
function navigation(value) {
  try {
    const url = new URL(value);
    return url.origin === ORIGIN && !url.username && !url.password &&
      (url.pathname === '/lg' || url.pathname.startsWith('/lg/'));
  } catch { return false; }
}
function resource(value, method = 'GET', type = 'other') {
  if (typeof value !== 'string' || !METHODS.has(method)) return false;
  if (type === 'mainFrame') return navigation(value);
  if (value.startsWith('data:')) return ['GET', 'HEAD'].includes(method);
  if (value.startsWith('blob:')) {
    try { return ['GET', 'HEAD'].includes(method) && new URL(value.slice(5)).origin === ORIGIN; }
    catch { return false; }
  }
  return publicResource(value);
}
function permission(name, origin) {
  if (!['fullscreen', 'mediaKeySystem'].includes(name)) return false;
  try { return new URL(origin).origin === ORIGIN; } catch { return false; }
}
function viewport(width, height) {
  if (![width, height].every(x => Number.isFinite(x) && x >= 1 && x <= 32768)) throw Error('VIEWPORT_INVALID');
  const scale = Math.min(width / 1920, height / 1080);
  const w = Math.max(1, Math.floor(1920 * scale)), h = Math.max(1, Math.floor(1080 * scale));
  return { bounds: { x: Math.floor((width - w) / 2), y: Math.floor((height - h) / 2), width: w, height: h }, zoom: Math.min(w / 1920, h / 1080) };
}
function buildPreload(template, installer, metadata) {
  if (typeof template !== 'string' || typeof installer !== 'function' ||
      !template.includes('/*__INSTALL_BRIDGE__*/null') || !template.includes('/*__METADATA__*/null')) throw Error('PRELOAD_INVALID');
  return template.replace('/*__INSTALL_BRIDGE__*/null', installer.toString())
    .replace('/*__METADATA__*/null', JSON.stringify(metadata).replace(/</g, '\\u003c'));
}
module.exports = { ENTRY, ORIGIN, publicHost, publicResource, navigation, resource, permission, viewport, buildPreload };
