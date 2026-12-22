// First-party, anonymous visit statistics (src/analytics.js) keep the cookie policy's promises (2026-11-27): nothing with
// Do Not Track or Global Privacy Control, nothing on the server render, only inphox's own app as the destination, no
// cookies, and only clean values of the keys we name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const setNav = nav => Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true, writable: true });
const realNav = globalThis.navigator;

async function withBrowser(nav, fn) {
  const store = {}, sent = [];
  const beacons = [], realFetch = globalThis.fetch;
  setNav({ ...nav, sendBeacon: (url) => { beacons.push(url); return true; } });
  globalThis.fetch = (url, options) => { sent.push({ url, options }); return Promise.resolve({}); };
  globalThis.sessionStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  globalThis.window = {};   // a browser tab: only there is a visit id made (b17-19)
  globalThis.location = { href: 'https://www.inphox.net/autograding/buyback', pathname: '/autograding/buyback', search: '?utm_source=outreach&ref=w3-acme' };
  try {
    const result = await fn(sent, store);
    assert.deepEqual(beacons, [], 'never sendBeacon: it always sends cookies');
    return result;
  } finally {
    globalThis.fetch = realFetch; setNav(realNav); delete globalThis.sessionStorage; delete globalThis.window; delete globalThis.location;
  }
}
const link = href => ({ getAttribute: () => href });

test('Do Not Track or Global Privacy Control: no visit id and nothing sent, ever', async () => {
  const { optedOut, visitId, pageViewed } = await import('../src/analytics.js');
  assert.equal(optedOut(null), true, 'no browser (the server render): nothing');
  assert.equal(optedOut({ doNotTrack: '1' }), true);
  assert.equal(optedOut({ globalPrivacyControl: true }), true);
  assert.equal(optedOut({ doNotTrack: 'yes' }), true, 'old Firefox says yes');
  assert.equal(optedOut({ msDoNotTrack: '1' }), true);
  assert.equal(optedOut({ doNotTrack: '0' }), false, 'an explicit 0 is not opted out');
  assert.equal(optedOut({}), false);
  // older browsers spelled it differently: Firefox before 32 answered 'yes', Internet Explorer / old Edge had msDoNotTrack
  assert.equal(optedOut({ doNotTrack: 'yes' }), true);
  assert.equal(optedOut({ msDoNotTrack: '1' }), true);
  assert.equal(optedOut({ doNotTrack: '0' }), false, 'an explicit 0 says tracking is fine');
  for (const nav of [{ doNotTrack: '1' }, { globalPrivacyControl: true }]) {
    await withBrowser(nav, async (sent, store) => {
      assert.equal(visitId(), '');
      pageViewed('ag-buyback', 'en');
      assert.equal(sent.length, 0);
      assert.deepEqual(store, {}, 'not even a visit id is stored');
    });
  }
});

test('a page view and a click go to inphox\'s own app only, with the page, the button and a random visit id', async () => {
  const { linkClicked } = await import('../src/analytics.js');
  await withBrowser({}, async (sent, store) => {
    linkClicked(link('https://autograding.inphox.net/?via=buyback-hero&lang=en'), 'ag-buyback');
    linkClicked(link('/es/contact?via=itad-close'), 'ag-itad');
    linkClicked(link('https://www.linkedin.com/company/inphox/'), 'about');   // not ours: not counted
    assert.equal(sent.length, 2);
    for (const s of sent) assert.equal(s.url, 'https://autograding.inphox.net/api/site-events');
    const [a, b] = sent.map(s => JSON.parse(s.options.body));
    assert.match(a.sid, /^[a-f0-9-]{36}$/);
    assert.equal(a.sid, store.inphox_sid, 'one visit id for the visit');
    assert.deepEqual(a.events, [{ name: 'site_cta_clicked', props: { page: 'ag-buyback', dest: 'app', via: 'buyback-hero' } }]);
    assert.deepEqual(b.events[0].props, { page: 'ag-itad', dest: 'contact', via: 'itad-close' });
    for (const { options } of sent) {
      assert.equal(options.method, 'POST');
      assert.equal(options.credentials, 'omit', 'no cookie of any inphox.net app rides on a visit count');
      assert.equal(options.keepalive, true, 'a click that leaves the page is still counted');
      assert.equal(options.mode, 'no-cors');
      assert.deepEqual(options.headers, { 'Content-Type': 'text/plain' }, 'a simple request: no preflight');
    }
  });
});

