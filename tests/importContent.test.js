// The importer (scripts/import-content.mjs) and the sync that runs it (scripts/content-sync.mjs), against small pages in
// tests/fixtures/content: what a page becomes here, which call to action it gets, that a failed run leaves the last good
// import untouched, that nothing is listed twice, and that a sync with no source stops without changing anything.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { CTAS } from '../src/learn/cta.js';
import { GUIDES } from '../src/learn/guides.js';
import { ROUTES, SITE, canonicalFor, routeFor } from '../src/routes.js';
import { chooseSource, cloneEnv, copyCards } from '../scripts/content-sync.mjs';

const fixtures = path.resolve('tests/fixtures/content');
const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(IMPORT_|CONTENT_)/.test(k)));
const PICK = [['pages/grading/F01-sample-grading.md', '/learn/sample-grading', 'ag', 'Grading'], ['pages/testing/F02-sample-locks.md', '/learn/sample-locks', 'diag', 'Locks and IMEI']];

function setup(pick = PICK, source = fixtures) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'import-'));
  fs.writeFileSync(path.join(root, 'pick.json'), JSON.stringify(pick));
  const run = (script = 'scripts/import-content.mjs', env = {}) => spawnSync(process.execPath, [script, source],
    { encoding: 'utf8', env: { ...clean, IMPORT_ROOT: root, IMPORT_PICK: path.join(root, 'pick.json'), ...env } });
  const tree = () => Object.fromEntries(fs.existsSync(path.join(root, 'src')) ? fs.readdirSync(path.join(root, 'src/learn'), { recursive: true })
    .filter(f => fs.statSync(path.join(root, 'src/learn', f)).isFile()).map(f => [f, fs.readFileSync(path.join(root, 'src/learn', f), 'utf8')]) : []);
  return { root, run, tree, pick: p => fs.writeFileSync(path.join(root, 'pick.json'), JSON.stringify(p)) };
}

test('a page is imported with its address, its call to action and only the links this site has', async () => {
  const { root, run, tree } = setup();
  const r = run();
  assert.equal(r.status, 0, r.stderr);
  const files = tree();
  assert.deepEqual(Object.keys(files).sort(), ['content/glossary.json', 'content/sample-grading.md', 'content/sample-locks.md', 'guides.js']);
  const page = files['content/sample-grading.md'];
  assert.ok(!page.includes('# A sample grading page'), 'the H1 is left to the page');
  assert.ok(!page.includes('Social posts') && !page.includes('never reaches the site') && !page.includes('Old call to action'));
  assert.ok(page.includes('[the lock page](/learn/sample-locks)') && page.includes('[pricing](/pricing)'), 'links to pages this site has keep working at their new address');
  assert.ok(page.includes('a page that is not live') && !page.includes('/guides/not-live'), 'a link to a page that is not live keeps its words, without the link');
  assert.ok(page.indexOf(CTAS.ag) > 0 && page.indexOf(CTAS.ag) < page.indexOf('## FAQ'), 'the grading call to action, before the FAQ');
  assert.ok(files['content/sample-locks.md'].includes(CTAS.diag) && !files['content/sample-locks.md'].includes('Autograding'), 'a lock page gets the Diagnostics one, never a grading offer');
  const { GUIDES: got } = await import(path.join(root, 'src/learn/guides.js'));
  assert.deepEqual(got.map(g => [g.path, g.section, g.slug, g.cta, g.id]), [['/learn/sample-grading', 'learn', 'sample-grading', 'ag', 'F01'], ['/learn/sample-locks', 'learn', 'sample-locks', 'diag', 'F02']]);
  assert.equal(got[0].description, "A fixture page about grading, used only by the importer's tests.");
  assert.deepEqual(JSON.parse(files['content/glossary.json']).map(t => t.id), ['imei']);
});

