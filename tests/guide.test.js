// guide.inphox.net (guide/build.mjs): every page in the index builds, links land on real pages and sections, no outside
// vendor names, and the plans table is the website's own price file (src/pricing.js), so the guide never drifts from it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pricing } from '../src/pricing.js';

const build = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-'));
  execFileSync(process.execPath, ['guide/build.mjs', dir], { stdio: 'pipe' });
  return dir;
};
const out = build();
const nav = JSON.parse(fs.readFileSync('guide/nav.json', 'utf8'));
const slugs = nav.groups.flatMap((g) => g.pages);

test('every page in the index is built, with its title, the logo home link and Report an issue', () => {
  for (const s of slugs) {
    const html = fs.readFileSync(path.join(out, s, 'index.html'), 'utf8');
    assert.match(html, /<a class="g-brand" href="\/"/, s);
    assert.match(html, /href="\/report-an-issue\/"/, s);
    assert.match(html, /<title>[^<]+ · inphox guide<\/title>/, s);
    assert.match(html, /property="og:image" content="https:\/\//, s);
  }
  assert.ok(fs.existsSync(path.join(out, 'index.html')));
});

test('the pages Double Puff and the apps link to exist (their addresses never change)', () => {
  for (const s of ['plug-in-iphone', 'plug-in-android', 'trust-this-computer', 'stuck-or-partial', 'station-wifi',
    'biometrics', 'secure-erase', 'diagnostic-app-android', 'diagnostic-app-iphone', 'report-an-issue', 'plans',
    'repairs-add-on', 'upload-inventory', 'export-data', 'find-phones', 'auto-activate', 'mdm-and-locks',
    'testing-setup']) {
    assert.ok(slugs.includes(s), s);
  }
});

// Double Puff's "?" replays open these sections (double-puff help_topics.py "guide"): a renamed page or h2 id
// would send the station's Read more to the wrong place.
test('the sections Double Puff opens exist', () => {
  for (const addr of ['/auto-activate/#what-you-see', '/biometrics/#how', '/diagnostic-app-iphone/#install',
    '/plug-in-android/#no-permission', '/plug-in-android/#not-answering', '/plug-in-android/#set-up',
    '/plug-in-android/#welcome', '/plug-in-iphone/#no-active-lot', '/plug-in-iphone/#steps',
    '/report-an-issue/#what-to-send', '/secure-erase/#from-a-lot', '/station-updates/#strip',
    '/station-wifi/#type-it', '/stuck-or-partial/#quick', '/trust-this-computer/#iphone',
    '/testing-setup/#iphone-set-up', '/testing-setup/#not-on']) {
    const [, slug, id] = addr.match(/^\/([a-z0-9-]+)\/#([a-z0-9-]+)$/);
    const html = fs.readFileSync(path.join(out, slug, 'index.html'), 'utf8');
    assert.ok(html.includes(`id="${id}"`), addr);
  }
});

// MDM is optional for every device (owner OD-1210-STEER-27, package 02); on screen it is the "testing setup"
// (OD-1210-STEER-36). phone-intake's Station phones card ("Testing setup not on · How") opens #not-on, and Double Puff's
// "Install the app by hand" replay opens #iphone-set-up.
test('the testing-setup page has its sections and sits with the station pages', () => {
  const html = fs.readFileSync(path.join(out, 'testing-setup', 'index.html'), 'utf8');
  for (const id of ['choose', 'not-on', 'iphone-set-up', 'iphone-wiped', 'declined', 'android']) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
  const station = nav.groups.find((g) => g.title === 'Double Puff station');
  assert.ok(station.pages.includes('testing-setup'));
  assert.ok(!slugs.includes('without-mdm'), 'the old page is gone, not kept beside it');
});

// The words in one section of a built page (from its h2 to the next one), tags and entities left as built.
const section = (slug, id) => {
  const html = fs.readFileSync(path.join(out, slug, 'index.html'), 'utf8');
  const start = html.indexOf(`id="${id}"`);
  assert.ok(start >= 0, `${slug}#${id}`);
  const next = html.indexOf('<h2', start);
  return html.slice(start, next < 0 ? undefined : next);
};
// The page's own words (the article only: the sidebar lists every page title, "MDM and locks" among them).
const article = (slug) => {
  const html = fs.readFileSync(path.join(out, slug, 'index.html'), 'utf8');
  const start = html.indexOf('<h2');
  return html.slice(start, html.indexOf('</article>', start) >= 0 ? html.indexOf('</article>', start) : undefined);
};

// Steering R2-L2 on package 02: a page's title and summary (the first-line comment) are its words too: the page title,
// the lede under it and the meta description. The sidebar is left out (it lists every page title).
const titleAndSummary = (slug) => {
  const html = fs.readFileSync(path.join(out, slug, 'index.html'), 'utf8');
  const title = html.match(/<title>([^<]*) · inphox guide<\/title>/);
  const lede = html.match(/<p class="g-lede">([^<]*)<\/p>/);
  const meta = html.match(/<meta name="description" content="([^"]*)">/);
  assert.ok(title && lede && meta, slug);
  return [title[1], lede[1], meta[1]].join('\n');
};
const SCARY_WORDS = /\bMDM\b|device management/i;
const THE_FOUR_CHOICES = ['Set it up', 'Set it up for testing', 'Activate only', 'Do nothing'];

// OD-1210-STEER-36: "Testing setup", never "MDM" or "device management". Apple's own Settings menu name "VPN & Device
// Management" is the one exception: the operator has to find it on the phone.
test('the testing-setup page never says MDM or device management', () => {
  const words = article('testing-setup').replace(/VPN &amp; Device Management/g, '');
  assert.doesNotMatch(words, /\bMDM\b|device management/i);
  assert.match(words, /Set up for testing/);
  assert.match(words, /Set up only/);
});

// Package 02b (OD-1210-STEER-35): the station takes "inphox testing" off by itself; nobody removes it in Settings.
test('testing setup not on: the station takes the testing profile off by itself, and a wiped phone starts again', () => {
  const notOn = section('testing-setup', 'not-on');
  assert.match(notOn, /Testing setup not on/);
  assert.match(notOn, /The station takes the testing profile off by itself/);
  // Steering R-6 (02b review): not "again" (a Hello-screen setup started by itself) and the greyed button says why.
  assert.match(notOn, /erase it, then press <b>Set up for testing<\/b>; if it is greyed, tap it to see why/);
  assert.doesNotMatch(notOn, /again/);
  assert.match(notOn, /drops that part once the profile is gone/);
  assert.doesNotMatch(notOn, /remove\b[^.]*\bSettings/i);
  assert.doesNotMatch(notOn, /VPN &amp; Device Management/);
});

// OD-1210-STEER-36 point 2 (steering M3): a wiped iPhone set up only cannot get the app (no Apple Account, no Wi-Fi),
// so wiped phones go to "Set up for testing"; the no-profile path is for phones their owner already set up.
test('a wiped iPhone is sent to Set up for testing, calmly, and the no-profile path is for owner-set-up phones', () => {
  const wiped = section('testing-setup', 'iphone-wiped');
  assert.match(wiped, /Set up for testing/);
  assert.match(wiped, /Apple Account/);
  assert.doesNotMatch(wiped, /Join the shop Wi-Fi on the phone/);
  assert.match(section('testing-setup', 'iphone-set-up'), /owner already set up/);
});

test('a declined seller is told to turn Auto activate to Do nothing first, and Auto activate names the testing setup', () => {
  const declined = section('testing-setup', 'declined');
  assert.match(declined, /Do nothing/);
  assert.match(declined, /before you plug/);
  assert.match(section('auto-activate', 'choices'), /testing setup/);
});

// Package 02c: the Hello-screen choice that adds the testing setup on plug-in is "Set it up for testing"; "Set it up"
// adds none.
test('declined: Set it up for testing is the Hello-screen choice that adds the testing setup, Set it up adds none', () => {
  const declined = section('testing-setup', 'declined');
  assert.match(declined, /<b>Set it up for testing<\/b>/);
  assert.match(declined, /<b>Set it up<\/b> adds none/);
  assert.doesNotMatch(declined, /is on <b>Set it up<\/b> and your shop has the testing setup/);
});

// Steering R2-L4: a seller who signed out has no Apple Account; say what to do then.
test('an owner-set-up phone usually has an Apple Account, and without one the guide says what to do', () => {
  const setUp = section('testing-setup', 'iphone-set-up');
  assert.match(setUp, /usually has their Apple Account; without one the App Store asks for it/);
  assert.match(setUp, /<b>Set up for testing<\/b>/);
});

test('plug in an iPhone names both Hello-screen set-up choices', () => {
  const html = fs.readFileSync(path.join(out, 'plug-in-iphone', 'index.html'), 'utf8');
  assert.match(html, /If your shop chose <b>Set it up<\/b> or <b>Set it up for testing<\/b>, leave it plugged in/);
});

test('the choices are listed in the order the Station phones toolbar shows them, with the same names', () => {
  const choose = section('testing-setup', 'choose');
  assert.ok(choose.indexOf('Set up for testing') < choose.indexOf('Set up only'));
  assert.match(section('auto-activate', 'choices'), /Set up for testing/);
  assert.match(section('station-phones', 'actions'), /Set up for testing/);
  for (const slug of ['station-phones', 'auto-activate', 'diagnostic-app-iphone']) {
    assert.doesNotMatch(article(slug), /no MDM|for MDM|device management/i, slug);
  }
});

test('the plans table is src/pricing.js', () => {
  const html = fs.readFileSync(path.join(out, 'plans', 'index.html'), 'utf8');
  for (const p of pricing.plans) {
    assert.ok(html.includes(`<th scope="row">${p.name}</th>`), p.name);
    if (p.price) assert.ok(html.includes(`$${p.price.toLocaleString('en-US')} a month`), p.name);
    if (p.checksIncluded) assert.ok(html.includes(`<td>${p.checksIncluded.toLocaleString('en-US')}</td>`), p.name);
  }
});

test('search.json lists every page with its sections', () => {
  const idx = JSON.parse(fs.readFileSync(path.join(out, 'search.json'), 'utf8'));
  assert.deepEqual(idx.map((p) => p.slug).sort(), [...slugs].sort());
  assert.ok(idx.every((p) => p.sections.length > 0));
});

test('a vendor name in a page fails the build, and the tracked pages are never touched', () => {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-pages-'));
  fs.cpSync('guide/pages', copy, { recursive: true });
  const page = path.join(copy, 'biometrics.html');
  fs.writeFileSync(page, fs.readFileSync(page, 'utf8') + '\n<p>Paid with Stripe.</p>\n');
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-'));
  assert.throws(() => execFileSync(process.execPath, ['guide/build.mjs', outDir, copy], { stdio: 'pipe' }));
  assert.ok(!fs.readFileSync('guide/pages/biometrics.html', 'utf8').includes('Paid with Stripe'));
});

test('the build never empties a folder that is not an earlier guide build', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'not-guide-'));
  fs.writeFileSync(path.join(dir, 'keep.txt'), 'mine');
  assert.throws(() => execFileSync(process.execPath, ['guide/build.mjs', dir], { stdio: 'pipe' }));
  assert.equal(fs.readFileSync(path.join(dir, 'keep.txt'), 'utf8'), 'mine');
});

