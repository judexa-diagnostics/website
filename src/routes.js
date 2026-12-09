// One table for every public page: its path, title and description. The router (SiteLogic), the build-time
// prerender (scripts/prerender.mjs), the sitemap and each page's <title>, description and canonical tag all read
// from here, so a page can never have a path the sitemap does not know or a title the browser tab does not show.
import { INDUSTRY_META, isIndustryPage } from './autograding/industryMeta.js';
import { TOPICS } from './topics.js';

export const SITE = 'https://www.inphox.net';
export const SITE_NAME = 'inphox';

// index: false keeps a page out of the sitemap and adds noindex (account doors and the busy page are not content).
const EN_ROUTES = [
  { page: 'home', path: '/', title: 'Used phone inventory, testing & erasure software | inphox', description: 'Test, erase, grade, track and sell used phones, tablets and laptops in one system. Every device is tracked by IMEI from intake to ship-out. Start free.' },
  { page: 'autograding', path: '/autograding', title: 'AI cosmetic grading for used phones & devices | inphox', description: 'Automated cosmetic grading from photos in 7–8 seconds: a 0–100 score and an A to D grade with every flaw named. Open API, zero data retention.' },
  { page: 'about', path: '/about', title: 'About inphox: software for used electronics businesses', description: 'inphox LLC builds software for used electronics businesses. Founder & CEO Christopher Luk; co-founders Sri Vatsa Vuddanti and Iniyan Kannappan.' },
  { page: 'features', path: '/features', title: 'Phone diagnostics, IMEI check & erasure features | inphox', description: 'Every inphox feature: 42-point functional test, IMEI, carrier and blacklist check, iCloud/FRP lock detection, certified erasure, grading and inventory.' },
  { page: 'pricing', path: '/pricing', title: 'Pricing: phone testing & inventory software plans | inphox', description: 'inphox plans from Always Free to Enterprise, with every price published. Compare device checks, staff, locations and marketplace fees. Start free.' },
  { page: 'industries', path: '/industries', title: 'Phone refurbisher, ITAD & repair shop software | inphox', description: 'One system for refurbishers and ITAD, repair shops, buy, sell and trade-in stores, multi-location retail and online sellers. See the workflow for each.' },
  { page: 'platform', path: '/platform', title: 'Device audit trail: one record per IMEI | inphox platform', description: 'Every scan, test, erasure, repair and sale on one record per device: the audit trail buyers, insurers and compliance teams ask for. Built in house.' },
  { page: 'security', path: '/security', title: 'Security and data protection | inphox', description: 'How inphox protects accounts and data: encryption in transit, hashed credentials, access logging, least-privilege access and clear retention.' },
  { page: 'careers', path: '/careers', title: 'Careers: sales internship and open roles | inphox', description: 'Open roles at inphox, including a sales internship. A small team that builds device operations software in house. See the roles and how to apply.' },
  { page: 'contact', path: '/contact', title: 'Contact sales or book a 20-minute walkthrough | inphox', description: 'Tell us how your floor runs and get a 20-minute inphox walkthrough built around your device mix and locations. We reply within one business day.' },
  { page: 'start', path: '/start', title: 'Create your account and start free | inphox', description: 'Create your inphox account and choose a plan. Start on Always Free and move up when you need more device checks, stations, staff or locations.' },
  { page: 'signin', path: '/signin', title: 'Sign in to your shop | inphox', description: 'Sign in to your inphox shop.', index: false },
  { page: 'signup-busy', path: '/signup-busy', title: 'Sign-up is busy | inphox', description: 'Sign-up is busy right now. Please try again shortly.', index: false },
  { page: 'terms', path: '/terms', title: 'Terms of Service | inphox', description: 'The Terms of Service for inphox: accounts, plans and payments, acceptable use, your data, and the rules for buying and selling devices on the platform.' },
  { page: 'privacy', path: '/privacy', title: 'Privacy Policy | inphox', description: 'The inphox Privacy Policy: what we collect, why we collect it, how long it is kept, who helps us process it, and the choices you have.' },
  { page: 'refunds', path: '/refunds', title: 'Refund policy | inphox', description: 'How plans, payments, cancellations and refunds work at inphox: what happens when you cancel, billing errors and Marketplace purchases.' },
  { page: 'copyright', path: '/copyright', title: 'Copyright and DMCA notices | inphox', description: 'How to send inphox a copyright (DMCA) notice or report abuse, what the notice must include, and how counter-notices are handled.' },
  { page: 'law-enforcement', path: '/law-enforcement', title: 'Law enforcement requests | inphox', description: 'How inphox handles requests from law enforcement: the legal process we require, where to send it, and when we notify the account holder.' },
  { page: 'subprocessors', path: '/subprocessors', title: 'Subprocessors | inphox', description: 'The subprocessors and service providers inphox uses to run the service: hosting, payments, messaging, shipping and device data sources.' },
  { page: 'erasure', path: '/erasure', title: 'NIST SP 800-88 erasure certificates explained | inphox', description: 'What an inphox data erasure certificate means, how cryptographic erase follows NIST SP 800-88 as a purge method, and the limits of the claim.' },
  { page: 'cookies', path: '/cookies', title: 'Cookie policy | inphox', description: 'The inphox website sets no cookies. What it keeps in your browser, the anonymous visit counts it makes, and why.' },
  { page: 'accessibility', path: '/accessibility', title: 'Accessibility | inphox', description: 'inphox works toward WCAG 2.2 AA: readable text, full keyboard use, labels on every control and reduce-motion support.' }
];

