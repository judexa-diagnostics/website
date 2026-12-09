// website#18 (odm#1333 legal run, row L2) + LG-1 (2026-12-04): the website serves the same Terms/Privacy people agree
// to in the sign-in service. Each copy must hash to its pin in src/legal/source.json, which only
// scripts/sync-legal.mjs writes (together with the copies), so a hand edit, or an older copy under any Version line,
// fails here. That the pin is the sign-in service's CURRENT text is checked against inphox-id itself by
// tests/legalSource.test.js (with a source) and the CI step scripts/check-legal-source.mjs. Run with `npm test`.
// (Before LG-1 this file compared the copy's Version line with a constant written by hand here, i.e. the copy with
// itself: the website kept Privacy 2026-11-15 while inphox-id moved to 2026-12-02, and this test stayed green.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { parseLegal } from '../src/legalDoc.js';
import { pinProblems, readCopies, readPin, sha256Hex } from '../scripts/legal-source.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

test('the website Terms and Privacy are exactly the pinned sign-in service texts', () => {
  assert.deepEqual(pinProblems(readPin(root), readCopies(root), 'the website copy'), []);
});

for (const doc of ['terms', 'privacy']) {
  test(`the website ${doc} is a real legal text, not an empty or cut copy`, () => {
    assert.ok(parseLegal(read(join('src/legal', `${doc}.txt`))).paragraphs.length > 5, `${doc} looks empty/short`);
  });
}

test('the Terms include the Marketplace section (the old website copy did not)', () => {
  assert.match(read('src/legal/terms.txt'), /marketplace/i, 'terms.txt has no Marketplace wording');
});

test('the internal Status line of the synced texts never reaches the page', async () => {
  for (const doc of ['terms', 'privacy']) {
    const d = parseLegal(read(`src/legal/${doc}.txt`));
    assert.ok(!d.paragraphs.some(p => /^Status:|Chris/.test(p)), `${doc}: nothing internal is shown`);
  }
});

// LG-1: the Spanish texts are translations of the synced English ones and drifted the same way (es/privacy.txt stayed
// at 2026-11-15). The Spanish text is pinned further down (its own hash); this test is about meaning: it must say it translates the English version in force and
// have the same paragraphs (Spanish has its "the English version governs" note where the English has its Status line).
for (const doc of ['terms', 'privacy']) {
  test(`the Spanish ${doc} translates the current English version, paragraph for paragraph`, () => {
    const english = parseLegal(read(join('src/legal', `${doc}.txt`)));
    const spanish = parseLegal(read(join('src/legal/es', `${doc}.txt`)));
    assert.equal(spanish.version, english.version, `src/legal/es/${doc}.txt is ${spanish.version}; translate the English ${english.version}`);
    assert.match(spanish.paragraphs[0], /versión en inglés/, `es/${doc}: opens with the note that the English version governs`);
    assert.equal(spanish.paragraphs.length - 1, english.paragraphs.length, `es/${doc}: one Spanish paragraph per English paragraph`);
  });
}

// Review b19 #2: the Version and paragraph count above pass for an old translation with a new Version line. Each
// Spanish text therefore names the exact English text it translates (src/legal/es/translated-from.json: the
// English copy's sha256); a person updates it only after translating, so a re-sync of the English always fails here
// until the Spanish follows.
test('each Spanish legal text names the exact English text it translates (sha256)', () => {
  const translatedFrom = JSON.parse(read('src/legal/es/translated-from.json'));
  const english = readCopies(root);
  for (const doc of ['terms', 'privacy']) {
    assert.equal(translatedFrom[doc], sha256Hex(english[doc]),
      `src/legal/es/${doc}.txt translates an older English text: translate the change, then set translated-from.json ${doc} to the English sha256`);
  }
});

// Ledger b31-5: the test above pins the English a Spanish text translates, but a person could still edit a sentence
// inside the Spanish text itself with every gate green. The Spanish Terms and Privacy therefore also hash to their own
// pin (src/legal/es/spanish-sha256.json). A Spanish legal text is changed on purpose: edit it, have the wording
// checked, then set the pin to the new hash (printed in the failure).
test('the Spanish Terms and Privacy hash to their own pin, so an edit inside it is never silent', () => {
  const pinned = JSON.parse(read('src/legal/es/spanish-sha256.json'));
  assert.deepEqual(Object.keys(pinned).sort(), ['privacy', 'terms']);
  for (const doc of ['terms', 'privacy']) {
    const actual = sha256Hex(read(join('src/legal/es', `${doc}.txt`)));
    assert.equal(pinned[doc], actual,
      `src/legal/es/${doc}.txt was edited: once the wording is checked, set spanish-sha256.json ${doc} to ${actual}`);
  }
});

// Chris 2026-12-07 (OD-1207-FLAGS-5): clause 9(h) says selling actions are blocked, not that listings are paused.
test('Terms clause 9(h) says selling actions are blocked and listings are not paused (EN and ES)', () => {
  assert.match(read('src/legal/terms.txt'), /we block your selling actions at once \(your existing listings are not paused\)/);
  assert.match(read('src/legal/es/terms.txt'), /bloqueamos de inmediato tus acciones de venta \(tus publicaciones existentes no se pausan\)/);
  assert.doesNotMatch(read('src/legal/terms.txt'), /we pause your listings/);
  assert.doesNotMatch(read('src/legal/es/terms.txt'), /pausamos de inmediato tus publicaciones/);
});
