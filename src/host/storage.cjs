'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), crypto = require('node:crypto');
function location(env = process.env, home = os.homedir()) {
  const root = env.XDG_CONFIG_HOME || path.join(home, '.config');
  if (typeof root !== 'string' || !path.isAbsolute(root)) throw Error('PRIVATE_PATH_INVALID');
  return path.join(root, 'ant1plus-tv-linux');
}
function privateDirectory(directory) {
  if (typeof directory !== 'string' || !path.isAbsolute(directory)) throw Error('PRIVATE_PATH_INVALID');
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const state = fs.lstatSync(directory);
  if (!state.isDirectory() || state.isSymbolicLink() ||
      (typeof process.getuid === 'function' && state.uid !== process.getuid())) throw Error('PRIVATE_PATH_INVALID');
  fs.chmodSync(directory, 0o700);
  return fs.realpathSync(directory);
}
function writePrivate(file, content) {
  if (!path.isAbsolute(file)) throw Error('PRIVATE_PATH_INVALID');
  const directory = privateDirectory(path.dirname(file));
  const target = path.join(directory, path.basename(file));
  try { const state = fs.lstatSync(target); if (!state.isFile() || state.isSymbolicLink() || state.nlink !== 1 ||
      (typeof process.getuid === 'function' && state.uid !== process.getuid())) throw Error('PRIVATE_PATH_INVALID'); }
  catch (failure) { if (failure.code !== 'ENOENT') throw failure; }
  const temporary = path.join(directory, `.ant1-${crypto.randomBytes(8).toString('hex')}.tmp`);
  let descriptor;
  try {
    descriptor = fs.openSync(temporary, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL, 0o600);
    fs.writeFileSync(descriptor, content); fs.closeSync(descriptor); descriptor = undefined;
    fs.renameSync(temporary, target);
  } finally {
    if (descriptor !== undefined) fs.closeSync(descriptor);
    try { fs.unlinkSync(temporary); } catch {}
  }
}
module.exports = { location, privateDirectory, writePrivate };
