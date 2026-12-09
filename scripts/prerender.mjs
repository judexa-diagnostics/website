// After `vite build` (the browser app) and `vite build --ssr src/entry-server.jsx` (the same app for Node), this writes
// one HTML file per public page: dist/about.html is served at /about (vercel.json cleanUrls). Each file carries the
// page's words, its own <title>, description and canonical tag, and on / and /about the company and founders as
// JSON-LD. It also writes dist/404.html (served with a real 404 for unknown paths) and dist/sitemap.xml.
// Why prerender and not server-side rendering: the site stays static files on Vercel (no server to run or secure),
// the app code is unchanged, and the browser app still takes over on load exactly as before.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dist = path.resolve('dist');
const ssrEntry = ['entry-server.js', 'entry-server.mjs'].map(f => path.resolve('dist-ssr', f)).find(f => fs.existsSync(f));
if (!ssrEntry) throw new Error('prerender: dist-ssr/entry-server.js missing; run vite build --ssr src/entry-server.jsx --outDir dist-ssr first');
const ssr = await import(pathToFileURL(ssrEntry).href);
const { ROUTES, SITE, SITE_NAME, canonicalFor, industryMeta, TEAM, personAlt, COMPANY_LEGAL_NAME, COMPANY_POSTAL_ADDRESS, COMPANY_PHONE, COMPANY_LINKEDIN, pricing, homeFaq, tr, INDUSTRY_META, topic } = ssr;

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>')) throw new Error('prerender: index.html has no empty #root');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');

