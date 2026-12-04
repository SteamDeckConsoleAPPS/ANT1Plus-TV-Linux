'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { childEnvironment, verifyRuntime, main } = require('../scripts/run.cjs');
test('launcher drops inherited runtime injection and sandbox disabling variables', () => {
  const env = childEnvironment({ HOME: '/tmp/test-home', DISPLAY: ':0', ELECTRON_RUN_AS_NODE: '1',
    NODE_OPTIONS: '--require /tmp/injected.cjs', ELECTRON_DISABLE_SANDBOX: '1', LD_PRELOAD: '/tmp/injected.so',
    ACCESS_TOKEN: 'example-private-value', ANT1_ELECTRON_PATH: '/tmp/runtime' });
  assert.deepEqual(env, { HOME: '/tmp/test-home', DISPLAY: ':0' });
});
test('launcher rejects unsupported flags before runtime launch', async () => {
  await assert.rejects(main(['--no-sandbox']), /ANT1_ARGUMENT_INVALID/);
});
test('unverified or missing runtimes do not pass validation', () => {
  assert.equal(verifyRuntime('/definitely-not-an-installed-runtime/electron'), false);
  assert.equal(verifyRuntime('relative/electron'), false);
});
