// A guide once said "Updated 2026-12-18" on the day it was published, 2026-12-22: the date was one constant for every
// guide. Now each page's dates are recorded (scripts/lastmod.mjs, src/lastmod.json): published is the day the page was
// first seen and never moves, updated moves only when the page's words change, and neither is ever just today's date.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const { ROUTES } = await import('../src/routes.js');
const guides = ROUTES.filter(r => r.guide).map(r => r.path);
const today = new Date().toISOString().slice(0, 10);
const html = (words, dates = '') => `<html><head><title>T</title><meta name="description" content="d"></head><body><main><span>By someone</span>${dates}<p>${words}</p></main></body></html>`;
const shown = (p, u) => `<span data-dates="">Published <time dateTime="${p}">${p}</time>, updated <time dateTime="${u}">${u}</time></span>`;

/** A throwaway site: the pages given as { path: html }, and what was on record before. Returns what --write leaves. */
function write(pages, before) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dates-'));
  fs.mkdirSync(path.join(dir, 'src'));
  fs.writeFileSync(path.join(dir, 'src', 'lastmod.json'), JSON.stringify(before));
  for (const [p, body] of Object.entries({ '/': html('home'), ...pages })) {
    const f = path.join(dir, 'dist', p === '/' ? 'index.html' : p.slice(1) + '.html');
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, body);
  }
  const r = spawnSync(process.execPath, [path.join(root, 'scripts', 'lastmod.mjs'), '--write', '--allow-removals'], { cwd: dir, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const json = f => JSON.parse(fs.readFileSync(path.join(dir, 'src', f), 'utf8'));
  return { lastmod: json('lastmod.json'), dates: json('learn/dates.json') };
}
const [a, b] = guides;
// what the script records for these words, so a test can start from "nothing changed"
const hashOf = (p, body) => write({ [p]: body }, {}).lastmod[p].hash;

test('a page seen for the first time is published today', () => {
  const { lastmod, dates } = write({ [a]: html('new words') }, {});
  assert.equal(lastmod[a].published, today);
  assert.equal(lastmod[a].date, today);
  assert.deepEqual(dates[a], [today, today]);
});

test('a page whose words did not change keeps both dates, whatever today is', () => {
  const body = html('same words'), on = { date: '2026-03-02', hash: hashOf(a, body), published: '2026-01-05' };
  const { lastmod, dates } = write({ [a]: body }, { [a]: on });
  assert.deepEqual(lastmod[a], on);
  assert.deepEqual(dates[a], ['2026-01-05', '2026-03-02']);
});

test('a page whose words changed is updated today and keeps the day it was published', () => {
  const on = { date: '2026-03-02', hash: hashOf(a, html('old words')), published: '2026-01-05' };
  const { lastmod, dates } = write({ [a]: html('new words') }, { [a]: on, [b]: { date: '2026-02-02', hash: hashOf(b, html('other')), published: '2026-02-01' } });
  assert.equal(lastmod[a].published, '2026-01-05');
  assert.equal(lastmod[a].date, today);
  assert.deepEqual(dates[a], ['2026-01-05', today]);
});

test('the line that shows the dates is not a change of the page: showing a new date never moves a date', () => {
  const on = { date: '2026-03-02', hash: hashOf(a, html('words', shown('2026-01-05', '2026-01-05'))), published: '2026-01-05' };
  assert.deepEqual(write({ [a]: html('words', shown('2026-01-05', '2026-03-02')) }, { [a]: on }).lastmod[a], on);
  assert.deepEqual(write({ [a]: html('words') }, { [a]: on }).lastmod[a], on, 'nor does showing none');
  assert.equal(write({ [a]: html('words!', shown('2026-01-05', '2026-01-05')) }, { [a]: on }).lastmod[a].date, today, 'the words beside it still count');
});

test('a page recorded before published dates existed shows only when it was updated, never a made-up day', () => {
  const body = html('words'), { dates } = write({ [a]: body }, { [a]: { date: '2026-03-02', hash: hashOf(a, body) } });
  assert.deepEqual(dates[a], [null, '2026-03-02']);
});

/** The rule for the dates on record. A guide is either recorded (in both files, with the same dates) or new: imported
 * a moment ago and in neither file, so it shows no date at all until scripts/lastmod.mjs --write records it. The
 * publishing workflow runs the tests on exactly that state, before the build that the dates are read from. */
function checkRecords(guides, lastmod, dates) {
  const unrecorded = guides.filter(p => !(p in dates));
  assert.deepEqual(Object.keys(dates).filter(p => !guides.includes(p)), [], 'no dates for a page that is not a guide');
  for (const p of unrecorded) assert.ok(!(p in lastmod), p + ' is on record in src/lastmod.json, so it must keep its dates: run node scripts/lastmod.mjs --write after a build');
  for (const p of guides.filter(p => p in dates)) {
    assert.ok(lastmod[p], p + ' shows dates that are not on record');
    assert.deepEqual(dates[p], [lastmod[p].published, lastmod[p].date], p);
    assert.match(lastmod[p].published, /^\d{4}-\d{2}-\d{2}$/, p + ' has a published date');
    assert.ok(lastmod[p].published <= lastmod[p].date, p + ' was not updated before it was published');
  }
  return unrecorded;
}

test('every guide has its own dates on record, and what the page shows is exactly what is recorded', () => {
  const lastmod = JSON.parse(read('src/lastmod.json')), dates = JSON.parse(read('src/learn/dates.json'));
  checkRecords(guides, lastmod, dates);
  assert.deepEqual(dates['/learn/phone-trade-in-inspection-record'], ['2026-12-22', '2026-12-22'], 'the page that showed the wrong date');
});

// Publish content run 8 (2026-12-22) failed here: the test demanded dates for an article imported seconds before, and
// the step that records them comes after the tests. No new article could have been published.
test('a freshly imported guide passes the tests, shows no date, and is dated today by the next step of the workflow', () => {
  const flow = read('.github/workflows/publish-content.yml');
  const at = x => { const i = flow.indexOf(x); assert.ok(i > 0, 'the workflow has: ' + x); return i; };
  assert.ok(at('run: node scripts/content-sync.mjs') < at('run: npm test') && at('run: npm test') < at('node scripts/lastmod.mjs --write'),
    'the order this test follows: import, tests, then the build and the dates');
  assert.ok(at('node scripts/lastmod.mjs --write') < flow.lastIndexOf('npm run build:site'), 'and a build with the new dates after them');
  // 1. the import: a guide the site has, and nothing on record for it yet
  const lastmod = JSON.parse(read('src/lastmod.json')), dates = JSON.parse(read('src/learn/dates.json'));
  const fresh = guides.find(p => p in dates), was = { ...lastmod };
  delete was[fresh];
  const datesWas = Object.fromEntries(Object.entries(dates).filter(([p]) => p !== fresh));
  // 2. the tests step
  assert.deepEqual(checkRecords(guides, was, datesWas).sort(), [...guides.filter(p => !(p in dates)), fresh].sort(), 'the new guide has no dates yet, and that passes');
  const page = read('src/learn/Learn.jsx'), pre = read('scripts/prerender.mjs');
  assert.match(page, /const d = DATES\[path\]; return d \? \{[^}]*\} : null;/, 'nothing on record: no dates');
  assert.match(page, /const d = guideDates\(path\);\s*if \(!d\) return null;/, 'so the page shows no date line, never a made-up one');
  assert.match(pre, /const d = guideDates\(p\); return d \? \{[^}]*\} : \{\};/, 'and its structured data states none');
  // 3. the build, then lastmod --write
  const old = guides.filter(p => p !== fresh && p in dates).slice(0, 3), site = [fresh, ...old];   // a small site: the new guide and three older ones
  const built = Object.fromEntries(site.map(p => [p, html('the words of ' + p)]));
  const start = Object.fromEntries(old.map(p => [p, { ...was[p], hash: hashOf(p, built[p]) }]));
  const after = write(built, start);
  assert.deepEqual(after.dates[fresh], [today, today], 'published today, the day it was first recorded');
  for (const p of old) assert.deepEqual(after.dates[p], [was[p].published, was[p].date], p + ' keeps its dates');
  // 4. the tests as they run on the commit the workflow makes
  assert.deepEqual(checkRecords(site, after.lastmod, after.dates), [], 'every guide is recorded');
});

