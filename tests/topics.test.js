// Topic pages (src/topics.js) and the home page's questions (src/home.js homeFaq): each exists in English and Spanish
// with the same shape, links only to pages the site has, and is a real route in both languages (SEO pass 2026-12-08).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/topics.js';
import { homeFaq } from '../src/home.js';
import { ROUTES, PAGES, pathFor } from '../src/routes.js';

test('every topic page is a route in English and Spanish, with a title and description of its own', () => {
  assert.ok(TOPICS.length >= 3);
  for (const t of TOPICS) {
    const routes = ROUTES.filter(r => r.page === t.page);
    assert.equal(routes.length, 2, `${t.page}: English and Spanish routes`);
    assert.equal(pathFor(t.page, 'es'), '/es' + t.path);
    for (const lang of ['en', 'es']) for (const k of ['crumb', 'title', 'description', 'kicker', 'h1', 'lead', 'also']) assert.ok(t[lang][k], `${t.page} ${lang}.${k}`);
    assert.notEqual(t.en.h1, t.es.h1);
  }
});

test('the Spanish topic page says what the English one says: the same sections and the same links', () => {
  for (const t of TOPICS) {
    assert.equal(t.es.sections.length, t.en.sections.length, t.page);
    t.en.sections.forEach((s, i) => {
      const e = t.es.sections[i];
      assert.equal(e.p.length, s.p.length, `${t.page} section ${i + 1}: paragraphs`);
      assert.deepEqual(e.to ? e.to[0] : null, s.to ? s.to[0] : null, `${t.page} section ${i + 1}: link`);
    });
    assert.deepEqual(t.es.links.map(l => l[0]), t.en.links.map(l => l[0]), t.page);
  }
});

test('topic pages and the home questions link only to pages the site has', () => {
  for (const t of TOPICS) for (const lang of ['en', 'es']) {
    for (const to of [...t[lang].sections.filter(s => s.to).map(s => s.to[0]), ...t[lang].links.map(l => l[0])]) {
      assert.ok(PAGES.includes(to), `${t.page} ${lang} links to ${to}`);
      assert.notEqual(to, t.page, `${t.page} links to itself`);
    }
  }
  for (const lang of ['en', 'es']) for (const f of homeFaq(lang).items) if (f.to) assert.ok(PAGES.includes(f.to[0].slice(1)), `home question links to ${f.to[0]}`);
});

test('the home questions are the same set in both languages, and none repeats', () => {
  const en = homeFaq('en').items, es = homeFaq('es').items;
  assert.equal(es.length, en.length);
  assert.ok(en.length >= 6);
  en.forEach((f, i) => assert.deepEqual(es[i].to ? es[i].to[0] : null, f.to ? f.to[0] : null));
  assert.equal(new Set(en.map(f => f.q)).size, en.length);
});

test('NIST: the site never claims a NIST certification', () => {
  const said = JSON.stringify([TOPICS, homeFaq('en'), homeFaq('es')]);
  assert.doesNotMatch(said, /NIST[- ]certified|certified by NIST|certificado por NIST/i);
  assert.match(said, /does not claim NIST certification/);
});
