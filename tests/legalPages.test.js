// website#20 (odm#1333 legal run): the draft compliance pages, their footer links, and security.txt.
// Reviewed 2026-11-14: the pages carry a plain dated Version line, and nothing internal (names, placeholders) shows. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const PAGES = ['refunds', 'copyright', 'law-enforcement', 'subprocessors', 'erasure'];

test('each legal page exists, is dated and shows nothing internal', () => {
  for (const slug of PAGES) {
    const txt = read(join('src/legal', slug + '.txt'));
    assert.match(txt, /^Version:/m, `${slug}: has a Version line`);
    assert.match(txt, /^Title:/m, `${slug}: has a Title line`);
    assert.match(txt, /^Version: \d{4}-\d{2}-\d{2}$/m, `${slug}: a plain dated version`);
    // The copyright page must name the registered DMCA agent as filed (17 U.S.C. 512(c)(2)); that one name is not internal.
    const shown = slug === 'copyright' ? txt.split(REGISTERED_AGENT).join('') : txt;
    assert.doesNotMatch(shown, /Chris|lawyer|pending|TODO|\[[^\]]*\]/i, `${slug}: no internal names or placeholders`);
  }
});

const REGISTERED_AGENT = 'Christopher Luk, inphox LLC, 375 South 9th Street, San Jose, CA 95112; phone (916) 582-9140; email christopher@inphox.net';

test('the copyright page names the registered DMCA agent exactly as filed (DMCA-1090527), in both languages', () => {
  for (const f of ['src/legal/copyright.txt', 'src/legal/es/copyright.txt']) {
    const txt = read(f);
    assert.ok(txt.includes('DMCA-1090527'), `${f}: registration number`);
    assert.ok(txt.includes(REGISTERED_AGENT.replace('phone', f.includes('/es/') ? 'teléfono' : 'phone')
      .replace('email', f.includes('/es/') ? 'correo electrónico' : 'email')), `${f}: agent as filed`);
  }
});

test('the pages are routable (in PAGES) and dispatched in Layout', () => {
  const site = read('src/routes.js');
  const layout = read('src/Layout.jsx');
  for (const slug of PAGES) {
    assert.ok(site.includes(`'${slug}'`), `${slug}: in the PAGES list`);
    assert.ok(layout.includes(`doc="${slug}"`), `${slug}: dispatched in Layout.jsx`);
  }
});

test('the footer links to each page', () => {
  const footer = read('src/components/Footer.jsx');
  for (const slug of PAGES) {
    assert.ok(footer.includes(`href="/${slug}"`), `footer links to /${slug}`);
  }
});

test('Legal.jsx shows a neutral Draft banner for a draft version', () => {
  const legal = read('src/pages/Legal.jsx');
  assert.ok(!/Chris|lawyer/.test(legal), 'the banner names nobody');
  assert.match(legal, /isDraft/, 'the Draft banner is gated on the draft version');
});

test('security.txt is served from /.well-known with a contact and expiry', () => {
  const p = 'public/.well-known/security.txt';
  assert.ok(existsSync(join(root, p)), 'security.txt exists');
  const txt = read(p);
  assert.match(txt, /^Contact:/m, 'has a Contact line');
  assert.match(txt, /^Expires:/m, 'has an Expires line');
  // RFC 9116 2.5.5: Expires SHOULD be less than a year ahead.
  const exp = Date.parse(txt.match(/^Expires:\s*(\S+)/m)[1]);
  assert.ok(exp - Date.parse('2026-11-14') < 365 * 864e5, 'expires within a year of the review');
  assert.doesNotMatch(txt, /^Policy:.*subprocessors/m, 'no Policy link to an unrelated page');
});

test('security.txt names the canonical www host among its Canonical lines (b28-12; every page is canonical on www)', async () => {
  const { SITE } = await import('../src/routes.js');
  const canonical = read('public/.well-known/security.txt').match(/^Canonical:\s*(\S+)/gm).map(line => line.split(/\s+/)[1]);
  assert.ok(canonical.includes(`${SITE}/.well-known/security.txt`), `Canonical lines ${canonical} include ${SITE}`);
  for (const url of canonical) assert.match(url, /^https:\/\/(www\.)?inphox\.net\/\.well-known\/security\.txt$/);
});
