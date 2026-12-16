// /inventory, /repairs, /sales, and the written sections of the home page and /platform (2026-12-14): complete in both
// languages, long enough to be useful, plain words, plan numbers from pricing.js, real pictures, and markup that says
// the same as the page.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCT_COPY, productWords } from '../src/product/copy.js';
import { HOME_COPY } from '../src/homeCopy.js';
import { PLATFORM_COPY } from '../src/platformCopy.js';
import { ROUTES, pathFor, productOf } from '../src/routes.js';
import { findPlan, money } from '../src/pricing.js';
import { changedUrls, payload, readKey, SITE } from '../scripts/indexnow.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const PAGES = ['inventory', 'repairs', 'sales'], LANGS = ['en', 'es'];
const strings = v => { const out = []; const walk = x => { if (typeof x === 'string') out.push(x); else if (x && typeof x === 'object') Object.entries(x).forEach(([k, y]) => k !== 'shot' && k !== 'id' && walk(y)); }; walk(v); return out; };
const plain = s => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const COPY = lang => [...PAGES.map(p => [p, PRODUCT_COPY[p][lang]]), ['home', HOME_COPY[lang]], ['platform', PLATFORM_COPY[lang]]];
const count = s => s.split(/\s+/).filter(Boolean).length;

test('each product page has an English and a Spanish address and belongs to the shop product', () => {
  for (const p of PAGES) {
    assert.equal(pathFor(p), '/' + p);
    assert.equal(pathFor(p, 'es'), '/es/' + p);
    assert.equal(productOf(p), 'inv');
    for (const r of ROUTES.filter(r => r.page === p)) {
      assert.match(r.updated, /^\d{4}-\d{2}-\d{2}$/, p + ': a date for the sitemap');
      assert.ok(r.description.length >= 140 && r.description.length <= 160, `${r.path}: description of ${r.description.length}`);
    }
  }
});

test('800 to 1,200 words a page, the same sections and questions in both languages', () => {
  for (const p of PAGES) {
    for (const l of LANGS) { const n = count(productWords(p, l)); assert.ok(n >= 800 && n <= 1200, `${p} ${l}: ${n} words`); }
    const { en, es } = PRODUCT_COPY[p];
    assert.deepEqual(es.sections.map(s => s.id), en.sections.map(s => s.id), p);
    assert.equal(es.faq.length, en.faq.length, p);
    assert.ok(en.faq.length >= 3 && en.faq.length <= 5, p);
    assert.notEqual(es.lead, en.lead);
  }
  for (const x of HOME_COPY.en.parts) { const n = count(plain(x.p.join(' '))); assert.ok(n >= 60 && n <= 120, `home ${x.id}: ${n} words`); }
});

test('the page says the words people search for', () => {
  const says = (copy, list) => { const t = strings(copy).join(' ').toLowerCase(); for (const s of list) assert.ok(t.includes(s), s); };
  says(HOME_COPY.en, ['used phone inventory software', 'all-in-one software for phone stores']);
  says(PRODUCT_COPY.inventory.en, ['used phone inventory software', 'imei inventory tracking', 'inventory management']);
  says(PRODUCT_COPY.repairs.en, ['phone repair shop software', 'cell phone repair ticket software', 'repair work order software']);
  says(PRODUCT_COPY.sales.en, ['phone wholesale and resale sales software', 'sales orders for used phones', 'invoicing for phone resellers', 'selling phone lots to dealers']);
});

test('plain words: no hype, no dashes or semicolons, the brand in lower case, short sentences', () => {
  const hype = /revolutioni|game-changing|cutting-edge|seamless|streamline|\bunlock\b|unlocking|transform|empower|robust|leverage|best-in-class|industry-leading|next level|delve|utilize|testament|pivotal/i;
  for (const l of LANGS) for (const [name, copy] of COPY(l)) for (const s of strings(copy).map(plain)) {
    assert.doesNotMatch(s, hype, name);
    assert.doesNotMatch(s, /[—–;]/, `${name} ${l}: ${s}`);
    for (const m of s.matchAll(/inphox/gi)) assert.equal(m[0], 'inphox', `${name} ${l}: ${s}`);
    if (l === 'en') {
      assert.doesNotMatch(s, /\b(can|don|won|isn|doesn|aren|didn|couldn|wouldn)'t\b|\b(you|we|they)'(re|ve|ll)\b|\bit's\b/i, `${name}: a contraction: ${s}`);
      for (const line of s.split(/(?<=[.?!:])\s+/)) assert.ok(count(line) <= 25, `${name}: ${count(line)} words: ${line}`);
    }
  }
});

test('plan facts come from pricing.js: Repairs is an add-on and is never called included', () => {
  const price = money(findPlan('basics').repairsAddon);
  for (const l of LANGS) {
    assert.ok(PRODUCT_COPY.repairs[l].lead.includes(price));
    assert.ok(PRODUCT_COPY.repairs[l].faq[0].a.startsWith('No.'));
    const rows = PRODUCT_COPY.inventory[l].sections.find(s => s.id === 'plans').table.rows;
    assert.deepEqual(rows.map(r => r[1]), ['free', 'basics', 'growth', 'max'].map(c => money(findPlan(c).price)));
  }
});

test('every picture exists and says what it shows in both languages; every link goes to a page', () => {
  const paths = new Set(ROUTES.map(r => r.path));
  for (const p of PAGES) for (const l of LANGS) {
    const t = PRODUCT_COPY[p][l];
    for (const x of [t, ...t.sections].map(s => s.shot).filter(Boolean)) {
      assert.ok(existsSync(join(root, 'public', x.src)), x.src);
      assert.ok(x.en.length > 30 && x.es.length > 30 && x.en !== x.es, x.src);
    }
  }
  for (const l of LANGS) for (const [name, copy] of COPY(l)) for (const m of strings(copy).join(' ').matchAll(/\]\(([^)]+)\)/g)) assert.ok(paths.has(m[1]), `${name}: ${m[1]}`);
  for (const [page, want] of [['inventory', ['/repairs', '/sales', '/autograding', '/pricing']], ['repairs', ['/inventory', '/sales', '/pricing']], ['sales', ['/inventory', '/repairs', '/pricing', '/contact']]]) {
    const t = strings(PRODUCT_COPY[page].en).join(' ');
    for (const w of want) assert.ok(t.includes(`](${w})`), `${page} links to ${w}`);
  }
});

