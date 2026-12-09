// What the home page says, as plain data (no React, no DOM), so `npm test` reads it directly.
// Every claim here is one the site already makes elsewhere (Features list, pricing.js); nothing new.
import { pricing, findPlan, money } from './pricing.js';

/**
 * Quotes from real customers, with their OK to publish. Empty until Sri confirms some: the
 * testimonials section is hidden while this is empty.
 * TODO(Sri): each entry is { q: 'the quote', n: 'first name', r: 'role · company' }.
 */
export const VERIFIED_QUOTES = [];

/** The proof strip under the hero: facts from our own product and price list, no customer numbers. */
export function proofFacts() {
  const free = findPlan('free');
  return [
    { k: 'Up to 40', d: 'devices tested at once on one station', tag: 'New' },
    { k: 'Every IMEI', d: 'tracked from the moment it is plugged in until it ships' },
    { k: 'A certificate', d: 'for every erased device, ready to attach to the invoice' },
    { k: `${pricing.plans.length} plans`, d: `from ${money(free.price)} a month, prepaid and overage plans available` }
  ];
}

/** "How it works": three steps of the walkthrough, each with a still from its 3D stage. */
export const HOW_STEPS = [
  { n: '01', t: 'Plug it in', d: 'The device fills its own record: identity, storage, carrier, locks, battery and parts. No typing.', img: '/assets/home/how-plug-in.jpg', alt: 'A phone on the bench with its device record filled in' },
  { n: '02', t: 'Test, erase and grade', d: 'A dozen at a time, side by side. Each device gets a card with its result and a label to print.', img: '/assets/home/how-test-grade.jpg', alt: 'A station screen testing twelve phones at once' },
  { n: '03', t: 'Sell and ship', d: 'Results pick the next lane: repair, stock or an order. Orders are packed by scan and shipped.', img: '/assets/home/how-ship.jpg', alt: 'A packed order on the conveyor with its shipping card' }
];

/** How many "after the sale" cards a phone shows before "See every feature". */
export const CAPS_ON_PHONE = 4;

/**
 * "Questions" on the home page, in English and Spanish (the section is data-no-tr: it carries its own Spanish, like the
 * Autograding page). Every answer repeats what the site already says: the Features list (SiteLogic.features), the
 * Industries intro, src/legal/erasure.txt, the Security page, the Autograding headline and pricing.js. The build writes
 * the same questions and answers as FAQPage structured data (scripts/prerender.mjs), so the two cannot differ.
 * `to` is the page that says more; its link sits under the answer.
 */
