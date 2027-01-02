// After `vite build` (the browser app) and `vite build --ssr src/entry-server.jsx` (the same app for Node), this writes
// one HTML file per public page: dist/about.html is served at /about (vercel.json cleanUrls). Each file carries the
// page's words, its own <title>, description and canonical tag, and on / and /about the company and founders as
// JSON-LD. It also writes dist/404.html (served with a real 404 for unknown paths) and dist/sitemap.xml.
// Why prerender and not server-side rendering: the site stays static files on Vercel (no server to run or secure),
// the app code is unchanged, and the browser app still takes over on load exactly as before.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { replaceFirst } from './splice.mjs';

const dist = path.resolve('dist');
const ssrEntry = ['entry-server.js', 'entry-server.mjs'].map(f => path.resolve('dist-ssr', f)).find(f => fs.existsSync(f));
if (!ssrEntry) throw new Error('prerender: dist-ssr/entry-server.js missing; run vite build --ssr src/entry-server.jsx --outDir dist-ssr first');
const ssr = await import(pathToFileURL(ssrEntry).href);
const { ROUTES, SITE, SITE_NAME, canonicalFor, routeFor, parentOf, industryMeta, TEAM, personAlt, COMPANY_LEGAL_NAME, COMPANY_POSTAL_ADDRESS, COMPANY_PHONE, COMPANY_SOCIALS, pricing,
  renderMarkdown, cachedGuide, GUIDES, HOME_FAQ, PRODUCTS, INDUSTRY_PAGES, TOOLS, OFFER, SOLUTION, POSITIONING, guideDates, AG_FAQ, AG_PRICE, AG_PAY, AG_SEPARATE, AG_PRICE_PAGE, FEATURES, planCard, TAX_NOTE } = ssr;
