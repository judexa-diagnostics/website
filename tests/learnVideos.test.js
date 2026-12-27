// /learn/videos shows the short videos posted to social networks with their words written out (src/learn/shorts.json,
// kept by scripts/content-sync.mjs from the content repository's build/shorts.py). The list is checked field by field
// before it is kept: the page builds file addresses and links from it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { shortRecord, importShorts } from '../scripts/content-sync.mjs';
import { GUIDES } from '../src/learn/guides.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHORTS = JSON.parse(readFileSync(join(root, 'src/learn/shorts.json'), 'utf8'));
const good = () => ({ id: 'AG-SOC-900', title: 'Photograph the actual phone at intake.', paragraphs: ['A stock photo can get a listing removed.', 'Photograph the actual phone at intake.'],
  video: 'AG-SOC-900-0123456789ab.mp4', cards: ['AG-SOC-900-0123456789ab-1.jpg', 'AG-SOC-900-0123456789ab-2.jpg'], seconds: 12, source: 'https://www.example.org/policy?id=1', article: 'T08', link: '/autograding/itad' });
const all = () => true;

test('worst case: a record that names a file outside the social folder, or another post\'s file, is dropped whole', () => {
  for (const video of ['../../index.html', '/etc/passwd.mp4', 'AG-SOC-900/../x.mp4', 'OTHER-POST-0123456789ab.mp4', 'AG-SOC-900-0123456789ab.mp4?x=1'])
    assert.equal(shortRecord({ ...good(), video }, all), null, video);
  assert.equal(shortRecord({ ...good(), cards: ['../x-1.jpg'] }, all), null);
  assert.equal(shortRecord({ ...good(), cards: [] }, all), null);
  assert.equal(shortRecord({ ...good(), id: '../x' }, all), null);
});

test('worst case: markup in the words drops the record; a source or link that is not ours to trust is left out, never shown', () => {
  assert.equal(shortRecord({ ...good(), title: 'Hi <script>alert(1)</script>' }, all), null);
  assert.equal(shortRecord({ ...good(), paragraphs: ['ok', '<img src=x onerror=alert(1)>'] }, all), null);
  for (const source of ['javascript:alert(1)', 'http://example.org/', 'https://user:pw@example.org/', 'https://example.org/"onclick="x', 'not a url'])
    assert.equal(shortRecord({ ...good(), source }, all).source, undefined, source);
  for (const link of ['https://elsewhere.example/', '//elsewhere.example/', '/a//b', 'javascript:alert(1)', '/x?y=1'])
    assert.equal(shortRecord({ ...good(), link }, all).link, undefined, link);
  assert.equal(shortRecord({ ...good(), article: '../T08' }, all).article, undefined);
});

test('a video whose file is not on the site is not listed; a good record keeps its words and its first card as the picture', () => {
  assert.equal(shortRecord(good(), name => !name.endsWith('.mp4')), null);
  assert.equal(shortRecord(good(), name => !name.endsWith('-2.jpg')), null);
  assert.deepEqual(shortRecord(good(), all), { id: 'AG-SOC-900', title: 'Photograph the actual phone at intake.', paragraphs: good().paragraphs,
    video: 'AG-SOC-900-0123456789ab.mp4', poster: 'AG-SOC-900-0123456789ab-1.jpg', seconds: 12, source: 'https://www.example.org/policy?id=1', article: 'T08', link: '/autograding/itad' });
});

