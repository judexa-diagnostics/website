// Which article brings people in. The site's own anonymous statistics (src/analytics.js) already count a click with the
// article's page; these tests keep the two things that make the numbers readable per article: every article button
// carries the article's own name into the app, and our own checks of the site can be left out.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const setNav = nav => Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true, writable: true });
const realNav = globalThis.navigator;
async function withBrowser(search, fn) {
  const store = {}, sent = [], realFetch = globalThis.fetch;
  setNav({});
  globalThis.fetch = (url, options) => { sent.push(JSON.parse(options.body)); return Promise.resolve({}); };
  globalThis.sessionStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  globalThis.window = {};
  globalThis.location = { href: 'https://www.inphox.net/learn/phone-grading-scale' + search, origin: 'https://www.inphox.net', pathname: '/learn/phone-grading-scale', search };
  try { return await fn(sent, store); }
  finally { globalThis.fetch = realFetch; setNav(realNav); delete globalThis.sessionStorage; delete globalThis.window; delete globalThis.location; }
}
const link = href => ({ getAttribute: () => href });
// what the app does with a button's name (autograding service/app/analytics.py page_slug): the page is everything before the last hyphen
const appPageOf = via => (via.includes('-') ? via.slice(0, via.lastIndexOf('-')) : 'autograding');

