// inphox Autograding by industry: one entry per industry, its address and how search shows it, in English and
// Spanish. src/routes.js builds the routes from this list (so the sitemap, canonical, hreflang and seo-check follow it);
// the page copy itself lives in industries.js, a separate chunk only these pages download.
// Add an industry only with content that is genuinely its own (Google's scaled-content policy): the test
// tests/industries.test.js fails when two pages read too much alike.
export const INDUSTRY_META = [
  {
    slug: 'buyback',
    en: { nav: 'Buyback and trade-in', blurb: 'See the condition before the device ships to you.',
      title: 'Trade-in & buyback condition grading from photos | inphox',
      description: 'Grade a trade-in from photos before it ships: a score, an A to D grade and the visible damage behind it, on your own standard. Start with free credit.' },
    es: { nav: 'Recompra y canje', blurb: 'Conoce el estado antes de que el dispositivo te llegue.',
      title: 'Calificación por fotos para recompra y canje | inphox',
      description: 'Califica un canje con fotos antes del envío: puntuación, calificación de la A a la D y el daño visible que la explica, con tu propio estándar.' }
  },
  {
    slug: 'itad',
    en: { nav: 'ITAD and asset recovery', blurb: 'Documented cosmetic grades inside the workflow you already run.',
      title: 'Cosmetic grading for ITAD and asset recovery | inphox',
      description: 'Photo-based cosmetic grading for ITAD: your asset IDs on every result, batch grading with CSV export, your own grading standard and an open API.' },
    es: { nav: 'ITAD y recuperación de activos', blurb: 'Calificaciones estéticas documentadas dentro de tu proceso actual.',
      title: 'Calificación estética para ITAD | inphox Autograding',
      description: 'Calificación estética por fotos para ITAD: tus ID de activo en cada resultado, lotes con exportación CSV, tu estándar y una API hacia tus sistemas.' }
  },
  {
    slug: 'repair-shops',
    en: { nav: 'Repair shops', blurb: 'Grade a device from your phone. Pay per device, no contract.',
      title: 'Phone cosmetic grading for repair shops, per device | inphox',
      description: 'Grade a used phone, tablet, laptop or watch from photos on your own phone. Prepaid per device, no contract, no new hardware, a report to show customers.' },
    es: { nav: 'Talleres de reparación', blurb: 'Califica con tu teléfono. Pagas por dispositivo, sin contrato.',
      title: 'Calificación estética de celulares para talleres | inphox',
      description: 'Califica un celular, tableta, laptop o reloj usado con fotos de tu propio teléfono. Prepago por dispositivo, sin contrato ni equipo nuevo.' }
  },
  {
    slug: 'api',
    en: { nav: 'Developers and API', blurb: 'Cosmetic grading in your own software, through an open API.',
      title: 'Device grading API: cosmetic grades from photos | inphox',
      description: 'REST API for cosmetic grading of phones, tablets, laptops and watches: photos in; score, grade and findings out. Webhooks, batches, public docs.' },
    es: { nav: 'Desarrolladores y API', blurb: 'Evaluación estética en tu propio software, con una API abierta.',
      title: 'API de calificación estética de celulares y laptops | inphox',
      description: 'API REST de calificación estética para celulares, tabletas, laptops y relojes: fotos de entrada; puntuación, calificación y hallazgos. Webhooks y lotes.' }
  },
  {
    slug: 'wholesale',
    en: { nav: 'Wholesale and liquidation', blurb: 'Read a supplier’s grade under your own buying standard.',
      title: 'Wholesale phone lot grading on your own standard | inphox',
      description: 'Compare a supplier’s grade with your own buying standard before a wholesale lot changes hands: batch grading from photos and a shared link.' },
    es: { nav: 'Mayoreo y liquidación', blurb: 'Lee la calificación del proveedor con tu propio estándar.',
      title: 'Calificación de lotes de celulares de mayoreo | inphox',
      description: 'Compara la calificación de un proveedor con tu estándar de compra antes de cerrar un lote de mayoreo: calificación por lotes con fotos.' }
  },
  {
    slug: 'refurbishers',
    en: { nav: 'Refurbishers and remarketers', blurb: 'Document condition at intake, after the work, and at sale.',
      title: 'Cosmetic grading for phone refurbishers & resale | inphox',
      description: 'Grade each device at intake, after refurbishment and before resale under one standard. Every grade keeps its photos, findings and standard version.' },
    es: { nav: 'Reacondicionadores y revendedores', blurb: 'Documenta el estado al recibir, tras el trabajo y al vender.',
      title: 'Calificación estética para reacondicionadores | inphox',
      description: 'Califica cada equipo al recibirlo, tras reacondicionarlo y antes de venderlo. Cada calificación guarda sus fotos, hallazgos y la versión del estándar.' }
  },
  {
    slug: 'marketplaces',
    en: { nav: 'Marketplaces and auctions', blurb: 'Give buyers condition evidence, not only a grade label.',
      title: 'Device condition reports for marketplace listings | inphox',
      description: 'Attach a photo-based condition report to each listing: grade, score and findings for every side. Buyers can read it under their own standard.' },
    es: { nav: 'Marketplaces y subastas', blurb: 'Da a los compradores evidencia del estado, no solo una etiqueta.',
      title: 'Reportes de estado por fotos para marketplaces | inphox',
      description: 'Adjunta a cada publicación un reporte de estado por fotos: calificación, puntuación y hallazgos de cada lado, que el comprador lee con su propio estándar.' }
  }
].map(m => ({ ...m, page: 'ag-' + m.slug, path: '/autograding/' + m.slug }));

export const INDUSTRY_PAGES = INDUSTRY_META.map(m => m.page);
export const isIndustryPage = page => INDUSTRY_PAGES.includes(page);
export const industryMeta = page => INDUSTRY_META.find(m => m.page === page) || null;
