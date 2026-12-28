// /learn/videos shows the short videos posted to social networks with their words written out (src/learn/shorts.json,
// kept by scripts/content-sync.mjs from the content repository's post queue and schedule, read as data). The list is checked field by field
// before it is kept: the page builds file addresses and links from it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { shortRecord, shortFromPost, postVersion, releasedOn, withdrawn, importShorts } from '../scripts/content-sync.mjs';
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
  // sha256 of Python's json.dumps(sort_keys=True, ensure_ascii=False) of the six fields. The value below was computed
  // that way, in Python, for this made-up post: accents, curly quotes, a dash, a no-break space, a line break, no article.
  assert.equal(postVersion({ id: 'AG-SOC-900', text: 'Caf\u00e9 \u201cquotes\u201d \u2014 5\u00a0\u00b5m.\n\nSecond.', platforms: ['linkedin', 'instagram'], voice: 'company', action: 'see_product', link: '/a' }), 'f07bfe0dab92');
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

// one entry of the content repository's schedule for a post, as its pipeline writes it; `over` changes fields
const entry = (q, over = {}) => ({ key: 'k', source: 'queue:' + q.id, platform: 'instagram', post_id: 'p1', schedule_at: '2026-12-20T09:00:00-08:00', published_at: '2026-12-20T09:03:10-08:00', status: 'published', version: postVersion(q), reviewed: 164,
  permalink: 'https://www.instagram.com/reel/Cabc123/', media_sha256: HASH_X, ...over });
// the test videos hold the one letter x; this is its hash, as the readback would report for the published file
const HASH_X = createHash('sha256').update('x').digest('hex'), hashX = () => HASH_X;
const NOW = '2026-12-27T20:00:00Z';

test('worst case: default deny. Having the video file is not being released: queued for later, only scheduled, held, failed, unapproved or another version is never public', () => {
  const today = NOW;
  assert.equal(releasedOn(POST, [], today, hashX), null, 'no schedule entry at all');
  assert.equal(releasedOn(POST, [entry(POST, { status: 'scheduled' })], today, hashX), null, 'scheduled is not published, even after its date');
  assert.equal(releasedOn(POST, [entry(POST, { status: 'scheduled', schedule_at: '2027-01-05T09:00:00-08:00', published_at: undefined })], today, hashX), null, 'the January queue');
  assert.equal(releasedOn(POST, [entry(POST, { published_at: undefined })], today, hashX), null, 'marked published with no moment of publication: the planned time is not taken for it');
  assert.equal(releasedOn(POST, [entry(POST, { published_at: '2026-12-27T13:00:00-08:00' })], today, hashX), null, 'an hour from now, though the same day in UTC');
  assert.equal(releasedOn(POST, [entry(POST, { published_at: '2026-02-31T09:00:00Z' })], today, hashX), null, 'a day that does not exist');
  assert.equal(releasedOn(POST, [entry(POST, { published_at: 20261220 })], today, hashX), null, 'a number is not a moment');
  for (const status of ['held', 'failed', 'draft', 'PUBLISHED', undefined]) assert.equal(releasedOn(POST, [entry(POST, { status })], today, hashX), null, String(status));
  assert.equal(releasedOn(POST, [entry(POST, { published_at: '2027-01-05T09:00:00-08:00' })], today, hashX), null, 'marked published but dated in the future');
  assert.equal(releasedOn(POST, [entry(POST, { version: '0123456789ab' })], today, hashX), null, 'approval and publication of another version of the text');
  assert.equal(releasedOn(POST, [entry(POST, { reviewed: null })], today, hashX), null, 'no approval on record');
  assert.equal(releasedOn(POST, [entry(POST, { platform: 'linkedin' })], today, hashX), null, 'published as text on a network that does not carry the video');
  assert.equal(releasedOn(POST, [entry({ ...POST, id: 'AG-SOC-999' })], today, hashX), null, 'another post\'s publication');
  assert.equal(releasedOn(POST, [entry(POST, { published_at: 'soon' })], today, hashX), null, 'no date that can be read');
  assert.equal(releasedOn(POST, 'not a list', today, hashX), null);
  // the readback's proof: the post's own address on that network, and the hash of the file that went out
  assert.equal(releasedOn(POST, [entry(POST, { permalink: undefined })], today, hashX), null, 'published with no public address of the post');
  for (const permalink of ['http://www.instagram.com/reel/x/', 'https://www.instagram.com/', 'https://instagram.com.evil.example/reel/x/', 'https://www.tiktok.com/@a/video/1', 'javascript:alert(1)', 'https://user:pw@www.instagram.com/reel/x/'])
    assert.equal(releasedOn(POST, [entry(POST, { permalink })], today, hashX), null, 'not this network\'s address of a post: ' + permalink);
  assert.equal(releasedOn(POST, [entry(POST, { media_sha256: undefined })], today, hashX), null, 'no hash of what was published');
  assert.equal(releasedOn(POST, [entry(POST, { media_sha256: '0'.repeat(64) })], today, hashX), null, 'another file was published than the one here');
  assert.equal(releasedOn(POST, [entry(POST)], today, () => null), null, 'the file here cannot be hashed: nothing is released');
  assert.equal(releasedOn(POST, [entry(POST)], today), null, 'no way to hash at all');
});