const ORG_ID = SITE + '/#organization';
// '375 S 9th Street, Joe West Hall, San Jose, CA 95112' → a schema.org PostalAddress.
function postal(line) {
  const m = /^(.*),\s*([^,]+),\s*([A-Z]{2})\s+(\d{5})$/.exec(line);
  if (!m) return line;
  return { '@type': 'PostalAddress', streetAddress: m[1], addressLocality: m[2], addressRegion: m[3], postalCode: m[4], addressCountry: 'US' };
}
const slug = name => name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const people = TEAM.map(p => ({
  '@type': 'Person',
  '@id': SITE + '/about#' + slug(p.name),
  name: p.name,
  jobTitle: p.title,
  ...(p.image ? { image: SITE + p.image } : {}),
  ...(p.linkedin ? { sameAs: [p.linkedin] } : {}),
  worksFor: { '@id': ORG_ID }
}));
const founders = people.filter((_, i) => /founder/i.test(TEAM[i].title));
const organization = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE_NAME,
  legalName: COMPANY_LEGAL_NAME,
  url: SITE + '/',
  logo: SITE + '/assets/inphox-logo.png',
  description: 'Device operations software for businesses that buy, fix and resell used electronics.',
  // A structured address and a sales contact point, the way device-software sites mark up their company.
  ...(COMPANY_POSTAL_ADDRESS ? { address: postal(COMPANY_POSTAL_ADDRESS) } : {}),
  ...(COMPANY_PHONE ? { telephone: '+1-' + COMPANY_PHONE } : {}),
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', url: SITE + '/contact', ...(COMPANY_PHONE ? { telephone: '+1-' + COMPANY_PHONE } : {}), areaServed: 'US', availableLanguage: ['English', 'Spanish'] }],
  // The company's profiles elsewhere (search engines tie them to this organization).
  ...(COMPANY_LINKEDIN ? { sameAs: [COMPANY_LINKEDIN] } : {}),
  founder: founders.map(p => ({ '@id': p['@id'] }))
};
const website = { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: SITE_NAME, inLanguage: ['en', 'es'], publisher: { '@id': ORG_ID } };
const WEBSITE_ID = SITE + '/#website';
// Spanish for a string the page shows (src/i18n), or the string itself: structured data must say what the page says.
const say = (s, lang) => (lang === 'es' ? tr(s) || s : s);
// The short name of each page in a breadcrumb, [English, Spanish] (a page title is a sentence, not a label).
const CRUMB = {
  autograding: ['Autograding', 'Autograding'], about: ['About', 'Nosotros'], features: ['Features', 'Funciones'], pricing: ['Pricing', 'Precios'],
  industries: ['Industries', 'Industrias'], platform: ['Platform', 'Plataforma'], security: ['Security', 'Seguridad'], careers: ['Careers', 'Empleo'],
  contact: ['Contact', 'Contacto'], start: ['Start', 'Empezar'], terms: ['Terms of Service', 'Términos del servicio'], privacy: ['Privacy Policy', 'Política de privacidad'],
  refunds: ['Refund policy', 'Política de reembolsos'], copyright: ['Copyright', 'Derechos de autor'], 'law-enforcement': ['Law enforcement requests', 'Solicitudes de las autoridades'],
  subprocessors: ['Subprocessors', 'Subencargados'], erasure: ['Erasure certificates', 'Certificados de borrado'], cookies: ['Cookie policy', 'Política de cookies'], accessibility: ['Accessibility', 'Accesibilidad']
};
const crumbName = r => { const t = topic(r.page); if (t) return t[r.lang === 'es' ? 'es' : 'en'].crumb; const c = CRUMB[r.page]; if (!c) throw new Error('prerender: no breadcrumb name for ' + r.page); return c[r.lang === 'es' ? 1 : 0]; };
const crumbs = r => ({ '@type': 'BreadcrumbList', itemListElement: [
  { '@type': 'ListItem', position: 1, name: SITE_NAME, item: canonicalFor('home', r.lang || 'en') },
  { '@type': 'ListItem', position: 2, name: crumbName(r), item: canonicalFor(r.page, r.lang || 'en') }
] });
// Every page as a WebPage of the one WebSite, in its language (ContactPage and AboutPage are kinds of WebPage).
const webPage = (r, type = 'WebPage', more = {}) => {
  const lang = r.lang || 'en', url = canonicalFor(r.page, lang);
  return { '@type': type, '@id': url + '#webpage', url, name: r.title, description: r.description, inLanguage: lang, isPartOf: { '@id': WEBSITE_ID }, publisher: { '@id': ORG_ID }, ...more };
};
const faqPage = (items, lang) => ({ '@type': 'FAQPage', inLanguage: lang, mainEntity: items.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
// The shop platform as software, with every self-serve plan as an offer (prices come from pricing.js, like the page).
const inventoryApp = lang => ({
  '@type': 'SoftwareApplication', '@id': SITE + '/#inventory', name: 'inphox Inventory', applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web, Windows, macOS, iOS, Android', url: canonicalFor('home', lang), inLanguage: lang, publisher: { '@id': ORG_ID },
  description: lang === 'es'
    ? 'Pruebas de dispositivos, borrado certificado de datos, calificación estética, inventario por ubicación, reparaciones y ventas para negocios que compran y revenden electrónicos usados.'
    : 'Device testing, certified data erasure, cosmetic grading, inventory by location, repairs and sales for businesses that buy and resell used electronics.',
  offers: pricing.plans.filter(p => p.price != null).map(p => ({ '@type': 'Offer', name: say(p.name, lang), price: String(p.price), priceCurrency: 'USD', url: canonicalFor('pricing', lang), category: 'subscription' }))
});
const agApp = lang => ({
  '@type': 'SoftwareApplication', '@id': SITE + '/autograding#app', name: 'inphox Autograding', applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web', url: 'https://autograding.inphox.net/', inLanguage: lang, publisher: { '@id': ORG_ID },
  description: lang === 'es'
    ? 'Calificación cosmética automática con IA para teléfonos, tabletas, laptops y relojes usados, con API abierta y cero retención de datos.'
    : 'AI cosmetic grading for used phones, tablets, laptops and watches from photos, with an open API and zero data retention.',
  offers: { '@type': 'Offer', price: '0.10', priceCurrency: 'USD', description: lang === 'es' ? 'Máximo por dispositivo calificado, con créditos prepagados' : 'At most per graded device, from prepaid credits', url: 'https://autograding.inphox.net/api/docs#pricing' }
});
// A page's graph is read on its own: a reference to the site or the company that is defined only on the home page is
// an empty node everywhere else. These short forms go into every graph that does not carry the full one.
const websiteStub = { '@type': 'WebSite', '@id': WEBSITE_ID, url: SITE + '/', name: SITE_NAME, publisher: { '@id': ORG_ID } };
const orgStub = { '@type': 'Organization', '@id': ORG_ID, name: SITE_NAME, legalName: COMPANY_LEGAL_NAME, url: SITE + '/', logo: SITE + '/assets/inphox-logo.png' };
const complete = (g, lang) => {
  const has = id => g.some(n => n['@id'] === id);
  if (!has(WEBSITE_ID)) g.push(websiteStub);
  if (!has(ORG_ID)) g.push(orgStub);
  const refs = JSON.stringify(g);
  if (refs.includes(SITE + '/#inventory') && !has(SITE + '/#inventory')) g.push(inventoryApp(lang));
  if (refs.includes(SITE + '/autograding#app') && !has(SITE + '/autograding#app')) g.push(agApp(lang));
  for (const p of people) if (JSON.stringify(g).includes(`"${p['@id']}"`) && !has(p['@id'])) g.push(p);
  return g;
};
const graphFor = r => {
  const page = r.page, g = [], lang = r.lang || 'en';
  if (page === 'home') g.push(webPage(r, 'WebPage', { about: { '@id': SITE + '/#inventory' } }), organization, website, inventoryApp(lang), faqPage(homeFaq(lang).items, lang));
  else if (page === 'about') g.push(webPage(r, 'AboutPage', { about: { '@id': ORG_ID } }), organization, ...people);
  else if (page === 'contact') g.push(webPage(r, 'ContactPage', { about: { '@id': ORG_ID } }));
  else if (page === 'autograding') g.push(webPage(r, 'WebPage', { about: { '@id': SITE + '/autograding#app' } }), agApp(lang),
    // The industry pages, as the list this page links to.
    { '@type': 'ItemList', name: lang === 'es' ? 'Autograding por industria' : 'Autograding by industry', itemListElement: INDUSTRY_META.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m[lang].nav, url: canonicalFor(m.page, lang) })) });
  else if (industryMeta(page)) {
    // An industry page: the page itself, about the Autograding product, under inphox > Autograding > <industry>.
    const m = industryMeta(page)[lang];
    g.push(webPage(r, 'WebPage', { about: { '@id': SITE + '/autograding#app' } }),
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: canonicalFor('home', lang) },
        { '@type': 'ListItem', position: 2, name: 'Autograding', item: canonicalFor('autograding', lang) },
        { '@type': 'ListItem', position: 3, name: m.nav, item: canonicalFor(page, lang) }
      ] });
    return { '@context': 'https://schema.org', '@graph': complete(g, lang) };
  }
  // The questions as the page shows them: in Spanish on the Spanish page (structured data must match the visible text).
  else if (page === 'pricing') g.push(webPage(r), inventoryApp(lang), faqPage(pricing.faq.map(f => ({ q: say(f.q, lang), a: say(f.a, lang) })), lang));
  else if (topic(page)) g.push(webPage(r, 'WebPage', { about: { '@id': SITE + '/#inventory' } }));
  else if (r.index !== false) g.push(webPage(r));
  if (page !== 'home' && r.index !== false) g.push(crumbs(r));
  return g.length ? { '@context': 'https://schema.org', '@graph': complete(g, lang) } : null;
};