// Every page in Spanish too, at /es/<path> (home: /es), with its own title and description (Chris 2026-11-24).
const ES_META = {
  home: ['Inventario, pruebas y borrado de celulares usados | inphox', 'Prueba, borra, califica, rastrea y vende celulares, tabletas y laptops usados en un solo sistema, con cada equipo rastreado por IMEI. Empieza gratis.'],
  autograding: ['Calificación estética con IA para celulares usados | inphox', 'Calificación cosmética automática con fotos en 7–8 segundos: puntuación de 0 a 100 y grado A a D con cada defecto. API abierta, cero retención de datos.'],
  about: ['Sobre inphox: software para negocios de electrónicos usados', 'inphox LLC crea software para negocios de electrónicos usados. Fundador y CEO Christopher Luk; cofundadores Sri Vatsa Vuddanti e Iniyan Kannappan.'],
  features: ['Diagnóstico de celulares, IMEI y borrado: funciones | inphox', 'Todas las funciones de inphox: prueba funcional de 42 puntos, revisión de IMEI, operador y lista negra, bloqueo iCloud/FRP, borrado certificado e inventario.'],
  pricing: ['Precios del software para celulares usados | inphox', 'Planes de inphox desde Siempre gratis hasta Enterprise, con los precios a la vista. Compara revisiones, usuarios, sucursales y comisiones. Empieza gratis.'],
  industries: ['Software para reacondicionadores, ITAD y talleres | inphox', 'Un sistema para reacondicionadores e ITAD, talleres de reparación, tiendas de compra, venta y canje, cadenas con sucursales y vendedores en línea.'],
  platform: ['Historial por IMEI: un registro por dispositivo | inphox', 'Cada escaneo, prueba, borrado, reparación y venta en un solo registro por dispositivo: el historial que piden compradores, aseguradoras y auditores.'],
  security: ['Seguridad y protección de datos | inphox', 'Cómo inphox protege cuentas y datos: cifrado en tránsito, credenciales con hash, registro de accesos, mínimo privilegio y retención clara.'],
  careers: ['Empleo: pasantía de ventas y vacantes | inphox', 'Vacantes en inphox, incluida una pasantía de ventas. Un equipo pequeño que crea en casa software para operar dispositivos. Mira cómo postularte.'],
  contact: ['Contacta a ventas o agenda una demostración | inphox', 'Cuéntanos cómo opera tu negocio y recibe un recorrido de 20 minutos por inphox según tus equipos y sucursales. Respondemos en un día hábil.'],
  start: ['Crea tu cuenta y empieza gratis | inphox', 'Crea tu cuenta de inphox y elige un plan. Empieza con Siempre gratis y sube cuando necesites más revisiones, estaciones, usuarios o sucursales.'],
  signin: ['Entra a tu tienda | inphox', 'Entra a tu tienda inphox.'],
  'signup-busy': ['El registro está ocupado | inphox', 'El registro está ocupado en este momento. Inténtalo de nuevo en un momento.'],
  terms: ['Términos del servicio | inphox', 'Los Términos del servicio de inphox: cuentas, planes y pagos, uso aceptable, tus datos y las reglas para comprar y vender dispositivos en la plataforma.'],
  privacy: ['Política de privacidad | inphox', 'La Política de privacidad de inphox: qué recopilamos, por qué, cuánto tiempo se guarda, quién nos ayuda a procesarlo y las opciones que tienes.'],
  refunds: ['Política de reembolsos | inphox', 'Cómo funcionan los planes, pagos, cancelaciones y reembolsos en inphox: qué pasa al cancelar, errores de cobro y compras en el Marketplace.'],
  copyright: ['Derechos de autor y avisos DMCA | inphox', 'Cómo enviar a inphox un aviso de derechos de autor (DMCA) o reportar abuso, qué debe incluir el aviso y cómo se atienden las contranotificaciones.'],
  'law-enforcement': ['Solicitudes de las autoridades | inphox', 'Cómo atiende inphox las solicitudes de las autoridades: el proceso legal que exigimos, a dónde enviarlo y cuándo avisamos al titular de la cuenta.'],
  subprocessors: ['Subencargados | inphox', 'Los subencargados y proveedores que inphox usa para operar el servicio: alojamiento, pagos, mensajería, envíos y fuentes de datos de dispositivos.'],
  erasure: ['Certificados de borrado NIST SP 800-88, explicados | inphox', 'Qué significa un certificado de borrado de datos de inphox, cómo el borrado criptográfico sigue NIST SP 800-88 y los límites de lo que afirmamos.'],
  cookies: ['Política de cookies | inphox', 'El sitio web de inphox no usa cookies. Qué guarda en tu navegador, los conteos anónimos de visitas y por qué.'],
  accessibility: ['Accesibilidad | inphox', 'inphox trabaja hacia WCAG 2.2 AA: texto legible, uso completo con teclado, etiquetas en cada control y soporte para reducir el movimiento.']
};
// Autograding by industry (/autograding/buyback ...): their titles live with the industry list (industryMeta.js).
const IND_EN = INDUSTRY_META.map(m => ({ page: m.page, path: m.path, title: m.en.title, description: m.en.description }));
const IND_ES = Object.fromEntries(INDUSTRY_META.map(m => [m.page, [m.es.title, m.es.description]]));
// Topic pages (/phone-diagnostic-software ...): their titles live with their words (topics.js).
const TOPIC_EN = TOPICS.map(t => ({ page: t.page, path: t.path, title: t.en.title, description: t.en.description }));
const TOPIC_ES = Object.fromEntries(TOPICS.map(t => [t.page, [t.es.title, t.es.description]]));
const ALL_EN = [...EN_ROUTES, ...TOPIC_EN, ...IND_EN];
export const ROUTES = [
  ...ALL_EN,
  ...ALL_EN.map(r => {
    const m = ES_META[r.page] || TOPIC_ES[r.page] || IND_ES[r.page];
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
