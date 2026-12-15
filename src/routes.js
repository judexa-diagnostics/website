// One table for every public page: its path, title and description. The router (SiteLogic), the build-time
// prerender (scripts/prerender.mjs), the sitemap and each page's <title>, description and canonical tag all read
// from here, so a page can never have a path the sitemap does not know or a title the browser tab does not show.
import { INDUSTRY_META, isIndustryPage } from './autograding/industryMeta.js';

export const SITE = 'https://www.inphox.net';
export const SITE_NAME = 'inphox';

// updated: the day the page's words last changed, the sitemap's <lastmod>. Set it when you change a page's copy; a page
// without one lists no date. crumb: the page's short name in its BreadcrumbList (else the title up to ' | ' or ': ').
// index: false keeps a page out of the sitemap and adds noindex (account doors and the busy page are not content).
const EN_ROUTES = [
  { page: 'home', path: '/', title: 'Used phone inventory, repair and sales software | inphox', description: 'Track every phone by IMEI from buy to sale. inphox runs inventory, testing, grading, repairs, sales orders and shipping for phone shops. Start free.', updated: '2026-12-14' },
  { page: 'inventory', path: '/inventory', title: 'Used phone inventory software with IMEI tracking | inphox', crumb: 'Inventory', description: 'Track each used phone by IMEI with its grade, cost, price, status and shelf. Scan phones in, move stock between stores and export reports. Start free.', updated: '2026-12-14' },
  { page: 'repairs', path: '/repairs', title: 'Phone repair shop software tied to each device | inphox', crumb: 'Repairs', description: 'Repair tickets for your own stock and for customer phones, on one IMEI record. Parts by serial number, QC checklist and repair status in your stock list.', updated: '2026-12-14' },
  // 64 characters, 4 over the 50-60 rule: the founders' brief gives this title word for word.
  { page: 'sales', path: '/sales', title: 'Sales orders, invoices and shipping for phone resellers | inphox', crumb: 'Sales', description: 'Sell used phones one at a time or by the lot. Send quotes, hold each phone for the buyer, invoice, take payment and track shipping from your stock list.', updated: '2026-12-14' },
  { page: 'autograding', path: '/autograding', title: 'AI grading for used phones from photos | inphox Autograding', description: 'Automated cosmetic grading for used phones, tablets, laptops and watches. Photos in, a consistent A to D grade with every flaw measured. Open API, zero data retention.' },
  { page: 'about', path: '/about', title: 'About inphox: used phone software company and founders', description: 'inphox LLC builds software for businesses that buy, fix and resell used electronics. Founder & CEO Christopher Luk; co-founders Sri Vatsa Vuddanti and Iniyan Kannappan.' },
  { page: 'features', path: '/features', title: 'Features: testing, erasure, grading and inventory | inphox', description: 'Every inphox feature: device diagnostics, verified erasure, grading, inventory by location, repairs, orders, price lists and the marketplace.' },
  { page: 'pricing', path: '/pricing', title: 'Phone shop software plans and pricing, from $0 | inphox', description: 'inphox plans from Free to Enterprise. Device checks, stations, seats and marketplace fees, with prices shown up front.' },
  { page: 'industries', path: '/industries', title: 'Software for refurbishers, repair and trade-in | inphox', description: 'inphox for refurbishers and ITAD, independent repair shops, buy, sell and trade-in shops, multi-location retail and online sellers.' },
  { page: 'platform', path: '/platform', title: 'The inphox platform: one workflow, one record per device', description: 'How inphox connects intake, testing, erasure, grading, inventory, repairs and sales on one record per device, and what that record tells you.', updated: '2026-12-14' },
  { page: 'security', path: '/security', title: 'Security: how inphox protects your shop and its data', description: 'How inphox protects accounts and data: encryption in transit, hashed credentials, access logging, least-privilege access, verified erasure and clear retention.' },
  { page: 'careers', path: '/careers', title: 'Careers at inphox: open roles in used phone software', description: 'Open roles at inphox and how to apply.' },
  { page: 'contact', path: '/contact', title: 'Contact inphox: phone shop software sales and support', description: 'Talk to inphox about plans, enterprise volumes, stations and support.' },
  { page: 'start', path: '/start', title: 'Start free with inphox: open your phone shop account', description: 'Open your inphox shop and choose a plan.' },
  { page: 'signin', path: '/signin', title: 'Sign in to your shop | inphox', description: 'Sign in to your inphox shop.', index: false },
  { page: 'signup-busy', path: '/signup-busy', title: 'Sign-up is busy | inphox', description: 'Sign-up is busy right now. Please try again shortly.', index: false },
  { page: 'terms', path: '/terms', title: 'Terms of Service | inphox', description: 'The terms for using inphox.' },
  { page: 'privacy', path: '/privacy', title: 'Privacy Policy | inphox', description: 'What inphox collects, why, how long it is kept and your choices.' },
  { page: 'refunds', path: '/refunds', title: 'Refund policy | inphox', description: 'How plans, payments and refunds work at inphox.' },
  { page: 'copyright', path: '/copyright', title: 'Copyright and DMCA | inphox', description: 'How to send inphox a copyright notice.' },
  { page: 'law-enforcement', path: '/law-enforcement', title: 'Law enforcement requests | inphox', description: 'How inphox handles requests from law enforcement.' },
  { page: 'subprocessors', path: '/subprocessors', title: 'Subprocessors | inphox', description: 'The service providers inphox uses to run the service.' },
  { page: 'erasure', path: '/erasure', title: 'Erasure certificates | inphox', description: 'What an inphox erasure certificate means, cryptographic erase (purge) per NIST SP 800-88 Rev. 2, verification and its limits.' },
  { page: 'cookies', path: '/cookies', title: 'Cookie policy | inphox', description: 'The inphox website sets no cookies. What it keeps in your browser, the anonymous visit counts it makes, and why.' },
  { page: 'accessibility', path: '/accessibility', title: 'Accessibility | inphox', description: 'inphox works toward WCAG 2.2 AA: readable text, full keyboard use, labels on every control and reduce-motion support.' }
];

