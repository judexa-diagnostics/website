// Every article ends with the call to action for the problem it is about (owner, 2026-12-21): never a grading one on
// an article about locks, IMEI, functional tests or erasure, and a grading offer always with who can buy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CTAS, NOT_GRADING, allowed } from '../src/learn/cta.js';
import { GUIDES } from '../src/learn/guides.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('every article carries a known call to action, in its text', () => {
  for (const g of GUIDES) {
    assert.ok(g.cta in CTAS, g.path + ' has no call to action');
    assert.ok(readFileSync(join(root, 'src/learn/content', g.slug + '.md'), 'utf8').includes(CTAS[g.cta]), g.path + ' does not end with its call to action');
  }
});

test('no article about locks, IMEI, tests or erasure sends the reader to grading', () => {
  for (const g of GUIDES.filter(g => NOT_GRADING.includes(g.topic))) assert.ok(!g.cta.startsWith('ag'), g.path);
  assert.equal(allowed('Locks and IMEI', 'ag'), false);
  assert.equal(allowed('Defects', 'ag'), true);
  assert.equal(allowed('Defects', 'nothing'), false);
});

test('every grading offer says who can buy', () => {
  assert.ok(CTAS.ag.startsWith('You can grade one device free without an account.'), 'the free grade comes first');
  assert.match(CTAS.ag, /can be paused when the daily trial budget is used up\./);
  assert.doesNotMatch(Object.values(CTAS).join(' '), /every visible flaw|in one pass/);
  for (const k of Object.keys(CTAS).filter(k => k.startsWith('ag'))) assert.match(CTAS[k], /available to customers in the United States only\./, k);
});

