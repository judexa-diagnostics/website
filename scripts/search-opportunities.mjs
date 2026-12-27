// The weekly search report: turns Search Console's rows (page, search, clicks, impressions, position; written by
// scripts/gsc-report.mjs --queries) into a short list of things worth doing. It reads a file and prints Markdown.
// It changes nothing, asks nobody and costs nothing.
//   node scripts/search-opportunities.mjs gsc-queries.json [--md FILE]
//
// Three lists, each from a plain rule (the numbers are at the top so they can be argued with):
//   1. Shown but not clicked: a page on or near page one that almost nobody opens. Its title and description are what
//      the searcher sees, so the fix is words: say what they typed.
//   2. Nearly page one: a search where the page sits just off page one. A better answer near the top, or links to the
//      page from related guides, can move it.
//   3. Asked in full sentences: long questions, which is how assistants and answer engines search. A page shown for
//      one should answer that question in its first lines.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RULES = {
  shown: { impressions: 50, ctr: 0.01, position: 15 },     // list 1: at least 50 showings, under 1% opened, position 15 or better
  nearly: { impressions: 5, from: 8, to: 20 },             // list 2: position 8 to 20, shown at least 5 times
  sentence: { words: 7 },                                  // list 3: seven words or more, or a question mark
  top: 15                                                  // rows per list
};

const sum = (rows, k) => rows.reduce((n, r) => n + (Number(r[k]) || 0), 0);
// position of a group of rows: weighted by how often each was shown
const position = rows => { const i = sum(rows, 'impressions'); return i ? Math.round(rows.reduce((n, r) => n + r.position * r.impressions, 0) / i * 10) / 10 : null; };
const valid = r => r && typeof r.page === 'string' && typeof r.query === 'string' && Number.isFinite(r.impressions) && r.impressions > 0 && Number.isFinite(r.position) && Number.isFinite(r.clicks) && r.clicks >= 0;

/** The three lists. `rows` is whatever the file holds: rows that are not rows are ignored, never guessed at. */
export function opportunities(rows, rules = RULES) {
  const good = (Array.isArray(rows) ? rows : []).filter(valid);
  const pages = new Map();
  for (const r of good) pages.set(r.page, [...(pages.get(r.page) || []), r]);

  const shown = [...pages].map(([page, rs]) => ({ page, impressions: sum(rs, 'impressions'), clicks: sum(rs, 'clicks'), position: position(rs),
    searches: [...rs].sort((a, b) => b.impressions - a.impressions).slice(0, 3).map(r => r.query) }))
    .filter(p => p.impressions >= rules.shown.impressions && p.clicks / p.impressions < rules.shown.ctr && p.position <= rules.shown.position)
    .sort((a, b) => b.impressions - a.impressions).slice(0, rules.top);

  const nearly = good.filter(r => r.impressions >= rules.nearly.impressions && r.position >= rules.nearly.from && r.position <= rules.nearly.to)
    .sort((a, b) => b.impressions - a.impressions || a.position - b.position).slice(0, rules.top)
    .map(r => ({ query: r.query, page: r.page, impressions: r.impressions, clicks: r.clicks, position: r.position }));

  const sentence = good.filter(r => r.query.trim().split(/\s+/).length >= rules.sentence.words || r.query.includes('?'))
    .sort((a, b) => b.impressions - a.impressions || a.position - b.position).slice(0, rules.top)
    .map(r => ({ query: r.query, page: r.page, impressions: r.impressions, position: r.position }));

  return { rows: good.length, impressions: sum(good, 'impressions'), clicks: sum(good, 'clicks'), shown, nearly, sentence };
}

// a cell of a Markdown table: one line, no pipe, no markup, not too long (a search is text typed by a stranger)
const cell = v => String(v == null ? '' : v).replace(/[\r\n|<>`\[\]]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
const short = url => cell(String(url).replace(/^https?:\/\/(www\.)?inphox\.net/, '') || '/');
const table = (head, rows) => (rows.length ? ['| ' + head.join(' | ') + ' |', '| ' + head.map(() => '---').join(' | ') + ' |', ...rows.map(r => '| ' + r.map(cell).join(' | ') + ' |')].join('\n') : 'Nothing this week.');

/** The report as Markdown. */
export function markdown(o, meta = {}) {
  return [
    '# Weekly search report',
    '',
    `Search Console${meta.from ? `, ${cell(meta.from)} to ${cell(meta.to)}` : ''}: ${o.clicks} clicks and ${o.impressions} showings in ${o.rows} page-and-search rows. Google leaves rare searches out, so these are lower than the totals in Search Console.`,
    '',
    '## 1. Shown but not clicked',
    'On or near page one, almost never opened. Check that the title and description say what was typed.',
    '',
    table(['Page', 'Shown', 'Clicked', 'Position', 'Top searches'], o.shown.map(p => [short(p.page), p.impressions, p.clicks, p.position, p.searches.join('; ')])),
    '',
    '## 2. Nearly page one',
    'Just off page one. Answer the search near the top of the page, and link to the page from related guides.',
    '',
    table(['Search', 'Page', 'Shown', 'Position'], o.nearly.map(r => [r.query, short(r.page), r.impressions, r.position])),
    '',
    '## 3. Asked in full sentences',
    'Long questions are how assistants search. The page shown should answer the question in its first lines.',
    '',
    table(['Question', 'Page', 'Shown', 'Position'], o.sentence.map(r => [r.query, short(r.page), r.impressions, r.position])),
    ''
  ].join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = process.argv.slice(2), file = args.find(a => !a.startsWith('--')), md = args.includes('--md') ? args[args.indexOf('--md') + 1] : '';
  if (!file || !fs.existsSync(file)) { console.error('search-opportunities: give the file gsc-report.mjs --queries wrote'); process.exit(2); }
  let data;
  try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.error('search-opportunities: ' + file + ' is not JSON'); process.exit(2); }
  const text = markdown(opportunities(data.rows), data);
  if (md) fs.writeFileSync(md, text); else process.stdout.write(text);
}
