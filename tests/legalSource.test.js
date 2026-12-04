// LG-1 (2026-12-04): the website's Terms and Privacy must be the sign-in service's current texts (inphox-id
// app/data/legal on master). The last test compares the copies with the real source when one is configured
// (LEGAL_SOURCE_DIR = an inphox-id checkout, or GH_TOKEN that can read inphox-id); CI runs the same comparison as
// its own step (scripts/check-legal-source.mjs). Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  LEGAL_FILES, SOURCE_BRANCH, SOURCE_GIT_REF, SOURCE_REPO,
  chooseSource, pinFor, pinProblems, readCopies, readSource, sha256Hex,
} from '../scripts/legal-source.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_TEXTS = { terms: 'Version: 2026-11-21\nTitle: Terms\n\nOne.\n', privacy: 'Version: 2026-12-02\nTitle: Privacy\n\nTwo.\n' };
const pinOfSource = () => pinFor('c0ffee', SOURCE_TEXTS);

test('an older privacy copy is refused even though it is a well-formed legal text', () => {
  const stale = { ...SOURCE_TEXTS, privacy: 'Version: 2026-11-15\nTitle: Privacy\n\nOld.\n' };
  const problems = pinProblems(pinOfSource(), stale, 'the website copy');
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^privacy: the website copy \(Version 2026-11-15\) is not the pinned text \(Version 2026-12-02\)/);
});

test('a copy edited by hand under the same Version line is refused (the hash decides, not the version)', () => {
  const edited = { ...SOURCE_TEXTS, terms: SOURCE_TEXTS.terms.replace('One.', 'One, edited.') };
  assert.deepEqual(pinProblems(pinOfSource(), edited, 'the website copy').map(p => p.split(':')[0]), ['terms']);
});

test('a missing copy is refused', () => {
  assert.deepEqual(pinProblems(pinOfSource(), { terms: SOURCE_TEXTS.terms }, 'the website copy'), ['privacy: the website copy has no text']);
});

test('a pin with no entry for a document is refused', () => {
  const pin = pinOfSource();
  delete pin.files.terms;
  assert.deepEqual(pinProblems(pin, SOURCE_TEXTS, 'x'), ['terms: the pin has no entry for it']);
});

test('a pin that points at another file, repo or branch is refused', () => {
  const pin = { ...pinOfSource(), repo: 'someone/else', branch: 'draft' };
  pin.files = { ...pin.files, privacy: { ...pin.files.privacy, path: 'app/data/legal/privacy_draft.txt' } };
  assert.deepEqual(pinProblems(pin, SOURCE_TEXTS, 'x'), [
    `the pin names someone/else, not ${SOURCE_REPO}`,
    `the pin names branch draft, not ${SOURCE_BRANCH}`,
    `privacy: the pin points at app/data/legal/privacy_draft.txt, not ${LEGAL_FILES.privacy}`,
  ]);
});

test('a pin whose version field disagrees with its own text is refused', () => {
  const pin = pinOfSource();
  pin.files.privacy.version = '2026-12-31';
  assert.deepEqual(pinProblems(pin, SOURCE_TEXTS, 'x'), ['privacy: the pin says Version 2026-12-31 but its text says 2026-12-02']);
});

test('the exact source texts match their own pin', () => {
  assert.deepEqual(pinProblems(pinOfSource(), SOURCE_TEXTS, 'the website copy'), []);
});

test('the pin records the source repo, branch, commit, and each file path, version and sha256', () => {
  assert.deepEqual(pinOfSource(), {
    repo: SOURCE_REPO, branch: SOURCE_BRANCH, commit: 'c0ffee',
    files: {
      terms: { path: LEGAL_FILES.terms, version: '2026-11-21', sha256: sha256Hex(SOURCE_TEXTS.terms) },
      privacy: { path: LEGAL_FILES.privacy, version: '2026-12-02', sha256: sha256Hex(SOURCE_TEXTS.privacy) },
    },
  });
});

