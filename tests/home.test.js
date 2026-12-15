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

  test('every how-it-works still exists in public/', () => {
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

  test('hero: the phone holds a real H1, Start free first, See plans second, the trust line under it', () => {
    const html = render({ page: 'home' });
    const main = html.slice(html.indexOf('<main'));
    assert.match(main, /<h1 class="hp-h1">Inventory, repair and sales software for used phone shops\.<\/h1><p class="hp-p">One system from intake to shipped order\.</);
    assert.equal((main.match(/<h1[ >]/g) || []).length, 1, 'one H1 on the page');
    // Chris 10-27: the phone and its easter eggs (swipe up: home screen, Box it game) stay on the home page.
    assert.match(main, /hp-phone/);
    assert.match(main, /class="hp-home/);
    const hero = main.slice(0, main.indexOf('hm-proof'));
    assert.match(hero, /class="hv-2 hp-join"[^>]*>Start free</);
    assert.ok(hero.indexOf('>Start free<') < hero.indexOf('>See plans<') && hero.indexOf('>See plans<') < hero.indexOf('Free plan: 25 device checks a month'));
  });

  test('order: hero, what inphox is, proof, its three parts, how it works, after the sale, station, plans, questions, close', () => {
    const html = render({ page: 'home' });
    const at = s => { const i = html.indexOf(s); assert.ok(i > 0, s); return i; };
    const order = ['hm-hero', 'id="hm-what"', 'hm-proof', 'id="hm-part-inventory"', 'id="hm-part-repairs"', 'id="hm-part-sales"', 'id="how"', 'id="hm-after"', 'st-root', 'id="hm-plans"', 'id="hm-faq"', 'id="hm-close"'].map(at);
    assert.deepEqual(order, [...order].sort((a, b) => a - b));
  });

  test('the 3D walkthrough plays in the browser; the server page (and animation off) shows the stills', () => {
    const html = render({ page: 'home' });
    assert.ok(html.includes('Play the walkthrough'));
    assert.ok(!html.includes('sx-root'));
    assert.ok(render({ page: 'home', walk: true }).includes('Turn the animation off'));
  });

  test('plan cards: Free, Basics and Growth from pricing.js, linking to the hub (Contact while sign-up is closed), then Compare all plans', async () => {
    const { signupOpen } = await import('../src/config.js');
    const html = render({ page: 'home' });
    const plans = html.slice(html.indexOf('id="hm-plans"'), html.indexOf('id="hm-faq"'));
    assert.deepEqual([...plans.matchAll(/class="pl-name">([^<]+)</g)].map(m => m[1]), ['Always Free', 'Basics', 'Growth']);
    for (const [code, price] of [['free', '$0'], ['basics', '$30'], ['growth', '$150']]) {
      assert.ok(plans.includes(signupOpen ? `href="https://home.inphox.net/signup?plan=${code}"` : 'href="/contact"'), code);
      assert.ok(plans.includes(`<b>${price}</b>`), price);
    }
    assert.ok(plans.includes('Compare all plans'));
    assert.ok(!plans.includes('Max'));
  });

  test('testimonials stay hidden while there are no verified quotes', () => {
    assert.ok(!render({ page: 'home' }).includes('Heard at the counter'));
  });
});
