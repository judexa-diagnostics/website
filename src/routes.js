// One table for every public page: its path, title and description. The router (SiteLogic), the build-time
// prerender (scripts/prerender.mjs), the sitemap and each page's <title>, description and canonical tag all read
// from here, so a page can never have a path the sitemap does not know or a title the browser tab does not show.
import { INDUSTRY_META, isIndustryPage } from './autograding/industryMeta.js';
import { PRODUCTS } from './site/products.js';
import { INDUSTRY_PAGES } from './site/industries.js';
import { TOOLS } from './site/tools.js';
import { GUIDES } from './learn/guides.js';
import SHORTS_META from './learn/shortsMeta.json' with { type: 'json' };

export const SITE = 'https://www.inphox.net';
export const SITE_NAME = 'inphox';

// index: false keeps a page out of the sitemap and adds noindex (account doors and the busy page are not content).
const EN_ROUTES = [
  { page: 'home', path: '/', title: 'inphox Device Operations: used electronics platform', description: 'inphox Device Operations runs used-electronics businesses: intake, diagnostics, cosmetic autograding, inventory, repair and resale on one device record.' },
  { page: 'autograding', path: '/autograding', crumb: 'inphox Autograding', title: 'inphox Autograding: AI device grading, pay per device', description: 'Grade used phones, tablets, laptops and watches from photos: a score, A to D grade and visible flaws. Pay per device, $0.06 a photo. No plan or contract.' },
  { page: 'about', path: '/about', crumb: 'About', title: 'About inphox: the founders and the company', description: 'inphox LLC builds software for businesses that buy, fix and resell used electronics. Founder and CEO Christopher Luk; co-founders Sri Vatsa and Iniyan.' },
  { page: 'features', path: '/features', crumb: 'Features', title: 'Every inphox feature: diagnostics to resale | inphox', description: 'Every feature of inphox Device Operations: diagnostics, erasure, grading, inventory by location, repairs, orders, price lists and the Marketplace.' },
  { page: 'pricing', path: '/pricing', crumb: 'Pricing', title: 'inphox Device Operations pricing: Free to Enterprise', description: 'inphox Device Operations plans: Always Free with 25 checks a month, Basics, Growth, Max, Enterprise. Autograding is separate: pay per device, no plan.' },
  { page: 'industries', path: '/industries', crumb: 'Industries', title: 'Industries: software for used-device businesses | inphox', description: 'inphox for phone repair shops, buy, sell and trade-in stores, online sellers, wholesalers, refurbishers, trade-in programs and IT asset disposition teams.' },
  { page: 'platform', path: '/platform', title: 'How inphox is built: one record per device | inphox', description: 'How inphox connects testing, erasure, inventory, repairs and sales on one record per device, and which parts are built in or connected on request.' },
  { page: 'security', path: '/security', crumb: 'Security', title: 'Security at inphox: data, access and erasure', description: 'How inphox protects accounts and data: encryption in transit, hashed credentials, logged staff access, least privilege, verified erasure and retention.' },
  { page: 'careers', path: '/careers', title: 'Careers at inphox: open roles and how to apply', description: 'Work on software for the used-electronics trade. See the open roles at inphox, including internships, and how to send your application to the founders.' },
  { page: 'contact', path: '/contact', title: 'Contact inphox: book a demo or talk to sales', description: 'Book a demo of inphox Device Operations or talk to sales about plans, enterprise volume, locations and support. Tell us about your devices.' },
  { page: 'start', path: '/start', title: 'Start with inphox: pick a plan and sign up', description: 'Open your inphox shop: pick Always Free, Basics, Growth, Max or Enterprise and continue to sign-up. Always Free starts with 25 device checks a month.' },
  { page: 'signin', path: '/signin', title: 'Sign in to your shop | inphox', description: 'Sign in to your inphox shop.', index: false },
  { page: 'signup-busy', path: '/signup-busy', title: 'Sign-up is busy | inphox', description: 'Sign-up is busy right now. Please try again shortly.', index: false },
  { page: 'terms', path: '/terms', title: 'Terms of Service for inphox and its apps | inphox', description: 'The terms for using inphox Device Operations, inphox Autograding and the inphox apps and websites: accounts, plans, payments and your data.' },
  { page: 'privacy', path: '/privacy', title: 'Privacy Policy: what inphox collects and why | inphox', description: 'What personal information inphox collects, why, who it is shared with, how long it is kept, and your choices and rights, including in California.' },
  { page: 'refunds', path: '/refunds', title: 'Refund policy for inphox plans and credits | inphox', description: 'How inphox plans, payments, prepaid credits, cancellations and refunds work, and what happens when you change or cancel a plan.' },
  { page: 'copyright', path: '/copyright', title: 'Copyright and DMCA notices for inphox | inphox', description: 'How to send inphox a copyright or DMCA notice about content on an inphox website or app, what the notice must include, and how a counter-notice works.' },
  { page: 'law-enforcement', path: '/law-enforcement', title: 'Law enforcement requests to inphox | inphox', description: 'How inphox handles requests for user data from law enforcement and government agencies, what legal process we require and what we may disclose.' },
  { page: 'subprocessors', path: '/subprocessors', title: 'Subprocessors: service providers inphox uses', description: 'The service providers inphox uses to run its websites and apps, what each one does for us, where data is processed, and how we tell you about changes.' },
  { page: 'erasure', path: '/erasure', crumb: 'Erasure certificates', title: 'Erasure certificates: what an inphox certificate means', description: 'What an inphox erasure certificate records: cryptographic erase (purge) per NIST SP 800-88 Rev. 2, how it is verified and logged, and its limits.' },
  { page: 'cookies', path: '/cookies', title: 'Cookie policy: the inphox site sets no cookies', description: 'The inphox website sets no cookies. What it keeps in your browser, the anonymous first-party visit counts it makes, and how privacy signals are honored.' },
  { page: 'accessibility', path: '/accessibility', title: 'Accessibility statement for the inphox website', description: 'inphox works toward WCAG 2.2 AA: readable text, full keyboard use, labels on every control and reduce-motion support. How to report a barrier to us.' }
];