test('the import keeps the day a video first appeared, dates a new one today, and changes nothing when the content has no list', () => {
  const dir = mkdtempSync(join(tmpdir(), 'shorts-'));
  try {
    const content = join(dir, 'content'), site = join(dir, 'site');
    mkdirSync(join(content, 'build'), { recursive: true });
    mkdirSync(join(site, 'src/learn'), { recursive: true });
    mkdirSync(join(site, 'public/assets/social'), { recursive: true });
    const file = join(site, 'src/learn/shorts.json');
    writeFileSync(file, JSON.stringify([{ id: 'AG-SOC-900', video: 'AG-SOC-900-0123456789ab.mp4', date: '2026-12-01' }]));
    assert.equal(importShorts(content, site, '2026-12-27'), null, 'no build/shorts.py: nothing read');
    assert.equal(JSON.parse(readFileSync(file, 'utf8'))[0].date, '2026-12-01', 'and the list is untouched');

    writeFileSync(join(content, 'build/shorts.py'), '');
    const second = { ...good(), id: 'AG-SOC-901', video: 'AG-SOC-901-0123456789ab.mp4', cards: ['AG-SOC-901-0123456789ab-1.jpg'] };
    for (const n of [good().video, ...good().cards, second.video, ...second.cards]) writeFileSync(join(site, 'public/assets/social', n), 'x');
    const run = () => ({ status: 0, stdout: JSON.stringify([good(), second, good(), { ...good(), id: 'AG-SOC-902', video: 'AG-SOC-902-0123456789ab.mp4' }]) });
    assert.equal(importShorts(content, site, '2026-12-27', run), 2, 'a repeated id and a video with no file are left out');
    const out = JSON.parse(readFileSync(file, 'utf8'));
    assert.deepEqual(out.map(x => [x.id, x.date]), [['AG-SOC-900', '2026-12-01'], ['AG-SOC-901', '2026-12-27']]);

    assert.throws(() => importShorts(content, site, '2026-12-27', () => ({ status: 1, stdout: '', stderr: 'boom' })), /video list was not changed/);
    assert.throws(() => importShorts(content, site, '2026-12-27', () => ({ status: 0, stdout: 'not json' })), /video list was not changed/);
    assert.equal(JSON.parse(readFileSync(file, 'utf8')).length, 2, 'a failed run leaves the last good list');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the list in the repository: every video and picture is a file here, every record passes the check, every article exists', () => {
  assert.ok(SHORTS.length > 0);
  for (const s of SHORTS) {
    assert.ok(existsSync(join(root, 'public/assets/social', s.video)), s.video);
    assert.ok(existsSync(join(root, 'public/assets/social', s.poster)), s.poster);
    assert.ok(shortRecord({ ...s, cards: [s.poster] }, all), s.id);
    assert.match(s.date, /^\d{4}-\d{2}-\d{2}$/);
    if (s.article) assert.ok(GUIDES.some(g => g.id === s.article), s.id + ' points to article ' + s.article);
  }
  assert.equal(new Set(SHORTS.map(s => s.id)).size, SHORTS.length);
});

test('the built page: every video\'s words are in the HTML, each is named as a video with its file, date and transcript', { skip: !existsSync(join(root, 'dist/learn/videos.html')) && 'no build here' }, () => {
  const html = readFileSync(join(root, 'dist/learn/videos.html'), 'utf8');
  const esc = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
  for (const s of SHORTS) {
    assert.ok(html.includes('href="/assets/social/' + s.video + '"'), s.id + ': a plain link to the file, so it opens with scripts off');
    assert.ok(html.includes(esc(s.paragraphs[0])), s.id + ': its words are on the page');
  }
  assert.ok(!/<video/.test(html), 'no video is loaded until someone plays one');
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const list = data['@graph'].find(x => x.mainEntity && x.mainEntity['@type'] === 'ItemList').mainEntity;
  assert.equal(list.numberOfItems, SHORTS.length);
  for (const it of list.itemListElement) {
    const v = it.item;
    assert.equal(v['@type'], 'VideoObject');
    for (const k of ['name', 'description', 'thumbnailUrl', 'contentUrl', 'uploadDate', 'transcript']) assert.ok(v[k], k);
    assert.match(v.contentUrl, /^https:\/\/www\.inphox\.net\/assets\/social\/[A-Za-z0-9-]+\.mp4$/);
  }
  assert.ok(readFileSync(join(root, 'dist/sitemap.xml'), 'utf8').includes('/learn/videos'), 'the page is in the sitemap');
  assert.ok(readFileSync(join(root, 'dist/llms.txt'), 'utf8').includes('/learn/videos'), 'and in llms.txt');
});