// Every page in Spanish too, at /es/<path> (home: /es), with its own title and description (Chris 2026-11-24).
const ES_META = {
  home: ['Software de inventario y venta de teléfonos usados | inphox', 'Rastrea cada teléfono por IMEI desde la compra hasta la venta. Inventario, pruebas, calificación, reparaciones, pedidos y envíos para tu tienda. Empieza gratis.'],
  inventory: ['Software de inventario de teléfonos con IMEI | inphox', 'Rastrea cada teléfono usado por IMEI con su calificación, costo, precio, estado y estante. Escanea, mueve inventario entre tiendas y exporta. Empieza gratis.', 'Inventario'],
  repairs: ['Software para talleres de reparación de celulares | inphox', 'Órdenes de reparación para tu inventario y para clientes, en un registro por IMEI. Piezas por número de serie, control de calidad y estado en tu inventario.', 'Reparaciones'],
  sales: ['Pedidos, facturas y envíos para revender teléfonos | inphox', 'Vende teléfonos usados por unidad o por lote. Cotiza, aparta cada teléfono para el comprador, factura, cobra y rastrea el envío desde tu inventario.', 'Ventas'],
  autograding: ['Calificación de teléfonos con IA y fotos | Autograding', 'Calificación cosmética automática de teléfonos, tabletas, laptops y relojes usados. Fotos de entrada, una calificación A a D constante con cada defecto medido.'],
  about: ['Sobre inphox: software para tiendas de teléfonos usados', 'inphox LLC crea software para negocios de electrónicos usados. Fundador y CEO Christopher Luk; cofundadores Sri Vatsa Vuddanti e Iniyan Kannappan.'],
  features: ['Funciones: pruebas, borrado e inventario por IMEI | inphox', 'Todas las funciones de inphox: diagnóstico, borrado verificado, calificación, inventario por ubicación, reparaciones, pedidos, listas de precios y marketplace.'],
  pricing: ['Precios y planes para tiendas de teléfonos | inphox', 'Planes de inphox desde Gratis hasta Enterprise. Revisiones de dispositivos, estaciones, usuarios y comisiones del marketplace, con los precios a la vista.'],
  industries: ['Software para talleres, reacondicionado y canje | inphox', 'inphox para reacondicionadores e ITAD, talleres de reparación independientes, tiendas de compra, venta y canje, cadenas con varias sucursales y vendedores en línea.'],
  platform: ['Plataforma inphox: un registro para cada dispositivo', 'Cómo inphox conecta recepción, pruebas, borrado, calificación, inventario, reparaciones y ventas en un registro por dispositivo, y qué te dice ese registro.'],
  security: ['Seguridad en inphox: cómo protegemos tus datos | inphox', 'Cómo inphox protege cuentas y datos: cifrado en tránsito, credenciales con hash, registro de accesos, mínimo privilegio, borrado verificado y retención clara.'],
  careers: ['Empleo en inphox: vacantes en software para tiendas', 'Vacantes abiertas en inphox y cómo postularte.'],
  contact: ['Contacta a inphox: ventas y soporte para tu tienda', 'Habla con inphox sobre planes, volúmenes empresariales, estaciones y soporte.'],
  start: ['Empieza gratis: abre la cuenta de tu tienda | inphox', 'Abre tu tienda inphox y elige un plan.'],
  signin: ['Entra a tu tienda | inphox', 'Entra a tu tienda inphox.'],
  'signup-busy': ['El registro está ocupado | inphox', 'El registro está ocupado en este momento. Inténtalo de nuevo en un momento.'],
  terms: ['Términos del servicio | inphox', 'Los términos para usar inphox.'],
  privacy: ['Política de privacidad | inphox', 'Qué recopila inphox, por qué, cuánto tiempo se guarda y tus opciones.'],
  refunds: ['Política de reembolsos | inphox', 'Cómo funcionan los planes, los pagos y los reembolsos en inphox.'],
  copyright: ['Derechos de autor y DMCA | inphox', 'Cómo enviar a inphox un aviso de derechos de autor.'],
  'law-enforcement': ['Solicitudes de las autoridades | inphox', 'Cómo atiende inphox las solicitudes de las autoridades.'],
  subprocessors: ['Subencargados | inphox', 'Los proveedores de servicios que inphox usa para operar el servicio.'],
  erasure: ['Certificados de borrado | inphox', 'Qué significa un certificado de borrado de inphox, el borrado criptográfico (purga) conforme a NIST SP 800-88 Rev. 2, su verificación y sus límites.'],
  cookies: ['Política de cookies | inphox', 'El sitio web de inphox no usa cookies. Qué guarda en tu navegador, los conteos anónimos de visitas y por qué.'],
  accessibility: ['Accesibilidad | inphox', 'inphox trabaja hacia WCAG 2.2 AA: texto legible, uso completo con teclado, etiquetas en cada control y soporte para reducir el movimiento.']
};
// Autograding by industry (/autograding/buyback ...): their titles live with the industry list (industryMeta.js).
const IND_EN = INDUSTRY_META.map(m => ({ page: m.page, path: m.path, title: m.en.title, description: m.en.description }));
const IND_ES = Object.fromEntries(INDUSTRY_META.map(m => [m.page, [m.es.title, m.es.description]]));
const ALL_EN = [...EN_ROUTES, ...IND_EN];
export const ROUTES = [
  ...ALL_EN,
  ...ALL_EN.map(r => {
    const m = ES_META[r.page] || IND_ES[r.page];
    if (!m) throw new Error('routes: no Spanish title for ' + r.page);
    return { ...r, path: r.path === '/' ? '/es' : '/es' + r.path, title: m[0], description: m[1], ...(m[2] ? { crumb: m[2] } : {}), lang: 'es', enPath: r.path };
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
