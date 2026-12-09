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
  }
];

export const TOPIC_PAGES = TOPICS.map(t => t.page);
export const isTopicPage = page => TOPIC_PAGES.includes(page);
export const topic = page => TOPICS.find(t => t.page === page) || null;