test('sha256Hex is the standard SHA-256 of the UTF-8 text', () => {
  assert.equal(sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('a checkout is the source when LEGAL_SOURCE_DIR is set, read at origin/master unless another ref is given', () => {
  assert.deepEqual(chooseSource({ LEGAL_SOURCE_DIR: '/x', GH_TOKEN: 't' }), { kind: 'git', dir: '/x', ref: SOURCE_GIT_REF });
  assert.deepEqual(chooseSource({ LEGAL_SOURCE_DIR: '/x', LEGAL_SOURCE_REF: 'abc123' }), { kind: 'git', dir: '/x', ref: 'abc123' });
  assert.equal(SOURCE_GIT_REF, 'refs/remotes/origin/master', 'fully qualified: a local branch named origin/master never wins');
});

test('without a checkout a GitHub token is the source, GH_TOKEN before GITHUB_TOKEN', () => {
  assert.deepEqual(chooseSource({ GH_TOKEN: 'a', GITHUB_TOKEN: 'b' }), { kind: 'github', token: 'a' });
  assert.deepEqual(chooseSource({ GITHUB_TOKEN: 'b' }), { kind: 'github', token: 'b' });
});

test('with neither there is no source (empty values count as unset)', () => {
  assert.equal(chooseSource({}), null);
  assert.equal(chooseSource({ LEGAL_SOURCE_DIR: '', GH_TOKEN: '', GITHUB_TOKEN: '' }), null);
});

// Only on request: a checkout (LEGAL_SOURCE_DIR), or the network with LEGAL_SOURCE_LIVE=1 and a token. A GH_TOKEN that
// is merely present in a developer's shell must not make `npm test` depend on the network.
const liveSource = chooseSource(process.env);
const source = liveSource && (liveSource.kind === 'git' || process.env.LEGAL_SOURCE_LIVE === '1') ? liveSource : null;
test('the website Terms and Privacy are the sign-in service\'s current texts',
  { skip: source ? false : 'no legal source: set LEGAL_SOURCE_DIR=<inphox-id checkout>, or LEGAL_SOURCE_LIVE=1 with GH_TOKEN (CI checks it in its own step)' },
  async () => {
    const { commit, texts } = await readSource(source);
    assert.deepEqual(pinProblems(pinFor(commit, texts), readCopies(root), 'the website copy'), [], `source ${SOURCE_REPO} ${commit}`);
  });

// The CI gate end to end, offline: a throwaway git repo plays inphox-id (read at HEAD instead of origin/master).

const CHECK = join(root, 'scripts/check-legal-source.mjs');
const runCheck = (env) => spawnSync(process.execPath, [CHECK], { env: { PATH: process.env.PATH, ...env }, encoding: 'utf8' });

function fakeSource(texts) {
  const dir = mkdtempSync(join(tmpdir(), 'legal-source-'));
  const git = (...args) => execFileSync('git', ['-C', dir, ...args], { stdio: 'ignore' });
  git('init', '-q');
  mkdirSync(join(dir, 'app/data/legal'), { recursive: true });
  for (const [name, path] of Object.entries(LEGAL_FILES)) writeFileSync(join(dir, path), texts[name]);
  git('add', '.');
  git('-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '-m', 'legal');
  return dir;
}

test('the CI check fails (exit 2) when it has no source, never passes silently', () => {
  const run = runCheck({});
  assert.equal(run.status, 2);
  assert.match(run.stderr, /no source/);
});

test('the CI check fails (exit 2) when its source cannot be read', () => {
  const dir = mkdtempSync(join(tmpdir(), 'legal-nogit-'));
  try {
    const run = runCheck({ LEGAL_SOURCE_DIR: dir, LEGAL_SOURCE_REF: 'HEAD' });
    assert.equal(run.status, 2);
    assert.match(run.stderr, /reading judexa-diagnostics\/inphox-id failed/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the CI check fails (exit 1) when inphox-id has a newer privacy text than the pinned one', () => {
  const copies = readCopies(root);
  const dir = fakeSource({ ...copies, privacy: String(copies.privacy).replace(/^Version: .*$/m, 'Version: 2099-01-01') });
  try {
    const run = runCheck({ LEGAL_SOURCE_DIR: dir, LEGAL_SOURCE_REF: 'HEAD' });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /privacy: judexa-diagnostics\/inphox-id [0-9a-f]{12} \(Version 2099-01-01\) is not the pinned text/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the CI check passes (exit 0) when inphox-id has exactly the pinned texts', () => {
  const dir = fakeSource(readCopies(root));
  try {
    const run = runCheck({ LEGAL_SOURCE_DIR: dir, LEGAL_SOURCE_REF: 'HEAD' });
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /the website copies are judexa-diagnostics\/inphox-id [0-9a-f]{12}/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

const commitAll = (dir, message) => {
  execFileSync('git', ['-C', dir, 'add', '.'], { stdio: 'ignore' });
  execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '-m', message], { stdio: 'ignore' });
  return execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
};

test('the CI check reads the remote-tracking origin/master even when a local branch has that name', () => {
  const copies = readCopies(root);
  const dir = fakeSource(copies);   // commit 1: exactly the pinned texts
  try {
    const pinned = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    writeFileSync(join(dir, LEGAL_FILES.privacy), String(copies.privacy).replace(/^Version: .*$/m, 'Version: 2099-01-01'));
    const newer = commitAll(dir, 'newer privacy');
    execFileSync('git', ['-C', dir, 'update-ref', 'refs/remotes/origin/master', newer]);
    execFileSync('git', ['-C', dir, 'branch', 'origin/master', pinned], { stdio: 'ignore' });   // the decoy
    const run = runCheck({ LEGAL_SOURCE_DIR: dir });
    assert.equal(run.status, 1, run.stdout);
    assert.match(run.stderr, /Version 2099-01-01/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the CI check reads the committed text, never the checkout\'s working tree', () => {
  const copies = readCopies(root);
  const dir = fakeSource(copies);
  try {
    writeFileSync(join(dir, LEGAL_FILES.privacy), 'Version: 2099-01-01\nTitle: uncommitted\n\nx\n');
    const run = runCheck({ LEGAL_SOURCE_DIR: dir, LEGAL_SOURCE_REF: 'HEAD' });
    assert.equal(run.status, 0, run.stderr);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the CI check compares bytes: a source that differs only by a leading BOM is a difference', () => {
  const copies = readCopies(root);
  const dir = fakeSource({ ...copies, privacy: Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), copies.privacy]) });
  try {
    const run = runCheck({ LEGAL_SOURCE_DIR: dir, LEGAL_SOURCE_REF: 'HEAD' });
    assert.equal(run.status, 1, run.stdout);
    assert.match(run.stderr, /^check-legal-source: privacy: /m);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
