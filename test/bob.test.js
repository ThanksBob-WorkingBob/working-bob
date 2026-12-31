import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { draw, film, frameAt } from '../bin/bob.js';

const BOB = fileURLToPath(new URL('../bin/bob.js', import.meta.url)), run = (...a) => spawnSync(process.execPath, [BOB, ...a], { encoding: 'utf8' });

test('the film unpacks and every frame fits', () => {
  for (const size of ['big', 'small']) {
  const f = film(size); assert.equal(f.frames.length, 189);
  for (const x of f.frames) assert.ok(x.length === f.w * f.h && x.every(c => c < f.colors.length));
  for (const full of [true, false]) { const l = draw(f, f.frames[40], full); assert.equal(l.length, f.h / 2); for (const x of l) assert.equal([...x.replace(/\x1b\[[\d;]*m/g, '')].length, f.w / 2); }
  }
});
test('the sword is drawn once, then the fight loops', () => { assert.equal(frameAt(0), 0); assert.equal(frameAt(179), 11); assert.ok(frameAt(1e6) < 179); });
test('without a terminal, the command runs untouched', () => {
  const r = run(process.execPath, '-e', 'console.log("out"); console.error("err"); process.exit(3)');
  assert.deepEqual([r.status, r.stdout, r.stderr], [3, 'out\n', 'err\n']);
});
test('arguments keep their spaces and quotes', () => { const r = run(process.execPath, '-p', 'JSON.stringify(process.argv.slice(1))', 'a b', 'c"d', '$HOME'); assert.equal(r.stdout.trim(), JSON.stringify(['a b', 'c"d', '$HOME'])); });
test('a missing command says so', { skip: process.platform === 'win32' }, () => { const r = run('no-such-command-here'); assert.equal(r.status, 127); assert.match(r.stderr, /command not found/); });
test('a dash command, and help', () => { assert.equal(run('--', process.execPath, '-p', '1+1').stdout, '2\n'); assert.match(run('--help').stdout, /exit code/); assert.equal(run('--version').stdout, '0.1.0\n'); });
