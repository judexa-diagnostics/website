// scripts/lastmod.mjs writes the sitemap's dates from the BUILT site. Run on a fresh checkout with no dist/ it once
// rewrote src/lastmod.json as an empty object (the first run of the Publish content workflow, 2026-12-22): every date
// gone, ready to deploy. It must change nothing without a build, or when a build has lost most of its pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, '..', 'scripts', 'lastmod.mjs');
const recorded = fs.readFileSync(path.join(here, '..', 'src', 'lastmod.json'), 'utf8');
const page = words => `<html><head><title>T</title><meta name="description" content="d"></head><body><main>${words}</main></body></html>`;

function site(pages) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lastmod-'));
  fs.mkdirSync(path.join(dir, 'src'));
  fs.writeFileSync(path.join(dir, 'src', 'lastmod.json'), recorded);
  for (const [file, words] of Object.entries(pages || {})) {
    fs.mkdirSync(path.dirname(path.join(dir, 'dist', file)), { recursive: true });
    fs.writeFileSync(path.join(dir, 'dist', file), page(words));
  }
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: 'utf8' });
  return { run, file: () => fs.readFileSync(path.join(dir, 'src', 'lastmod.json'), 'utf8') };
}

test('without a built site nothing is written, and the run fails', () => {
  const s = site();
  for (const args of [['--write'], []]) {
    const r = s.run(...args);
    assert.equal(r.status, 2, r.stdout + r.stderr);
    assert.match(r.stderr, /no built site/);
  }
  assert.equal(s.file(), recorded, 'the recorded dates are untouched');
});

test('a build that lost most of its pages is refused; a real clear-out has to be asked for', () => {
  const s = site({ 'index.html': 'home', 'pricing.html': 'prices' });
  const r = s.run('--write');
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /recorded pages are missing/);
  assert.equal(s.file(), recorded);
  assert.equal(s.run('--write', '--allow-removals').status, 0);
  assert.deepEqual(Object.keys(JSON.parse(s.file())), ['/', '/pricing']);
});

test('the content sync does not move the dates itself: it runs before any build', () => {
  const sync = fs.readFileSync(path.join(here, '..', 'scripts', 'content-sync.mjs'), 'utf8');
  assert.ok(!/execFileSync\([^)]*lastmod/.test(sync));
  const wf = fs.readFileSync(path.join(here, '..', '.github', 'workflows', 'publish-content.yml'), 'utf8');
  assert.ok(wf.indexOf('npm run build:site') < wf.indexOf('node scripts/lastmod.mjs --write'), 'the workflow moves the dates after a build');
});
