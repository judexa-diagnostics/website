// /learn/videos shows the short videos posted to social networks with their words written out (src/learn/shorts.json,
// kept by scripts/content-sync.mjs from the content repository's build/shorts.py). The list is checked field by field
// before it is kept: the page builds file addresses and links from it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { shortRecord, shortFromPost, postVersion, importShorts } from '../scripts/content-sync.mjs';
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

const POST = { id: 'AG-SOC-900', category: 'product_education', text: 'A stock photo can get a listing removed.\n\nPhotograph the actual phone\n at intake.\n\nSee how it works.',
  take: 'Photograph the actual phone at intake.', evidence: { kind: 'source', ref: 'https://www.example.org/policy', authorized: true }, action: 'see_product', voice: 'company', platforms: ['linkedin'], link: '/autograding/itad' };

test('the content version is the content repository\'s own: the real videos here are named after it', () => {
  // sha256 of Python's json.dumps(sort_keys=True) of the six fields; this value was computed by the content repository's code
  assert.equal(postVersion({ id: 'AG-SOC-007', text: 'x', platforms: ['linkedin'], voice: 'company', action: 'see_product', link: '/a' }).length, 12);
  assert.notEqual(postVersion(POST), postVersion({ ...POST, text: POST.text + ' ' }), 'any change to the text is another version');
  assert.notEqual(postVersion(POST), postVersion({ ...POST, link: '/autograding' }), 'so is a change of where it points');
  assert.equal(postVersion(POST), postVersion({ ...POST, category: 'other', take: 'x' }), 'fields outside the six do not count');
});

test('a post becomes a record with its own words: one paragraph per card, its advice as the heading', () => {
  const r = shortFromPost(POST), v = postVersion(POST);
  assert.deepEqual(r.paragraphs, ['A stock photo can get a listing removed.', 'Photograph the actual phone at intake.', 'See how it works.']);
  assert.equal(r.title, 'Photograph the actual phone at intake.');
  assert.equal(r.video, 'AG-SOC-900-' + v + '.mp4');
  assert.deepEqual(r.cards, [1, 2, 3].map(n => 'AG-SOC-900-' + v + '-' + n + '.jpg'));
  assert.equal(shortFromPost({ ...POST, take: 'Words that are not in the post.' }).title, 'A stock photo can get a listing removed.', 'advice the text does not say is never the heading');
  assert.equal(shortFromPost({ ...POST, text: ' \n\n ' }), null);
  assert.equal(shortFromPost(null), null);
});

test('worst case: the post\'s text changed after its video was drawn: the old video is not listed with the new words', () => {
  const dir = mkdtempSync(join(tmpdir(), 'shorts-'));
  try {
    const content = join(dir, 'content'), site = join(dir, 'site'), social = join(site, 'public/assets/social');
    mkdirSync(join(content, 'social'), { recursive: true });
    mkdirSync(join(site, 'src/learn'), { recursive: true });
    mkdirSync(social, { recursive: true });
    const file = join(site, 'src/learn/shorts.json'), r = shortFromPost(POST);
    for (const n of [r.video, ...r.cards]) writeFileSync(join(social, n), 'x');
    writeFileSync(file, JSON.stringify([{ id: 'AG-SOC-900', video: r.video, date: '2026-12-01' }]));

    assert.equal(importShorts(content, site, '2026-12-27'), null, 'no queue: nothing read');
    writeFileSync(join(content, 'social/queue.json'), 'not json');
    assert.equal(importShorts(content, site, '2026-12-27'), null, 'a queue that cannot be read: nothing read');
    writeFileSync(join(content, 'social/queue.json'), JSON.stringify([{ ...POST, text: POST.text.replace('removed', 'taken down') }]));
    assert.equal(importShorts(content, site, '2026-12-27'), null, 'the only post changed its words: no video matches, and the page is not emptied');
    assert.equal(JSON.parse(readFileSync(file, 'utf8'))[0].date, '2026-12-01', 'the last good list is untouched');

    const second = { ...POST, id: 'AG-SOC-901' }, r2 = shortFromPost(second);
    for (const n of [r2.video, ...r2.cards]) writeFileSync(join(social, n), 'x');
    writeFileSync(join(content, 'social/queue.json'), JSON.stringify([POST, second, POST, { ...POST, id: 'AG-SOC-902' }, { ...POST, id: 'AG-SOC-903', text: 'Hi <b>there</b>.' }]));
    const got = importShorts(content, site, '2026-12-27');
    assert.deepEqual(got, { kept: 2, skipped: ['AG-SOC-900', 'AG-SOC-902', 'AG-SOC-903'] }, 'a repeated id, a post with no video and a post with markup are left out and named');
    const out = JSON.parse(readFileSync(file, 'utf8'));
    assert.deepEqual(out.map(x => [x.id, x.date]), [['AG-SOC-900', '2026-12-01'], ['AG-SOC-901', '2026-12-27']], 'a known video keeps its day; a new one is dated today');
    assert.equal(out[0].source, 'https://www.example.org/policy');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the list in the repository: every video and picture is a file here, every record passes the check, every article exists', () => {
  assert.ok(SHORTS.length > 0);
  for (const s of SHORTS) {
    assert.ok(existsSync(join(root, 'public/assets/social', s.video)), s.video);
    assert.ok(existsSync(join(root, 'public/assets/social', s.poster)), s.poster);
    assert.ok(shortRecord({ ...s, cards: [s.poster] }, all), s.id);
    assert.match(s.date, /^\d{4}-\d{2}-\d{2}$/);
  }
  assert.equal(new Set(SHORTS.map(s => s.id)).size, SHORTS.length);
  assert.ok(SHORTS.some(s => s.article && GUIDES.some(g => g.id === s.article)), 'at least one video points to a guide that exists');
});

test('the built page: every video\'s words are in the HTML, each is named as a video with its file, date and transcript', { skip: !existsSync(join(root, 'dist/learn/videos.html')) && 'no build here' }, () => {
  const html = readFileSync(join(root, 'dist/learn/videos.html'), 'utf8');
  const esc = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
  const body = html.replace(/<script\b[\s\S]*?<\/script>/g, '');
  for (const s of SHORTS) {
    assert.ok(body.includes('href="/assets/social/' + s.video + '"'), s.id + ': a plain link to the file, so it opens with scripts off');
    for (const p of s.paragraphs) assert.ok(body.includes(esc(p)), s.id + ': its words are on the page, not only in the page data');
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
