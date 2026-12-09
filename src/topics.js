// Topic pages: one page per thing people search for by name (phone diagnostic software, IMEI check, data erasure
// software), in English and Spanish. Plain data, no React, so `npm test` and the build read it directly.
//
// RULE: nothing new is claimed here. Every sentence repeats what the site already says somewhere else, and the comment
// on each section names where: the Features list (SiteLogic.features), home.js, pricing.js, the Security page, and the
// legal texts (src/legal/erasure.txt, terms.txt section 4, subprocessors.txt). When one of those changes, change this
// file with it. Plan names and check counts are read from pricing.js, so they cannot drift.
//
// The pages carry their own Spanish (rendered data-no-tr, like the Autograding pages), so the string-swap layer
// (src/i18n) is not involved.
import { pricing } from './pricing.js';

const n = x => x.toLocaleString('en-US');
/** The first plan (cheapest) whose list of additions carries a feature flag: "Growth" for secure_erasure. */
const planWith = flag => pricing.plans.find(p => p.adds.some(a => a.flags.includes(flag))).name;
const free = pricing.plans.find(p => p.code === 'free');
const esPlan = name => (name === free.name ? 'Siempre gratis' : name);
const checksEn = pricing.plans.filter(p => p.checksIncluded != null).map(p => `${p.name} ${n(p.checksIncluded)}`).join(', ');
const checksEs = pricing.plans.filter(p => p.checksIncluded != null).map(p => `${esPlan(p.name)} ${n(p.checksIncluded)}`).join(', ');
const plan = code => pricing.plans.find(p => p.code === code).name;
const BASICS = plan('basics'), GROWTH = plan('growth'), MAX = plan('max');
const LOCKS = planWith('lock_checks'), DEEP = planWith('deep_checks'), ERASE = planWith('secure_erasure'), DIAG = planWith('automated_diagnostics');

