// Ledger b33-3: scripts/sync-legal.mjs refused an older local checkout (b31-4) but still copied (1) a GitHub read
// without comparing it with the pin, so a force-pushed inphox-id master would replace the pinned texts, and (2) a
// checkout of any repository that merely contains the pinned commit (a fork). These tests pin both refusals through
// sourceProblem(), the one function the sync asks "may I copy from this source?". A refusal is a text; null is a go-ahead.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SOURCE_REPO, sourceProblem } from '../scripts/legal-source.mjs';

const PINNED = 'a'.repeat(40);
const READ = 'b'.repeat(40);
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();

/** A checkout whose only commit is both the pinned and the read commit; `originUrl` null means no origin remote. */
function checkout(originUrl) {
  const dir = mkdtempSync(join(tmpdir(), 'legal-origin-'));
  git(dir, 'init', '-q');
  git(dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '--allow-empty', '-m', 'one');
  if (originUrl) git(dir, 'remote', 'add', 'origin', originUrl);
  return { dir, commit: git(dir, 'rev-parse', 'HEAD') };
}

async function withFetchAnswering(answer, run) {
  const real = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => { calls.push(String(url)); return answer(url, options); };
  try { return await run(calls); } finally { globalThis.fetch = real; }
}
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });

test('a checkout whose origin is the inphox-id repo is accepted, in https and ssh form', async () => {
  for (const url of [`https://github.com/${SOURCE_REPO}.git`, `https://github.com/${SOURCE_REPO}`, `git@github.com:${SOURCE_REPO}.git`]) {
    const { dir, commit } = checkout(url);
    try {
      assert.equal(await sourceProblem({ kind: 'git', dir }, { commit }, commit), null, url);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }
});

test('a checkout whose origin is another repository (a fork that contains the pinned commit) is refused', async () => {
  for (const url of ['https://github.com/someone-else/inphox-id.git', `https://github.com/x${SOURCE_REPO}.git`, `https://example.com/${SOURCE_REPO}/evil.git`, null]) {
    const { dir, commit } = checkout(url);
    try {
      const problem = await sourceProblem({ kind: 'git', dir }, { commit }, commit);
      assert.match(problem ?? '', /origin/, String(url));
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }
});

test('a GitHub read that is the pinned commit or ahead of it is accepted', async () => {
  for (const status of ['identical', 'ahead']) {
    await withFetchAnswering(() => json({ status }), async (calls) => {
      assert.equal(await sourceProblem({ kind: 'github', token: 't' }, { commit: READ }, PINNED), null, status);
      assert.match(calls[0], new RegExp(`/repos/${SOURCE_REPO}/compare/${PINNED}\\.\\.\\.${READ}`));
    });
  }
});

test('a GitHub read that is behind the pin, diverged from it, or unrecognised is refused', async () => {
  for (const status of ['behind', 'diverged', 'something-new', undefined]) {
    await withFetchAnswering(() => json({ status }), async () => {
      assert.match(await sourceProblem({ kind: 'github', token: 't' }, { commit: READ }, PINNED) ?? '', /not the pinned commit or newer/, String(status));
    });
  }
});

test('a GitHub read is refused when GitHub cannot say how it relates to the pin (error, not JSON, network failure)', async () => {
  for (const answer of [() => json({ message: 'Not Found' }, 404), () => new Response('<html>', { status: 200 }), () => { throw new Error('offline'); }]) {
    await withFetchAnswering(answer, async () => {
      assert.match(await sourceProblem({ kind: 'github', token: 't' }, { commit: READ }, PINNED) ?? '', /could not compare/);
    });
  }
});

test('a GitHub read with a blanked or malformed pinned commit is refused without asking GitHub', async () => {
  for (const pinned of [null, undefined, '', 'abc123', `${PINNED}/../x`]) {
    await withFetchAnswering(() => { throw new Error('must not be called'); }, async (calls) => {
      assert.match(await sourceProblem({ kind: 'github', token: 't' }, { commit: READ }, pinned) ?? '', /not the pinned commit or newer/);
      assert.deepEqual(calls, []);
    });
  }
});

test('a first sync (no pinned commit to compare with) is the only case without a comparison', async () => {
  assert.equal(await sourceProblem({ kind: 'github', token: 't' }, { commit: READ }, undefined, { firstSync: true }), null);
});

test('a GitHub answer that is not a full commit id is refused before it reaches any URL (review)', async () => {
  const { readSource } = await import('../scripts/legal-source.mjs');
  for (const bad of ['', 'main', `${'b'.repeat(40)}/../../../other/repo`]) {
    await withFetchAnswering(() => new Response(bad, { status: 200 }), async () => {
      await assert.rejects(readSource({ kind: 'github', token: 't' }), /not a full commit id/, JSON.stringify(bad));
    });
  }
});