test('a second run changes nothing; a changed page changes only its own file; a page taken off the list is removed', () => {
  const src = fs.mkdtempSync(path.join(os.tmpdir(), 'content-'));
  fs.cpSync(fixtures, src, { recursive: true });
  const { root, run, tree, pick } = setup(PICK, src);
  run();
  const first = tree(), stamp = fs.statSync(path.join(root, 'src/learn/content/sample-locks.md')).mtimeMs;
  assert.equal(run().status, 0);
  assert.deepEqual(tree(), first, 'the same content imports to the same bytes');
  const f = path.join(src, 'pages/grading/F01-sample-grading.md');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('Grades describe cosmetic condition.', 'Grades describe how a phone looks.'));
  assert.equal(run().status, 0);
  const second = tree();
  assert.ok(second['content/sample-grading.md'].includes('how a phone looks') && second['content/sample-locks.md'] === first['content/sample-locks.md']);
  assert.equal(fs.statSync(path.join(root, 'src/learn/content/sample-locks.md')).mtimeMs, stamp, 'an unchanged page is not rewritten');
  pick([PICK[1]]);
  assert.equal(run().status, 0);
  assert.deepEqual(Object.keys(tree()).sort(), ['content/glossary.json', 'content/sample-locks.md', 'guides.js'], 'no page stays on the site after it leaves the list');
});

test('a run that fails leaves the last good import exactly as it was', () => {
  const { run, tree, pick } = setup();
  run();
  const good = tree();
  for (const [bad, says] of [
    [[PICK[0], ['pages/testing/F02-sample-locks.md', '/learn/sample-locks', 'ag', 'Locks and IMEI']], /does not fit the topic/],   // a grading offer on a lock page
    [[PICK[0], ['pages/testing/F02-sample-locks.md', '/learn/sample-grading', 'diag', 'Locks and IMEI']], /listed twice: \/learn\/sample-grading/],
    [[PICK[0], PICK[0]], /listed twice/],
    [[PICK[0], ['pages/testing/F02-sample-locks.md', '/blog/sample-grading', 'diag', 'Locks and IMEI']], /two pages would be saved under the name sample-grading/],
    [[PICK[0], ['pages/testing/missing.md', '/learn/missing', 'diag', 'Locks and IMEI']], /ENOENT|no such file/]]) {
    pick(bad);
    const r = run();
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, says);
    assert.deepEqual(tree(), good, 'nothing was written by the failed run');
  }
});

test('a sync with no source stops with exit 2 and changes nothing; with a checkout it imports', () => {
  const { run, tree } = setup();
  let r = run('scripts/content-sync.mjs');
  assert.equal(r.status, 2);
  assert.match(r.stderr, /no content source/);
  assert.deepEqual(tree(), {}, 'nothing was written');
  r = run('scripts/content-sync.mjs', { CONTENT_SOURCE_DIR: os.tmpdir() });
  assert.equal(r.status, 2, 'a folder that is not the content repository is refused');
  assert.deepEqual(tree(), {});
  r = run('scripts/content-sync.mjs', { CONTENT_SOURCE_DIR: fixtures });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(tree()['content/sample-grading.md']);
});