function page(html, { title, description, canonical, noindex, graph, lang = 'en', alternates = null }) {
  const set = (re, val) => { if (!re.test(html)) throw new Error('prerender: template lost ' + re); html = html.replace(re, val); };
  set(/<html lang="[^"]*">/, `<html lang="${lang}">`);
  set(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(description)}">`);
  set(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`);
  set(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(description)}">`);
  set(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${esc(canonical || SITE + '/')}">`);
  set(/<meta property="og:locale" content="[^"]*">/, `<meta property="og:locale" content="${lang === 'es' ? 'es_LA' : 'en_US'}">`);
  set(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(title)}">`);
  set(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(description)}">`);
  if (lang === 'es') for (const p of ['property="og:image:alt"', 'name="twitter:image:alt"']) set(new RegExp(`<meta ${p} content="[^"]*">`), `<meta ${p} content="inphox: compra, vende y revisa dispositivos">`);
  set(/<meta name="robots" content="[^"]*">/, `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}">`);
  const extra = [
    canonical ? `<link rel="canonical" href="${esc(canonical)}">` : '',
    // A page with a Spanish twin names both, plus x-default, so search shows each reader their language.
    ...(alternates ? [
      `<meta property="og:locale:alternate" content="${lang === 'es' ? 'en_US' : 'es_LA'}">`,
      ...alternates.map(([l, href]) => `<link rel="alternate" hreflang="${l}" href="${esc(href)}">`)
    ] : []),
    graph ? `<script type="application/ld+json">${json(graph)}</script>` : ''
  ].filter(Boolean).join('\n');
  return html.replace('</head>', extra + '\n</head>');
}

const written = [];
const twinOf = r => ROUTES.find(x => x.page === r.page && x !== r);
for (const r of ROUTES) {
  const lang = r.lang || 'en', twin = twinOf(r);
  // Spanish pages: the same render, with every string swapped for its translation (src/i18n).
  const app = lang === 'es' ? ssr.translateHtml(ssr.render(r.page, lang)) : ssr.render(r.page, lang);
  const body = template.replace('<div id="root"></div>', `<div id="root">${app}</div>`);
  const en = lang === 'en' ? r : twin;
  const alternates = twin ? [['en', canonicalFor(r.page, 'en')], ['es', canonicalFor(r.page, 'es')], ['x-default', canonicalFor(en.page, 'en')]] : null;
  const html = page(body, { title: r.title, description: r.description, canonical: canonicalFor(r.page, lang), noindex: r.index === false, graph: graphFor(r), lang, alternates });
  const file = r.path === '/' ? 'index.html' : r.path.slice(1) + '.html';
  fs.mkdirSync(path.dirname(path.join(dist, file)), { recursive: true });
  fs.writeFileSync(path.join(dist, file), html);
  written.push(file);
}
// Unknown paths: Vercel serves 404.html with status 404.
const notFound = page(template.replace('<div id="root"></div>', `<div id="root">${ssr.render('notfound')}</div>`),
  { title: 'Page not found | inphox', description: 'This page does not exist.', canonical: null, noindex: true, graph: null });
fs.writeFileSync(path.join(dist, '404.html'), notFound);
written.push('404.html');

// No <lastmod>: the build date on every URL says every page changed on every deploy, and Google ignores lastmod that is
// not accurate (and changefreq/priority altogether). Bing still reads changefreq/priority, so they stay (2026-11-27).
// Each URL once; a page with a Spanish twin lists both languages as xhtml:link alternates (Google's sitemap form).
const urls = ROUTES.filter(r => r.index !== false).map(r => {
  const twin = twinOf(r), loc = canonicalFor(r.page, r.lang || 'en');
  const alt = twin ? ['en', 'es'].map(l => `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${esc(canonicalFor(r.page, l))}"/>`).join('') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(canonicalFor(r.page, 'en'))}"/>` : '';
  // changefreq and priority as the device-software sites list them: product pages weekly, policies monthly.
  const legalPage = ['terms', 'privacy', 'refunds', 'copyright', 'law-enforcement', 'subprocessors', 'erasure', 'cookies', 'accessibility'].includes(r.page);
  const prio = r.page === 'home' ? '1.0' : legalPage ? '0.3' : '0.8';
  return `  <url><loc>${esc(loc)}</loc><changefreq>${legalPage ? 'monthly' : 'weekly'}</changefreq><priority>${prio}</priority>${alt}${alt ? '\n  ' : ''}</url>`;
});
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
written.push('sitemap.xml');

// /llms.txt: the site in plain text for AI assistants and AI search (llmstxt.org): what inphox is and every public English
// page with its description, from the same route table as the sitemap, so it cannot list a page that does not exist.
const enPages = ROUTES.filter(r => r.index !== false && (r.lang || 'en') === 'en');
const line = r => `- [${r.title.replace(/ \| inphox.*$/, '')}](${canonicalFor(r.page, 'en')}): ${r.description}`;
const isLegal = r => ['terms', 'privacy', 'refunds', 'copyright', 'law-enforcement', 'subprocessors', 'erasure', 'cookies', 'accessibility'].includes(r.page);
const isAg = r => r.page === 'autograding' || Boolean(industryMeta(r.page));
fs.writeFileSync(path.join(dist, 'llms.txt'), [
  '# inphox',
  '',
  `> ${organization.description} Two products: inphox Inventory (device testing, certified data erasure, cosmetic grading, inventory by location, repairs and sales, on one record per device) and inphox Autograding (AI cosmetic grading of used phones, tablets, laptops and watches from photos, with an open API).`,
  '',
  `Every page is also published in Spanish under ${SITE}/es. Plans and prices are on ${SITE}/pricing.`,
  '',
  '## inphox Inventory', '', ...enPages.filter(r => !isLegal(r) && !isAg(r)).map(line), '',
  '## inphox Autograding', '', ...enPages.filter(isAg).map(line), '- [Autograding API docs](https://autograding.inphox.net/api/docs): The REST API reference.', '',
  '## Help', '', '- [inphox help guide](https://guide.inphox.net/): Step-by-step instructions for stations, intake, erasure, grading, selling and plans.', '',
  '## Policies', '', ...enPages.filter(isLegal).map(line), ''
].join('\n'));
written.push('llms.txt');

console.log(`prerender: wrote ${written.length} files: ${written.join(', ')}`);
// Founder alt text must exist for every photo (step 8 of the crawlability brief).
for (const p of TEAM) if (p.image && !personAlt(p)) throw new Error('prerender: no alt text for ' + p.name);
