// Ledger b28-10, Chris 2026-12-04: "legal drift gate = a BUILD STEP". The legal check (scripts/check-legal-source.mjs)
// ran only as a CI job, which cannot block a merge on this plan, so a deploy could ship stale Terms or Privacy.
// `npm run build` (what the host runs) now runs the legal check first, reading inphox-id from GitHub only, and stops when
// it fails, including when no token is configured (exit 2; a LEGAL_SOURCE_DIR checkout is never used there). The CI
// build job runs `npm run build:site` (the same build without the legal step): CI checks the texts in its own job, which
// has the token, and a pull request from a fork gets no token. Run with `npm test`.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chooseGitHubSource } from '../scripts/legal-source.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const scripts = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts;
const workflow = readFileSync(join(root, '.github/workflows/tests.yml'), 'utf8');
const EXIT_NO_SOURCE = 2;

/** The environment of this process without any legal source, as on a host where none was set. */
function envWithoutLegalSource() {
  const env = { ...process.env };
  for (const name of ['LEGAL_SOURCE_DIR', 'LEGAL_SOURCE_REF', 'GH_TOKEN', 'GITHUB_TOKEN', 'LEGAL_SOURCE_TOKEN', 'VERCEL_ENV']) {
    delete env[name];
  }
  return env;
}

describe('the production build checks the legal texts first', () => {
  test('npm run build is the legal check from GitHub, then the site build', () => {
    assert.equal(scripts.build, 'node scripts/check-legal-source.mjs --build && npm run build:site');
  });

  test('a build never reads a local inphox-id checkout: a stale or stand-in one cannot pass it', () => {
    const run = spawnSync('npm', ['run', 'build'], {
      cwd: root, env: { ...envWithoutLegalSource(), LEGAL_SOURCE_DIR: root }, encoding: 'utf8',
    });
    assert.equal(run.status, EXIT_NO_SOURCE);
    assert.match(run.stderr, /from GitHub only: set GH_TOKEN/);
  });

  test('the build source is GitHub with a token, and nothing without one', () => {
    assert.deepEqual(chooseGitHubSource({ LEGAL_SOURCE_DIR: '/x', GH_TOKEN: 't' }), { kind: 'github', token: 't' });
    assert.deepEqual(chooseGitHubSource({ GITHUB_TOKEN: 'u' }), { kind: 'github', token: 'u' });
    assert.equal(chooseGitHubSource({ LEGAL_SOURCE_DIR: '/x' }), null);
  });

  test('the token named as in CI (LEGAL_SOURCE_TOKEN) is read too, after GH_TOKEN and GITHUB_TOKEN', () => {
    // Chris 2026-12-18: the token was set on the host as LEGAL_SOURCE_TOKEN, the CI secret's name; the build read only
    // GH_TOKEN / GITHUB_TOKEN, found no source and stopped every preview.
    assert.deepEqual(chooseGitHubSource({ LEGAL_SOURCE_TOKEN: 'l' }), { kind: 'github', token: 'l' });
    assert.deepEqual(chooseGitHubSource({ GH_TOKEN: 't', LEGAL_SOURCE_TOKEN: 'l' }), { kind: 'github', token: 't' });
    assert.equal(chooseGitHubSource({ LEGAL_SOURCE_TOKEN: '' }), null);
  });

  // The legal check itself (not `npm run build`, so no bundle is built): node scripts/check-legal-source.mjs --build.
  const checkAt = (env) => spawnSync(process.execPath, ['scripts/check-legal-source.mjs', '--build'],
    { cwd: root, env: { ...envWithoutLegalSource(), ...env }, encoding: 'utf8' });

  test('worst case: a production build with no legal source still stops (the safety the check is for)', () => {
    const run = checkAt({ VERCEL_ENV: 'production' });
    assert.equal(run.status, EXIT_NO_SOURCE);
    assert.match(run.stderr, /check-legal-source: no source/);
  });

  test('worst case: a build on any other host (no VERCEL_ENV) with no source still stops', () => {
    assert.equal(checkAt({}).status, EXIT_NO_SOURCE);
    assert.equal(checkAt({ VERCEL_ENV: 'development' }).status, EXIT_NO_SOURCE);
  });

  test('a Vercel preview build never stops at the legal check: it says it is not checked and the build goes on', () => {
    // Chris 2026-12-18 ("skip check"): every preview failed in seconds since 8be8bf8a5 while production built. A preview
    // is behind Vercel's sign-in and never the public site; production (main) still refuses stale Terms or Privacy.
    const run = checkAt({ VERCEL_ENV: 'preview' });
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stderr, /check-legal-source: preview build, Terms and Privacy not checked: no source/);
  });

  test('the site build is the bundle, the prerender and the SEO check, with no legal step', () => {
    assert.equal(scripts['build:site'], 'vite build && vite build --ssr src/entry-server.jsx --outDir dist-ssr '
      + '&& node scripts/prerender.mjs && node scripts/seo-check.mjs');
  });

  test('a build with no legal source stops at the legal check and says why', () => {
    const run = spawnSync('npm', ['run', 'build'], { cwd: root, env: envWithoutLegalSource(), encoding: 'utf8' });
    assert.equal(run.status, EXIT_NO_SOURCE);
    assert.match(run.stderr, /check-legal-source: no source/);
    assert.doesNotMatch(run.stdout, /vite/i);
  });

  test('the CI build job runs the site build; the legal check has its own job with the token', () => {
    assert.match(workflow, /^\s+npm run build:site$/m);
    assert.doesNotMatch(workflow, /^\s+npm run build$/m);
    assert.match(workflow, /GH_TOKEN: \$\{\{ secrets\.LEGAL_SOURCE_TOKEN \}\}\n\s+run: node scripts\/check-legal-source\.mjs/);
  });
});