// Package 02c (OD-1210-STEER-35 Q-02-1, OD-36 point 4): a fourth Hello-screen choice, worded as Settings words it.
test('the title and summary of testing-setup and auto-activate never say MDM or device management', () => {
  for (const slug of ['testing-setup', 'auto-activate']) {
    assert.doesNotMatch(titleAndSummary(slug), SCARY_WORDS, slug);
  }
});

test('auto activate names all four choices, in its summary and in its choices table', () => {
  const summary = titleAndSummary('auto-activate');
  for (const choice of ['set it up with no taps', 'set it up for testing', 'only activate it', 'leave it alone']) {
    assert.ok(summary.includes(choice), choice);
  }
  const choices = section('auto-activate', 'choices');
  assert.match(choices, /The four choices/);
  const rows = [...choices.matchAll(/<th scope="row">([^<]+)<\/th>/g)].map((m) => m[1]);
  assert.deepEqual([...rows].sort(), [...THE_FOUR_CHOICES].sort());
  assert.equal(rows.indexOf('Set it up for testing'), rows.indexOf('Set it up') + 1, 'next to Set it up');
});

test('Set it up adds nothing for testing; Set it up for testing reads as it does in Settings', () => {
  const choices = section('auto-activate', 'choices');
  const row = (name) => choices.match(new RegExp(`<th scope="row">${name}</th><td>(.*?)</td>`))[1];
  assert.doesNotMatch(row('Set it up'), /gets it too|testing app installs/);
  assert.match(row('Set it up'), /adds nothing for testing/);
  // Settings' help line, word for word (phone-intake settings.html).
  assert.match(row('Set it up for testing'), /The same, plus the testing setup, so the testing app installs by itself\. A phone waits at the Hello screen when the testing setup isn’t available for this shop or has no Wi-Fi; its card says why\./);
  // Steering R2-L3: someone else's management is "company management" beside the testing setup.
  assert.match(row('Set it up'), /Company management is then read off the phone for free\./);
  assert.doesNotMatch(choices, SCARY_WORDS);
});