test('the read token reaches git through its environment only', () => {
  assert.equal(chooseSource({}), null);
  assert.deepEqual(chooseSource({ CONTENT_SOURCE_DIR: '/x', CONTENT_READ_TOKEN: 't' }), { kind: 'dir', dir: '/x' }, 'a checkout comes first');
  assert.deepEqual(chooseSource({ CONTENT_READ_TOKEN: 't' }), { kind: 'github', token: 't' });
  const e = cloneEnv({}, 'secret-token');
  assert.equal(e.GIT_CONFIG_KEY_0, 'http.https://github.com/.extraheader', 'the header goes to github.com only');
  assert.ok(!JSON.stringify(e).includes('secret-token') && e.GIT_TERMINAL_PROMPT === '0');
  assert.ok(!fs.readFileSync('scripts/content-sync.mjs', 'utf8').match(/https:\/\/[^'"`\s]*\$\{[^}]*token/i), 'never a token in an address');
});

test('every imported page has one route, a canonical address under its own path, a place in the sitemap and its file', () => {
  const paths = new Set();
  for (const g of GUIDES) {
    assert.ok(!paths.has(g.path), g.path + ' twice'); paths.add(g.path);
    const r = ROUTES.filter(x => x.path === g.path);
    assert.equal(r.length, 1, g.path);
    assert.equal(routeFor(r[0].page).path, g.path);
    assert.equal(canonicalFor(r[0].page), SITE + g.path);
    assert.notEqual(r[0].index, false, g.path + ' is in the sitemap');
    assert.ok(r[0].title && r[0].description, g.path);
    const body = fs.readFileSync(`src/learn/content/${g.slug}.md`, 'utf8');
    assert.ok(body.includes(CTAS[g.cta]), g.path + ' ends with its call to action');
  }
});

test('an address the content repository gives a page is sent on to the live page, and never shadows one', () => {
  const v = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  const live = new Set(ROUTES.map(r => r.path));
  const sources = v.redirects.map(r => r.source);
  assert.equal(new Set(sources).size, sources.length, 'no address is redirected twice');
  for (const r of v.redirects.filter(r => r.source.startsWith('/') && !r.has && !r.source.includes(':'))) {
    assert.ok(!live.has(r.source), r.source + ' is a live page and a redirect');
    assert.ok(live.has(r.destination), r.source + ' goes to ' + r.destination + ', which is not a page');
  }
  const to = new Map(v.redirects.map(r => [r.source, r.destination]));
  for (const g of GUIDES) if (g.was !== g.path) assert.equal(to.get(g.was), g.path, g.source);
  assert.ok(GUIDES.filter(g => g.was !== g.path).length > 50, 'most pages moved');
  assert.equal(to.get('/glossary/:term'), '/learn/glossary');
  // the generated list follows the import: a fixture run writes its own two, keeps the others
  const { root, run } = setup();
  fs.writeFileSync(path.join(root, 'vercel.json'), JSON.stringify({ redirects: [{ source: '/home', destination: '/', permanent: true }, { source: '/guides/sample-grading', destination: '/old', permanent: true }] }));
  assert.equal(run().status, 0);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')).redirects, [{ source: '/home', destination: '/', permanent: true },
    { source: '/guides/sample-grading', destination: '/learn/sample-grading', permanent: true }, { source: '/guides/sample-locks', destination: '/learn/sample-locks', permanent: true }]);
});

// pages/site-pages.json: the list the content repository keeps itself, so a new low-risk article needs no change here.
function withList(rows, pick = [PICK[0]]) {
  const src = fs.mkdtempSync(path.join(os.tmpdir(), 'content-'));
  fs.cpSync(fixtures, src, { recursive: true });
  fs.writeFileSync(path.join(src, 'pages/site-pages.json'), typeof rows === 'string' ? rows : JSON.stringify(rows));
  return setup(pick, src);
}
const LISTED = { file: 'pages/testing/F02-sample-locks.md', path: '/learn/sample-locks', cta: 'diag', topic: 'Locks and IMEI', record_id: 'A-1', added_on: '2026-12-22' };

test('a page the content repository lists itself is published like one listed here', async () => {
  const { root, run, tree } = withList([LISTED]);
  const r = run();
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(Object.keys(tree()).sort(), ['content/glossary.json', 'content/sample-grading.md', 'content/sample-locks.md', 'guides.js']);
  const { GUIDES: got } = await import(path.join(root, 'src/learn/guides.js'));
  assert.deepEqual(got.map(g => [g.path, g.cta, g.id]), [['/learn/sample-grading', 'ag', 'F01'], ['/learn/sample-locks', 'diag', 'F02']]);
  assert.ok(tree()['content/sample-locks.md'].includes(CTAS.diag), 'it gets the call to action its row names');
  const first = tree();
  assert.equal(run().status, 0);
  assert.deepEqual(tree(), first, 'a second run changes nothing');
});

test('an empty list, or no list, publishes only the pages listed here', () => {
  const { run, tree } = withList([]);
  assert.equal(run().status, 0);
  assert.deepEqual(Object.keys(tree()).sort(), ['content/glossary.json', 'content/sample-grading.md', 'guides.js']);
});

test('a wrong row in the content repository\'s list stops the import and writes nothing', () => {
  const bad = {
    'not a list': '{"file": "x"}',
    'a file outside pages/': [{ ...LISTED, file: '../secret.md' }],
    'a file that is not a page': [{ ...LISTED, file: 'pages/site-pages.json' }],
    'a file that is not there': [{ ...LISTED, file: 'pages/testing/F09-not-there.md' }],
    'an address outside /learn': [{ ...LISTED, path: '/pricing' }],
    'an address with a folder in it': [{ ...LISTED, path: '/learn/a/b' }],
    'a missing field': [{ file: LISTED.file, path: LISTED.path, cta: 'diag' }],
    'a grading offer on a lock page': [{ ...LISTED, cta: 'ag' }],
    'a call to action the site does not have': [{ ...LISTED, cta: 'buy-now' }],
    'a page already listed here': [{ ...LISTED, file: PICK[0][0], path: '/learn/again' }],
    'an address already taken': [{ ...LISTED, path: PICK[0][1] }],
  };
  for (const [name, rows] of Object.entries(bad)) {
    const { run, tree } = withList(rows);
    const r = run();
    assert.notEqual(r.status, 0, name + ' is refused');
    assert.deepEqual(tree(), {}, name + ': nothing is written');
  }
});

test('the publish workflow draws a share image only for a guide that has none, and commits the redirects', () => {
  const y = fs.readFileSync('.github/workflows/publish-content.yml', 'utf8');
  assert.ok(y.includes('python3 scripts/og-images.py guides missing'), 'only missing images are drawn');
  assert.ok(y.indexOf('og-images.py guides missing') > y.indexOf('content-sync.mjs') && y.indexOf('og-images.py guides missing') < y.indexOf('npm test'), 'after the import, before the tests');
  assert.equal((y.match(/git add -A src public vercel\.json/g) || []).length, 2, 'the redirect list is committed with the pages');
  assert.ok(fs.readFileSync('scripts/og-images.py', 'utf8').includes("'missing' in sys.argv and os.path.exists"));
});

test('a byline that is not a team member is the organisation in the structured data, never an invented person', () => {
  const s = fs.readFileSync('scripts/prerender.mjs', 'utf8');
  assert.ok(s.includes('const personFor = name => people.find(p => p.name === name) || orgRef;'));
  assert.ok(!/\|\| \{ '@type': 'Person', name \}/.test(s));
});

test('Publish content is scheduled several times a day, since scheduled runs start hours late, and never two runs at once', () => {
  const y = fs.readFileSync('.github/workflows/publish-content.yml', 'utf8');
  const times = [...y.matchAll(/^    - cron: "(\d+) (\d+) \* \* \*"$/gm)].map(m => +m[2]);
  assert.ok(times.length >= 4 && new Set(times).size === times.length, 'four or more different hours');
  assert.ok(times.includes(16), 'the original time is kept');
  assert.match(y, /^concurrency: publish-content$/m);
  assert.match(y, /if: github\.ref == 'refs\/heads\/main'/);
});

// Social card pictures: Instagram and TikTok take a picture only from a public address, so the sync copies the cards
// the content repository drew (social/cards/) to public/assets/social/. The content side sends a card only once this
// site serves the very same bytes, so a copy must be exact, and a name must never come to mean another picture.
test('the sync copies the social card pictures as they are, only real JPEG files, and never one over another', () => {
  const content = fs.mkdtempSync(path.join(os.tmpdir(), 'cards-')), site = fs.mkdtempSync(path.join(os.tmpdir(), 'site-'));
  assert.deepEqual(copyCards(content, site), [], 'no cards folder: nothing to do');
  assert.ok(!fs.existsSync(path.join(site, 'public')));
  const cards = path.join(content, 'social', 'cards'), out = path.join(site, 'public', 'assets', 'social');
  fs.mkdirSync(path.join(cards, 'sub.jpg'), { recursive: true });
  const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('picture one')]);
  fs.writeFileSync(path.join(cards, 'AG-SOC-016-8799db282559-1.jpg'), jpeg);
  fs.writeFileSync(path.join(cards, 'notes.html'), '<script>');
  fs.writeFileSync(path.join(cards, 'page.jpg'), '<html>not a picture');
  fs.writeFileSync(path.join(cards, 'a b.jpg'), jpeg);
  fs.writeFileSync(path.join(cards, '.hidden.jpg'), jpeg);
  fs.symlinkSync(path.join(cards, 'notes.html'), path.join(cards, 'link.jpg'));
  assert.deepEqual(copyCards(content, site), ['AG-SOC-016-8799db282559-1.jpg']);
  assert.deepEqual(fs.readdirSync(out), ['AG-SOC-016-8799db282559-1.jpg'], 'nothing but the card');
  assert.ok(fs.readFileSync(path.join(out, 'AG-SOC-016-8799db282559-1.jpg')).equals(jpeg), 'byte for byte');
  assert.deepEqual(copyCards(content, site), [], 'a second sync writes nothing');
  fs.rmSync(path.join(cards, 'AG-SOC-016-8799db282559-1.jpg'));
  copyCards(content, site);
  assert.ok(fs.existsSync(path.join(out, 'AG-SOC-016-8799db282559-1.jpg')), 'a picture a published post points at is never removed');
  fs.writeFileSync(path.join(cards, 'AG-SOC-016-8799db282559-1.jpg'), Buffer.concat([jpeg, Buffer.from('!')]));
  assert.throws(() => copyCards(content, site), /already published as another picture/);
  assert.ok(fs.readFileSync(path.join(out, 'AG-SOC-016-8799db282559-1.jpg')).equals(jpeg), 'and the published one is untouched');
});