test('every article button names its own article, in the form the app reads back as the article\'s page', async () => {
  const { GUIDES } = await import('../src/learn/guides.js');
  const { pageFromPath } = await import('../src/routes.js');
  const jsx = readFileSync(new URL('../src/learn/Learn.jsx', import.meta.url), 'utf8');
  const buttonOf = new Function('g', 'spot', 'return ' + /export const buttonOf = \(g, spot\) => ([^;]+);/.exec(jsx)[1]);
  assert.ok(GUIDES.length > 50);
  for (const g of GUIDES) for (const spot of ['top', 'close']) {
    const via = buttonOf(g, spot);
    assert.equal(appPageOf(via), pageFromPath(g.path), via + ' is credited to the page its views are counted under');
    assert.match(via, /^[A-Za-z0-9_.:/#?=&%-]{1,80}$/, via + ' is a value the app keeps');
  }
  assert.ok(jsx.includes("agTryUrl(buttonOf(g, 'top'))") && jsx.includes("<CtaBand via={buttonOf(g, 'close')} />"), 'both article buttons use it');
  assert.ok(!/agTryUrl\('guide|via=\{'guide/.test(jsx), 'no button shared by every article');
});

test('the article\'s main button is counted with its article, its destination and its own name', async () => {
  const { linkClicked } = await import('../src/analytics.js');
  const { agTryUrl } = await import('../src/chrome.js');
  await withBrowser('', async sent => {
    linkClicked(link(agTryUrl('learn/phone-grading-scale-top')), 'learn/phone-grading-scale');
    linkClicked(link('https://autograding.inphox.net/api/docs'), 'learn/phone-trade-in-inspection-record');
    linkClicked(link('/diagnostics'), 'learn/imei-explained');
    assert.deepEqual(sent.map(s => s.events[0].props), [
      { page: 'learn/phone-grading-scale', dest: 'app', via: 'learn/phone-grading-scale-top' },
      { page: 'learn/phone-trade-in-inspection-record', dest: 'docs', via: 'learn/phone-trade-in-inspection-record-text' },
      { page: 'learn/imei-explained', dest: 'diagnostics', via: 'article' }]);
    const q = new URLSearchParams(new URL(agTryUrl('learn/phone-grading-scale-top')).search);
    assert.equal(q.get('via'), 'learn/phone-grading-scale-top', 'and the link itself carries the name into the app');
  });
});

test('our own checks: a visit opened with utm_source=internal or test counts nothing, on that page or the next', async () => {
  const { linkClicked, pageViewed, ownVisit } = await import('../src/analytics.js');
  const { keepVisitorTags, agTryUrl } = await import('../src/chrome.js');
  for (const tag of ['internal', 'test', 'Internal']) {
    await withBrowser('?utm_source=' + tag, async (sent, store) => {
      keepVisitorTags(globalThis.location.search);      // what main.jsx does when the page loads
      assert.equal(ownVisit(), true);
      pageViewed('learn/phone-grading-scale', 'en');
      linkClicked(link('/autograding'), 'learn/phone-grading-scale');
      globalThis.location.search = '';                  // a later page of the same visit has no tag in its address
      globalThis.location.pathname = '/autograding';
      assert.equal(ownVisit(), true, 'the tag is kept for the visit');
      pageViewed('autograding', 'en');
      linkClicked(link('https://autograding.inphox.net/?via=hero'), 'autograding');
      assert.deepEqual(sent, []);
      assert.equal(store.inphox_sid, undefined, 'not even a visit id is made');
      assert.equal(new URLSearchParams(new URL(agTryUrl('hero')).search).get('utm_source'), tag, 'and the app is told, so it leaves the trial out too');
    });
  }
});

test('a visitor is still counted: any other source, or none, is not ours', async () => {
  const { linkClicked, ownVisit } = await import('../src/analytics.js');
  const { keepVisitorTags } = await import('../src/chrome.js');
  for (const search of ['', '?utm_source=linkedin', '?utm_source=internal-news', '?utm_campaign=internal', '?ref=test']) {
    await withBrowser(search, async sent => {
      keepVisitorTags(search);
      assert.equal(ownVisit(), false, search);
      linkClicked(link('/autograding'), 'learn/phone-grading-scale');
      assert.equal(sent.length, 1, search);
    });
  }
});

test('clicks on the API offer are counted by placement: the box after the opening and the text link are told apart, per article', async () => {
  const { agDocsUrl } = await import('../src/chrome.js');
  await withBrowser('', async sent => {
    const { linkClicked } = await import('../src/analytics.js');
    const page = 'learn/phone-trade-in-inspection-record';
    linkClicked(link(agDocsUrl(page + '-opening')), page);                       // the box's button
    linkClicked(link('https://autograding.inphox.net/api/docs'), page);          // the text link before the FAQ
    linkClicked(link('/autograding'), page);                                     // a product link from the article, named as before
    linkClicked(link('https://autograding.inphox.net/api/docs'), 'autograding'); // the same docs link on a page that is not an article
    const got = sent.map(s => s.events[0].props).map(p => [p.dest, p.via, p.page]);
    assert.deepEqual(got, [['docs', page + '-opening', page], ['docs', page + '-text', page], ['autograding', 'article', page], ['docs', undefined, 'autograding']]);
    for (const via of [got[0][1], got[1][1]]) assert.equal(appPageOf(via), page, 'the app reads both back as the article\'s own page');
  });
});

// The app keeps an article's name on a graded free trial only in this shape (its CLEAN_PAGE, app pull request 23):
// lower-case words and digits joined by hyphens, under learn/, blog/ or guides/ at most, 80 characters at most. A name
// outside it is stored as "(other)" and that trial can never be credited to its article again. The button's name must
// end with a hyphen and the spot, because the app reads the page as everything before the last hyphen.
test('every article name and button name fits the shape the app keeps, so no graded trial is stored as "(other)"', async () => {
  const { GUIDES } = await import('../src/learn/guides.js');
  const learn = readFileSync(new URL('../src/learn/Learn.jsx', import.meta.url), 'utf8');
  assert.match(learn, /export const buttonOf = \(g, spot\) => g\.path\.slice\(1\) \+ '-' \+ spot;/, 'a button is named page-spot');
  const spots = [...new Set([...learn.matchAll(/buttonOf\(g, '([^']+)'\)/g)].map(m => m[1]))];
  assert.ok(spots.length >= 3 && spots.every(s => /^[a-z]+$/.test(s)), 'a spot is one lower-case word, so the last hyphen is the one before it: ' + spots);
  const KEPT = /^(?=.{1,80}$)(?:(?:learn|blog|guides)\/)?[a-z0-9]+(?:-[a-z0-9]+)*$/;
  assert.ok(GUIDES.length > 50);
  for (const g of GUIDES) {
    const page = g.path.slice(1);
    assert.match(page, KEPT, `${page} would be stored as "(other)"`);
    for (const s of spots) {
      const via = page + '-' + s;
      assert.ok(via.length <= 80, `${via} is longer than the 80 characters the app accepts`);
      assert.equal(via.slice(0, via.lastIndexOf('-')), page, 'the app reads the page back from the button name');
    }
  }
  assert.doesNotMatch('learn/Phone_Grading', KEPT);
  assert.doesNotMatch('learn/glossary/imei', KEPT);
});