// Every page in Spanish too, at /es/<path> (home: /es), with its own title and description (Chris 2026-11-24).
const ES_META = {
  home: ['inphox Device Operations: plataforma de electrónicos usados', 'inphox Device Operations opera negocios de electrónicos usados: recepción, diagnóstico, autocalificación, inventario, reparación y reventa en un registro.'],
  autograding: ['inphox Autograding: calificación con IA, pago por equipo', 'Califica teléfonos, tabletas, laptops y relojes con fotos: puntuación, grado de A a D y defectos. Pagas por equipo, $0.06 por foto. Sin plan ni contrato.'],
  about: ['Sobre inphox: los fundadores y la empresa', 'inphox LLC crea software para negocios de electrónicos usados. Fundador y CEO Christopher Luk; cofundadores Sri Vatsa Vuddanti e Iniyan Kannappan.'],
  features: ['Funciones de inphox: del diagnóstico a la venta', 'Todas las funciones de inphox: diagnóstico, borrado verificado, calificación, inventario por ubicación, reparaciones, pedidos, precios y marketplace.'],
  pricing: ['Precios de inphox Device Operations: de gratis a Enterprise', 'Planes de inphox Device Operations: Siempre gratis con 25 revisiones al mes, Basics, Growth, Max y Enterprise. Autograding va aparte, sin plan.'],
  industries: ['Industrias: software para negocios de dispositivos usados', 'inphox para talleres, tiendas de compra, venta y canje, vendedores en línea, mayoristas, reacondicionadores, programas de canje y equipos de ITAD.'],
  platform: ['La plataforma inphox: un registro por dispositivo', 'Cómo la plataforma inphox conecta pruebas, borrado, inventario, reparaciones y ventas en un solo registro por dispositivo, y qué se conecta a pedido.'],
  security: ['Seguridad en inphox: datos, accesos y borrado', 'Cómo inphox protege cuentas y datos: cifrado en tránsito, credenciales con hash, registro de accesos, mínimo privilegio, borrado verificado y retención.'],
  careers: ['Empleo en inphox: vacantes y cómo postularte', 'Trabaja en software para el comercio de electrónicos usados. Consulta las vacantes de inphox, incluidas las prácticas, y cómo enviar tu solicitud.'],
  contact: ['Contacta a inphox: pide una demo o habla con ventas', 'Pide una demo de inphox Device Operations o habla con ventas sobre planes, volúmenes empresariales, ubicaciones y soporte. Cuéntanos de tus equipos.'],
  start: ['Empieza con inphox: elige un plan y regístrate', 'Abre tu tienda inphox: elige Siempre gratis, Basics, Growth, Max o Enterprise y sigue al registro. Siempre gratis empieza con 25 revisiones al mes.'],
  signin: ['Entra a tu tienda | inphox', 'Entra a tu tienda inphox.'],
  'signup-busy': ['El registro está ocupado | inphox', 'El registro está ocupado en este momento. Inténtalo de nuevo en un momento.'],
  terms: ['Términos del servicio de inphox y sus apps', 'Los términos para usar inphox Device Operations, inphox Autograding y las apps y sitios de inphox: cuentas, planes, pagos y tus datos.'],
  privacy: ['Política de privacidad: qué recopila inphox y por qué', 'Qué información personal recopila inphox, por qué, con quién se comparte, cuánto se guarda y qué opciones y derechos tienes, incluso en California.'],
  refunds: ['Política de reembolsos de planes y créditos de inphox', 'Cómo funcionan en inphox los planes, los pagos, los créditos prepagados, las cancelaciones y los reembolsos, incluso si cambias o cancelas a mitad de mes.'],
  copyright: ['Derechos de autor y avisos DMCA para inphox', 'Cómo enviar a inphox un aviso de derechos de autor o DMCA sobre un sitio o app de inphox, qué debe incluir y cómo funciona la contranotificación.'],
  'law-enforcement': ['Solicitudes de las autoridades a inphox', 'Cómo atiende inphox las solicitudes de datos de las autoridades y agencias de gobierno, qué proceso legal exigimos y qué podemos divulgar en cada caso.'],
  subprocessors: ['Subencargados: proveedores que usa inphox', 'Los proveedores de servicios que inphox usa para operar sus sitios y apps, qué hace cada uno, dónde se procesan los datos y cómo te avisamos de cambios.'],
  erasure: ['Certificados de borrado: qué significa el de inphox', 'Qué registra un certificado de borrado de inphox: borrado criptográfico (purga) según NIST SP 800-88 Rev. 2, cómo se verifica y registra, y sus límites.'],
  cookies: ['Política de cookies: el sitio de inphox no usa cookies', 'El sitio de inphox no establece cookies. Qué guarda en tu navegador, los conteos anónimos de visitas propios y cómo respetamos las señales de privacidad.'],
  accessibility: ['Declaración de accesibilidad del sitio de inphox', 'inphox trabaja hacia WCAG 2.2 AA: texto legible, uso completo con teclado, etiquetas en cada control y soporte para reducir el movimiento. Cómo avisarnos.']
};
// Autograding by industry (/autograding/buyback ...): their titles live with the industry list (industryMeta.js).
const IND_EN = INDUSTRY_META.map(m => ({ page: m.page, path: m.path, title: m.en.title, description: m.en.description }));
const IND_ES = Object.fromEntries(INDUSTRY_META.map(m => [m.page, [m.es.title, m.es.description]]));
// The device-operations pages added in the Dec 2026 redesign: English only for now (no Spanish twin, so no hreflang;
// tests/site.test.js lists them). `parent` builds the breadcrumb, `og` the share image.
const P = (page, path, title, description, extra = {}) => ({ page, path, title, description, en: true, ...extra });
const SITE_EN = [
  ...Object.values(PRODUCTS).map(p => P(p.page, p.path, p.title, p.description, { crumb: p.nav, og: '/assets/og/' + p.page + '.png' })),
  ...INDUSTRY_PAGES.map(i => P('industries/' + i.slug, '/industries/' + i.slug, i.title, i.description, { parent: 'industries', crumb: i.nav, og: '/assets/og/industries.png' })),
  P('tools', '/tools', 'Free tools for used phone buyers and sellers | inphox', 'Free tools for shops that buy and sell used phones: check an IMEI’s format and check digit, find a cosmetic grade, and follow a data erasure checklist.', { crumb: 'Tools', og: '/assets/og/tools.png' }),
  ...TOOLS.map(t => P('tools/' + t.slug, '/tools/' + t.slug, t.title, t.description, { parent: 'tools', crumb: t.name, og: '/assets/og/tools.png' })),
  P('learn', '/learn', 'Guides to phone grading, locks, IMEI and erasure | inphox', 'Practical guides for used-electronics businesses: phone grading scales, lock and IMEI checks, trade-in counter steps, erasure and a glossary of terms.', { crumb: 'Learn', og: '/assets/og/learn.png' }),
  P('learn/glossary', '/learn/glossary', 'Used device glossary: grading, locks and erasure terms', 'Plain definitions of the terms used in the used phone trade: grades, locks, IMEI and ESN, erasure standards, trade-in and wholesale words, with sources.', { parent: 'learn', crumb: 'Glossary', og: '/assets/og/learn.png' }),
  // /learn/videos exists only while at least one video is released (src/learn/shortsMeta.json, kept by the content sync)
  ...(SHORTS_META.count > 0 ? [P('learn/videos', '/learn/videos', 'Short videos on grading and buying used phones | inphox', 'Short videos for people who buy, grade and resell used devices: each one with its words written out, the source it rests on and the guide that goes deeper.', { parent: 'learn', crumb: 'Short videos', og: '/assets/og/learn.png' })] : []),
  P('blog', '/blog', 'The inphox blog: notes from the used device trade', 'Articles for people who buy, test, grade and resell used phones: why trade-in requotes happen, factory reset versus real data erasure, and more to come.', { crumb: 'Blog', og: '/assets/og/learn.png' }),
  ...GUIDES.map(g => P(g.path.slice(1), g.path, g.title, g.description, { parent: g.section, guide: g.slug, crumb: g.title.split(':')[0], og: '/assets/og/guides/' + g.slug + '.jpg' })),
  P('preview/home-a', '/preview/home-a', 'Homepage direction A (preview) | inphox', 'Preview of homepage direction A. Not indexed.', { index: false }),
  P('preview/home-b', '/preview/home-b', 'Homepage direction B (preview) | inphox', 'Preview of homepage direction B. Not indexed.', { index: false })
];
const ALL_EN = [...EN_ROUTES, ...IND_EN];
export const ROUTES = [
  ...ALL_EN,
  ...SITE_EN,
  ...ALL_EN.map(r => {
    const m = ES_META[r.page] || IND_ES[r.page];
    if (!m) throw new Error('routes: no Spanish title for ' + r.page);
    return { ...r, path: r.path === '/' ? '/es' : '/es' + r.path, title: m[0], description: m[1], lang: 'es', enPath: r.path };
  })
];