// Owner, 2026-12-22: the shortest way to a first grade. A grading article opens with the free grade, and the Autograding
// page's first screen states the free grade and the price. (CI runs the tests before the build, so these read the source
// and render the hero from its own functions.)
test('a grading article has the free grade above its text, and only a grading article', async () => {
  const { readFileSync } = await import('node:fs');
  const { TRY_FREE } = await import('../src/learn/cta.js');
  const { AG_FREE } = await import('../src/autograding/faq.js');
  const src = readFileSync(new URL('../src/learn/Learn.jsx', import.meta.url), 'utf8');
  const box = src.indexOf('className="lx-try"'), body = src.indexOf('className="lx-article lx-body"');
  assert.ok(box > 0 && box < body, 'the box comes before the article');
  const jsx = src.slice(src.lastIndexOf('{g.cta', box), body);
  assert.match(jsx, /^\{g\.cta === 'ag' \?/, "only where the article's own call to action is the grading one (never locks, IMEI, tests or erasure)");
  assert.ok(jsx.includes('{TRY_FREE.offer}') && jsx.includes('{TRY_FREE.terms}') && jsx.includes("agTryUrl(buttonOf(g, 'top'))"), 'the offer, its conditions, and a tagged button into the free grade');
  assert.equal(TRY_FREE.offer, AG_FREE.en.offer);
  assert.ok(CTAS.ag.startsWith(TRY_FREE.offer) && CTAS.ag.includes(TRY_FREE.terms), 'the box and the closing call to action say the same');
  assert.match(TRY_FREE.terms, /paused when the daily trial budget is used up\. inphox Autograding is available to customers in the United States only\.$/);
});

test('the Autograding page shows the free grade and the price on its first screen, in both languages', async () => {
  const { AG_FREE, AG_PRICE } = await import('../src/autograding/faq.js');
  const { heroVals } = await import('../src/autograding/vals.js');
  const { renderHero } = await import('../src/autograding/template.js');
  for (const lang of ['en', 'es']) {
    const html = renderHero(heroVals(lang));
    const card = html.slice(html.indexOf('class="hx-card"'));
    const first = card.slice(0, card.indexOf('class="ag-mono"'));
    assert.ok(first.includes(AG_FREE[lang].offer) && first.includes(AG_FREE[lang].terms), lang + ': the free grade with its conditions');
    assert.ok(first.includes('$' + AG_PRICE.photo.toFixed(2)) && first.includes('$' + AG_PRICE.device.toFixed(2)), lang + ': the price');
    assert.ok(first.includes(lang === 'en' ? 'at most $0.10 per device for its standard sides.' : 'como máximo $0.10 por dispositivo por sus lados estándar.'), lang + ': the cap is for the standard sides');
    const links = [...first.matchAll(/<a href="([^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
    assert.match(links[0], /^https:\/\/autograding\.inphox\.net\/try\?.*via=hero-try/, lang + ': the first button opens the free grade');
    const quick = html.slice(html.indexOf('class="hx-quick"'), html.indexOf('class="hx-card"'));
    assert.ok(/\/try\?[^"]*via=hero-try/.test(quick) && quick.includes('$' + AG_PRICE.photo.toFixed(2)), lang + ': on a phone the strip above the card has the free grade and the price');
  }
});

// 2026-12-22 (content issue 199): an article for a reader who builds their own system ends with the API, not the free
// grade. Every sentence of it, the link's own words too, is an approved claim of the content repository's registry
// (AG-API, AG-US-ONLY), word for word; a test key returns simulated results, so it never promises a grade.
test('the API call to action is made of approved sentences only, and its link says where it leads', () => {
  const said = CTAS['ag-api'].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').match(/[^.]+\./g).map(s => s.trim());
  assert.deepEqual(said, ['inphox Autograding has an API for uploads, grades, batches and webhooks.', 'Test API keys are free and return simulated results.',
    'The API documentation is public.', 'inphox Autograding is available to customers in the United States only.']);
  assert.deepEqual([...CTAS['ag-api'].matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m => [m[1], m[2]]), [['The API documentation is public.', 'https://autograding.inphox.net/api/docs']]);
  assert.doesNotMatch(CTAS['ag-api'], /free without an account|grade one device|get the grade back/);
});

// 2026-12-22: on an article for developers the API offer was only a text link before the FAQ. It is now also a box
// right after the article's opening, like the free-grade box, in approved sentences only.
test('an ag-api guide shows the API offer as a box after its opening: approved sentences, a tagged button to the docs, and the text link stays', async () => {
  const { CTAS, API_BOX } = await import('../src/learn/cta.js');
  const { GUIDES } = await import('../src/learn/guides.js');
  const { agDocsUrl } = await import('../src/chrome.js');
  const jsx = readFileSync(new URL('../src/learn/Learn.jsx', import.meta.url), 'utf8');
  // every word of the box, the button's label included, is a sentence the approved call to action states
  const approved = CTAS['ag-api'].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').match(/[^.]+\./g).map(s => s.trim());
  const said = [API_BOX.offer, API_BOX.terms, API_BOX.button].join(' ').match(/[^.]+\./g).map(s => s.trim());
  assert.deepEqual([...said].sort(), [...approved].sort(), 'the box says exactly the approved sentences, no more and no fewer');
  assert.equal(API_BOX.button, 'The API documentation is public.');
  assert.doesNotMatch(JSON.stringify(API_BOX), /free without an account|grade one device|\$|guarantee/i);
  // where it stands: inside the article, between the opening and the first section, only for ag-api
  const openingOf = new Function('html', 'const f = ' + /export const openingOf = ([^;]+;[^;]+;) \};/.exec(jsx)[0].replace('export const openingOf = ', '') + '; return f(html);');
  assert.deepEqual(openingOf('<p>one</p><p>two</p><h2 id="a">A</h2><p>x</p><h2>B</h2>'), ['<p>one</p><p>two</p>', '<h2 id="a">A</h2><p>x</p><h2>B</h2>']);
  assert.deepEqual(openingOf('<p>no sections</p>'), ['<p>no sections</p>', '']);
  const box = jsx.indexOf('className="lx-try is-api"');
  assert.ok(box > jsx.indexOf('openingOf(r.html)[0]') && box < jsx.indexOf('openingOf(r.html)[1]'), 'the box stands after the opening and before the rest');
  assert.match(jsx, /g\.cta !== 'ag-api' \? <div className="lx-article lx-body" dangerouslySetInnerHTML=\{\{ __html: r\.html \}\} \/>/, 'every other guide is rendered as before');
  assert.ok(jsx.includes('{API_BOX.offer}') && jsx.includes('{API_BOX.terms}') && jsx.includes('{API_BOX.button}'));
  assert.ok(jsx.includes("href={agDocsUrl(buttonOf(g, 'opening'))}"), 'the button is tagged with its article and its placement');
  // the button opens the API documentation, named for the article
  const url = new URL(agDocsUrl('learn/phone-trade-in-inspection-record-opening'));
  assert.equal(url.origin + url.pathname, 'https://autograding.inphox.net/api/docs');
  assert.equal(url.searchParams.get('via'), 'learn/phone-trade-in-inspection-record-opening');
  // the free-grade box is for 'ag' only, so an ag-api guide never shows both
  assert.match(jsx, /\{g\.cta === 'ag' \? \(\s*<aside className="lx-try" aria-label="Try inphox Autograding">/);
  // the text link before the FAQ stays, in every ag-api guide's own text
  const api = GUIDES.filter(g => g.cta === 'ag-api');
  assert.ok(api.length >= 1, 'the site has an ag-api guide');
  for (const g of api) {
    const md = readFileSync(new URL('../src/learn/content/' + g.slug + '.md', import.meta.url), 'utf8');
    assert.ok(md.includes(CTAS['ag-api'] + '\n\n## FAQ'), g.slug + ' keeps the text call to action before its FAQ');
    assert.ok(md.indexOf('\n## ') > 0, g.slug + ' has an opening and sections');
  }
});
