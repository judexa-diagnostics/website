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

test('every guide has its own dates on record, and what the page shows is exactly what is recorded', () => {
  const lastmod = JSON.parse(read('src/lastmod.json')), dates = JSON.parse(read('src/learn/dates.json'));
  assert.deepEqual(Object.keys(dates).sort(), [...guides].sort(), 'every guide, and nothing else');
  for (const p of guides) {
    assert.deepEqual(dates[p], [lastmod[p].published, lastmod[p].date], p);
    assert.match(lastmod[p].published, /^\d{4}-\d{2}-\d{2}$/, p + ' has a published date');
    assert.ok(lastmod[p].published <= lastmod[p].date, p + ' was not updated before it was published');
  }
  assert.deepEqual(dates['/learn/phone-trade-in-inspection-record'], ['2026-12-22', '2026-12-22'], 'the page that showed the wrong date');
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
