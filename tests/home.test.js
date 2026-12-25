// Home page redesign (issue #11, W2–W5): hero, proof, short story, plan cards, no unsourced quotes.
// Rendered through Vite's SSR loader like tests/pricing.test.js.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
for (const k of ['VITE_PLATFORM_URL', 'VITE_BILLING_BASE_URL', 'VITE_SHOP_DOMAIN', 'VITE_HUB_URL']) delete process.env[k];
const text = html => html.replaceAll('&#x27;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&');

describe('home data', async () => {
  const P = await import('../src/pricing.js');
  const H = await import('../src/home.js');
  const free = P.findPlan('free');

  test('the trust line is built from the Free plan and names no overage rate', () => {
    assert.deepEqual(P.trustLine(), [
      `Always Free plan: ${free.checksIncluded} device checks a month`, 'prepaid and overage plans available', 'card required, never charged within 25 checks'
    ]);
    assert.equal(P.trustLine()[0], 'Always Free plan: 25 device checks a month');
  });

  test('the home plan cards are the same plan objects as the Plans page (Free, Basics, Growth)', () => {
    const t = P.teaserPlans();
    assert.deepEqual(t.map(p => p.code), ['free', 'basics', 'growth']);
    t.forEach((p, i) => assert.equal(p, P.pricing.plans[i])); // same objects, not copies
  });

  test('proof facts quote pricing.js, not typed-in numbers', () => {
    const last = H.proofFacts().at(-1);
    assert.equal(last.k, `${P.pricing.plans.length} plans`);
    assert.match(last.d, /from \$0 a month, prepaid and overage plans available/);
    assert.ok(!last.d.includes(`$${P.OVERAGE_PER_CHECK.toFixed(2)}`), 'the site names no overage rate');
  });

  test('no unsourced testimonials anywhere in src/', () => {
    assert.deepEqual(H.VERIFIED_QUOTES, []);
    const files = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : [p]; });
    for (const f of files(join(root, 'src')).filter(f => /\.(jsx?)$/.test(f))) {
      assert.doesNotMatch(readFileSync(f, 'utf8'), /Second Signal Phones|FixFirst Electronics|CellPoint Kiosks|Heard at the counter'|Operations lead · Northgate/, f);
    }
  });

  test('every how-it-works still exists in public/ (old home data, kept for the stills)', () => {
    for (const s of H.HOW_STEPS) assert.ok(statSync(join(root, 'public', s.img)).size > 10000, s.img);
  });
});

describe('home rendered', () => {
  let server, render;
  before(async () => {
    const { createServer } = await import('vite');
    const envDir = mkdtempSync(join(tmpdir(), 'inphox-env-'));
    server = await createServer({ root, envDir, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false } });
    server.__envDir = envDir;
    const { createElement } = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { default: SiteLogic } = await server.ssrLoadModule('/src/SiteLogic.js');
    const { default: Layout } = await server.ssrLoadModule('/src/Layout.jsx');
    render = state => {
      const logic = new SiteLogic({});
      logic.state = { ...logic.state, ...state };
      return text(renderToStaticMarkup(createElement(Layout, { v: logic.renderVals() })));
    };
  });
  after(async () => { await server.close(); rmSync(server.__envDir, { recursive: true, force: true }); });

  // The Dec 2026 redesign (founder brief): positioning line as the H1, the $2.00 offer and Book a demo, real app
  // screens instead of 3D, problems, how it works, industries, pricing, FAQ, close.
  test('hero: the positioning line is the one H1, then Start free and Book a demo, then both offers as separate sentences', async () => {
    const { FREE_OFFER, OFFER, FREE_CTA, OFFER_CTA } = await import('../src/site/facts.js');
    const html = render({ page: 'home' });
    const main = html.slice(html.indexOf('<main'));
    assert.match(main, /<h1[^>]*>The all-in-one device operations platform for used-electronics businesses\.<\/h1>/);
    assert.equal((main.match(/<h1[ >]/g) || []).length, 1, 'one H1 on the page');
    const hero = main.slice(0, main.indexOf('id="probs-h"'));
    assert.ok(hero.indexOf('>' + FREE_CTA + '<') > 0 && hero.indexOf('>' + FREE_CTA + '<') < hero.indexOf('>Book a demo<'));
    assert.ok(hero.includes(FREE_OFFER) && hero.includes(OFFER), 'both offers are stated, each on its own');
    assert.ok(!hero.includes('>' + OFFER_CTA + '<'), 'the hero button is Start free, not the Autograding credit');
    assert.doesNotMatch(hero, /start free (with|and|plus)[^.<]{0,30}\$2/i, 'the two offers are never joined');
    assert.ok(hero.includes('src="/assets/ui/stock-list.webp"'), 'a real app screen, not a 3D scene');
    assert.ok(!html.includes('sx-root') && !html.includes('st-root') && !html.includes('hp-phone'), 'no 3D walkthrough, station or phone game on the home page');
  });

  test('order: hero, problems, how it works, industries, pricing, FAQ, close', () => {
    const html = render({ page: 'home' });
    const at = s => { const i = html.indexOf(s); assert.ok(i > 0, s); return i; };
    const order = ['id="hero-h"', 'id="probs-h"', 'id="how-h"', 'id="ind-h"', 'id="home-plans-h"', 'id="home-faq"', 'id="cta-home-close"'].map(at);
    assert.deepEqual(order, [...order].sort((a, b) => a - b));
  });

  test('problems pair a shop pain with the feature that fixes it, and every industry page is linked', async () => {
    const { HOME_PROBLEMS } = await import('../src/site/home.js');
    const { INDUSTRY_PAGES } = await import('../src/site/industries.js');
    assert.ok(HOME_PROBLEMS.length >= 4 && HOME_PROBLEMS.length <= 6);
    const html = render({ page: 'home' });
    for (const i of INDUSTRY_PAGES) assert.ok(html.includes(`href="/industries/${i.slug}"`), i.slug);
  });

  test('pricing teaser: Always Free, Basics, Growth and Max from pricing.js, the Autograding credit and Enterprise', () => {
    const html = render({ page: 'home' });
    const plans = html.slice(html.indexOf('id="home-plans-h"'), html.indexOf('id="home-faq"'));
    for (const s of ['Always Free', '$0 / month', '25 device checks a month', 'Basics', '$30 / month', '125 device checks a month', 'Growth', '$150 / month', 'Max', '$500 / month', '5,000 device checks a month', '$2.00 credit', 'Enterprise', 'Compare all plans']) assert.ok(plans.includes(s), s);
  });

  test('testimonials stay hidden while there are no verified quotes', () => {
    assert.ok(!render({ page: 'home' }).includes('Heard at the counter'));
  });
});
