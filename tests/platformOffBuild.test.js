// Ledger b28-4: VITE_PLATFORM_URL=off makes the Contact form show "Request received" with nothing sent. That is meant
// for a local preview; set in the host's build settings it would drop every lead silently. A build (what the host runs)
// now refuses the setting; the dev server (`npm run dev`, the local preview) still accepts it.

import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
delete process.env.VITE_PLATFORM_URL;
delete process.env.VITE_BILLING_BASE_URL;

const envDirs = [];
after(() => { for (const dir of envDirs) rmSync(dir, { recursive: true, force: true }); });

/** Vite's resolved config for `command` with only `envFile` as the env (the repo's .env.production is not read). */
async function resolveWith(envFile, command, mode) {
  const { resolveConfig } = await import('vite');
  const envDir = mkdtempSync(join(tmpdir(), 'inphox-env-'));
  envDirs.push(envDir);
  writeFileSync(join(envDir, '.env'), envFile);
  return resolveConfig({ root, envDir, logLevel: 'silent' }, command, mode);
}

describe('a build never ships a Contact form that sends nothing', () => {
  test('a production build refuses VITE_PLATFORM_URL=off', async () => {
    await assert.rejects(resolveWith('VITE_PLATFORM_URL=off\n', 'build', 'production'), /VITE_PLATFORM_URL=off/);
  });

  test('the refusal reads the setting the way the site does (any case, spaces around it)', async () => {
    await assert.rejects(resolveWith('VITE_PLATFORM_URL=" OFF "\n', 'build', 'production'), /VITE_PLATFORM_URL=off/);
  });

  test('a build in another mode refuses it too (the host may name its own mode)', async () => {
    await assert.rejects(resolveWith('VITE_PLATFORM_URL=off\n', 'build', 'staging'), /VITE_PLATFORM_URL=off/);
  });

  test('a setting that leaves no address at all (a bare slash) is refused too, with the stable error code', async () => {
    await assert.rejects(resolveWith('VITE_PLATFORM_URL=/\n', 'build', 'production'), /^Error: LEAD_ENDPOINT_MISSING:/);
  });

  test('the refusal tells how to fix it: remove off, since off wins over VITE_BILLING_BASE_URL', async () => {
    await assert.rejects(resolveWith('VITE_PLATFORM_URL=off\nVITE_BILLING_BASE_URL=https://intake.example.test\n', 'build',
      'production'), /LEAD_ENDPOINT_MISSING: .*remove VITE_PLATFORM_URL=off/);
  });

  test('a production build with a lead endpoint goes ahead', async () => {
    const config = await resolveWith('VITE_BILLING_BASE_URL=https://intake.example.test\n', 'build', 'production');
    assert.equal(config.command, 'build');
  });

  test('the dev server still accepts VITE_PLATFORM_URL=off for a local preview', async () => {
    const config = await resolveWith('VITE_PLATFORM_URL=off\n', 'serve', 'development');
    assert.equal(config.env.VITE_PLATFORM_URL, 'off');
  });
});
