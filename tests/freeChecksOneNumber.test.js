// Ledger b28-12 (a low): the number of checks the Free plan includes was typed in several places. It is now written once
// (FREE_CHECKS in src/pricing.js) and the page copy is built from it, so changing the plan cannot leave old words behind.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const codeLines = source => source.split('\n').filter(line => !/^\s*(\/\/|\*|\/\*)/.test(line));

test('pricing.js writes the number of free checks once, as FREE_CHECKS', () => {
  const lines = codeLines(read('src/pricing.js')).filter(line => /\b25\b/.test(line));
  assert.equal(lines.length, 1, lines.join('\n'));
  assert.match(lines[0], /export const FREE_CHECKS = 25;/);
});

test('the sign-up page words do not type the number either', () => {
  const lines = codeLines(read('src/SiteLogic.js')).filter(line => /\b25 device checks\b/.test(line));
  assert.deepEqual(lines, []);
});
