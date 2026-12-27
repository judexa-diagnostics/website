// The weekly search report (scripts/search-opportunities.mjs): three lists from Search Console's rows, by plain rules.
// It only reads and prints. A search is text typed by a stranger, so nothing from it may break or script the report.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { opportunities, markdown, RULES } from '../scripts/search-opportunities.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = 'https://www.inphox.net';
const row = (page, query, impressions, clicks, position) => ({ page: P + page, query, impressions, clicks, position });

test('worst case: a search that is markup, a table break, a link, a mention or an issue number stays plain text in the report', () => {
  const nasty = 'a | b\n## Injected <script>alert(1)</script> [x](https://evil.example) `code` @someone #12 **bold** how do i grade a phone';
  const md = markdown(opportunities([row('/learn/x', nasty, 90, 0, 9)]));
  assert.ok(!/<script/.test(md), 'no markup survives');
  assert.ok(!md.includes('\n## Injected'), 'a line break in a search cannot start a heading');
  const rows = md.split('\n').filter(l => l.includes('Injected'));
  assert.equal(rows.length, 3, 'the search is in all three lists');
  for (const line of rows) {
    const cells = line.split(' | ');
    assert.equal(cells.length, line.startsWith('| `/learn/x`') ? 5 : 4, 'a pipe in a search adds no column: ' + line);
    // every stretch of the stranger's words sits inside one code span, where a link, a mention, an issue number and emphasis do nothing
    const at = line.indexOf('Injected'), open = line.lastIndexOf('`', at), close = line.indexOf('`', at);
    assert.ok(open >= 0 && close > at, 'inside a code span');
    const span = line.slice(open + 1, close);
    for (const part of ['https://evil.example', '@someone', '#12', '**bold**']) assert.ok(span.includes(part), part + ' is inside the same code span');
    assert.ok(!span.includes('`'), 'and the search cannot close the span itself');
  }
});

test('worst case: rows that are not rows are ignored, and an empty week says so instead of failing', () => {
  const o = opportunities([null, 'x', { page: 1 }, { page: P + '/a', query: 'q', impressions: 'many', clicks: 0, position: 3 }, { page: P + '/a', query: 'q', impressions: -5, clicks: 0, position: 3 }]);
  assert.deepEqual([o.rows, o.shown, o.nearly, o.sentence], [0, [], [], []]);
  assert.equal(opportunities(undefined).rows, 0);
  assert.equal(opportunities([row('/a', 'q', 90, 0, 5)], [null, { page: P + '/a', impressions: 'x' }]).shown[0].impressions, 90, 'page totals that are not totals are ignored');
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

test('worst case: a page whose clicks came from rare searches is not called "not clicked"', () => {
  // Google leaves rare searches out of the rows: here the rows show 0 clicks, the page's own totals show 9 of 300 (3%)
  const rows = [row('/learn/imei', 'imei explained', 120, 0, 9), row('/learn/dents', 'dents meaning in phone', 170, 0, 7)];
  const pages = [{ page: P + '/learn/imei', impressions: 300, clicks: 9, position: 9.4 }, { page: P + '/learn/dents', impressions: 258, clicks: 0, position: 6.5 }];
  const o = opportunities(rows, pages);
  assert.deepEqual(o.shown.map(p => [p.page, p.impressions, p.clicks, p.position]), [[P + '/learn/dents', 258, 0, 6.5]], 'counted from the page totals');
  assert.deepEqual(opportunities(rows).shown.map(p => p.page), [P + '/learn/dents', P + '/learn/imei'], 'without totals the rows are all there is');
  assert.deepEqual([o.impressions, o.clicks], [558, 9], 'the headline numbers are the page totals too');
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
  assert.ok(md.includes('| `/learn/dents` | 170 | 0 | 7 | `dents meaning in phone` |'));
  assert.match(markdown(opportunities([]), { cut_short: true }), /may miss some/);
  assert.ok(md.includes('2026-11-28 to 2026-12-25'));
});

test('the command: the file and --md in either order; a file that is not a report is refused, not crashed on', () => {
  const dir = mkdtempSync(join(tmpdir(), 'seo-'));
  try {
    const input = join(dir, 'in.json'), out = join(dir, 'out.md'), script = join(root, 'scripts/search-opportunities.mjs');
    writeFileSync(input, JSON.stringify({ from: '2026-11-28', to: '2026-12-25', rows: [row('/learn/dents', 'dents meaning in phone', 170, 0, 7)] }));
    for (const args of [[input, '--md', out], ['--md', out, input]]) {
      rmSync(out, { force: true });
      assert.equal(spawnSync(process.execPath, [script, ...args]).status, 0, args.join(' '));
      assert.match(readFileSync(out, 'utf8'), /dents meaning in phone/);
      assert.match(readFileSync(input, 'utf8'), /"rows"/, 'the input is never written over');
    }
    for (const bad of ['null', '[]', 'not json']) {
      writeFileSync(input, bad);
      assert.equal(spawnSync(process.execPath, [script, input]).status, 2, bad);
    }
    assert.equal(spawnSync(process.execPath, [script, input, '--md']).status, 2, '--md with no file name');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the weekly workflow only reads: read-only permission, never on a pull request, the key in one step, no outside action, only the report kept', () => {
  const y = readFileSync(join(root, '.github/workflows/weekly-search-report.yml'), 'utf8'), code = y.replace(/^\s*#.*$/gm, '');
  assert.ok(!/pull_request/.test(code), 'a pull request from anyone must not start it');
  assert.deepEqual(code.match(/^permissions:\n((?:  .*\n)+)/m)[1].trim().split('\n').map(l => l.trim()), ['contents: read'], 'one permission, read');
  assert.ok(!/write/.test(code), 'the word write appears nowhere outside comments');
  assert.equal((code.match(/secrets\./g) || []).length, 1, 'one secret, used once');
  assert.match(code, /name: Read Search Console\n(?:.*\n){1,3}\s+env:\n\s+GSC_SERVICE_ACCOUNT_JSON: \$\{\{ secrets\.GSC_SERVICE_ACCOUNT_JSON \}\}/, 'and only the step that reads Search Console sees it');
  assert.deepEqual([...code.matchAll(/uses: (\S+)/g)].map(m => m[1].split('@')[0]).sort(), ['actions/checkout', 'actions/setup-node', 'actions/upload-artifact'], 'GitHub\'s own actions only');
  assert.match(code, /path: seo-weekly\.md\n/, 'the raw rows are not kept on the run');
  assert.ok(!/gsc-queries\.json\s*$/m.test(code.split('upload-artifact')[1]), 'not uploaded');
});