test('a guide that was on record cannot lose its dates', () => {
  const lastmod = JSON.parse(read('src/lastmod.json')), dates = JSON.parse(read('src/learn/dates.json'));
  const one = guides.find(p => p in dates);
  assert.throws(() => checkRecords(guides, lastmod, Object.fromEntries(Object.entries(dates).filter(([p]) => p !== one))), /must keep its dates/);
  assert.throws(() => checkRecords(guides, lastmod, { ...dates, '/not-a-guide': ['2026-01-01', '2026-01-01'] }), /not a guide/);
  assert.throws(() => checkRecords(guides, lastmod, { ...dates, [one]: ['2020-01-01', '2020-01-01'] }));
  const { [one]: gone, ...rest } = lastmod;
  assert.throws(() => checkRecords(guides, rest, dates), /not on record/);
});

test('no date is written into the guide page or its structured data by hand', () => {
  const page = read('src/learn/Learn.jsx'), pre = read('scripts/prerender.mjs');
  assert.ok(!/20\d\d-\d\d-\d\d/.test(page.replace(/^\s*\/\/.*$/gm, '')), 'no date literal in the guide page');
  assert.match(page, /<Dates path=\{g\.path\} \/>/);
  assert.match(page, /<span data-dates="">/);
  assert.ok(!/new Date\(/.test(page), 'and never today\'s date');
  assert.match(pre, /\.\.\.articleDates\(r\.path\)/);
  assert.ok(!/datePublished: (?!d\.)/.test(pre), 'datePublished comes from the record only');
});
