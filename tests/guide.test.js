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
    'without-mdm']) {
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
    '/without-mdm/#iphone-set-up']) {
    const [, slug, id] = addr.match(/^\/([a-z0-9-]+)\/#([a-z0-9-]+)$/);
    const html = fs.readFileSync(path.join(out, slug, 'index.html'), 'utf8');
    assert.ok(html.includes(`id="${id}"`), addr);
  }
});

// MDM is optional for every device (owner OD-1210-STEER-27, package 02): the manual path is written down, and
// phone-intake's Station phones ("Not enrolled · How") and Double Puff's "Testing without MDM" open #iphone-set-up.
test('the without-MDM page has its five sections and sits with the station pages', () => {
  const html = fs.readFileSync(path.join(out, 'without-mdm', 'index.html'), 'utf8');
  for (const id of ['choose', 'iphone-set-up', 'iphone-wiped', 'declined', 'android']) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
  const station = nav.groups.find((g) => g.title === 'Double Puff station');
  assert.ok(station.pages.includes('without-mdm'));
});

// The words in one section of a built page (from its h2 to the next one), tags and entities left as built.
const section = (slug, id) => {
  const html = fs.readFileSync(path.join(out, slug, 'index.html'), 'utf8');
  const start = html.indexOf(`id="${id}"`);
  assert.ok(start >= 0, `${slug}#${id}`);
  const next = html.indexOf('<h2', start);
  return html.slice(start, next < 0 ? undefined : next);
};

// Package 02 review: the manual path has to work on the phone as it really is.
test('after an enrolment that did not go through, the guide removes "inphox testing" before the App Store', () => {
  const choose = section('without-mdm', 'choose');
  assert.match(choose, /remove the “inphox testing” profile/);
  assert.match(choose, /VPN &amp; Device Management/);
  assert.ok(choose.indexOf('inphox testing') < choose.lastIndexOf('App Store'));
});

test('a wiped iPhone set up without MDM joins the shop Wi-Fi before the App Store step', () => {
  const wiped = section('without-mdm', 'iphone-wiped');
  assert.match(wiped, /Join the shop Wi-Fi on the phone/);
  assert.ok(wiped.indexOf('Wi-Fi on the phone') < wiped.indexOf('App Store'));
});

test('a declined seller is told to turn Auto activate to Do nothing first, and Auto activate says Set it up enrols', () => {
  const declined = section('without-mdm', 'declined');
  assert.match(declined, /Do nothing/);
  assert.match(declined, /before you plug/);
  assert.match(section('auto-activate', 'choices'), /enrolled in inphox device management/);
});

test('the choices are listed in the order the Station phones toolbar shows them', () => {
  const choose = section('without-mdm', 'choose');
  assert.ok(choose.indexOf('Set up (no MDM)') < choose.indexOf('Activate for MDM'));
  assert.match(section('auto-activate', 'choices'), /Set up \(no MDM\)/);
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
