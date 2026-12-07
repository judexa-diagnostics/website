// Ledger b31-4: scripts/sync-legal.mjs read a local inphox-id checkout at its origin/master as it happened to be. A
// checkout not fetched since the last sync is OLDER than the pin, and the sync overwrote the newer copies and the pin
// with the older texts and exited 0: the site would then serve a Terms/Privacy people no longer agree to, with every
// offline test green (the copies match their new, older pin). The sync now refuses a source that is not the pinned
// commit or newer. Each test runs the real script in a throwaway copy of the site, so the repo's own copies are never
// written.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { LEGAL_FILES, PIN_FILE, pinFor } from '../scripts/legal-source.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OLDER = { terms: 'Version: 2026-11-21\nTitle: Terms\n\nOne.\n', privacy: 'Version: 2026-11-15\nTitle: Privacy\n\nOld.\n' };
const NEWER = { ...OLDER, privacy: 'Version: 2026-12-02\nTitle: Privacy\n\nTwo.\n' };

const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();

/** A throwaway inphox-id with one commit per text set; origin/master points at `remoteAt` (an index). */
function fakeInphoxId(textSets, remoteAt) {
  const dir = mkdtempSync(join(tmpdir(), 'legal-source-'));
  git(dir, 'init', '-q');
  git(dir, 'remote', 'add', 'origin', 'https://github.com/judexa-diagnostics/inphox-id.git');
  mkdirSync(join(dir, 'app/data/legal'), { recursive: true });
  const commits = textSets.map((texts, index) => {
    for (const [name, path] of Object.entries(LEGAL_FILES)) writeFileSync(join(dir, path), texts[name]);
    git(dir, 'add', '.');
    git(dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '-m', `legal ${index}`);
    return git(dir, 'rev-parse', 'HEAD');
  });
  git(dir, 'update-ref', 'refs/remotes/origin/master', commits[remoteAt]);
  return { dir, commits };
}

/** A copy of the site holding only what the sync needs, with copies + pin of `texts` at `commit`. */
function siteCopy(texts, commit) {
  const site = mkdtempSync(join(tmpdir(), 'legal-site-'));
  for (const path of ['scripts/sync-legal.mjs', 'scripts/legal-source.mjs', 'src/legalDoc.js']) {
    cpSync(join(root, path), join(site, path));
  }
  mkdirSync(join(site, 'src/legal'), { recursive: true });
  for (const name of Object.keys(LEGAL_FILES)) writeFileSync(join(site, 'src/legal', `${name}.txt`), texts[name]);
  writeFileSync(join(site, PIN_FILE), `${JSON.stringify(pinFor(commit, texts), null, 2)}\n`);
  return site;
}

const runSync = (site, sourceDir) => spawnSync(process.execPath, [join(site, 'scripts/sync-legal.mjs')],
  { env: { PATH: process.env.PATH, LEGAL_SOURCE_DIR: sourceDir }, encoding: 'utf8' });
const siteFiles = site => [PIN_FILE, 'src/legal/terms.txt', 'src/legal/privacy.txt'].map(p => readFileSync(join(site, p), 'utf8'));

test('a sync from a checkout whose origin/master is older than the pin is refused and writes nothing', () => {
  const source = fakeInphoxId([OLDER, NEWER], 0);
  const site = siteCopy(NEWER, source.commits[1]);
  try {
    const before = siteFiles(site);
    const run = runSync(site, source.dir);
    assert.equal(run.status, 1, run.stdout);
    assert.match(run.stderr, /is not the pinned commit or newer/);
    assert.deepEqual(siteFiles(site), before);
  } finally { rmSync(source.dir, { recursive: true, force: true }); rmSync(site, { recursive: true, force: true }); }
});

test('a sync from a checkout that does not have the pinned commit at all (never fetched) is refused', () => {
  const pinnedElsewhere = fakeInphoxId([NEWER], 0);
  const source = fakeInphoxId([OLDER], 0);
  const site = siteCopy(NEWER, pinnedElsewhere.commits[0]);
  try {
    const before = siteFiles(site);
    const run = runSync(site, source.dir);
    assert.equal(run.status, 1, run.stdout);
    assert.match(run.stderr, /is not the pinned commit or newer/);
    assert.deepEqual(siteFiles(site), before);
  } finally {
    for (const dir of [pinnedElsewhere.dir, source.dir, site]) rmSync(dir, { recursive: true, force: true });
  }
});