test('a released post: published, approved, this exact version, on a video network, dated today or earlier. Its date is the day it went public', () => {
  assert.equal(releasedOn(POST, [entry(POST)], NOW, hashX), '2026-12-20');
  assert.equal(releasedOn(POST, [entry(POST, { platform: 'tiktok', permalink: 'https://www.tiktok.com/@inphox/video/123', published_at: '2026-12-22T09:00:00-08:00' }), entry(POST, { platform: 'youtube', permalink: 'https://youtu.be/abc123', published_at: '2026-12-21T17:02:11Z' })], NOW, hashX), '2026-12-21', 'the earliest public day; published_at is used when recorded');
});

test('the import: only released posts are added; what was public stays with its date; trouble changes nothing', () => {
  const dir = mkdtempSync(join(tmpdir(), 'shorts-'));
  try {
    const content = join(dir, 'content'), site = join(dir, 'site'), social = join(site, 'public/assets/social');
    for (const d of [join(content, 'social'), join(content, 'manifest'), join(site, 'src/learn'), social]) mkdirSync(d, { recursive: true });
    const file = join(site, 'src/learn/shorts.json'), meta = join(site, 'src/learn/shortsMeta.json');
    const put = (posts, scheduled) => { writeFileSync(join(content, 'social/queue.json'), JSON.stringify(posts)); writeFileSync(join(content, 'manifest/social-schedule.json'), JSON.stringify({ scheduled })); };
    const draw = q => { const r = shortFromPost(q); for (const n of [r.video, ...r.cards]) writeFileSync(join(social, n), 'x'); return r; };
    const list = () => JSON.parse(readFileSync(file, 'utf8'));
    const A = POST, B = { ...POST, id: 'AG-SOC-901' }, C = { ...POST, id: 'AG-SOC-902' }, D = { ...POST, id: 'AG-SOC-903' }, E = { ...POST, id: 'AG-SOC-904' };
    for (const q of [A, B, C, D]) draw(q);                        // E has no files
    writeFileSync(file, '[]\n');

    assert.equal(importShorts(content, site, NOW), null, 'no queue and no schedule: nothing read');
    writeFileSync(join(content, 'social/queue.json'), JSON.stringify([A]));
    assert.equal(importShorts(content, site, NOW), null, 'a queue but no schedule to say what is public: nothing is assumed');
    assert.deepEqual(list(), []);

    // A released; B only scheduled (already past its date); C queued for January; D published but its text was edited since; E released but its files are not here
    const Dedited = { ...D, text: D.text.replace('removed', 'taken down') };
    put([A, B, C, Dedited, E], [entry(A), entry(B, { status: 'scheduled' }), entry(C, { status: 'scheduled', schedule_at: '2027-01-05T09:00:00-08:00', published_at: undefined }), entry(D), entry(E)]);
    assert.deepEqual(importShorts(content, site, NOW), { kept: 1, added: 1, waiting: ['AG-SOC-901', 'AG-SOC-902', 'AG-SOC-903', 'AG-SOC-904'], removed: [] });
    assert.deepEqual(list().map(x => [x.id, x.date]), [['AG-SOC-900', '2026-12-20']]);
    assert.deepEqual(JSON.parse(readFileSync(meta, 'utf8')), { count: 1 });

    // later: A's text is edited in the queue (its old video is still what was published), B goes public
    put([{ ...A, text: A.text + '\n\nMore.' }, B], [entry(A), entry(B, { published_at: '2026-12-28T09:00:00-08:00' })]);
    assert.deepEqual(importShorts(content, site, '2026-12-29T20:00:00Z'), { kept: 2, added: 1, waiting: [], removed: [] });
    assert.deepEqual(list().map(x => [x.id, x.date]), [['AG-SOC-900', '2026-12-20'], ['AG-SOC-901', '2026-12-28']], 'A stays with its words and its day; B is added with its own');
    assert.equal(list()[0].paragraphs.length, 3, 'the public words are the published version, not the edit');

    // a bad day: an unreadable queue changes nothing
    writeFileSync(join(content, 'social/queue.json'), 'not json');
    assert.equal(importShorts(content, site, '2026-12-30T20:00:00Z'), null);
    assert.equal(list().length, 2);
    // and a second run with nothing new adds nothing twice
    put([B], [entry(B, { published_at: '2026-12-28T09:00:00-08:00' }), entry(B, { platform: 'tiktok', permalink: 'https://www.tiktok.com/@inphox/video/9', published_at: '2026-12-28T09:00:00-08:00' })]);
    assert.deepEqual(importShorts(content, site, '2026-12-30T20:00:00Z'), { kept: 2, added: 0, waiting: [], removed: [] });

    // the list file is there and cannot be read: an error, and the file is left exactly as it was (never an empty list)
    const good2 = readFileSync(file, 'utf8');
    writeFileSync(file, good2.slice(0, 40));
    assert.throws(() => importShorts(content, site, '2026-12-30T20:00:00Z'));
    assert.equal(readFileSync(file, 'utf8'), good2.slice(0, 40), 'not overwritten');
    writeFileSync(file, good2);

    // an entry altered by hand is not kept on trust: markup in its words, a day that has not come, a file of another post
    const [a0, b0] = list();
    writeFileSync(file, JSON.stringify([{ ...a0, title: 'Hi <script>alert(1)</script>' }, { ...b0, date: '2027-06-01' }]));
    assert.deepEqual(importShorts(content, site, '2026-12-30T20:00:00Z'), { kept: 1, added: 1, waiting: [], removed: ['AG-SOC-900', 'AG-SOC-901'] }, 'both dropped; B, still released, is added again from the schedule');
    assert.deepEqual(list().map(x => [x.id, x.date]), [['AG-SOC-901', '2026-12-28']]);

    // a takedown: the schedule cancels B on every network. It leaves the list, and the page with it
    put([B], [entry(B, { status: 'cancelled' }), entry(B, { platform: 'tiktok', status: 'cancelled' })]);
    assert.deepEqual(importShorts(content, site, '2026-12-31T20:00:00Z'), { kept: 0, added: 0, waiting: ['AG-SOC-901'], removed: ['AG-SOC-901'] });
    assert.deepEqual(list(), []);
    assert.deepEqual(JSON.parse(readFileSync(meta, 'utf8')), { count: 0 });
    assert.ok(!existsSync(file + '.tmp'), 'no half-written file is left');
    // cancelled on one network and still published on another is not a takedown
    assert.equal(withdrawn('X', [{ source: 'queue:X', platform: 'tiktok', status: 'cancelled' }, { source: 'queue:X', platform: 'youtube', status: 'published' }]), false);
    assert.equal(withdrawn('X', [{ source: 'queue:X', platform: 'linkedin', status: 'cancelled' }]), false, 'a text-only network says nothing about the video');
    assert.equal(withdrawn('X', [{ source: 'queue:X', platform: 'tiktok', status: 'scheduled' }]), false, 'a new plan for an edited post is not a takedown');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('with no released video the page does not exist: no route, no sitemap entry, no link from Learn', async () => {
  const count = JSON.parse(readFileSync(join(root, 'src/learn/shortsMeta.json'), 'utf8')).count;
  assert.equal(count, SHORTS.length, 'the count is the list');
  const { ROUTES } = await import('../src/routes.js');
  assert.equal(ROUTES.some(r => r.page === 'learn/videos'), count > 0);
  if (existsSync(join(root, 'dist/sitemap.xml')) && count === 0) {
    for (const f of ['dist/sitemap.xml', 'dist/llms.txt', 'dist/learn.html']) assert.ok(!readFileSync(join(root, f), 'utf8').includes('/learn/videos'), f);
    assert.ok(!existsSync(join(root, 'dist/learn/videos.html')));
  }
});

test('the list in the repository: every video and picture is a file here, every record passes the check, every article exists', () => {
  for (const s of SHORTS) {
    assert.ok(existsSync(join(root, 'public/assets/social', s.video)), s.video);
    assert.ok(existsSync(join(root, 'public/assets/social', s.poster)), s.poster);
    assert.ok(shortRecord({ ...s, cards: [s.poster] }, all), s.id);
    assert.match(s.date, /^\d{4}-\d{2}-\d{2}$/);
  }
  assert.equal(new Set(SHORTS.map(s => s.id)).size, SHORTS.length);
  assert.ok(GUIDES.length > 0);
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
