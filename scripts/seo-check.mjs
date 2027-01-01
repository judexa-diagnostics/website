// The last step of `npm run build`: reads what will actually be deployed (dist/) and fails the build on an SEO regression.
// Checked against src/routes.js, the one list of pages, so a new page is checked without touching this file.
// The website repo has no branch protection, so a failing build (CI and the Vercel deploy) is the only gate (2026-11-27).
import fs from 'node:fs';
import path from 'node:path';
import { ROUTES, SITE, canonicalFor } from '../src/routes.js';
import { pricing, planCard } from '../src/pricing.js';

const dist = path.resolve(process.argv[2] || 'dist');
const errors = [];
const fail = (where, what) => errors.push(`${where}: ${what}`);
const fileOf = r => (r.path === '/' ? 'index.html' : r.path.slice(1) + '.html');
const read = f => fs.readFileSync(path.join(dist, f), 'utf8');
const unesc = s => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>');
// <svg> may carry its own <title>; only the document's head counts.
const head = html => html.slice(0, html.indexOf('</head>'));
const one = (html, re) => [...html.matchAll(re)].map(m => unesc(m[1]));

const known = new Set(ROUTES.map(r => r.path));
const titles = new Map(), descriptions = new Map();

for (const r of ROUTES) {
  const f = fileOf(r), where = f;
  if (!fs.existsSync(path.join(dist, f))) { fail(where, 'not written'); continue; }
  const html = read(f), h = head(html), indexable = r.index !== false;

  const t = one(h, /<title>([^<]*)<\/title>/g);
  if (t.length !== 1) fail(where, `${t.length} <title> tags in <head>`);
  else if (t[0] !== r.title) fail(where, `title "${t[0]}" is not routes.js "${r.title}"`);
  const d = one(h, /<meta name="description" content="([^"]*)">/g);
  if (d.length !== 1 || !d[0].trim()) fail(where, `${d.length} meta descriptions`);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) fail(where, `${h1} <h1> tags (one per page: it names the page's topic)`);
  const robots = one(h, /<meta name="robots" content="([^"]*)">/g);
  if (robots.length !== 1) fail(where, `${robots.length} robots meta tags`);
  else if (indexable === /noindex/.test(robots[0])) fail(where, `robots "${robots[0]}" but routes.js index is ${indexable}`);
  const canon = one(h, /<link rel="canonical" href="([^"]*)">/g);
  if (canon.length !== 1 || canon[0] !== canonicalFor(r.page, r.lang || 'en')) fail(where, `canonical ${JSON.stringify(canon)} is not ${canonicalFor(r.page, r.lang || 'en')}`);
  // A page with a Spanish twin names both languages and x-default (same addresses as the sitemap); a page without a twin names none.
  const alternates = [...h.matchAll(/<link rel="alternate" hreflang="([^"]*)" href="([^"]*)">/g)].map(m => `${m[1]} ${unesc(m[2])}`).sort();
  const twin = ROUTES.find(x => x.page === r.page && x !== r);
  const wantAlternates = twin ? [`en ${canonicalFor(r.page, 'en')}`, `es ${canonicalFor(r.page, 'es')}`, `x-default ${canonicalFor(r.page, 'en')}`].sort() : [];
  if (JSON.stringify(alternates) !== JSON.stringify(wantAlternates)) fail(where, `hreflang links ${JSON.stringify(alternates)} are not ${JSON.stringify(wantAlternates)}`);
  const lang = one(html, /<html lang="([^"]*)">/g)[0];
  if (lang !== (r.lang || 'en')) fail(where, `<html lang="${lang}">`);
  for (const block of one(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(block); } catch (e) { fail(where, 'JSON-LD does not parse: ' + e.message); }
  }
  // Every image says what it is: Bing reports a missing or empty alt, even on a logo beside its own name (2026-11-27).
  for (const img of html.match(/<img\b[^>]*>/g) || []) if (!/\balt="[^"]+"/.test(img)) fail(where, `image without alt text: ${img.slice(0, 90)}`);
  // Every same-site link goes to a page that exists or a file that is deployed (no crawl into a 404).
  for (const href of one(html, /<a [^>]*href="([^"]*)"/g)) {
    const local = href.startsWith(SITE) ? href.slice(SITE.length) || '/' : href;
    if (!local.startsWith('/') || local.startsWith('//')) continue;
    const p = local.split(/[?#]/)[0].replace(/(.)\/$/, '$1') || '/';
    if (!known.has(p) && !fs.existsSync(path.join(dist, p))) fail(where, `links to ${href}, which is no page`);
  }
  if (indexable) {
    // Lengths search engines show in full (Bing flagged short titles, 2026-12): titles 30-60 characters, descriptions 120-155.
    if (t.length === 1 && (t[0].length < 30 || t[0].length > 60)) fail(where, `title is ${t[0].length} characters (30-60): "${t[0]}"`);
    if (d.length === 1 && (d[0].length < 120 || d[0].length > 155)) fail(where, `meta description is ${d[0].length} characters (120-155)`);
    if (!canon.length || !canon[0].startsWith(SITE + '/') && canon[0] !== SITE) fail(where, 'canonical is not on ' + SITE);
    const og = one(h, /<meta property="og:image" content="([^"]*)">/g)[0] || '';
    if (!og.startsWith(SITE + '/') || !fs.existsSync(path.join(dist, og.slice(SITE.length)))) fail(where, `og:image ${og} is not a deployed file on ${SITE}`);
    // A guide must ship its words in the HTML, not a loader (a prerender cache miss once left only the header).
    if (r.guide) { const n = ((html.match(/<main[\s\S]*<\/main>/) || [''])[0].replace(/<[^>]+>/g, ' ').match(/[A-Za-z]{2,}/g) || []).length; if (n < 1000) fail(where, `guide has only ${n} words in its HTML`); }
    const key = (r.lang || 'en');
    for (const [map, val, name] of [[titles, t[0], 'title'], [descriptions, d[0], 'description']]) {
      const k = key + '|' + val;
      if (map.has(k)) fail(where, `same ${name} as ${map.get(k)}`);
      else map.set(k, where);
    }
  }
}