export function homeFaq(lang = 'en') {
  const free = findPlan('free'), es = lang === 'es';
  return {
    kicker: es ? 'Preguntas' : 'Questions',
    title: es ? 'Software para probar, borrar, calificar e inventariar celulares usados: preguntas frecuentes.' : 'Used phone testing, erasure, grading and inventory software: common questions.',
    items: es ? [
      { q: '¿Qué es inphox?', a: 'inphox es software para negocios que compran, reparan y revenden celulares, tabletas y laptops usados. Diagnostica, borra, califica, repara, almacena y vende desde un solo sistema, con cada dispositivo rastreado por IMEI desde que se conecta hasta que se envía.', to: ['/platform', 'Cómo funciona el registro por dispositivo'] },
      { q: '¿Para qué negocios es inphox?', a: 'Para reacondicionadores e ITAD, talleres de reparación independientes, tiendas de compra, venta y canje, cadenas con varias sucursales y vendedores en línea. El mismo sistema opera un solo mostrador de reparación o una red de 40 tiendas.', to: ['/industries', 'Mira el flujo de trabajo de tu negocio'] },
      { q: '¿Cuántos teléfonos prueba una estación a la vez?', a: 'Hasta 40 dispositivos por estación en paralelo. La revisión de IMEI, operador y lista negra corre sola en cuanto se conecta un dispositivo, y los equipos con bloqueo de iCloud o FRP se marcan antes de que alguien trabaje en ellos.', to: ['/imei-check', 'Revisión de IMEI, operador y lista negra'] },
      { q: '¿Qué cubre la prueba funcional?', a: 'Una prueba funcional de 42 puntos: pantalla, táctil, cámaras, bocinas, sensores, carga y más. La capacidad de la batería y sus ciclos quedan registrados en el dispositivo.', to: ['/phone-diagnostic-software', 'Software de diagnóstico de celulares'] },
      { q: '¿Cómo borra inphox los datos? ¿Sigue NIST SP 800-88?', a: 'inphox borra los dispositivos compatibles con borrado criptográfico, que la guía NIST SP 800-88 trata como un método de purga, y emite un certificado por dispositivo. NIST no certifica productos e inphox no afirma tener una certificación de NIST. Si un dispositivo está bloqueado, tiene fallas o no se puede verificar después del borrado, no se emite certificado.', to: ['/data-erasure-software', 'Software de borrado de datos de celulares'] },
      { q: '¿Cómo se califican los dispositivos usados?', a: 'Con calificaciones cosméticas de la A a la D con captura de fotos, y reglas de calificación que defines por modelo. inphox Autograding califica un dispositivo con fotos en 7–8 segundos.', to: ['/autograding', 'Calificación estética con IA'] },
      { q: '¿Qué necesito para empezar?', a: `Crea tu cuenta y elige un plan. Siempre gratis incluye ${free.checksIncluded} revisiones de dispositivos al mes, y todos los planes incluyen revisiones de dispositivos e inventario. Growth y superiores agregan Phone Intake y la app de la estación, que se instala en una Mac o PC con Windows con un hub USB.`, to: ['/pricing', 'Compara los planes'] },
      { q: '¿Cómo se protegen mi cuenta y mis datos?', a: 'Con cifrado en tránsito, credenciales con hash, registro de accesos y acceso de mínimo privilegio.', to: ['/security', 'Seguridad en inphox'] }
    ] : [
      { q: 'What is inphox?', a: "inphox is software for businesses that buy, fix and resell used phones, tablets and laptops. Diagnose, erase, grade, repair, store and sell from one system, with every device tracked by IMEI from the moment it's plugged in until it ships.", to: ['/platform', 'How the device record works'] },
      { q: 'Which businesses is inphox for?', a: 'Refurbishers and ITAD, independent repair shops, buy, sell and trade-in shops, multi-location retail and online sellers. The same system runs a single repair counter or a 40-store network.', to: ['/industries', 'See the workflow for your business'] },
      { q: 'How many phones can one station test at once?', a: 'Up to 40 devices per station in parallel. The IMEI, carrier and blacklist check runs automatically as soon as a device is connected, and iCloud or FRP locked devices are flagged before anyone works on them.', to: ['/imei-check', 'IMEI, carrier and blacklist check'] },
      { q: 'What does the functional test cover?', a: 'A 42-point functional test: screen, touch, cameras, speakers, sensors, charging and more. Battery capacity and cycle count are recorded on the device.', to: ['/phone-diagnostic-software', 'Phone diagnostic software'] },
      { q: 'How does inphox erase data? Does it follow NIST SP 800-88?', a: 'inphox erases supported devices by cryptographic erase, which the NIST SP 800-88 guideline treats as a purge method, and issues a certificate per device. NIST does not certify products, and inphox does not claim NIST certification. If a device is locked, faulty or cannot be verified after the erase, no certificate is issued.', to: ['/data-erasure-software', 'Phone data erasure software'] },
      { q: 'How are used devices graded?', a: 'Cosmetic grades A to D with photo capture, and grade rules you define by model. inphox Autograding grades a device from photos in 7–8 seconds.', to: ['/autograding', 'AI cosmetic grading'] },
      { q: 'What do I need to get started?', a: `Create your account and pick a plan. Always Free includes ${free.checksIncluded} device checks a month, and every plan includes device checks and inventory. Growth and up add Phone Intake and the station app, installed on a Mac or Windows PC with a USB hub.`, to: ['/pricing', 'Compare plans'] },
      { q: 'How are my account and data protected?', a: 'With encryption in transit, hashed credentials, access logging and least-privilege access.', to: ['/security', 'Security at inphox'] }
    ]
  };
}
