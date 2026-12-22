// Autograding is sold per device and needs no plan (2026-12-22). A search assistant read the pricing page as "AI grading
// needs the $150 Growth plan": the page did not say which product its plans belong to, and the structured data listed
// Autograding's credit among the plans. These checks keep the two products apart wherever a price is stated.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROUTES } from '../src/routes.js';
import { pricing, AG_NOTE } from '../src/pricing.js';
import { AG_FAQ, AG_PRICE, AG_PAY, AG_SEPARATE } from '../src/autograding/faq.js';
import { mainVals } from '../src/autograding/vals.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(root, f), 'utf8');
const route = (page, lang) => ROUTES.find(r => r.page === page && (r.lang || 'en') === lang);

test('the pricing page says its plans are Device Operations plans and that Autograding is not on them', () => {
  for (const lang of ['en', 'es']) {
    const r = route('pricing', lang);
    assert.match(r.title, /Device Operations/, lang);
    assert.match(r.description, /Device Operations/, lang);
    assert.match(r.description, /Autograding (is separate|va aparte)/, lang);
  }
  assert.match(read('src/pages/Pricing.jsx'), /<h1>inphox Device Operations plans<\/h1>/);
  assert.match(AG_NOTE.p, /not part of any inphox Device Operations plan/);
  assert.ok(AG_NOTE.p.includes(AG_PAY.en));
  const qs = pricing.faq.map(f => f.q);
  assert.ok(qs.includes('Do I need one of these plans to use Autograding?') && qs.includes('Is Autograding included in the Growth plan?'));
  assert.match(pricing.faq.find(f => /Growth plan/.test(f.q)).a, /^No\./);
});

test('the Autograding page states the price, that no plan is needed, and answers the first questions in both languages', () => {
  for (const lang of ['en', 'es']) {
    const t = mainVals(lang).t || mainVals(lang);
    const text = JSON.stringify(mainVals(lang));
    assert.ok(text.includes(AG_PAY[lang].replace(/'/g, "'")) || text.includes(AG_PAY[lang]), lang + ': how it is sold');
    assert.ok(text.includes(AG_SEPARATE[lang]), lang + ': separate from the plans');
    assert.equal(AG_FAQ[lang].length, AG_FAQ.en.length);
    assert.match(route('autograding', lang).description, /No plan|Sin plan/);
    assert.ok(t);
  }
  assert.match(AG_PAY.en, /\$0\.06 a photo, at most \$0\.10/);
  assert.deepEqual(AG_PRICE, { photo: 0.06, device: 0.10, credit: 2, minPurchase: 10 }, 'a price change is checked against production first, then changed here and in this test');
});

test('no page states another Autograding price, and "from 10 cents a device" is gone', () => {
  const walk = d => readdirSync(join(root, d)).flatMap(f => statSync(join(root, d, f)).isDirectory() ? walk(d + '/' + f) : [d + '/' + f]);
  for (const f of walk('src').filter(f => /\.(jsx?|json|tsv)$/.test(f) && !f.includes('/redesign/') && !f.includes('/learn/content/'))) {
    const body = read(f);
    assert.doesNotMatch(body, /from 10¢ a device|desde 10¢ por dispositivo/, f);
    for (const m of body.matchAll(/\$(0\.\d\d) (a|per|por) (photo|foto)/g)) assert.ok(['0.06', '0.05', '0.04'].includes(m[1]), f + ': ' + m[0]);
  }
});

test('structured data: plan prices are not offers of Autograding, and the credit is not an offer of the plans', () => {
  const pre = read('scripts/prerender.mjs');
  const block = name => pre.slice(pre.indexOf('const ' + name + ' ='), pre.indexOf('};', pre.indexOf('const ' + name + ' =')));
  assert.doesNotMatch(block('deviceOps'), /Autograding credit/);
  assert.doesNotMatch(block('inventoryApp'), /cosmetic grading,/);
  assert.match(pre, /page === 'autograding'\) g\.push\(agApp\(r\.lang \|\| 'en'\), faqPage\(AG_FAQ/);
  assert.doesNotMatch(pre, /zero data retention|cero retención/i, 'no retention claim in structured data until it is verified');
});