// Founder decisions (2026-12-18), checked on every page's visible words, so a page can not drift back:
// the product is "inphox Autograding" (never "Autograde"), no page states a station or device-capacity number, and the
// only sign-up offer is the $2.00 Autograding credit. Vendors behind inphox features are never named outside the legal
// pages (the Subprocessors list must name its providers).
const LEGAL = /^(es\/)?(terms|privacy|refunds|copyright|law-enforcement|subprocessors|erasure|cookies|accessibility)\.html$/;
const RULES = [
  [/inphox\s+autograde(?!ing)/i, 'says "inphox Autograde" (the product is inphox Autograding)'],
  [/\b(up to|test|tests|testing|probar|prueba)\s+\d+\s+(devices|phones|dispositivos|teléfonos)/i, 'states a device capacity number'],
  [/\b\d+\s+(devices|phones|dispositivos|teléfonos)\s+(at once|at a time|per station|on one station|in parallel|side by side|a la vez|por estación|en paralelo)/i, 'states a station capacity number'],
  [/\b(twelve|forty|dozen|doce|cuarenta|docena)\s+(phones|devices|at a time|a la vez|teléfonos|dispositivos)/i, 'states a station capacity number'],
  [/\b\d+[- ](stores|stations|tiendas|estaciones)\b|\b\d+-(store|station)\b/i, 'states a store or station count'],
  [/free credits?|credits? free|cr[ée]ditos? gratis|about \d+ devices|unos \d+ dispositivos/i, 'states a free offer other than the free grade and the $2.00 Autograding credit'],
  // the free grade (owner, 2026-12-22): only in the approved sentence; tests/site.test.js checks its conditions stand beside it
  [/(?<!You can )grade one device free|grade one device free(?! without an account\.)/i, 'states the free grade in words other than the approved sentence'],
  [/\$(?!2\.00)\d+(\.\d\d)? (in |of |de )?(free |gratis )?(autograding )?(credit|crédito)/i, 'states a sign-up credit other than $2.00'],
  [/start(ing)? free (with|and|plus|\+)[^.<]{0,30}\$2|empieza gratis (con|y|más)[^.<]{0,30}\$2/i, 'joins the Always Free plan and the $2.00 Autograding credit into one offer (they are separate)']
];
const VENDORS = /\b(Odoo|Stripe|Shippo|Twilio|Cloudflare|Heroku|Supabase|OpenAI|Gemini|NIIMBOT|libimobiledevice|Judexa)\b/;
const visible = html => (html.match(/<body[\s\S]*<\/body>/) || [''])[0].replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ');
const htmlFiles = d => fs.readdirSync(d).flatMap(f => { const p = path.join(d, f); return fs.statSync(p).isDirectory() ? (f === 'assets' ? [] : htmlFiles(p)) : f.endsWith('.html') ? [p] : []; });
for (const f of htmlFiles(dist)) {
  const rel = path.relative(dist, f).replace(/\\/g, '/'), html = fs.readFileSync(f, 'utf8'), text = visible(html), headText = head(html);
  for (const [re, what] of RULES) { const m = re.exec(text) || re.exec(unesc(headText)); if (m) fail(rel, `${what}: "${m[0]}"`); }
  if (!LEGAL.test(rel)) { const v = VENDORS.exec(text); if (v) fail(rel, `names a vendor or internal tool: ${v[0]}`); }
}