// A section: h (its heading), p (paragraphs), to (an optional link: [page, words]).
export const TOPICS = [
  {
    page: 'phone-diagnostic-software', path: '/phone-diagnostic-software',
    en: {
      crumb: 'Phone diagnostic software',
      title: 'Phone diagnostic software for refurbishers & shops | inphox',
      description: 'Phone diagnostic software that tests up to 40 devices per station at once: a 42-point functional test, battery health and lock checks, on each device’s record.',
      kicker: 'Diagnostics',
      h1: 'Phone diagnostic software for businesses that test used devices in bulk',
      lead: 'inphox tests used phones side by side on one station and writes every result to the device’s own record, where the erasure, the grade, the repair and the sale follow.',
      sections: [
        // SiteLogic.features (Bulk port diagnostics) + home.js HOW_STEPS 01
        { h: 'Bulk phone diagnostics: up to 40 devices per station', p: ['Test up to 40 devices per station in parallel. Plug a device in and it fills its own record: identity, storage, carrier, locks, battery and parts. No typing.'] },
        // SiteLogic.features (42-point functional test) + home.js HOW_STEPS 02
        { h: 'A 42-point functional test', p: ['Screen, touch, cameras, speakers, sensors, charging and more. Each device gets a card with its result and a label to print.'] },
        // SiteLogic.features (IMEI, carrier & blacklist check; iCloud / FRP lock detection)
        { h: 'IMEI, carrier, blacklist and lock checks on connect', p: ['The IMEI, carrier and blacklist check runs automatically as soon as a device is connected. iCloud and FRP locked devices are flagged before anyone works on them.'], to: ['imei-check', 'IMEI, carrier and blacklist check'] },
        // SiteLogic.features (Battery health)
        { h: 'Battery health on every device', p: ['Battery capacity and cycle count are recorded on the device.'] },
        // SiteLogic.features (Retest after repair; Parts inventory)
        { h: 'Retest after repair', p: ['A repaired device is retested automatically before it returns to stock, and part serials are linked to the device they went into.'] },
        // home.js HOW_STEPS 03 + Platform page
        { h: 'Test results on one record per device', p: ['Results pick the next lane: repair, stock or an order. Every scan, test, repair and sale stays on one record per device, in order.'], to: ['platform', 'How the device record works'] },
        // Home.jsx close step 03 + Station.jsx plan line + pricing.js ADDS
        { h: 'What you need to start testing', p: [`Install the station app on a Mac or Windows PC and connect a USB hub. Every plan includes device checks and inventory; ${DIAG} and up add Phone Intake, automated diagnostics and the station app on your own bench.`], to: ['pricing', 'Compare plans'] }
      ],
      also: 'More on inphox',
      links: [['features', 'Every feature'], ['data-erasure-software', 'Phone data erasure software'], ['industries', 'Refurbishers, ITAD and repair shops'], ['autograding', 'AI cosmetic grading']]
    },
    es: {
      crumb: 'Software de diagnóstico de celulares',
      title: 'Software de diagnóstico de celulares usados | inphox',
      description: 'Software de diagnóstico que prueba hasta 40 celulares por estación a la vez: prueba funcional de 42 puntos, salud de batería y revisión de bloqueos.',
      kicker: 'Diagnóstico',
      h1: 'Software de diagnóstico de celulares para negocios que prueban equipos usados por volumen',
      lead: 'inphox prueba celulares usados lado a lado en una estación y escribe cada resultado en el registro del propio dispositivo, donde siguen el borrado, la calificación, la reparación y la venta.',
      sections: [
        { h: 'Diagnóstico masivo: hasta 40 dispositivos por estación', p: ['Prueba hasta 40 dispositivos por estación en paralelo. Conecta un dispositivo y llena su propio registro: identidad, almacenamiento, operador, bloqueos, batería y piezas. Sin teclear.'] },
        { h: 'Una prueba funcional de 42 puntos', p: ['Pantalla, táctil, cámaras, bocinas, sensores, carga y más. Cada dispositivo recibe una tarjeta con su resultado y una etiqueta para imprimir.'] },
        { h: 'Revisión de IMEI, operador, lista negra y bloqueos al conectar', p: ['La revisión de IMEI, operador y lista negra corre sola en cuanto se conecta un dispositivo. Los equipos con bloqueo de iCloud o FRP se marcan antes de que alguien trabaje en ellos.'], to: ['imei-check', 'Revisión de IMEI, operador y lista negra'] },
        { h: 'Salud de la batería en cada dispositivo', p: ['La capacidad de la batería y sus ciclos quedan registrados en el dispositivo.'] },
        { h: 'Nueva prueba después de reparar', p: ['Un dispositivo reparado se vuelve a probar automáticamente antes de regresar al inventario, y los números de serie de las piezas quedan ligados al dispositivo en el que se instalaron.'] },
        { h: 'Los resultados, en un registro por dispositivo', p: ['Los resultados eligen el siguiente carril: reparación, inventario o un pedido. Cada escaneo, prueba, reparación y venta queda en un solo registro por dispositivo, en orden.'], to: ['platform', 'Cómo funciona el registro por dispositivo'] },
        { h: 'Qué necesitas para empezar a probar', p: [`Instala la app de la estación en una Mac o PC con Windows y conecta un hub USB. Todos los planes incluyen revisiones de dispositivos e inventario; ${DIAG} y superiores agregan Phone Intake, diagnóstico automatizado y la app de la estación en tu propio banco.`], to: ['pricing', 'Compara los planes'] }
      ],
      also: 'Más sobre inphox',
      links: [['features', 'Todas las funciones'], ['data-erasure-software', 'Software de borrado de datos de celulares'], ['industries', 'Reacondicionadores, ITAD y talleres'], ['autograding', 'Calificación estética con IA']]
    }
  },
  {
    page: 'imei-check', path: '/imei-check',
    en: {
      crumb: 'IMEI and blacklist check',
      title: 'IMEI, carrier & blacklist check for used phones | inphox',
      description: `Check the IMEI, carrier and blacklist status of every used phone as it is connected, with iCloud and FRP lock detection. ${free.name} includes ${free.checksIncluded} checks a month.`,
      kicker: 'Device checks',
      h1: 'IMEI, carrier and blacklist check for used phones',
      lead: 'Before you pay for a device or put work into it, inphox looks up its IMEI and shows what carrier, manufacturer and industry sources report about it.',
      sections: [
        // SiteLogic.features (IMEI, carrier & blacklist check)
        { h: 'The IMEI check runs as soon as a device is connected', p: ['The IMEI, carrier and blacklist check runs automatically as soon as a device is connected. Nobody types an IMEI, and the result is saved on the device.'] },
        // SiteLogic.features (iCloud / FRP lock detection) + terms.txt 4 (Activation Lock)
        { h: 'iCloud and FRP lock detection', p: ['Locked devices are flagged before anyone works on them. For Activation Lock, inphox only shows whether a lock is reported as on; it never reads, stores, removes or gets around anyone’s Apple account or lock.'] },
        // pricing.js faq (What counts as a device check?)
        { h: 'What counts as a device check', p: ['One lookup of a device’s IMEI, blacklist, carrier and manufacturer data. Each lookup counts once, and a check that fails before the lookup runs is not counted.'] },
        // pricing.js plans + ADDS + faq (over included checks)
        { h: 'Device checks included in each plan', p: [`Checks included each month: ${checksEn}; Enterprise sets them in its contract. ${LOCKS} adds device lock checks, and ${DEEP} adds deep and OEM checks.`, 'When you go over your included checks, they keep working up to the spending limit you set; at the limit, new checks pause until you raise it.'], to: ['pricing', 'Compare plans'] },
        // terms.txt 4 + law-enforcement.txt 6
        { h: 'A check is information, not a guarantee', p: ['Results come from carriers, manufacturers, industry databases and other sources inphox does not control; they can be incomplete, delayed or wrong, and a device’s status can change later. You decide whether to buy, sell, repair or refuse a device.', 'A result can show that a device has been reported lost or stolen. inphox cannot change the status those sources report.'], to: ['terms', 'Terms of Service'] },
        // subprocessors.txt 6
        { h: 'What the data sources receive', p: ['The device identifier (such as IMEI or serial number), never your name or your customers’ names.'], to: ['subprocessors', 'Subprocessors'] },
        // home.js proofFacts (Every IMEI)
        { h: 'Every IMEI tracked to the sale', p: ['Every IMEI is tracked from the moment it is plugged in until it ships, on the same record as its test, erasure, grade and repair.'], to: ['platform', 'How the device record works'] }
      ],
      also: 'More on inphox',
      links: [['phone-diagnostic-software', 'Phone diagnostic software'], ['data-erasure-software', 'Phone data erasure software'], ['features', 'Every feature'], ['start', 'Create your account']]
    },
    es: {
      crumb: 'Revisión de IMEI y lista negra',
      title: 'Revisión de IMEI, operador y lista negra | inphox',
      description: `Revisa el IMEI, el operador y la lista negra de cada celular usado al conectarlo, con detección de bloqueo de iCloud y FRP. ${free.checksIncluded} revisiones gratis al mes.`,
      kicker: 'Revisiones de dispositivos',
      h1: 'Revisión de IMEI, operador y lista negra para celulares usados',
      lead: 'Antes de pagar por un dispositivo o de invertirle trabajo, inphox consulta su IMEI y muestra lo que reportan los operadores, los fabricantes y las fuentes de la industria.',
      sections: [
        { h: 'La revisión de IMEI corre en cuanto se conecta el dispositivo', p: ['La revisión de IMEI, operador y lista negra corre sola en cuanto se conecta un dispositivo. Nadie teclea un IMEI, y el resultado queda guardado en el dispositivo.'] },
        { h: 'Detección de bloqueo de iCloud y FRP', p: ['Los dispositivos bloqueados se marcan antes de que alguien trabaje en ellos. Para el Bloqueo de activación, inphox solo muestra si se reporta un bloqueo activo; nunca lee, guarda, elimina ni evade la cuenta de Apple o el bloqueo de nadie.'] },
        { h: 'Qué cuenta como una revisión de dispositivo', p: ['Una consulta del IMEI, la lista negra, el operador y los datos del fabricante de un dispositivo. Cada consulta cuenta una vez, y una revisión que falla antes de hacer la consulta no se cuenta.'] },
        { h: 'Revisiones incluidas en cada plan', p: [`Revisiones incluidas cada mes: ${checksEs}; Enterprise las fija en su contrato. ${LOCKS} agrega las revisiones de bloqueo del dispositivo, y ${DEEP} agrega las revisiones profundas y de fabricante (OEM).`, 'Si superas tus revisiones incluidas, siguen funcionando hasta el límite de gasto que fijes; al llegar al límite, las nuevas revisiones se pausan hasta que lo subas.'], to: ['pricing', 'Compara los planes'] },
        { h: 'Una revisión es información, no una garantía', p: ['Los resultados provienen de operadores, fabricantes, bases de datos de la industria y otras fuentes que inphox no controla; pueden estar incompletos, retrasados o ser incorrectos, y el estado de un dispositivo puede cambiar después. Tú decides si compras, vendes, reparas o rechazas un dispositivo.', 'Un resultado puede mostrar que un dispositivo fue reportado como perdido o robado. inphox no puede cambiar el estado que reportan esas fuentes.'], to: ['terms', 'Términos del servicio'] },
        { h: 'Qué reciben las fuentes de datos', p: ['El identificador del dispositivo (como el IMEI o el número de serie), nunca tu nombre ni los nombres de tus clientes.'], to: ['subprocessors', 'Subencargados'] },
        { h: 'Cada IMEI, rastreado hasta la venta', p: ['Cada IMEI se rastrea desde que se conecta hasta que se envía, en el mismo registro que su prueba, su borrado, su calificación y su reparación.'], to: ['platform', 'Cómo funciona el registro por dispositivo'] }
      ],
      also: 'Más sobre inphox',
      links: [['phone-diagnostic-software', 'Software de diagnóstico de celulares'], ['data-erasure-software', 'Software de borrado de datos de celulares'], ['features', 'Todas las funciones'], ['start', 'Crea tu cuenta']]
    }
  },
  {
    page: 'data-erasure-software', path: '/data-erasure-software',
    en: {
      crumb: 'Phone data erasure software',
      title: 'Phone data erasure software, NIST SP 800-88 | inphox',
      description: 'Erase used phones by cryptographic erase, a purge method under NIST SP 800-88, with an erasure certificate per device, ready to attach to the invoice.',
      kicker: 'Erasure',
      h1: 'Phone data erasure software with a certificate for every device',
      lead: 'inphox erases supported devices on the same station that tests them, and keeps a signed record of each erase on the device’s own record.',
      sections: [
        // erasure.txt 2
        { h: 'Cryptographic erase following NIST SP 800-88', p: ['NIST Special Publication 800-88, Guidelines for Media Sanitization, describes three levels: clear, purge and destroy. inphox erases supported devices by cryptographic erase, which the guideline treats as a purge method: the device’s storage is encrypted and erasing destroys the key, so the data cannot be read back.'] },
        // erasure.txt 1 + SiteLogic.features (Erasure certificates)
        { h: 'What a data erasure certificate records', p: ['The device identifier (IMEI or serial number), the erase method, the standard it follows, the result and the date and time, kept as a signed record. The certificate is a PDF per IMEI, attached to the device’s record in the shop; it can be attached to invoices and shared with the buyer.'] },
        // erasure.txt 3
        { h: 'When no certificate is issued', p: ['Erasure only works on a device that supports the operation. If a device is locked, faulty or cannot be verified after the erase, inphox does not issue a certificate, and the device’s record says the erase was not completed.'] },
        // erasure.txt 2 (last sentences)
        { h: 'What “certified erasure” means here', p: ['The certificate names the method used. NIST publishes the guideline; it does not certify products, and inphox does not claim NIST certification.'], to: ['erasure', 'Erasure certificates and NIST SP 800-88'] },
        // home.js HOW_STEPS 02 + Platform record
        { h: 'Erasure on the same bench as testing and grading', p: ['Test, erase and grade a dozen devices at a time, side by side. The erase is written to the same record as the device’s test, grade, repair and sale.'], to: ['phone-diagnostic-software', 'Phone diagnostic software'] },
        // pricing.js ADDS (secure_erasure)
        { h: 'Plans that include erasure', p: [`Secure erasure is part of ${ERASE} and the plans above it.`], to: ['pricing', 'Compare plans'] }
      ],
      also: 'More on inphox',
      links: [['security', 'Security at inphox'], ['imei-check', 'IMEI, carrier and blacklist check'], ['features', 'Every feature'], ['industries', 'Refurbishers, ITAD and repair shops']]
    },
    es: {
      crumb: 'Software de borrado de datos',
      title: 'Software de borrado de datos de celulares | inphox',
      description: 'Borra celulares usados con borrado criptográfico, un método de purga según NIST SP 800-88, con un certificado de borrado por dispositivo en su registro.',
      kicker: 'Borrado',
      h1: 'Software de borrado de datos de celulares con un certificado por dispositivo',
      lead: 'inphox borra los dispositivos compatibles en la misma estación que los prueba, y guarda un registro firmado de cada borrado en el registro del propio dispositivo.',
      sections: [
        { h: 'Borrado criptográfico según NIST SP 800-88', p: ['La Publicación Especial 800-88 de NIST, Guidelines for Media Sanitization, describe tres niveles: limpiar (clear), purgar (purge) y destruir (destroy). inphox borra los dispositivos compatibles con borrado criptográfico, que la guía trata como un método de purga: el almacenamiento del dispositivo está cifrado y el borrado destruye la clave, de modo que los datos no se pueden volver a leer.'] },
        { h: 'Qué registra un certificado de borrado de datos', p: ['El identificador del dispositivo (IMEI o número de serie), el método de borrado, el estándar que sigue, el resultado y la fecha y hora, guardados como un registro firmado. El certificado es un PDF por IMEI, adjunto al registro del dispositivo en la tienda; se puede adjuntar a las facturas y compartir con el comprador.'] },
        { h: 'Cuándo no se emite un certificado', p: ['El borrado solo funciona en un dispositivo que admite la operación. Si un dispositivo está bloqueado, tiene fallas o no se puede verificar después del borrado, inphox no emite un certificado, y el registro del dispositivo dice que el borrado no se completó.'] },
        { h: 'Qué significa aquí “borrado certificado”', p: ['El certificado nombra el método usado. NIST publica la guía; no certifica productos, e inphox no afirma tener una certificación de NIST.'], to: ['erasure', 'Certificados de borrado y NIST SP 800-88'] },
        { h: 'El borrado, en el mismo banco que las pruebas y la calificación', p: ['Prueba, borra y califica una docena de dispositivos a la vez, lado a lado. El borrado se escribe en el mismo registro que la prueba, la calificación, la reparación y la venta del dispositivo.'], to: ['phone-diagnostic-software', 'Software de diagnóstico de celulares'] },
        { h: 'Planes que incluyen el borrado', p: [`El borrado seguro es parte de ${ERASE} y de los planes superiores.`], to: ['pricing', 'Compara los planes'] }
      ],
      also: 'Más sobre inphox',
      links: [['security', 'Seguridad en inphox'], ['imei-check', 'Revisión de IMEI, operador y lista negra'], ['features', 'Todas las funciones'], ['industries', 'Reacondicionadores, ITAD y talleres']]
    }
  },
  // The four below are one page per kind of business (the Industries page's segments, SiteLogic.industries): the
  // segment's own headline, body, workflow and usual plan, with the Features lines for the modules it lists.
  {
    page: 'phone-refurbishing-software', path: '/phone-refurbishing-software',
    en: {
      crumb: 'Phone refurbishing software',
      title: 'Phone refurbishing software: test, erase, grade | inphox',
      description: 'Phone refurbishing software that runs hundreds of devices a day through test, erasure and grading, with a certificate for every IMEI.',
      kicker: 'Refurbishers',
      h1: 'Phone refurbishing software for high-volume test, erasure and grading',
      lead: 'High volume in, certified stock out. Run hundreds of devices a day through test, erasure and grading, with a certificate for every IMEI your buyers will ask about.',
      sections: [
        // SiteLogic.industries (Refurbishers & ITAD: flow)
        { h: 'The refurbishing workflow in inphox', p: ['Receive the lot and scan the manifest. Bulk-diagnose on stations. Certified erasure. Grade and photograph. Route to sale, repair or recycling.'], to: ['industries', 'Every industry inphox serves'] },
        // SiteLogic.features (Bulk port diagnostics; 42-point functional test)
        { h: 'Bulk diagnostics: up to 40 devices per station', p: ['Test up to 40 devices per station in parallel, with a 42-point functional test: screen, touch, cameras, speakers, sensors, charging and more.'], to: ['phone-diagnostic-software', 'Phone diagnostic software'] },
        // SiteLogic.features (Certified erasure; Erasure certificates)
        { h: 'Certified erasure with a certificate per device', p: ['Cryptographic erase following NIST SP 800-88, with a certificate per device: a PDF per IMEI, attachable to invoices.'], to: ['data-erasure-software', 'Phone data erasure software'] },
        // SiteLogic.features (Cosmetic grading; Grade rules by model)
        { h: 'Cosmetic grading with rules by model', p: ['Grades A–D with photo capture. Define what counts as A or B for each model.'], to: ['autograding', 'AI cosmetic grading'] },
        // SiteLogic.features (Bin-level locations; Scan history; Dwell & aging)
        { h: 'Refurbished phone inventory, down to the bin', p: ['Track devices to warehouse, aisle and bin. Every scan is kept with time, user and location, and you can see how long each device has been sitting.'], to: ['platform', 'How the device record works'] },
        // SiteLogic.features (Quotes, sales orders & invoices; Auction & vendor marketplace; Price recommendations)
        { h: 'Selling graded stock', p: ['Quote, convert, invoice. Sell lots or buy from vendors, with recommended buy and resale prices by model, grade and specs.'], to: ['features', 'Every feature'] },
        // SiteLogic.industries (plan) + Industries.jsx lead
        { h: 'Where refurbishers start', p: [`Refurbishers usually start on ${MAX}. The same system runs a single repair counter or a 40-store network, and you move up a plan as your volume grows.`], to: ['pricing', 'Compare plans'] }
      ],
      also: 'More on inphox',
      links: [['itad-software', 'ITAD software'], ['repair-shop-software', 'Phone repair shop software'], ['trade-in-software', 'Trade-in software'], ['imei-check', 'IMEI, carrier and blacklist check']]
    },
    es: {
      crumb: 'Software para reacondicionar celulares',
      title: 'Software para reacondicionar celulares | inphox',
      description: 'Software para reacondicionadores: pasa cientos de celulares al día por pruebas, borrado y calificación, con un certificado para cada IMEI.',
      kicker: 'Reacondicionadores',
      h1: 'Software para reacondicionar celulares: pruebas, borrado y calificación por volumen',
      lead: 'Mucho volumen de entrada, inventario certificado de salida. Pasa cientos de dispositivos al día por pruebas, borrado y calificación, con un certificado para cada IMEI que tus compradores van a pedir.',
      sections: [
        { h: 'El flujo de reacondicionamiento en inphox', p: ['Recibe el lote y escanea el manifiesto. Diagnóstico masivo en estaciones. Borrado certificado. Califica y fotografía. Envía a venta, reparación o reciclaje.'], to: ['industries', 'Todas las industrias que atiende inphox'] },
        { h: 'Diagnóstico masivo: hasta 40 dispositivos por estación', p: ['Prueba hasta 40 dispositivos por estación en paralelo, con una prueba funcional de 42 puntos: pantalla, táctil, cámaras, bocinas, sensores, carga y más.'], to: ['phone-diagnostic-software', 'Software de diagnóstico de celulares'] },
        { h: 'Borrado certificado con un certificado por dispositivo', p: ['Borrado criptográfico conforme a NIST SP 800-88, con un certificado por dispositivo: un PDF por IMEI, que se puede adjuntar a las facturas.'], to: ['data-erasure-software', 'Software de borrado de datos de celulares'] },
        { h: 'Calificación estética con reglas por modelo', p: ['Calificaciones A–D con captura de fotos. Define qué cuenta como A o B para cada modelo.'], to: ['autograding', 'Calificación estética con IA'] },
        { h: 'Inventario de celulares reacondicionados, hasta el contenedor', p: ['Rastrea los dispositivos por almacén, pasillo y contenedor. Cada escaneo queda guardado con hora, usuario y ubicación, y puedes ver cuánto tiempo lleva cada dispositivo en inventario.'], to: ['platform', 'Cómo funciona el registro por dispositivo'] },
        { h: 'La venta del inventario calificado', p: ['Cotiza, convierte, factura. Vende lotes o compra a proveedores, con precios de compra y reventa recomendados por modelo, calificación y especificaciones.'], to: ['features', 'Todas las funciones'] },
        { h: 'Con qué plan empiezan los reacondicionadores', p: [`Los reacondicionadores suelen empezar con ${MAX}. El mismo sistema opera un solo mostrador de reparación o una red de 40 tiendas, y subes de plan conforme crece tu volumen.`], to: ['pricing', 'Compara los planes'] }
      ],
      also: 'Más sobre inphox',
      links: [['itad-software', 'Software para ITAD'], ['repair-shop-software', 'Software para talleres de reparación'], ['trade-in-software', 'Software de canje'], ['imei-check', 'Revisión de IMEI, operador y lista negra']]
    }
  },
  {
    page: 'itad-software', path: '/itad-software',
    en: {
      crumb: 'ITAD software',
      title: 'ITAD software: erasure certificates per device | inphox',
      description: 'ITAD software for phones: cryptographic erase, a purge method under NIST SP 800-88, with a signed certificate per IMEI and every scan on the device’s record.',
      kicker: 'IT asset disposition',
      h1: 'ITAD software with certified erasure and a record for every device',
      lead: 'For IT asset disposition, inphox erases supported devices on the same station that tests them, and keeps a certificate for every IMEI your buyers will ask about.',
      sections: [
        // Security.jsx (Certified erasure) + erasure.txt 2
        { h: 'Cryptographic erase, a purge method under NIST SP 800-88', p: ['inphox erases supported devices by cryptographic erase, a purge method under NIST SP 800-88. NIST publishes the guideline; it does not certify products, and inphox does not claim NIST certification.'], to: ['erasure', 'Erasure certificates and NIST SP 800-88'] },
        // Security.jsx (Certified erasure) + SiteLogic.features (Erasure certificates)
        { h: 'A signed erasure certificate per IMEI', p: ['Each erase is recorded with the device identifier, method, standard, result and time, and kept as a signed record. The certificate is a PDF per IMEI, attachable to invoices.'], to: ['data-erasure-software', 'Phone data erasure software'] },
        // erasure.txt 3
        { h: 'When a device cannot be erased', p: ['If a device is locked, faulty or cannot be verified after the erase, inphox does not issue a certificate, and the device’s record says the erase was not completed.'] },
        // SiteLogic.features (Scan history; Bin-level locations) + Platform record
        { h: 'Every scan, with time, user and location', p: ['Track devices to warehouse, aisle and bin. Every scan, test, repair and sale stays on one record per device, in order.'], to: ['platform', 'How the device record works'] },
        // SiteLogic.industries (Refurbishers & ITAD: flow)
        { h: 'From the lot to sale, repair or recycling', p: ['Receive the lot and scan the manifest. Bulk-diagnose on stations. Certified erasure. Grade and photograph. Route to sale, repair or recycling.'], to: ['phone-refurbishing-software', 'Phone refurbishing software'] },
        // Security.jsx (Protecting your account and data; Your data is yours)
        { h: 'Security and your data', p: ['inphox uses encryption in transit, hashed credentials, access logging and least-privilege access, and every account keeps a security log. The records you put into inphox belong to you or your business.'], to: ['security', 'Security at inphox'] },
        // SiteLogic.industries (plan) + pricing.js ADDS (secure_erasure)
        { h: 'Plans for ITAD', p: [`Secure erasure is part of ${ERASE} and the plans above it. Refurbishers and ITAD operations usually start on ${MAX}.`], to: ['pricing', 'Compare plans'] }
      ],
      also: 'More on inphox',
      links: [['phone-diagnostic-software', 'Phone diagnostic software'], ['imei-check', 'IMEI, carrier and blacklist check'], ['industries', 'Every industry inphox serves'], ['contact', 'Talk to sales']]
    },
    es: {
      crumb: 'Software para ITAD',
      title: 'Software ITAD: certificado de borrado por equipo | inphox',
      description: 'Software ITAD para celulares: borrado criptográfico, un método de purga según NIST SP 800-88, con un certificado firmado por IMEI en el registro del equipo.',
      kicker: 'Disposición de activos de TI',
      h1: 'Software para ITAD con borrado certificado y un registro por cada dispositivo',
      lead: 'Para la disposición de activos de TI (ITAD), inphox borra los dispositivos compatibles en la misma estación que los prueba, y guarda un certificado para cada IMEI que tus compradores van a pedir.',
      sections: [
        { h: 'Borrado criptográfico, un método de purga según NIST SP 800-88', p: ['inphox borra los dispositivos compatibles con borrado criptográfico, un método de purga según NIST SP 800-88. NIST publica la guía; no certifica productos, e inphox no afirma tener una certificación de NIST.'], to: ['erasure', 'Certificados de borrado y NIST SP 800-88'] },
        { h: 'Un certificado de borrado firmado por cada IMEI', p: ['Cada borrado se registra con el identificador del dispositivo, el método, el estándar, el resultado y la hora, y se guarda como un registro firmado. El certificado es un PDF por IMEI, que se puede adjuntar a las facturas.'], to: ['data-erasure-software', 'Software de borrado de datos de celulares'] },
        { h: 'Cuando un dispositivo no se puede borrar', p: ['Si un dispositivo está bloqueado, tiene fallas o no se puede verificar después del borrado, inphox no emite un certificado, y el registro del dispositivo dice que el borrado no se completó.'] },
        { h: 'Cada escaneo, con hora, usuario y ubicación', p: ['Rastrea los dispositivos por almacén, pasillo y contenedor. Cada escaneo, prueba, reparación y venta queda en un solo registro por dispositivo, en orden.'], to: ['platform', 'Cómo funciona el registro por dispositivo'] },
        { h: 'Del lote a la venta, la reparación o el reciclaje', p: ['Recibe el lote y escanea el manifiesto. Diagnóstico masivo en estaciones. Borrado certificado. Califica y fotografía. Envía a venta, reparación o reciclaje.'], to: ['phone-refurbishing-software', 'Software para reacondicionar celulares'] },
        { h: 'La seguridad y tus datos', p: ['inphox usa cifrado en tránsito, credenciales con hash, registro de accesos y acceso con privilegios mínimos, y cada cuenta lleva un registro de seguridad. Los registros que pones en inphox te pertenecen a ti o a tu negocio.'], to: ['security', 'Seguridad en inphox'] },
        { h: 'Planes para ITAD', p: [`El borrado seguro es parte de ${ERASE} y de los planes superiores. Los reacondicionadores y las operaciones de ITAD suelen empezar con ${MAX}.`], to: ['pricing', 'Compara los planes'] }
      ],
      also: 'Más sobre inphox',
      links: [['phone-diagnostic-software', 'Software de diagnóstico de celulares'], ['imei-check', 'Revisión de IMEI, operador y lista negra'], ['industries', 'Todas las industrias que atiende inphox'], ['contact', 'Habla con ventas']]
    }
  },
  {
    page: 'repair-shop-software', path: '/repair-shop-software',
    en: {
      crumb: 'Phone repair shop software',
      title: 'Phone repair shop software: tickets, parts, retest | inphox',
      description: 'Phone repair shop software: check in the device, log the fault, pull the part with its serial and retest before handing it back, on one record per device.',
      kicker: 'Repair shops',
      h1: 'Phone repair shop software that knows every part and every device on the bench',
      lead: 'Check in customer devices, log the fault, pull the part with its serial and retest before handing it back. The customer history stays with the device.',
      sections: [
        // SiteLogic.industries (Independent repair shops: flow)
        { h: 'The repair workflow in inphox', p: ['Check in the customer device. Diagnose the fault. Pull the part and log its serial. Repair and retest. Notify the customer and hand back.'], to: ['industries', 'Every industry inphox serves'] },
        // SiteLogic.features (Repair tickets)
        { h: 'Repair tickets with status', p: ['Customer and internal repairs, each with its status.'] },
        // SiteLogic.features (Parts inventory)
        { h: 'Parts inventory with serials linked to devices', p: ['Parts stock is kept with part serials linked to the devices they went into.'] },
        // SiteLogic.features (Retest after repair; 42-point functional test)
        { h: 'Retest after every repair', p: ['A repaired device is retested automatically before it returns to stock. The 42-point functional test covers screen, touch, cameras, speakers, sensors, charging and more.'], to: ['phone-diagnostic-software', 'Phone diagnostic software'] },
        // SiteLogic.features (IMEI, carrier & blacklist check; iCloud / FRP lock detection)
        { h: 'IMEI and lock checks at check-in', p: ['The IMEI, carrier and blacklist check runs automatically as soon as a device is connected, and iCloud or FRP locked devices are flagged before anyone works on them.'], to: ['imei-check', 'IMEI, carrier and blacklist check'] },
        // SiteLogic.features (Quotes, sales orders & invoices; Customer & vendor accounts)
        { h: 'Quotes, invoices and customer history', p: ['Quote, convert, invoice. Customer accounts keep history, terms and contacts.'], to: ['features', 'Every feature'] },
        // SiteLogic.industries (plan) + SiteLogic.ladder
        { h: 'Where repair shops start', p: [`Independent repair shops usually start on ${BASICS}. One bench, a single technician testing and repairing, can start on ${free.name}.`], to: ['pricing', 'Compare plans'] }
      ],
      also: 'More on inphox',
      links: [['trade-in-software', 'Trade-in software'], ['phone-refurbishing-software', 'Phone refurbishing software'], ['platform', 'How the device record works'], ['start', 'Create your account']]
    },
    es: {
      crumb: 'Software para talleres de reparación',
      title: 'Software para talleres de reparación de celulares | inphox',
      description: 'Software para talleres de celulares: recibe el equipo, registra la falla, toma la pieza con su número de serie y vuelve a probar antes de entregar.',
      kicker: 'Talleres de reparación',
      h1: 'Software para talleres de reparación de celulares: cada pieza y cada dispositivo en el banco',
      lead: 'Recibe los dispositivos de los clientes, registra la falla, toma la pieza con su número de serie y vuelve a probar antes de entregarlo. El historial del cliente se queda con el dispositivo.',
      sections: [
        { h: 'El flujo de reparación en inphox', p: ['Recibe el dispositivo del cliente. Diagnostica la falla. Toma la pieza y registra su número de serie. Repara y vuelve a probar. Avisa al cliente y entrega.'], to: ['industries', 'Todas las industrias que atiende inphox'] },
        { h: 'Órdenes de reparación con su estado', p: ['Reparaciones de clientes e internas, cada una con su estado.'] },
        { h: 'Inventario de piezas con números de serie ligados a los dispositivos', p: ['El inventario de piezas se lleva con los números de serie vinculados a los dispositivos en los que se instalaron.'] },
        { h: 'Nueva prueba después de cada reparación', p: ['Un dispositivo reparado se vuelve a probar automáticamente antes de regresar al inventario. La prueba funcional de 42 puntos cubre pantalla, táctil, cámaras, bocinas, sensores, carga y más.'], to: ['phone-diagnostic-software', 'Software de diagnóstico de celulares'] },
        { h: 'Revisión de IMEI y bloqueos al recibir', p: ['La revisión de IMEI, operador y lista negra corre sola en cuanto se conecta un dispositivo, y los equipos con bloqueo de iCloud o FRP se marcan antes de que alguien trabaje en ellos.'], to: ['imei-check', 'Revisión de IMEI, operador y lista negra'] },
        { h: 'Cotizaciones, facturas e historial del cliente', p: ['Cotiza, convierte, factura. Las cuentas de clientes guardan historial, condiciones y contactos.'], to: ['features', 'Todas las funciones'] },
        { h: 'Con qué plan empiezan los talleres', p: [`Los talleres de reparación independientes suelen empezar con ${BASICS}. Un banco de trabajo, con un solo técnico que prueba y repara, puede empezar con ${esPlan(free.name)}.`], to: ['pricing', 'Compara los planes'] }
      ],
      also: 'Más sobre inphox',
      links: [['trade-in-software', 'Software de canje'], ['phone-refurbishing-software', 'Software para reacondicionar celulares'], ['platform', 'Cómo funciona el registro por dispositivo'], ['start', 'Crea tu cuenta']]
    }
  },
  {
    page: 'trade-in-software', path: '/trade-in-software',
    en: {
      crumb: 'Trade-in software',
      title: 'Phone trade-in software for buy & sell shops | inphox',
      description: 'Phone trade-in software: verify every unit against the manifest, check IMEI and locks before you pay, and counter offers by rule instead of gut feel.',
      kicker: 'Buy, sell & trade-in',
      h1: 'Phone trade-in software for shops that buy, sell and trade used devices',
      lead: 'Price lots quickly, and pay only for what arrived. Verify every unit against the manifest on arrival, flag discrepancies automatically, and counter offers using rules instead of gut feel.',
      sections: [
        // SiteLogic.industries (Buy, sell & trade-in shops: flow)
        { h: 'The trade-in workflow in inphox', p: ['Accept an offer or send a quote. Receive and verify against the manifest. Flag discrepancies to the vendor. Grade. Resell in lots.'], to: ['industries', 'Every industry inphox serves'] },
        // SiteLogic.features (IMEI, carrier & blacklist check; iCloud / FRP lock detection)
        { h: 'IMEI, blacklist and lock checks before you pay', p: ['The IMEI, carrier and blacklist check runs automatically as soon as a device is connected, and iCloud or FRP locked devices are flagged before anyone works on them.'], to: ['imei-check', 'IMEI, carrier and blacklist check'] },
        // SiteLogic.features (Offers queue; Auto-counter rules)
        { h: 'Offers and auto-counter rules', p: ['Customer and vendor offers sit in one place, and below-floor offers are countered automatically.'] },
        // SiteLogic.features (Market data; Price recommendations)
        { h: 'Used phone pricing by model, grade and specs', p: ['Live secondary-market prices across major channels, with recommended buy and resale prices by model, grade and specs.'], to: ['features', 'Every feature'] },
        // SiteLogic.features (Cosmetic grading; Grade rules by model)
        { h: 'Grading that follows your rules', p: ['Grades A–D with photo capture. Define what counts as A or B for each model.'], to: ['autograding', 'AI cosmetic grading'] },
        // SiteLogic.industries (Multi-location retail: body)
        { h: 'Trade-ins at the counter, across locations', p: ['Trade-ins at the counter, transfers to a refurb hub and restocking by demand, with staff roles and live stock for every location.'] },
        // SiteLogic.industries (plan)
        { h: 'Where buy, sell and trade-in shops start', p: [`Buy, sell and trade-in shops usually start on ${GROWTH}.`], to: ['pricing', 'Compare plans'] }
      ],
      also: 'More on inphox',
      links: [['repair-shop-software', 'Phone repair shop software'], ['phone-refurbishing-software', 'Phone refurbishing software'], ['phone-diagnostic-software', 'Phone diagnostic software'], ['start', 'Create your account']]
    },
    es: {
      crumb: 'Software de canje de celulares',
      title: 'Software de canje y compraventa de celulares | inphox',
      description: 'Software de canje de celulares: verifica cada unidad contra el manifiesto, revisa IMEI y bloqueos antes de pagar y contraoferta con reglas.',
      kicker: 'Compra, venta y canje',
      h1: 'Software de canje de celulares para tiendas que compran, venden y reciben equipos usados',
      lead: 'Pon precio a los lotes rápido y paga solo por lo que llegó. Verifica cada unidad contra el manifiesto al llegar, marca las diferencias automáticamente y contraoferta con reglas en lugar de corazonadas.',
      sections: [
        { h: 'El flujo de canje en inphox', p: ['Acepta una oferta o envía una cotización. Recibe y verifica contra el manifiesto. Señala diferencias al proveedor. Califica. Revende por lotes.'], to: ['industries', 'Todas las industrias que atiende inphox'] },
        { h: 'Revisión de IMEI, lista negra y bloqueos antes de pagar', p: ['La revisión de IMEI, operador y lista negra corre sola en cuanto se conecta un dispositivo, y los equipos con bloqueo de iCloud o FRP se marcan antes de que alguien trabaje en ellos.'], to: ['imei-check', 'Revisión de IMEI, operador y lista negra'] },
        { h: 'Ofertas y reglas de contraoferta automática', p: ['Las ofertas de clientes y proveedores están en un solo lugar, y las ofertas por debajo de tu mínimo reciben una contraoferta automática.'] },
        { h: 'Precios de celulares usados por modelo, calificación y especificaciones', p: ['Precios en vivo del mercado secundario en los principales canales, con precios de compra y reventa recomendados por modelo, calificación y especificaciones.'], to: ['features', 'Todas las funciones'] },
        { h: 'Una calificación que sigue tus reglas', p: ['Calificaciones A–D con captura de fotos. Define qué cuenta como A o B para cada modelo.'], to: ['autograding', 'Calificación estética con IA'] },
        { h: 'Canjes en el mostrador, en todas tus ubicaciones', p: ['Canjes en el mostrador, traspasos a un centro de reacondicionamiento y resurtido según la demanda, con roles de personal e inventario en vivo para cada ubicación.'] },
        { h: 'Con qué plan empiezan las tiendas de compra, venta y canje', p: [`Las tiendas de compra, venta y canje suelen empezar con ${GROWTH}.`], to: ['pricing', 'Compara los planes'] }
      ],
      also: 'Más sobre inphox',
      links: [['repair-shop-software', 'Software para talleres de reparación'], ['phone-refurbishing-software', 'Software para reacondicionar celulares'], ['phone-diagnostic-software', 'Software de diagnóstico de celulares'], ['start', 'Crea tu cuenta']]
    }
  }
];

export const TOPIC_PAGES = TOPICS.map(t => t.page);
export const isTopicPage = page => TOPIC_PAGES.includes(page);
export const topic = page => TOPICS.find(t => t.page === page) || null;
