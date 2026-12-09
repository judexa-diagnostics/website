// Small audit lows (b28-12): text with a dollar sign goes into a page as written; a redirected answer is not "sent";
// Do Not Track in its older spelling still counts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { replaceFirst } from '../scripts/splice.mjs';
import { sendLead } from '../src/lead.js';
import { optedOut } from '../src/chrome.js';

test('replaceFirst puts words in exactly as written, "$&", "$\'", "$`" and "$$" included', () => {
  const marker = '<div id="root"></div>';
  for (const words of ['Basics $&', "costs $' more", 'a $` b', 'only $$30']) {
    assert.equal(replaceFirst(`x ${marker} y`, marker, words), `x ${words} y`, words);
  }
  assert.equal(replaceFirst('<html lang="en">', /<html lang="[^"]*">/, '<html lang="$&">'), '<html lang="$&">');
});

test('prerender.mjs puts page words in only through replaceFirst', () => {
  const src = readFileSync(new URL('../scripts/prerender.mjs', import.meta.url), 'utf8');
  assert.match(src, /import \{ replaceFirst \} from '\.\/splice\.mjs'/);
  assert.doesNotMatch(src, /(template|html)\.replace\(/);
});

test('a 2xx that came after a redirect is not "sent": the answer came from somewhere else', async () => {
  const body = new URLSearchParams({ name: 'Ana' });
  const answer = redirected => async () => ({ ok: true, status: 200, redirected });
  assert.equal(await sendLead('https://intake.inphox.test/lead', body, { fetchImpl: answer(true) }), 'failed');
  assert.equal(await sendLead('https://intake.inphox.test/lead', body, { fetchImpl: answer(false) }), 'sent');
});

test('Do Not Track counts in its older spelling "yes" too', () => {
  assert.equal(optedOut({ doNotTrack: 'yes' }), true);
  assert.equal(optedOut({ msDoNotTrack: '1' }), true);
  assert.equal(optedOut({ doNotTrack: '0' }), false);
  assert.equal(optedOut({ doNotTrack: 'unspecified' }), false);
});
