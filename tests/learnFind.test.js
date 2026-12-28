// /learn and /blog are a list you can ask: search words, one topic, an order, all carried in the address
// (src/learn/find.js). The page as built stays the whole list, topic by topic, so nothing is hidden from a reader or a
// crawler that runs no script.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { GUIDES } from '../src/learn/guides.js';
import { TOPIC_ORDER, topicsOf, inOrder, find, isDefault, readQuery, writeQuery, wordsOf } from '../src/learn/find.js';
import { bodyWords, wordsIndex } from '../src/learn/words.js';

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

// the articles' own words, built the way the site build builds them (vite.config.js, "virtual:learn-words")
const CONTENT = join(root, 'src/learn/content');
const INDEX = wordsIndex(Object.fromEntries(readdirSync(CONTENT).filter(f => f.endsWith('.md')).map(f => [f, readFileSync(join(CONTENT, f), 'utf8')])));

test('full text: a word that is only in an article\'s text finds that article, after title and description matches', () => {
  // "effaceable" (Apple's word for the storage an erase wipes) is in no title, heading, description or topic
  const all = GUIDES.filter(g => g.section === 'blog');
  assert.ok(!all.some(g => (g.title + g.h1 + g.description + g.topic).toLowerCase().includes('effaceable')));
  assert.deepEqual(find(all, { q: 'effaceable' }, DATES), [], 'without the index only titles and descriptions are searched');
  assert.ok(find(all, { q: 'effaceable' }, DATES, INDEX).some(g => g.slug === 'factory-reset-vs-data-erasure'));
  const items = [g('D01', 'Defects', 'Scratches'), g('D02', 'Defects', 'Lint in the port')];
  const index = { d01: bodyWords('A port full of lint is common.'), d02: bodyWords('Clean it out.') };
  assert.deepEqual(find(items, { q: 'lint' }, {}, index).map(x => x.id), ['D02', 'D01'], 'the title match first, the text match after');
  assert.deepEqual(find(items, { q: 'lint zzzq' }, {}, index), [], 'every word must still match');
});

test('full text: the index is words only: no web address, no front matter, no markup, each word once', () => {
  const w = bodyWords('---\nid: X1\ntitle: "Secret draft title"\n---\n# Heading\nA dent, a DENT and a dent. See https://example.org/Hidden-Path?x=1 and <b>bold</b> *#06#.');
  assert.equal(w, ' *#06# and bold dent heading see ');
  assert.equal(bodyWords(''), ' ');
  assert.equal(bodyWords(null), ' ');
});

test('fresh article discovery: every guide the content sync has brought in is in the index, with nothing to list by hand', () => {
  assert.deepEqual(GUIDES.filter(x => !INDEX[x.slug] || INDEX[x.slug].length < 200).map(x => x.slug), [], 'every guide has its words');
  // a file dropped into the content folder is indexed by the same call, under its file name
  assert.deepEqual(Object.keys(wordsIndex({ 'src/learn/content/brand-new-guide.md': 'Fresh words here.' })), ['brand-new-guide']);
  assert.match(readFileSync(join(root, 'vite.config.js'), 'utf8'), /readdirSync\(dir\)\.filter\(f => f\.endsWith\('\.md'\)\)/, 'the build reads the folder, not a list');
});

test('orders are the same every time: by topic, newest first and A to Z give one fixed order each', () => {
  const shuffled = [...LEARN].reverse();
  for (const sort of ['topic', 'new', 'az']) {
    const a = find(LEARN, { sort }, DATES).map(x => x.slug), b = find(LEARN, { sort }, DATES).map(x => x.slug);
    assert.deepEqual(a, b, sort);
    assert.equal(new Set(a).size, LEARN.length, sort + ': every guide once');
    if (sort !== 'topic') assert.deepEqual(find(shuffled, { sort }, DATES).map(x => x.slug).sort(), [...a].sort());
  }
  const az = find(LEARN, { sort: 'az' }, DATES).map(x => x.title);
  assert.deepEqual(az, [...az].sort((x, y) => x.localeCompare(y, 'en', { sensitivity: 'base', numeric: true })));
  const days = find(LEARN, { sort: 'new' }, DATES).map(x => (DATES[x.path] || [''])[0]);
  assert.deepEqual(days, [...days].sort().reverse(), 'newest first');
});

test('clearing: an empty search, no topic and the default order are the plain page again', () => {
  assert.deepEqual(find(LEARN, { q: '', topic: '', sort: 'topic' }, DATES, INDEX).map(x => x.slug), find(LEARN, {}, DATES).map(x => x.slug));
  assert.equal(writeQuery({ q: '', topic: '', sort: 'topic' }), '');
});

test('every guide card has its own picture file', () => {
  assert.deepEqual(GUIDES.filter(x => !existsSync(join(root, 'public/assets/og/guides', x.slug + '.jpg'))).map(x => x.slug), []);
});

test('the built site: one address for /learn however it is filtered, no crawlable filter links, each article its own indexable page, the word index shipped', { skip: !existsSync(join(root, 'dist/learn.html')) && 'no build here' }, () => {
  const html = readFileSync(join(root, 'dist/learn.html'), 'utf8');
  // a filtered view is the same file with the same canonical: search engines see one /learn, never one page per filter
  assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map(m => m[1]), ['https://www.inphox.net/learn']);
  assert.ok(!/href="[^"]*\?(q|topic|sort)=/.test(html), 'no link to a filtered address anywhere in the page');
  assert.ok(!/[?&](q|topic|sort)=/.test(readFileSync(join(root, 'dist/sitemap.xml'), 'utf8')), 'none in the sitemap');
  for (const x of GUIDES.slice(0, 5).concat(GUIDES.slice(-5))) {
    const page = readFileSync(join(root, 'dist', x.path.slice(1) + '.html'), 'utf8');
    assert.ok(page.includes('<link rel="canonical" href="https://www.inphox.net' + x.path + '"'), x.path + ' names itself');
    assert.ok(!/<meta name="robots" content="[^"]*noindex/.test(page), x.path + ' is indexable');
  }
  const chunk = readdirSync(join(root, 'dist/assets')).find(f => /learn-words/.test(f));
  assert.ok(chunk, 'the word index is its own file, fetched only on a search');
  const words = readFileSync(join(root, 'dist/assets', chunk), 'utf8');
  for (const x of GUIDES) assert.ok(words.includes('"' + x.slug + '"'), x.slug + ' is in the shipped index');
  assert.ok(words.includes(' effaceable '));
  assert.ok(!readFileSync(join(root, 'dist/learn.html'), 'utf8').includes(chunk), 'and the page does not load it up front');
});

test('the built /learn lists every guide without a script, names them as a list, and has the finder', { skip: !existsSync(join(root, 'dist/learn.html')) && 'no build here' }, () => {
  const html = readFileSync(join(root, 'dist/learn.html'), 'utf8');
  for (const x of LEARN) assert.ok(html.includes('href="' + x.path + '"'), x.path);
  assert.ok(html.includes('"@type":"ItemList","numberOfItems":' + LEARN.length + ','), 'the list in the page data counts every guide');
  assert.match(html, /role="search"/);
  assert.match(html, /aria-pressed="true"[^>]*>All/);
});