test('from an article, a link to a product page is counted as the article\'s call to action; from any other page it is not', async () => {
  const { linkClicked } = await import('../src/analytics.js');
  await withBrowser({}, async (sent) => {
    globalThis.location.origin = 'https://www.inphox.net';
    linkClicked(link('/autograding'), 'learn/phone-grading-scale');
    linkClicked(link('/es/diagnostics'), 'blog/factory-reset-vs-data-erasure');
    linkClicked(link('/contact'), 'learn/phonecheck-alternative');
    linkClicked(link('/learn/imei-explained'), 'learn/phone-grading-scale');   // another article: not a call to action
    linkClicked(link('/autograding'), 'home');                                 // not from an article
    linkClicked(link('https://example.com/autograding'), 'learn/phone-grading-scale');   // not our site
    assert.deepEqual(sent.map(s => JSON.parse(s.options.body).events[0]), [
      { name: 'site_cta_clicked', props: { page: 'learn/phone-grading-scale', dest: 'autograding', via: 'article' } },
      { name: 'site_cta_clicked', props: { page: 'blog/factory-reset-vs-data-erasure', dest: 'diagnostics', via: 'article' } },
      { name: 'site_cta_clicked', props: { page: 'learn/phonecheck-alternative', dest: 'contact', via: 'article' } }]);
  });
});

test('only clean values of the named keys leave the browser', async () => {
  const { payload } = await import('../src/analytics.js');
  const p = JSON.parse(payload('x', [{ name: 'site_page_viewed', props: { page: 'home', utm_source: '<script>', ref: 'w3-acme', email: 'a@b.c d' } }]));
  assert.deepEqual(p.events[0].props, { page: 'home', ref: 'w3-acme' });
  assert.equal(JSON.parse(payload('x', Array(30).fill({ name: 'site_page_viewed' }))).events.length, 10);
});

// Opus review R5 (2026-12-01): Do Not Track / GPC stops the statistics and the visit id, NOT the tags on links into the
// app (agQuery has no opt-out check; keepVisitorTags keeps utm/ref whatever the signal). This pins that behaviour so the
// policy text below can only say what the code does.
test('Do Not Track or GPC: links into the app still carry the tags, the button and the language, but no visit id', async () => {
  const { keepVisitorTags, agQuery } = await import('../src/chrome.js');
  for (const nav of [{ doNotTrack: '1' }, { globalPrivacyControl: true }]) {
    globalThis.window = {};   // visitorTags() reads storage only in a browser
    try { await withBrowser(nav, async (sent, store) => {
      keepVisitorTags('?utm_source=outreach&utm_campaign=w3&ref=w3-acme');
      assert.ok(store.inphox_ag_utm && store.inphox_ag_ref, 'the tags are kept in session storage whatever the signal');
      const q = Object.fromEntries(new URLSearchParams(agQuery('buyback-hero', 'en', 'w3-acme')));
      assert.equal(q.utm_source, 'outreach'); assert.equal(q.ref, 'w3-acme');
      assert.equal(q.via, 'buyback-hero'); assert.equal(q.lang, 'en');
      assert.equal(q.sid, undefined, 'no visit id');
      assert.equal(sent.length, 0, 'no statistics');
    }); } finally { delete globalThis.window; }
  }
});