// Per-page last-modified dates (scripts/lastmod.mjs keeps them; a page with no entry gets no <lastmod>).
// A guide's dates in its structured data: published is the day it was first recorded, modified the day its words last
// changed. With neither on record the key is left out; a date is never made up.
const articleDates = p => { const d = guideDates(p); return d ? { datePublished: d.published || d.updated, dateModified: d.updated } : {}; };
const LASTMOD = fs.existsSync(path.resolve('src/lastmod.json')) ? JSON.parse(fs.readFileSync(path.resolve('src/lastmod.json'), 'utf8')) : {};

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
  sameAs: COMPANY_SOCIALS.map(p => p.url),
  founder: founders.map(p => ({ '@id': p['@id'] }))
};
const website = { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: SITE_NAME, inLanguage: ['en', 'es'], publisher: { '@id': ORG_ID } };
const crumbName = r => r.crumb || r.title.split(/ \| |: /)[0];
const crumbs = r => {
  const trail = [];
  for (let p = r.page; p; p = parentOf(p)) trail.unshift(p);
  return { '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: SITE_NAME, item: SITE + '/' },
    ...trail.map((p, i) => ({ '@type': 'ListItem', position: i + 2, name: crumbName(p === r.page ? r : routeFor(p)), item: canonicalFor(p, r.lang) }))
  ] };
};
const orgRef = { '@id': ORG_ID };
const faqPage = items => ({ '@type': 'FAQPage', mainEntity: items.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
// A byline that is not one of the team ("inphox editorial", on pages nobody signed) is the organisation, never an invented person.
const personFor = name => people.find(p => p.name === name) || orgRef;
// inphox Device Operations as one piece of software, with its plans as offers. Autograding's credit and prices are
// Autograding's own offers (agApp): a plan price next to a grading feature reads as "grading needs that plan".
const deviceOps = {
  '@type': 'SoftwareApplication', '@id': SITE + '/#device-operations', name: SOLUTION, applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web, Windows, macOS, iOS, Android', url: SITE + '/', publisher: orgRef, description: POSITIONING,
  offers: [
    ...pricing.plans.filter(p => p.price != null).map(p => ({ '@type': 'Offer', name: p.name, price: String(p.price), priceCurrency: 'USD', url: SITE + '/pricing', category: 'subscription' }))
  ]
};
// The shop platform as software, with every self-serve plan as an offer (prices come from pricing.js, like the page).
const inventoryApp = {
  '@type': 'SoftwareApplication', '@id': SITE + '/#inventory', name: 'inphox Inventory', applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web, Windows, macOS, iOS, Android', url: SITE + '/', publisher: { '@id': ORG_ID },
  description: 'Device testing, verified cryptographic data erasure, inventory by location, repairs and sales for businesses that buy and resell used electronics. inphox Autograding is a separate product with its own prices.',
  offers: pricing.plans.filter(p => p.price != null).map(p => ({ '@type': 'Offer', name: p.name, price: String(p.price), priceCurrency: 'USD', url: SITE + '/pricing', category: 'subscription' }))
};
const agApp = lang => ({
  '@type': 'SoftwareApplication', '@id': SITE + '/autograding#app', name: 'inphox Autograding', applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web', url: 'https://autograding.inphox.net/', inLanguage: lang, publisher: { '@id': ORG_ID },
  description: lang === 'es'
    ? 'Calificación cosmética de teléfonos, tabletas, laptops y relojes usados con fotos, con API abierta y cero retención de datos. ' + AG_PAY.es + ' ' + AG_SEPARATE.es
    : 'Cosmetic grading of used phones, tablets, laptops and watches from photos, with an open API and zero data retention. ' + AG_PAY.en + ' ' + AG_SEPARATE.en,
  // Pay per use: the price of one photo, and the most a device's standard sides cost. No subscription offer exists.
  offers: [
    { '@type': 'Offer', name: lang === 'es' ? 'Por foto' : 'Per photo', price: AG_PRICE.photo.toFixed(2), priceCurrency: 'USD', url: AG_PRICE_PAGE, eligibleRegion: 'US',
      priceSpecification: { '@type': 'UnitPriceSpecification', price: AG_PRICE.photo.toFixed(2), priceCurrency: 'USD', unitText: lang === 'es' ? 'foto' : 'photo' } },
    { '@type': 'Offer', name: lang === 'es' ? 'Máximo por dispositivo (lados estándar)' : 'At most per device (standard sides)', price: AG_PRICE.device.toFixed(2), priceCurrency: 'USD', url: AG_PRICE_PAGE, eligibleRegion: 'US',
      priceSpecification: { '@type': 'UnitPriceSpecification', price: AG_PRICE.device.toFixed(2), priceCurrency: 'USD', unitText: lang === 'es' ? 'dispositivo' : 'device' } },
    { '@type': 'Offer', name: lang === 'es' ? 'Crédito único de $2.00 para cuentas nuevas' : 'One-time $2.00 credit for a new account', price: '0', priceCurrency: 'USD', description: OFFER, url: 'https://autograding.inphox.net/', eligibleRegion: 'US' }
  ]
});
const graphFor = r => {
  const page = r.page, g = [];
  if (r.en && r.index !== false) {
    const url = canonicalFor(page, 'en');
    const web = type => ({ '@type': type, '@id': url, url, name: r.title, description: r.description, inLanguage: 'en', isPartOf: { '@id': SITE + '/#website' }, publisher: orgRef });
    if (PRODUCTS[page]) g.push({ ...web('WebPage'), about: { '@id': SITE + '/#device-operations' } }, deviceOps, faqPage(PRODUCTS[page].faq));
    else if (page.startsWith('industries/')) { const ind = INDUSTRY_PAGES.find(i => 'industries/' + i.slug === page); g.push({ ...web('WebPage'), about: { '@id': SITE + '/#device-operations' }, audience: { '@type': 'BusinessAudience', name: ind.nav } }, faqPage(ind.faq)); }
    else if (page.startsWith('tools/')) { const t = TOOLS.find(x => 'tools/' + x.slug === page); g.push(web('WebPage'), { '@type': 'WebApplication', name: t.name, url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any (runs in the browser)', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: orgRef }); }
    else if (r.guide) {
      const gd = GUIDES.find(x => x.slug === r.guide), md = cachedGuide(r.guide), rendered = md ? renderMarkdown(md) : { faq: [] };
      g.push({ '@type': r.parent === 'blog' ? 'BlogPosting' : 'Article', '@id': url + '#article', headline: gd.h1.slice(0, 110), description: r.description, url, mainEntityOfPage: url, inLanguage: 'en',
        image: SITE + (r.og || '/assets/og-image.png'), author: personFor(gd.author), publisher: orgRef, ...articleDates(r.path) });
      if (rendered.faq.length) g.push(faqPage(rendered.faq));
    }
    else if (page === 'learn/glossary') g.push(web('WebPage'), { '@type': 'DefinedTermSet', '@id': url + '#terms', name: 'Used device glossary', url, hasDefinedTerm: ssr.glossaryTerms().map(t => ({ '@type': 'DefinedTerm', name: t.name, description: t.short, url: url + '#' + t.id })) });
    else g.push(web('CollectionPage'));
    g.push(organization, crumbs(r));
    return { '@context': 'https://schema.org', '@graph': g };
  }
  if (page === 'home') g.push(organization, website, deviceOps, inventoryApp, faqPage(HOME_FAQ));
  else if (page === 'about') g.push({ '@type': 'AboutPage', '@id': SITE + '/about', url: SITE + '/about', name: 'About inphox', about: { '@id': ORG_ID } }, organization, ...people);
  else if (page === 'autograding') g.push(agApp(r.lang || 'en'), faqPage(AG_FAQ[r.lang || 'en']));
  else if (industryMeta(page)) {
    // An industry page: the page itself, about the Autograding product, under inphox > Autograding > <industry>.
    const lang = r.lang || 'en', m = industryMeta(page)[lang];
    g.push({ '@type': 'WebPage', '@id': canonicalFor(page, lang), url: canonicalFor(page, lang), name: r.title, description: r.description, inLanguage: lang, about: { '@id': SITE + '/autograding#app' }, publisher: { '@id': ORG_ID } },
      // The questions shown on the page, marked up as they are shown.
      ...(ssr.INDUSTRIES && ssr.INDUSTRIES[page.slice(3)]?.[lang]?.faq?.length ? [faqPage(ssr.INDUSTRIES[page.slice(3)][lang].faq)] : []),
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'Autograding', item: canonicalFor('autograding', lang) },
        { '@type': 'ListItem', position: 3, name: m.nav, item: canonicalFor(page, lang) }
      ] });
    return { '@context': 'https://schema.org', '@graph': g };
  }
  else if (page === 'pricing') g.push(inventoryApp, { '@type': 'FAQPage', mainEntity: pricing.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  if (page !== 'home' && r.index !== false) g.push(crumbs(r));
  if (page !== 'home' && page !== 'about' && r.index !== false) g.push({ '@type': 'Organization', '@id': ORG_ID, name: SITE_NAME, url: SITE + '/' });
  return g.length ? { '@context': 'https://schema.org', '@graph': g } : null;
};

function page(html, { title, description, canonical, noindex, graph, lang = 'en', alternates = null, og = null }) {
  const set = (re, val) => { if (!re.test(html)) throw new Error('prerender: template lost ' + re); html = replaceFirst(html, re, val); };
  set(/<html lang="[^"]*">/, `<html lang="${lang}">`);
  set(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(description)}">`);
  set(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`);
  set(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(description)}">`);
  set(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${esc(canonical || SITE + '/')}">`);
  set(/<meta property="og:locale" content="[^"]*">/, `<meta property="og:locale" content="${lang === 'es' ? 'es_LA' : 'en_US'}">`);
  set(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(title)}">`);
  set(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(description)}">`);
  if (og) { set(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${esc(SITE + og)}">`); set(/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${esc(SITE + og)}">`); set(/<meta property="og:image:alt" content="[^"]*">/, `<meta property="og:image:alt" content="${esc(title)}">`); set(/<meta name="twitter:image:alt" content="[^"]*">/, `<meta name="twitter:image:alt" content="${esc(title)}">`); }
  if (lang === 'es') set(/<meta name="keywords" content="[^"]*">/, '<meta name="keywords" content="software para probar teléfonos, borrado de datos, NIST SP 800-88 Rev. 2, diagnóstico de dispositivos, revisión de IMEI, lista negra, calificación cosmética, inventario de teléfonos usados, software para reacondicionadores, software para talleres de reparación, canje de teléfonos">');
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
  return replaceFirst(html, '</head>', extra + '\n</head>');
}

const written = [];
const twinOf = r => ROUTES.find(x => x.page === r.page && x !== r);
for (const r of ROUTES) {
  const lang = r.lang || 'en', twin = twinOf(r);
  // Spanish pages: the same render, with every string swapped for its translation (src/i18n).
  const app = lang === 'es' ? ssr.translateHtml(ssr.render(r.page, lang)) : ssr.render(r.page, lang);
  const body = replaceFirst(template, '<div id="root"></div>', `<div id="root">${app}</div>`);
  const en = lang === 'en' ? r : twin;
  const alternates = twin ? [['en', canonicalFor(r.page, 'en')], ['es', canonicalFor(r.page, 'es')], ['x-default', canonicalFor(en.page, 'en')]] : null;
  const html = page(body, { title: r.title, description: r.description, canonical: canonicalFor(r.page, lang), noindex: r.index === false, graph: graphFor(r), lang, alternates, og: r.og || null });
  const file = r.path === '/' ? 'index.html' : r.path.slice(1) + '.html';
  fs.mkdirSync(path.dirname(path.join(dist, file)), { recursive: true });
  fs.writeFileSync(path.join(dist, file), html);
  written.push(file);
}
// Unknown paths: Vercel serves 404.html with status 404.
const notFound = page(replaceFirst(template, '<div id="root"></div>', `<div id="root">${ssr.render('notfound')}</div>`),
  { title: 'Page not found | inphox', description: 'This page does not exist.', canonical: null, noindex: true, graph: null });
fs.writeFileSync(path.join(dist, '404.html'), notFound);
written.push('404.html');

// <lastmod> only from src/lastmod.json, which scripts/lastmod.mjs moves when a page's words change (never the build
// date: Google ignores lastmod that is not accurate). Bing still reads changefreq/priority, so they stay.
// Each URL once; a page with a Spanish twin lists both languages as xhtml:link alternates (Google's sitemap form).
const urls = ROUTES.filter(r => r.index !== false).map(r => {
  const twin = twinOf(r), loc = canonicalFor(r.page, r.lang || 'en');
  const alt = twin ? ['en', 'es'].map(l => `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${esc(canonicalFor(r.page, l))}"/>`).join('') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(canonicalFor(r.page, 'en'))}"/>` : '';
  // changefreq and priority as the device-software sites list them: product pages weekly, policies monthly.
  const legalPage = ['terms', 'privacy', 'refunds', 'copyright', 'law-enforcement', 'subprocessors', 'erasure', 'cookies', 'accessibility'].includes(r.page);
  const prio = r.page === 'home' ? '1.0' : legalPage ? '0.3' : r.lang === 'es' ? '0.5' : '0.8';
  const lm = LASTMOD[r.path] ? `<lastmod>${LASTMOD[r.path].date}</lastmod>` : '';
  return `  <url><loc>${esc(loc)}</loc>${lm}<changefreq>${legalPage ? 'monthly' : 'weekly'}</changefreq><priority>${prio}</priority>${alt}${alt ? '\n  ' : ''}</url>`;
});
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
written.push('sitemap.xml');

// /llms.txt: a plain map of the site for AI assistants and answer engines (llmstxt.org format), built from the routes.
const en = ROUTES.filter(r => !r.lang && r.index !== false);
const section = (h, rs) => rs.length ? `\n## ${h}\n\n` + rs.map(r => `- [${r.crumb || r.title.split(/ \| /)[0]}](${canonicalFor(r.page, 'en')}): ${r.description}`).join('\n') + '\n' : '';
const legal = ['terms', 'privacy', 'refunds', 'copyright', 'law-enforcement', 'subprocessors', 'erasure', 'cookies', 'accessibility'];
// The plans with their prices and what the shop software does, in words: an assistant asked "what does inphox cost" answers
// from this and not from an old article. Both lists are the pages' own (pricing.js, features.js), so they never lag.
const planLine = p => { const c = planCard(p); return `- ${c.name}: ${c.priceStr}${c.per ? ' a month' : ''}. ${c.checks}. ${c.limits.join(', ')}.${p.repairsAddon ? ` Repairs add-on: $${p.repairsAddon} a month.` : ''} Adds: ${p.adds.map(x => x.label).join(', ')}.`; };
const plansText = `\n## Plans and prices (inphox Device Operations, US dollars)\n\nEach plan has everything in the plan before it. ${TAX_NOTE} These prices replace any older price quoted elsewhere.\n\n${pricing.plans.map(planLine).join('\n')}\n`;
const featuresText = `\n## What the shop software does\n\n${FEATURES.map(([mod, name, does]) => `- ${mod}: ${name}. ${does}.`).join('\n')}\n`;
fs.writeFileSync(path.join(dist, 'llms.txt'), `# inphox\n\n> ${POSITIONING}\n\nTwo separate offers. 1) inphox Device Operations (Diagnostics, Inventory, Resale) has an Always Free plan: ${pricing.plans[0].checksIncluded} device checks a month, every month. 2) inphox Autograding is billed separately; new Autograding accounts get a one-time $2.00 credit. Prices: ${SITE}/pricing. Company: inphox LLC, San Jose, California.\n`
  + plansText + featuresText
  + section('Products', en.filter(r => ['home', 'autograding', ...Object.keys(PRODUCTS), 'pricing', 'features', 'platform'].includes(r.page)))
  + section('Industries', en.filter(r => r.page === 'industries' || r.page.startsWith('industries/') || r.page.startsWith('ag-')))
  + section('Guides and articles', en.filter(r => r.guide || ['learn', 'blog', 'learn/glossary'].includes(r.page)))
  + section('Free tools', en.filter(r => r.page === 'tools' || r.page.startsWith('tools/')))
  + section('Company', en.filter(r => ['about', 'security', 'careers', 'contact'].includes(r.page)))
  + section('Optional', en.filter(r => legal.includes(r.page))));
written.push('llms.txt');

console.log(`prerender: wrote ${written.length} files: ${written.join(', ')}`);
// Founder alt text must exist for every photo (step 8 of the crawlability brief).
for (const p of TEAM) if (p.image && !personAlt(p)) throw new Error('prerender: no alt text for ' + p.name);
