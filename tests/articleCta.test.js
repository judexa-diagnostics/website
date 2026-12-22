// Every article ends with the call to action for the problem it is about (owner, 2026-12-21): never a grading one on
// an article about locks, IMEI, functional tests or erasure, and a grading offer always with who can buy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CTAS, NOT_GRADING, allowed } from '../src/learn/cta.js';
import { GUIDES } from '../src/learn/guides.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('every article carries a known call to action, in its text', () => {
  for (const g of GUIDES) {
    assert.ok(g.cta in CTAS, g.path + ' has no call to action');
    assert.ok(readFileSync(join(root, 'src/learn/content', g.slug + '.md'), 'utf8').includes(CTAS[g.cta]), g.path + ' does not end with its call to action');
  }
});

test('no article about locks, IMEI, tests or erasure sends the reader to grading', () => {
  for (const g of GUIDES.filter(g => NOT_GRADING.includes(g.topic))) assert.ok(!g.cta.startsWith('ag'), g.path);
  assert.equal(allowed('Locks and IMEI', 'ag'), false);
  assert.equal(allowed('Defects', 'ag'), true);
  assert.equal(allowed('Defects', 'nothing'), false);
});

test('every grading offer says who can buy', () => {
  assert.ok(CTAS.ag.startsWith('You can grade one device free without an account.'), 'the free grade comes first');
  assert.match(CTAS.ag, /can be paused when the daily trial budget is used up\./);
  assert.doesNotMatch(Object.values(CTAS).join(' '), /every visible flaw|in one pass/);
  for (const k of Object.keys(CTAS).filter(k => k.startsWith('ag'))) assert.match(CTAS[k], /available to customers in the United States only\./, k);
});
