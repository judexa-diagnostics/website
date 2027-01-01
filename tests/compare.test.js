// /compare (2026-12-27): what the pages say about other companies must be traceable. Every fact about a rival carries the
// address of that rival's own page, "not listed" always carries the date, no page boasts, and every page shows when it was
// checked, how to correct it and whose trademark the name is.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHECKED, CHECKLIST, COMPARE_INDEX, RIVALS, ROWS, TOOLS_COMPARED, cellText, rowsFor, sourcesOf, trademarkLine } from '../src/site/compare.js';
import { ROUTES, routeFor } from '../src/routes.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(root, f), 'utf8');
const words = o => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(words) : []);
const sourced = (src, r) => typeof src === 'string' && src.startsWith(r.site + '/');

test('every fact about a rival has a source on that rival’s own site', () => {
  assert.equal(RIVALS.length, 4);
  for (const r of RIVALS) {
    assert.ok(r.suits.length >= 3 && r.covers.length >= 3 && r.notListed.length >= 1, r.slug);
    for (const f of [...r.suits, ...r.covers]) {
      assert.ok(sourced(f.src, r), `${r.slug}: no source for "${f.t}"`);
      if ('src2' in f) assert.ok(sourced(f.src2, r), `${r.slug}: second source of "${f.t}"`);
    }
    for (const row of rowsFor(r.key)) {
      assert.ok(row.rival, `${r.slug}: no cell for ${row.job}`);
      if (row.rival.kind !== 'none') assert.ok(sourced(row.rival.src, r), `${r.slug}: no source for ${row.job}`);
    }
    const listed = sourcesOf(r);
    for (const f of [...r.suits, ...r.covers]) assert.ok(listed.includes(f.src) && (!f.src2 || listed.includes(f.src2)), f.t);
  }
});

test('a table cell says Yes, a quote or "Not listed" with the date, and our own cells name a page of this site', () => {
  const paths = new Set(ROUTES.map(r => r.path));
  for (const row of ROWS) for (const { key } of TOOLS_COMPARED) {
    const c = row[key];
    assert.ok(c && ['yes', 'quote', 'none'].includes(c.kind), `${row.job}: ${key}`);
    if (c.kind === 'none') { assert.equal(cellText(c), 'Not listed as of ' + CHECKED); assert.ok(!c.src && !c.note); } else assert.ok(c.src, `${row.job}: ${key}`);
    if (c.kind === 'quote') assert.ok(c.text.trim() && c.text.split(' ').length <= 22, `${row.job}: ${key}: a short quote`);
    if (key === 'inphox' && c.src) assert.ok(paths.has(c.src), `${row.job}: ${c.src} is no page`);
  }
  for (const r of RIVALS) for (const d of r.differs) assert.ok(paths.has(d.href), d.href);
});

const BANNED = /\bbest\b|\bcheap(er|est)?\b|#\s?1\b|\bguarantee[ds]?\b|\bfast(er|est)\b|\bbetter\b|\bmore (accurate|reliable|secure)\b|\bmost (accurate|reliable|trusted|secure)\b|\bleading\b|\bsuperior\b/i;
const LACKS = /\b(does not|doesn[’']t|cannot|can[’']t) (have|offer|support|do|include)\b|\black(s|ing)?\b/i;
test('no boast, and no claim that a rival lacks something', () => {
  const page = read('src/site/Compare.jsx').replace(/^\s*\/\/.*$/gm, '');
  const texts = [...words(COMPARE_INDEX), ...words(CHECKLIST), ...words(ROWS), ...words(RIVALS)].filter(t => !/^https:/.test(t));
  for (const t of [...texts, page]) assert.doesNotMatch(t, BANNED);
  for (const r of RIVALS) for (const t of [...r.lead, ...r.suits.map(f => f.t), ...r.covers.map(f => f.t)]) assert.doesNotMatch(t, LACKS, r.slug);
  for (const s of ['the best tool', 'the #1 tool', 'cheapest', 'Guaranteed']) assert.match(s, BANNED);
  assert.match('NSYS does not have an API', LACKS);
});

test('each page is in the routes, with the date, the corrections link and the trademark line', () => {
  assert.match(CHECKED, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(routeFor('compare').path, '/compare');
  for (const r of RIVALS) {
    const route = routeFor('compare/' + r.slug);
    assert.equal(route.path, '/compare/' + r.slug);
    assert.equal(route.parent, 'compare');
    assert.equal(trademarkLine(r.name), `${r.name} is a trademark of its owner; this page is not affiliated with or endorsed by it.`);
  }
  const page = read('src/site/Compare.jsx');
  assert.match(page, /'Last checked: ' \+ CHECKED/);
  const [index, one] = page.split('export function ComparePage');
  assert.match(index, /RIVALS\.map\(r => <p[^\n]*trademarkLine\(r\.name\)/, 'the hub shows the line for every rival');
  assert.match(one, /trademarkLine\(r\.name\)/);
  for (const part of [index, one]) assert.match(part, /<Hero /, 'the date and the corrections link are in the header');
  assert.match(page, /<Checked \/>/);
  assert.match(page, /href=\{CORRECTIONS_HREF\}/);
  assert.match(read('src/components/Footer.jsx'), /href="\/compare"/);
});

test('no picture of a rival: names in plain text only', () => {
  assert.doesNotMatch(read('src/site/Compare.jsx') + read('src/site/compare.js'), /<img|<svg|\.(png|jpe?g|webp|svg)\b/);
});