test('a sync from a checkout newer than the pin copies the newer texts and pins their commit', () => {
  const source = fakeInphoxId([OLDER, NEWER], 1);
  const site = siteCopy(OLDER, source.commits[0]);
  try {
    const run = runSync(site, source.dir);
    assert.equal(run.status, 0, run.stderr);
    const [pin, , privacy] = siteFiles(site);
    assert.equal(JSON.parse(pin).commit, source.commits[1]);
    assert.equal(privacy, NEWER.privacy);
  } finally { rmSync(source.dir, { recursive: true, force: true }); rmSync(site, { recursive: true, force: true }); }
});

test('a sync from a checkout at exactly the pinned commit goes ahead (nothing changes)', () => {
  const source = fakeInphoxId([OLDER, NEWER], 1);
  const site = siteCopy(NEWER, source.commits[1]);
  try {
    const before = siteFiles(site);
    const run = runSync(site, source.dir);
    assert.equal(run.status, 0, run.stderr);
    assert.deepEqual(siteFiles(site), before);
  } finally { rmSync(source.dir, { recursive: true, force: true }); rmSync(site, { recursive: true, force: true }); }
});

test('a pin whose commit is not a full commit id is refused (only a full id from the pin is passed to git)', () => {
  const source = fakeInphoxId([OLDER, NEWER], 1);
  const site = siteCopy(NEWER, source.commits[1].slice(0, 12));
  try {
    const run = runSync(site, source.dir);
    assert.equal(run.status, 1, run.stdout);
    assert.match(run.stderr, /is not the pinned commit or newer/);
  } finally { rmSync(source.dir, { recursive: true, force: true }); rmSync(site, { recursive: true, force: true }); }
});

test('a pin whose commit was blanked by hand is refused, not treated as a first sync', () => {
  const source = fakeInphoxId([OLDER, NEWER], 0);
  const site = siteCopy(NEWER, null);
  try {
    const before = siteFiles(site);
    const run = runSync(site, source.dir);
    assert.equal(run.status, 1, run.stdout);
    assert.deepEqual(siteFiles(site), before);
  } finally { rmSync(source.dir, { recursive: true, force: true }); rmSync(site, { recursive: true, force: true }); }
});

test('a pinned commit on another line of history than origin/master is refused (not a newer text)', () => {
  const source = fakeInphoxId([OLDER, NEWER], 1);
  git(source.dir, 'checkout', '-q', '-b', 'side', source.commits[0]);
  writeFileSync(join(source.dir, LEGAL_FILES.terms), 'Version: 2026-11-22\nTitle: Terms\n\nSide.\n');
  git(source.dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '-am', 'side');
  const site = siteCopy(NEWER, git(source.dir, 'rev-parse', 'HEAD'));
  try {
    const run = runSync(site, source.dir);
    assert.equal(run.status, 1, run.stdout);
    assert.match(run.stderr, /is not the pinned commit or newer/);
  } finally { rmSync(source.dir, { recursive: true, force: true }); rmSync(site, { recursive: true, force: true }); }
});

test('the first sync (no pin file yet) copies the texts and writes the pin', () => {
  const source = fakeInphoxId([NEWER], 0);
  const site = siteCopy(OLDER, source.commits[0]);
  rmSync(join(site, PIN_FILE));
  try {
    const run = runSync(site, source.dir);
    assert.equal(run.status, 0, run.stderr);
    assert.equal(JSON.parse(readFileSync(join(site, PIN_FILE), 'utf8')).commit, source.commits[0]);
  } finally { rmSync(source.dir, { recursive: true, force: true }); rmSync(site, { recursive: true, force: true }); }
});

test('a sync from a checkout of another repository (a fork that has the pinned commit) is refused and writes nothing', () => {
  const source = fakeInphoxId([OLDER, NEWER], 1);
  git(source.dir, 'remote', 'set-url', 'origin', 'https://github.com/someone-else/inphox-id.git');
  const site = siteCopy(OLDER, source.commits[0]);
  try {
    const before = siteFiles(site);
    const run = runSync(site, source.dir);
    assert.equal(run.status, 1, run.stdout);
    assert.match(run.stderr, /not judexa-diagnostics\/inphox-id/);
    assert.deepEqual(siteFiles(site), before);
  } finally { rmSync(source.dir, { recursive: true, force: true }); rmSync(site, { recursive: true, force: true }); }
});
