// The Autograding page is generated HTML put into the page with dangerouslySetInnerHTML (pages/Autograding.jsx). That is
// safe only while every value the template prints goes through its escaper, and the only value a visitor controls (?ref=)
// is cleaned before it gets there. These tests pin both, so a regenerated template cannot quietly print raw text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderHero, renderMain } from '../src/autograding/template.js';
import { heroVals, mainVals } from '../src/autograding/vals.js';
import { autogradingHtml } from '../src/pages/autogradingHtml.js';

const HOSTILE = '"\'><img src=x onerror=alert(1)><script>alert(2)</script><a href="javascript:alert(3)">';
const BENIGN = 'plain words';

/** The same values with every piece of text replaced (numbers, booleans and functions kept). */
function withEveryText(value, text) {
  if (typeof value === 'string') return text;
  if (Array.isArray(value)) return value.map(item => withEveryText(item, text));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withEveryText(item, text)]));
  }
  return value;
}

/** The markup's shape: each tag name with its attribute names, in order. Attribute values and text are left out. */
function markupShape(html) {
  const tags = html.match(/<\/?[a-zA-Z][\w:-]*(?:\s+[\w:-]+(?:="[^"]*")?)*\s*\/?>/g) || [];
  return tags.map(tag => tag.replace(/="[^"]*"/g, '').replace(/\s+/g, ' '));
}

const render = (lang, text) => {
  const hero = renderHero(withEveryText(heroVals(lang), text));
  return renderMain(withEveryText(mainVals(lang), text), hero);
};

for (const lang of ['en', 'es']) {
  test(`hostile copy in every text value adds no tag and no attribute to the ${lang} Autograding page`, () => {
    assert.deepEqual(markupShape(render(lang, HOSTILE)), markupShape(render(lang, BENIGN)));
  });

  test(`hostile copy never comes out as markup on the ${lang} page`, () => {
    const html = render(lang, HOSTILE);
    assert.doesNotMatch(html, /<script|<img src=x/i);
    assert.ok(!markupShape(html).some(tag => / on[a-z]+(\s|>|\/)/i.test(tag)), 'no event-handler attribute');
    assert.match(html, /&lt;script&gt;/, 'the hostile text is shown as text');
  });
}

// Review b17 #1: the shape check reads only tags whose attributes are all double-quoted; a tag it cannot read would drop out
// of both shapes and compare equal. So every tag must be readable, and a single quote in a value is escaped too.
test('every tag on the Autograding page is one the shape check can read (attributes double-quoted)', () => {
  for (const lang of ['en', 'es']) {
    for (const html of [autogradingHtml(lang, 'w2-acme'), render(lang, HOSTILE)]) {
      assert.equal(markupShape(html).length, (html.match(/<\/?[a-zA-Z]/g) || []).length);
    }
  }
});

test('a single quote in a value is escaped, so a single-quoted attribute in a regenerated template stays closed', () => {
  const html = render('en', HOSTILE);
  assert.match(html, /&quot;&#39;&gt;&lt;img src=x/);
});

test('a hostile ?ref= reaches the page only escaped (the visit keeps a cleaned ref; this is the second wall)', () => {
  for (const lang of ['en', 'es']) {
    const html = autogradingHtml(lang, HOSTILE);
    assert.deepEqual(markupShape(html), markupShape(autogradingHtml(lang, 'w2-acme')));
    assert.doesNotMatch(html, /<script|href="javascript:/i);
  }
});

test('every address on the Autograding page is the app over https, a site path, an anchor or mailto', () => {
  for (const lang of ['en', 'es']) {
    // The addresses themselves are build-time constants (vals.js) plus the cleaned ref and visit tags; escaping cannot stop a
    // javascript: address, so this pins where every one may point.
    for (const html of [autogradingHtml(lang, 'w2-acme'), autogradingHtml(lang, HOSTILE)]) {
      const addresses = [...html.matchAll(/\s(?:href|src|action|formaction|xlink:href)="([^"]*)"/g)].map(m => m[1]);
      assert.ok(addresses.length > 10, 'the page has its links');
      for (const address of addresses) {
        assert.match(address, /^(https:\/\/autograding\.inphox\.net[/?#]|https:\/\/www\.linkedin\.com\/|\/(?!\/)|#|mailto:)/, address);
      }
    }
  }
});