// Each page exists in English and Spanish (lang: 'es', at /es/<path>).
export const PAGES = [...new Set(ROUTES.map(r => r.page))];
const langOf = r => r.lang || 'en';
const BY_PAGE = Object.fromEntries(ROUTES.filter(r => langOf(r) === 'en').map(r => [r.page, r]));
const BY_PAGE_ES = Object.fromEntries(ROUTES.filter(r => langOf(r) === 'es').map(r => [r.page, r]));

/** The route for a page in a language; a page with no Spanish twin falls back to its English route. */
export const routeFor = (page, lang = 'en') => (lang === 'es' && BY_PAGE_ES[page]) || BY_PAGE[page] || BY_PAGE.home;
export const pathFor = (page, lang = 'en') => routeFor(page, lang).path;
export const canonicalFor = (page, lang = 'en') => SITE + (pathFor(page, lang) === '/' ? '/' : pathFor(page, lang));
/** true when the page exists in Spanish. */
export const hasSpanish = page => Boolean(BY_PAGE_ES[page]);
/** '/es/autograding' → 'es'; anything else → 'en'. */
export const langFromPath = (pathname = '/') => (/^\/es(\/|$)/.test(String(pathname)) ? 'es' : 'en');
/** inphox sells two products on this site; the header, menu and page swipe follow the one being shown. */
export const productOf = page => (page === 'autograding' || isIndustryPage(page) ? 'ag' : 'inv');
/** The parent page of a page (breadcrumbs), or null. */
export const parentOf = page => (BY_PAGE[page] && BY_PAGE[page].parent) || null;

/** '/about', '/about/', '/about?x' → 'about'; anything unknown → null. */
export const pageFromPath = (pathname = '/') => {
  const p = '/' + String(pathname).split(/[?#]/)[0].replace(/^\/+|\/+$/g, '');
  const hit = ROUTES.find(r => r.path === p || (p === '/home' && r.page === 'home') || (p === '/index.html' && r.page === 'home'));
  return hit ? hit.page : null;
};

/** Old links were '#/about'. Returns the page an old hash names, or null. */
export const pageFromHash = (hash = '') => {
  const h = String(hash).replace(/^#\/?/, '');
  return h && PAGES.includes(h) ? h : (h === 'home' ? 'home' : null);
};
