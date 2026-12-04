// A missing value is left out of an event, never sent as the text "null" (b28 audit of the website).
// A page view without ?utm_source=, ?utm_campaign= or ?ref= passes null (URLSearchParams.get), and a click without
// ?via= does too. String(null) is "null", which looks like a clean value, so every such event carried a campaign
// called "null" and the statistics could not tell "no campaign" from a campaign.
import test from 'node:test';
import assert from 'node:assert/strict';

test('a null or undefined prop is dropped, not sent as the text "null" or "undefined"', async () => {
  const { payload } = await import('../src/analytics.js');
  const p = JSON.parse(payload('x', [{ name: 'site_page_viewed', props: { page: 'home', utm_source: null, utm_campaign: undefined, ref: null, lang: 'en' } }]));
  assert.deepEqual(p.events[0].props, { page: 'home', lang: 'en' });
});

test('real values that merely look like words are still sent', async () => {
  const { payload } = await import('../src/analytics.js');
  const p = JSON.parse(payload('x', [{ name: 'site_cta_clicked', props: { page: 'home', via: 'null-offer' } }]));
  assert.deepEqual(p.events[0].props, { page: 'home', via: 'null-offer' });
});
