'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const storage = require('../src/host/storage.cjs');
function fixture(t) { const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ant1-storage-')); t.after(() => fs.rmSync(root, { recursive: true, force: true })); return root; }
test('stable ANT1 namespace and private mode for profile and diagnostics', t => {
  const root = fixture(t), directory = storage.privateDirectory(storage.location({ XDG_CONFIG_HOME: root }));
  assert.equal(directory, path.join(root, 'ant1plus-tv-linux'));
  assert.equal(fs.statSync(directory).mode & 0o777, 0o700);
  const file = path.join(directory, 'diagnostic.json'); storage.writePrivate(file, '{}');
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  assert.throws(() => storage.location({ XDG_CONFIG_HOME: 'relative' }));
});
test('selected profile symlink is rejected without changing its target', t => {
  const root = fixture(t), target = path.join(root, 'target'), link = path.join(root, 'link'); fs.mkdirSync(target, { mode: 0o755 }); fs.symlinkSync(target, link);
  assert.throws(() => storage.privateDirectory(link)); assert.equal(fs.statSync(target).mode & 0o777, 0o755);
});
test('diagnostic symlinks and hardlinks cannot overwrite other files', t => {
  const root = fixture(t), target = path.join(root, 'target'), link = path.join(root, 'link'), hard = path.join(root, 'hard'); fs.writeFileSync(target, 'preserved'); fs.symlinkSync(target, link); fs.linkSync(target, hard);
  assert.throws(() => storage.writePrivate(link, 'wrong')); assert.throws(() => storage.writePrivate(hard, 'wrong')); assert.equal(fs.readFileSync(target, 'utf8'), 'preserved');
});