test('the cookie policy says what is counted and exactly what Do Not Track and GPC stop, in both languages', () => {
  const en = readFileSync(new URL('../src/legal/cookies.txt', import.meta.url), 'utf8');
  const es = readFileSync(new URL('../src/legal/es/cookies.txt', import.meta.url), 'utf8');
  assert.doesNotMatch(en, /sends nothing at all|stored without cookies, IP address|never added to a sales or marketing/);
  assert.doesNotMatch(es, /el sitio web no envía nada\.|sin cookies, sin dirección IP|nunca se agregan a un sistema de ventas/);
  assert.match(en, /Do Not Track or Global Privacy Control, the website sends no visit statistics and makes no visit id; its links into inphox Autograding still carry/);
  assert.match(en, /random visit id/);
  assert.match(en, /internet address/);
  assert.match(es, /No rastrear o Control Global de Privacidad, el sitio web no envía estadísticas de visitas y no crea un identificador de visita; sus enlaces hacia inphox Autograding siguen llevando/);
});

test('the Spanish privacy policy is the same version as the English one and has the corrected paragraphs', () => {
  const ver = f => /^Version: (\S+)/.exec(readFileSync(new URL(f, import.meta.url), 'utf8'))[1];
  assert.equal(ver('../src/legal/es/privacy.txt'), ver('../src/legal/privacy.txt'));
  const es = readFileSync(new URL('../src/legal/es/privacy.txt', import.meta.url), 'utf8');
  assert.doesNotMatch(es, /no cambia nada/);
  for (const fact of ['Estadísticas de visitas al sitio web.', 'BSSID', 'dirección IP de Wi-Fi', 'altitud', 'Cuando empieza una sesión de prueba'])
    assert.ok(es.includes(fact), fact);
  const paras = f => readFileSync(new URL(f, import.meta.url), 'utf8').split('\n\n').length;
  assert.equal(paras('../src/legal/es/privacy.txt'), paras('../src/legal/privacy.txt') + 1, 'one paragraph each, plus the translation note');
});

test('statistics never get in the way: a browser without fetch, or one whose fetch fails, does not throw', async () => {
  const { linkClicked } = await import('../src/analytics.js');
  await withBrowser({}, async () => {
    for (const broken of [undefined, () => { throw new TypeError('blocked'); }, () => Promise.reject(new Error('offline'))]) {
      globalThis.fetch = broken;
      linkClicked(link('/contact?via=itad-close'), 'ag-itad');
    }
    await new Promise(done => setImmediate(done));
  });
});

test('a page reached by a click inside the site still carries the tags the visitor arrived with', async () => {
  await withBrowser({}, async (sent) => {
    const { pageViewed } = await import('../src/analytics.js');
    const { keepVisitorTags } = await import('../src/chrome.js');
    globalThis.location = { href: 'https://www.inphox.net/learn/a?utm_source=linkedin&utm_campaign=g07&ref=w3-acme', pathname: '/learn/a', search: '?utm_source=linkedin&utm_campaign=g07&ref=w3-acme' };
    keepVisitorTags(location.search);   // main.jsx does this once, on landing
    globalThis.location = { href: 'https://www.inphox.net/autograding', pathname: '/autograding', search: '' };
    pageViewed('autograding', 'en');
    const props = JSON.parse(sent.at(-1).options.body).events[0].props;
    assert.deepEqual([props.utm_source, props.utm_campaign, props.ref], ['linkedin', 'g07', 'w3-acme']);
    // a visitor who brought no tags sends none: the website's own tags are for links into the app, not for page views
    sessionStorage.setItem('inphox_ag_utm', 'null'); sessionStorage.setItem('inphox_ag_ref', '');
    globalThis.location = { href: 'https://www.inphox.net/pricing', pathname: '/pricing', search: '' };
    pageViewed('pricing', 'en');
    const plain = JSON.parse(sent.at(-1).options.body).events[0].props;
    assert.deepEqual([plain.utm_source, plain.utm_campaign, plain.ref], [undefined, undefined, undefined]);
  });
});
