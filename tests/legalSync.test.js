// website#18 (odm#1333 legal run, row L2): the website serves the same Terms/Privacy people agree to in the sign-in
// service. This pins the current versions so an accidental edit to an older copy fails here; scripts/sync-legal.mjs
// re-copies the live texts from inphox-id at build-prep time. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { parseLegal } from '../src/legalDoc.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

// The versions live in the sign-in service (inphox-id app/data/legal). Bump these when sync-legal.mjs pulls newer
// texts; the test then guarantees the website never regresses to an older copy.
const CURRENT = { terms: '2026-11-21', privacy: '2026-12-01' };  // inphox-id docs/privacy-dnt-stats-wifi-1201 draft: DNT/GPC honoured, visit statistics, Wi-Fi test data

for (const [doc, version] of Object.entries(CURRENT)) {
  test(`the website ${doc} is the current version people agree to (${version})`, () => {
    const d = parseLegal(read(join('src/legal', `${doc}.txt`)));
    assert.equal(d.version, version, `src/legal/${doc}.txt is ${d.version}, not the current ${version}. Run \`node scripts/sync-legal.mjs\` to copy the live text from inphox-id.`);
    assert.ok(d.paragraphs.length > 5, `${doc} looks empty/short`);
  });
}

test('the Terms include the Marketplace section (the old website copy did not)', () => {
  assert.match(read('src/legal/terms.txt'), /marketplace/i, 'terms.txt has no Marketplace wording');
});

test('the internal Status line of the synced texts never reaches the page', async () => {
  const { parseLegal } = await import('../src/legalDoc.js');
  for (const doc of ['terms', 'privacy']) {
    const d = parseLegal(read(`src/legal/${doc}.txt`));
    assert.ok(!d.paragraphs.some(p => /^Status:|Chris/.test(p)), `${doc}: nothing internal is shown`);
  }
});

// Chris 2026-12-07 (OD-1207-FLAGS-5): clause 9(h) says selling actions are blocked, not that listings are paused.
test('Terms clause 9(h) says selling actions are blocked and listings are not paused (EN and ES)', () => {
  assert.match(read('src/legal/terms.txt'), /we block your selling actions at once \(your existing listings are not paused\)/);
  assert.match(read('src/legal/es/terms.txt'), /bloqueamos de inmediato tus acciones de venta \(tus publicaciones existentes no se pausan\)/);
  assert.doesNotMatch(read('src/legal/terms.txt'), /we pause your listings/);
  assert.doesNotMatch(read('src/legal/es/terms.txt'), /pausamos de inmediato tus publicaciones/);
});