// The sitemap lists exactly the indexable pages, at their canonical address.
const sitemap = fs.existsSync(path.join(dist, 'sitemap.xml')) ? read('sitemap.xml') : '';
const listed = new Set(one(sitemap, /<loc>([^<]*)<\/loc>/g));
const want = new Set(ROUTES.filter(r => r.index !== false).map(r => canonicalFor(r.page, r.lang || 'en')));
for (const u of want) if (!listed.has(u)) fail('sitemap.xml', 'missing ' + u);
for (const u of listed) if (!want.has(u)) fail('sitemap.xml', 'lists ' + u + ', which is not an indexable page');
for (const m of sitemap.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)) if (!/^\d{4}-\d{2}-\d{2}$/.test(m[1])) fail('sitemap.xml', 'lastmod ' + m[1] + ' is not a date');
const noLastmod = (sitemap.match(/<url>(?:(?!<\/url>)[\s\S])*<\/url>/g) || []).filter(u => !u.includes('<lastmod>')).length;
if (noLastmod) console.warn(`seo-check: warning: ${noLastmod} sitemap URL(s) have no <lastmod>; run node scripts/lastmod.mjs --write after a build`);

// robots.txt names the sitemap and blocks nothing a page needs.
const robotsTxt = fs.existsSync(path.join(dist, 'robots.txt')) ? read('robots.txt') : '';
// /llms.txt exists and repeats the positioning and the offer; robots.txt keeps search and AI crawlers allowed.
const llms = fs.existsSync(path.join(dist, 'llms.txt')) ? read('llms.txt') : '';
if (!llms.includes('inphox Device Operations') || !llms.includes('$2.00 credit')) fail('llms.txt', 'missing, or without the positioning line and the offer');
// Every plan's own price stands in llms.txt: it is what an AI assistant quotes.
for (const p of pricing.plans) if (!llms.includes(`- ${p.name}: ${planCard(p).priceStr}`)) fail('llms.txt', `does not say what ${p.name} costs`);
for (const bot of ['GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended', 'Bingbot']) {
  const block = new RegExp(`User-agent:\\s*${bot}\\s*\\n(?:[^\\n]+\\n)*?Disallow:\\s*/\\s*$`, 'mi');
  if (block.test(robotsTxt)) fail('robots.txt', `blocks ${bot}`);
}


if (!robotsTxt.includes(`Sitemap: ${SITE}/sitemap.xml`)) fail('robots.txt', 'does not name the sitemap');
if (/^Disallow:\s*\/\s*$/m.test(robotsTxt)) fail('robots.txt', 'disallows the whole site');

// A page whose name is also a folder (/es with es/, /autograding with autograding/buyback.html) needs a rewrite to its
// .html in vercel.json: with a folder of the same name, a clean URL is not guaranteed to reach the file (2026-11-27).
const vercel = JSON.parse(fs.readFileSync(path.resolve(dist, '..', 'vercel.json'), 'utf8'));
const rewrites = new Map((vercel.rewrites || []).map(r => [r.source, r.destination]));
for (const r of ROUTES) {
  if (r.path === '/' || !fs.existsSync(path.join(dist, r.path)) || !fs.statSync(path.join(dist, r.path)).isDirectory()) continue;
  if (rewrites.get(r.path) !== r.path + '.html') fail('vercel.json', `${r.path} is also a folder: add the rewrite ${r.path} -> ${r.path}.html`);
}

// The 404 page is never indexed.
if (!fs.existsSync(path.join(dist, '404.html')) || !/<meta name="robots" content="noindex/.test(read('404.html'))) fail('404.html', 'missing or indexable');

if (errors.length) {
  console.error(`seo-check: ${errors.length} problem(s)\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log(`seo-check: ${ROUTES.length} pages, ${listed.size} sitemap URLs, all good`);
