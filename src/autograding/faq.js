// What inphox Autograding costs and the questions a buyer asks first, in one place: the Autograding page, the pricing
// page, their structured data and the tests all read this file.
// Prices are production's, read from autograding.inphox.net/pricing on 2026-12-22 (the starting tier), and match the
// capability registry's price record. A price change there is one edit here.
export const AG_PRICE = { photo: 0.06, device: 0.10, credit: 2, minPurchase: 10 };
const usd = n => '$' + n.toFixed(2);
export const AG_PRICE_PAGE = 'https://autograding.inphox.net/pricing';
/** One sentence that says how Autograding is sold. Every page that states its price uses it. */
export const AG_PAY = {
  en: `Pay per graded device from prepaid credits: ${usd(AG_PRICE.photo)} a photo, at most ${usd(AG_PRICE.device)} for a device's standard sides. No plan, no subscription, no contract.`,
  es: `Pagas por dispositivo calificado con créditos prepagados: ${usd(AG_PRICE.photo)} por foto y como máximo ${usd(AG_PRICE.device)} por los lados estándar de un dispositivo. Sin plan, sin suscripción y sin contrato.`
};
export const AG_SEPARATE = {
  en: 'inphox Autograding is its own product, billed on its own. It is not part of any inphox Device Operations plan, and no plan is needed to use it.',
  es: 'inphox Autograding es un producto aparte y se cobra aparte. No forma parte de ningún plan de inphox Device Operations y no hace falta un plan para usarlo.'
};
export const AG_US_ONLY = { en: 'inphox Autograding is available to customers in the United States only.', es: 'inphox Autograding está disponible solo para clientes en Estados Unidos.' };
/** The free grade without an account: the approved sentence, and what it is always stated with (when it is paused, who can
 *  use it). The page's first screen, the box above a grading article and the FAQ answer all read these. */
export const AG_FREE = {
  en: { offer: 'You can grade one device free without an account.', terms: 'The free grade without an account can be paused when the daily trial budget is used up. inphox Autograding is available to customers in the United States only.' },
  es: { offer: 'Puedes calificar un dispositivo gratis sin cuenta.', terms: 'La calificación gratis sin cuenta puede pausarse cuando se agota el presupuesto diario de pruebas. inphox Autograding está disponible solo para clientes en Estados Unidos.' }
};

export const AG_FAQ = {
  en: [
    { q: 'Do I need an inphox plan to use Autograding?', a: `No. ${AG_SEPARATE.en} You create an Autograding account, add credits and grade.` },
    { q: 'What does Autograding cost?', a: `${AG_PAY.en} The smallest credit purchase is $${AG_PRICE.minPurchase}. A new Autograding account starts with a one-time ${usd(AG_PRICE.credit)} credit. A device that fails or is refused is not charged. ${AG_US_ONLY.en}` },
    { q: 'Can a small reseller use it without a contract or a sales call?', a: 'Yes. Sign up yourself, add credits and grade from photos taken with a phone camera. There is no monthly minimum and no recurring commitment, so you pay only for the devices you grade.' },
    { q: 'Can I try it before I pay?', a: `${AG_FREE.en.offer} ${AG_FREE.en.terms}` },
    { q: 'Is Autograding included in the Growth plan?', a: 'No. Growth is an inphox Device Operations plan. The "inphox AI" listed on that plan is an assistant inside the shop software, not Autograding. Autograding costs the same with or without a plan.' },
    { q: 'Does it grade tablets, laptops or watches?', a: 'Yes. Autograding grades used phones, tablets, laptops and smartwatches from photos: six sides of a phone, tablet or watch, eight of a laptop.' },
    { q: 'What does it not do?', a: 'It grades cosmetic condition only. It does not run functional tests, check IMEI, blacklist or lock status, or erase data. No accuracy study of inphox Autograding has been published, so test it on your own devices.' }
  ],
  es: [
    { q: '¿Necesito un plan de inphox para usar Autograding?', a: `No. ${AG_SEPARATE.es} Creas una cuenta de Autograding, agregas créditos y calificas.` },
    { q: '¿Cuánto cuesta Autograding?', a: `${AG_PAY.es} La compra mínima de créditos es de $${AG_PRICE.minPurchase}. Una cuenta nueva de Autograding empieza con un crédito único de ${usd(AG_PRICE.credit)}. Un dispositivo que falla o es rechazado no se cobra. ${AG_US_ONLY.es}` },
    { q: '¿Puede usarlo un revendedor pequeño sin contrato ni llamada de ventas?', a: 'Sí. Te registras por tu cuenta, agregas créditos y calificas con fotos tomadas con la cámara de un teléfono. No hay mínimo mensual ni compromiso recurrente: pagas solo por los dispositivos que calificas.' },
    { q: '¿Puedo probarlo antes de pagar?', a: `${AG_FREE.es.offer} ${AG_FREE.es.terms}` },
    { q: '¿Autograding está incluido en el plan Growth?', a: 'No. Growth es un plan de inphox Device Operations. El "inphox AI" que aparece en ese plan es un asistente dentro del software de la tienda, no Autograding. Autograding cuesta lo mismo con o sin plan.' },
    { q: '¿Califica tabletas, laptops o relojes?', a: 'Sí. Autograding califica teléfonos, tabletas, laptops y relojes inteligentes usados con fotos: seis lados de un teléfono, tableta o reloj, y ocho de una laptop.' },
    { q: '¿Qué no hace?', a: 'Califica solo la condición estética. No hace pruebas funcionales, no revisa IMEI, lista negra ni bloqueos, y no borra datos. No se ha publicado ningún estudio de exactitud de inphox Autograding, así que pruébalo con tus propios dispositivos.' }
  ]
};
