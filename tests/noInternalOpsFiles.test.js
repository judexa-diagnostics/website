// Ledger b28-13 (Chris 2026-12-04: "move internal docs out of the public website repo"). The repo is public; it carried
// an internal ops audit (docs/ops/audit-2026-11-15.md) and the script that installs the guide on the box that serves
// it (guide/deploy.sh: the web root, the backup folders and the rollback steps). Both now live outside this repo; the
// footer's postal address and phone stay public as they are (same answer). The server paths are built from parts so
// this file does not match its own check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const trackedFiles = () => execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
const BINARY = /\.(png|jpg|jpeg|webp|gif|ico|woff2?|glb|mp4|pdf)$/i;
const INTERNAL_DIRS = ['docs/' + 'ops/'];
const SERVER_DEPLOY_SCRIPT = /(^|\/)deploy\.sh$/;
// The serving box's layout: its web root and the backup folders of the guide install.
const SERVER_PATHS = ['/var/' + 'www/', '~/' + 'backups/', '$HOME/' + 'backups/'];

test('the public repo carries no internal ops folder', () => {
  const internal = trackedFiles().filter(f => INTERNAL_DIRS.some(dir => f.startsWith(dir)));
  assert.deepEqual(internal, []);
});

test('the public repo carries no script that installs a site on our servers', () => {
  const scripts = trackedFiles().filter(f => SERVER_DEPLOY_SCRIPT.test(f));
  assert.deepEqual(scripts, []);
});

test('no tracked file names the serving box\'s web root or backup folders', () => {
  const naming = trackedFiles()
    .filter(f => !BINARY.test(f))
    .filter(f => {
      let text;
      try { text = readFileSync(join(root, f), 'utf8'); } catch { return false; }  // a tracked file deleted in the worktree
      return SERVER_PATHS.some(path => text.includes(path));
    });
  assert.deepEqual(naming, []);
});

test('the guide still builds from the repo (guide/build.mjs stays; only the install script left)', () => {
  const files = new Set(trackedFiles());
  assert.ok(files.has('guide/build.mjs'), 'guide/build.mjs');
  assert.ok(files.has('guide/nav.json'), 'guide/nav.json');
});
