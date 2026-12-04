'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const policy = require('../src/host/policy.cjs');
test('media is enabled for public HTTPS without hardcoding individual title CDNs', () => {
  for (const type of ['media', 'xmlhttprequest', 'script', 'image']) assert.equal(policy.resource('https://new-delivery.example.org/video/segment?signature=synthetic', 'GET', type), true);
  assert.equal(policy.resource('https://license.example.org/widevine', 'POST', 'xmlhttprequest'), true);
});
test('top-level navigation stays within the original official TV application', () => {
  assert.equal(policy.resource(policy.ENTRY + '#!/login', 'GET', 'mainFrame'), true);
  for (const url of ['https://prod.antennaplus.gr/account', 'https://prod.antennaplus.gr.evil.example/lg/', 'https://other.example/lg/', 'http://prod.antennaplus.gr/lg/']) assert.equal(policy.resource(url, 'GET', 'mainFrame'), false);
});
test('resource URLs reject local networks, userinfo, unsupported schemes and methods', () => {
  for (const url of ['http://cdn.example.org/a', 'file:///etc/passwd', 'https://127.1/a', 'https://2130706433/a', 'https://10.1.1.1/a', 'https://172.31.0.1/a', 'https://192.168.10.150/a', 'https://169.254.169.254/a', 'https://100.64.0.1/a', 'https://[::1]/a', 'https://[::ffff:7f00:1]/a', 'https://localhost/a', 'https://service.local/a', 'https://service.internal/a', 'https://name:secret@cdn.example.org/a', 'https://cdn.example.org:8443/a']) assert.equal(policy.resource(url), false, url);
  assert.equal(policy.resource('https://cdn.example.org/a', 'CONNECT'), false);
});
test('data and blob resources cannot become top-level pages or foreign blob origins', () => {
  assert.equal(policy.resource('data:image/png;base64,AA==', 'GET', 'image'), true);
  assert.equal(policy.resource('blob:https://prod.antennaplus.gr/synthetic', 'GET', 'media'), true);
  assert.equal(policy.resource('blob:https://other.example/synthetic', 'GET', 'media'), false);
  assert.equal(policy.resource('data:text/html,test', 'GET', 'mainFrame'), false);
});
test('only the official frontend receives narrow media/fullscreen permissions', () => {
  assert.equal(policy.permission('mediaKeySystem', policy.ENTRY), true);
  assert.equal(policy.permission('fullscreen', policy.ENTRY), true);
  for (const permission of ['camera', 'microphone', 'notifications', 'geolocation']) assert.equal(policy.permission(permission, policy.ENTRY), false);
  assert.equal(policy.permission('mediaKeySystem', 'https://other.example'), false);
});
test('fixed source-declared 1920 viewport scales to handheld and ultrawide windows', () => {
  assert.deepEqual(policy.viewport(1280, 720), { bounds: { x: 0, y: 0, width: 1280, height: 720 }, zoom: 2 / 3 });
  assert.deepEqual(policy.viewport(1280, 800).bounds, { x: 0, y: 40, width: 1280, height: 720 });
  assert.deepEqual(policy.viewport(2560, 1080).bounds, { x: 320, y: 0, width: 1920, height: 1080 });
  assert.throws(() => policy.viewport(NaN, 720));
});