test('a whole sync run copies the cards next to the imported pages', () => {
  const { root, run } = setup();
  const content = fs.mkdtempSync(path.join(os.tmpdir(), 'content-'));
  fs.cpSync(fixtures, content, { recursive: true });
  fs.mkdirSync(path.join(content, 'social', 'cards'), { recursive: true });
  fs.writeFileSync(path.join(content, 'social', 'cards', 'q8-0123456789ab-1.jpg'), Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]));
  const r = run('scripts/content-sync.mjs', { CONTENT_SOURCE_DIR: content });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /1 social card picture\(s\) copied/);
  assert.ok(fs.existsSync(path.join(root, 'public', 'assets', 'social', 'q8-0123456789ab-1.jpg')));
});

test('the sync copies a card video the same way: a real MP4 only, byte for byte, never over another', () => {
  const content = fs.mkdtempSync(path.join(os.tmpdir(), 'cards-')), site = fs.mkdtempSync(path.join(os.tmpdir(), 'site-'));
  const cards = path.join(content, 'social', 'cards'), out = path.join(site, 'public', 'assets', 'social');
  fs.mkdirSync(cards, { recursive: true });
  const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 0x20]), Buffer.from('ftypisom'), Buffer.from('a video')]);
  fs.writeFileSync(path.join(cards, 'AG-SOC-016-8799db282559.mp4'), mp4);
  fs.writeFileSync(path.join(cards, 'page.mp4'), '<html>not a video</html>');
  fs.writeFileSync(path.join(cards, 'jpeg-named.mp4'), Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5]));
  fs.writeFileSync(path.join(cards, 'video-named.jpg'), mp4);
  fs.writeFileSync(path.join(cards, 'clip.mov'), mp4);
  assert.deepEqual(copyCards(content, site), ['AG-SOC-016-8799db282559.mp4']);
  assert.deepEqual(fs.readdirSync(out), ['AG-SOC-016-8799db282559.mp4']);
  assert.ok(fs.readFileSync(path.join(out, 'AG-SOC-016-8799db282559.mp4')).equals(mp4));
  fs.writeFileSync(path.join(cards, 'AG-SOC-016-8799db282559.mp4'), Buffer.concat([mp4, Buffer.from('!')]));
  assert.throws(() => copyCards(content, site), /already published as another picture/);
});
