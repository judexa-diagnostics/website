// /learn and /blog are a list you can ask: search words, one topic, an order, all carried in the address
// (src/learn/find.js). The page as built stays the whole list, topic by topic, so nothing is hidden from a reader or a
// crawler that runs no script.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { GUIDES } from '../src/learn/guides.js';
import { TOPIC_ORDER, topicsOf, inOrder, find, isDefault, readQuery, writeQuery, wordsOf } from '../src/learn/find.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEARN = GUIDES.filter(g => g.section === 'learn');
const DATES = JSON.parse(readFileSync(join(root, 'src/learn/dates.json'), 'utf8'));
const g = (id, topic, title, description = '') => ({ id, topic, title, h1: title, description, path: '/learn/' + id.toLowerCase(), slug: id.toLowerCase() });

test('worst case: a search nobody can answer shows nothing, and never the whole list as if it matched', () => {
  assert.deepEqual(find(LEARN, { q: 'zzzqqq not a phone word' }, DATES), []);
  assert.deepEqual(find(LEARN, { q: 'imei zzzqqq' }, DATES), [], 'every word must match, not any word');
});

test('worst case: a link with a made-up topic or order opens the plain page, and its text never becomes a filter', () => {
  const s = readQuery('?topic=%3Cscript%3E&sort=drop+table&q=' + 'x'.repeat(500), LEARN);
  assert.equal(s.topic, '');
  assert.equal(s.sort, 'topic');
  assert.equal(s.q.length, 80);
  assert.equal(find(LEARN, { topic: '', sort: 'nonsense' }, DATES).length, LEARN.length);
});

test('the default is every guide, topic by topic in reading order, numbered guides in number order', () => {
  const list = find(LEARN, {}, DATES);
  assert.equal(list.length, LEARN.length);
  assert.deepEqual([...new Set(list.map(x => x.topic))], TOPIC_ORDER.filter(t => LEARN.some(x => x.topic === t)));
  const models = list.filter(x => x.topic === 'Grading by model').map(x => x.id);
  assert.deepEqual(models, [...models].sort(), 'M00, M01, ... M24');
  assert.equal(models[0], 'M00');
  assert.ok(isDefault({ q: ' ', topic: '', sort: 'topic' }));
  assert.ok(!isDefault({ q: 'imei' }));
});

test('every topic the content repository uses has a place in the reading order', () => {
  assert.deepEqual([...new Set(GUIDES.map(x => x.topic))].filter(t => !TOPIC_ORDER.includes(t)), []);
});

test('a topic not in the order yet still shows, after the known ones', () => {
  const items = [g('Z01', 'Brand new topic', 'New'), g('G01', 'Grading', 'Scale')];
  assert.deepEqual(topicsOf(items), [{ topic: 'Grading', count: 1 }, { topic: 'Brand new topic', count: 1 }]);
  assert.deepEqual(inOrder(items).map(x => x.id), ['G01', 'Z01']);
});

test('search: every word must be in the guide; a title match comes before a description match', () => {
  const items = [
    g('D01', 'Defects', 'Scratches on the frame', 'What a cracked screen next to it means'),
    g('D02', 'Defects', 'Cracked screen: how to grade it', 'Hairline cracks and chips'),
    g('T01', 'Locks and IMEI', 'IMEI explained', 'Fifteen digits')
  ];
  assert.deepEqual(find(items, { q: 'Cracked  SCREEN' }).map(x => x.id), ['D02', 'D01']);
  assert.deepEqual(find(items, { q: 'crack' }).map(x => x.id), ['D02', 'D01'], 'the start of a word is enough');
  assert.deepEqual(find(items, { q: 'racked' }), [], 'the middle of a word is not');
  assert.deepEqual(find(items, { q: 'imei' }).map(x => x.id), ['T01']);
  assert.deepEqual(find(items, { q: 'imei', topic: 'Defects' }), [], 'the topic still narrows a search');
  assert.deepEqual(wordsOf('  *#06#  é '), ['*#06#', 'e']);
});

test('on the real guides: "imei" finds the IMEI guide first, "iphone 15" finds its model guide, a topic shows only itself', () => {
  assert.equal(find(LEARN, { q: 'imei' }, DATES)[0].slug, 'imei-explained');
  assert.equal(find(LEARN, { q: 'iphone 15' }, DATES)[0].slug, 'grade-iphone-15');
  const defects = find(LEARN, { topic: 'Defects' }, DATES);
  assert.ok(defects.length > 0 && defects.every(x => x.topic === 'Defects'));
  assert.equal(topicsOf(LEARN).reduce((n, t) => n + t.count, 0), LEARN.length);
});

test('worst case: typed text with no word in it ("!!!", another script) matches nothing, never everything', () => {
  for (const q of ['!!!', '日本', ' — ']) {
    assert.deepEqual(find(LEARN, { q }, DATES), [], q);
    assert.ok(!isDefault({ q }), q);
  }
});

test('a short word matches the start of a word only: "se" puts the iPhone SE guide first and never matches "resale" alone', () => {
  const hits = find(LEARN, { q: 'se' }, DATES);
  assert.equal(hits[0].slug, 'grade-iphone-se', 'the whole word in the title comes first');
  for (const x of hits) assert.match((x.title + ' ' + x.h1 + ' ' + x.description + ' ' + x.topic).toLowerCase(), /(^|[^a-z0-9])se/, x.slug);
  assert.ok(hits.length < LEARN.length / 2);
});

test('orders: newest first by the day a guide was published, A to Z by title', () => {
  const items = [g('G01', 'Grading', 'banana'), g('G02', 'Grading', 'Apple'), g('G03', 'Grading', 'cherry')];
  const dates = { '/learn/g01': ['2026-12-01', '2026-12-30'], '/learn/g02': ['2026-12-20', '2026-12-20'] };
  assert.deepEqual(find(items, { sort: 'new' }, dates).map(x => x.id), ['G02', 'G01', 'G03'], 'no date on record goes last');
  assert.deepEqual(find(items, { sort: 'az' }, dates).map(x => x.id), ['G02', 'G01', 'G03']);
});

test('the address carries the state, and the plain page keeps the plain address', () => {
  assert.equal(writeQuery({ q: '', topic: '', sort: 'topic' }), '');
  const q = writeQuery({ q: ' cracked screen ', topic: 'Defects', sort: 'new' });
  assert.equal(q, '?q=cracked+screen&topic=Defects&sort=new');
  assert.deepEqual(readQuery(q, LEARN), { q: 'cracked screen', topic: 'Defects', sort: 'new' });
});

test('every guide card has its own picture file', () => {
  assert.deepEqual(GUIDES.filter(x => !existsSync(join(root, 'public/assets/og/guides', x.slug + '.jpg'))).map(x => x.slug), []);
});

test('the built /learn lists every guide without a script, names them as a list, and has the finder', { skip: !existsSync(join(root, 'dist/learn.html')) && 'no build here' }, () => {
  const html = readFileSync(join(root, 'dist/learn.html'), 'utf8');
  for (const x of LEARN) assert.ok(html.includes('href="' + x.path + '"'), x.path);
  assert.ok(html.includes('"@type":"ItemList","numberOfItems":' + LEARN.length + ','), 'the list in the page data counts every guide');
  assert.match(html, /role="search"/);
  assert.match(html, /aria-pressed="true"[^>]*>All/);
});
