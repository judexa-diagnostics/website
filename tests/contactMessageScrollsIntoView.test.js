// T3-10 (OD-1207-HANDS-3): on an iPhone the Locations list interrupts the keyboard's next/previous arrows and the person
// had to scroll by hand to the message box. Source pin: the message box brings itself into view when it gets focus.
// UNVERIFIED on a real iPhone: Chris retests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'src/pages/Contact.jsx'), 'utf8');

test('the message box scrolls itself to the middle when focused', () => {
  const textarea = source.match(/<textarea[^>]*value=\{ct\.v\.msg\}[^>]*>/);
  assert.ok(textarea, 'message textarea not found');
  assert.match(textarea[0], /onFocus=\{showWholeBox\}/);
  const helper = source.match(/function showWholeBox\(event\) \{[\s\S]*?\n\}/);
  assert.ok(helper, 'showWholeBox not found');
  assert.match(helper[0], /scrollIntoView\(\{ block: "center"/);
});