describe('rendered', () => {
  let server, render;
  before(async () => {
    const { createServer } = await import('vite');
    const envDir = mkdtempSync(join(tmpdir(), 'inphox-env-'));
    server = await createServer({ root, envDir, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false } });
    server.__envDir = envDir;
    ({ render } = await server.ssrLoadModule('/src/entry-server.jsx'));
  });
  after(async () => { await server.close(); rmSync(server.__envDir, { recursive: true, force: true }); });
  const main = html => html.slice(html.indexOf('<main'), html.indexOf('</main>'));

  test('a product page: one H1, Start free to /start, Talk to us to /contact, links in the reader\'s language', () => {
    for (const p of PAGES) for (const l of LANGS) {
      const html = main(render(p, l)), es = l === 'es' ? '/es' : '';
      assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
      assert.ok(html.includes(PRODUCT_COPY[p][l].h1));
      assert.match(html, new RegExp(`class="ix-btn is-primary" href="${es}/start"`));
      assert.match(html, new RegExp(`class="ix-btn" href="${es}/contact"`));
      for (const f of PRODUCT_COPY[p][l].faq) assert.ok(html.includes(`<summary>${f.q}</summary>`), f.q);
      if (l === 'es') assert.doesNotMatch(html, /href="\/(?!es\b)/, p + ': every link on a Spanish page stays in Spanish');
    }
  });

  test('home: the mockup is out of snippets and out of the reading order, with one sentence in its place', () => {
    const html = main(render('home'));
    assert.match(html, /Screenshot of the inphox inventory screen<\/p><div aria-hidden="true" data-nosnippet="">/);
    for (const p of PAGES) assert.ok(html.includes(`href="/${p}"`), p);
    assert.match(html, /The work stays the same\. The busywork goes away\./);
  });

  test('header: the Repairs and Sales links are hidden by CSS on narrow screens, before any script runs', () => {
    // Without it the Spanish pages were 345 px wide on a 320 px phone (2026-12-14).
    const head = render('home').split('<main')[0];
    for (const p of ['repairs', 'sales']) assert.match(head, new RegExp(`class="hv-0 fx-ul fx-xwide" href="/${p}"`));
    assert.match(readFileSync(join(root, 'src/redesign/fx/fx.css'), 'utf8'), /@media \(max-width: 1239px\) \{ \.fx-xwide \{ display: none !important; \} \}/);
  });

  test('platform: its text is in the page without a click, at least 600 words, with links to the three pages', () => {
    const html = main(render('platform'));
    assert.ok(count(html.replace(/<[^>]+>/g, ' ')) >= 600);
    assert.match(html, /We don&#x27;t connect to much on purpose/);
    for (const p of PAGES) assert.ok(html.includes(`href="/${p}"`), p);
  });
});

test('the structured data uses the page\'s own questions, and the sitemap its own dates', () => {
  const s = readFileSync(join(root, 'scripts/prerender.mjs'), 'utf8');
  assert.match(s, /faqPage\(PRODUCT_COPY\[page\]\[lang\]\.faq\)/);
  assert.match(s, /faqPage\(HOME_COPY\[r\.lang \|\| 'en'\]\.faq\)/);
  assert.doesNotMatch(s, /lastmod>\$\{new Date/);
});

test('IndexNow: one public key file, in no source file, and only changed pages are named', () => {
  const key = readKey(join(root, 'public'));
  const files = d => readdirSync(join(root, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? files(join(d, e.name)) : [join(d, e.name)]));
  for (const f of [...files('src'), ...files('scripts'), 'index.html']) assert.ok(!readFileSync(join(root, f), 'utf8').includes(key), f);
  const map = `<url><loc>${SITE}/inventory</loc><lastmod>2026-12-14</lastmod></url><url><loc>${SITE}/about</loc></url><url><loc>${SITE}/old</loc><lastmod>2026-11-01</lastmod></url>`;
  assert.deepEqual(changedUrls(map, '2026-12-13'), [SITE + '/inventory']);
  assert.deepEqual(payload(key, [SITE + '/']), { host: 'www.inphox.net', key, keyLocation: `${SITE}/${key}.txt`, urlList: [SITE + '/'] });
});
