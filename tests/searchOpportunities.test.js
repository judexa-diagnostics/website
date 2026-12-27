// The weekly search report (scripts/search-opportunities.mjs): three lists from Search Console's rows, by plain rules.
// It only reads and prints. A search is text typed by a stranger, so nothing from it may break or script the report.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { opportunities, markdown, RULES } from '../scripts/search-opportunities.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = 'https://www.inphox.net';
const row = (page, query, impressions, clicks, position) => ({ page: P + page, query, impressions, clicks, position });

test('worst case: a search that is markup, a table break or a mention cannot change the report\'s shape or link anywhere', () => {
  const o = opportunities([row('/learn/x', 'a | b\n## Injected <script>alert(1)</script> [x](https://evil.example) `code` @someone how do i grade a phone', 90, 0, 9)]);
  const md = markdown(o);
  assert.ok(!/<script|\]\(|`/.test(md), 'no markup, link or code span survives');
  assert.ok(!md.includes('\n## Injected'), 'a line break in a search cannot start a heading');
  const rowLine = md.split('\n').find(l => l.includes('Injected') && l.startsWith('| /learn/x'));
  assert.equal(rowLine.split(' | ').length, 5, 'page, shown, clicked, position, searches: a pipe in a search adds no column');
});

test('worst case: rows that are not rows are ignored, and an empty week says so instead of failing', () => {
  const o = opportunities([null, 'x', { page: 1 }, { page: P + '/a', query: 'q', impressions: 'many', clicks: 0, position: 3 }, { page: P + '/a', query: 'q', impressions: -5, clicks: 0, position: 3 }]);
  assert.deepEqual([o.rows, o.shown, o.nearly, o.sentence], [0, [], [], []]);
  assert.equal(opportunities(undefined).rows, 0);
  assert.match(markdown(o), /Nothing this week\./);
});

test('shown but not clicked: enough showings, on or near page one, under 1% opened; its top searches are named', () => {
  const o = opportunities([
    row('/learn/dents', 'dents meaning in phone', 170, 0, 7), row('/learn/dents', 'what is dents in phone', 60, 0, 7.4), row('/learn/dents', 'dent on phone', 28, 0, 11.3), row('/learn/dents', 'rare', 1, 0, 3),
    row('/learn/clicked', 'imei', 300, 12, 6),            // 4% opened: fine as it is
    row('/learn/deep', 'mdm lock', 400, 0, 64),           // page seven: the title is not the problem
    row('/learn/small', 'x', 20, 0, 5)                    // too few showings to say anything
  ]);
  assert.deepEqual(o.shown.map(p => p.page), [P + '/learn/dents']);
  assert.deepEqual(o.shown[0].searches, ['dents meaning in phone', 'what is dents in phone', 'dent on phone']);
  assert.equal(o.shown[0].impressions, 259);
  assert.equal(o.shown[0].position, 7.5, 'weighted by showings');
});

test('nearly page one: position 8 to 20 with a few showings; page one and page three are left out', () => {
  const o = opportunities([row('/a', 'reset vs erase all content and settings', 49, 0, 10.3), row('/b', 'top', 90, 1, 3), row('/c', 'far', 90, 0, 32.8), row('/d', 'once', 2, 0, 12)]);
  assert.deepEqual(o.nearly.map(r => r.query), ['reset vs erase all content and settings']);
});

test('asked in full sentences: seven words or more, or a question mark', () => {
  const o = opportunities([row('/blog/best', 'who offers reliable phone grading software for companies handling large device volumes?', 8, 0, 8), row('/learn/e', 'can i get my phone engraved?', 9, 0, 10.3), row('/learn/i', 'imei check', 30, 0, 80)]);
  assert.deepEqual(o.sentence.map(r => r.page), [P + '/learn/e', P + '/blog/best']);
});

test('each list is the top of its kind, most shown first, never longer than the limit', () => {
  const many = Array.from({ length: 40 }, (_, i) => row('/p' + i, 'how do i grade a used phone number ' + i, 100 + i, 0, 9));
  const o = opportunities(many);
  for (const list of [o.shown, o.nearly, o.sentence]) { assert.equal(list.length, RULES.top); assert.equal(list[0].impressions, 139); }
});

test('the report names the three lists and shows a page by its path', () => {
  const md = markdown(opportunities([row('/learn/dents', 'dents meaning in phone', 170, 0, 7)]), { from: '2026-11-28', to: '2026-12-25' });
  for (const h of ['# Weekly search report', '## 1. Shown but not clicked', '## 2. Nearly page one', '## 3. Asked in full sentences']) assert.ok(md.includes(h), h);
  assert.ok(md.includes('| /learn/dents | 170 | 0 | 7 | dents meaning in phone |'));
  assert.ok(md.includes('2026-11-28 to 2026-12-25'));
});

test('the weekly workflow only reads: no write permission, never on a pull request, the assistant step off unless switched on', () => {
  const y = readFileSync(join(root, '.github/workflows/weekly-search-report.yml'), 'utf8');
  assert.ok(!/pull_request/.test(y.replace(/^\s*#.*$/gm, '')), 'a pull request from anyone must not start it');
  assert.match(y, /permissions:\n  contents: read\n/);
  assert.ok(!/:\s*write\b/.test(y.replace(/^\s*#.*$/gm, '')), 'no write permission anywhere');
  assert.match(y, /vars\.SEO_ASSISTANT == 'true'/);
  assert.match(y, /--permission-mode default/);
  assert.ok(!/Bash/.test(y.match(/--allowedTools "([^"]*)"/)[1]), 'the assistant gets no shell');
});
