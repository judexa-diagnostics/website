// The home page's written sections in English and Spanish: what inphox is, the three parts of the product, and the
// questions (src/pages/Home.jsx draws them, scripts/prerender.mjs turns the questions into FAQPage data).
// In a paragraph, [words](/path) is a link; on the Spanish page it opens the Spanish page.
// Facts only from what this repo already states: the Features list, pricing.js and the customer guide.
import { findPlan, money, FREE_CHECKS } from './pricing.js';

const [BASICS, GROWTH] = ['basics', 'growth'].map(findPlan);
const REPAIRS = money(BASICS.repairsAddon);

export const HOME_COPY = {
  en: {
    what: {
      h: 'Used phone inventory software for small phone stores',
      p: 'inphox is all-in-one software for phone stores, repair shops and resellers that buy, fix and sell used devices. It tracks each phone by IMEI from intake through testing, grading, repairs, inventory, sales and shipping. Your team works from one record for each device.'
    },
    parts: [
      { id: 'inventory', h: 'Phone inventory tracked by IMEI',
        p: ['Every phone has its own line in the stock list, with its IMEI, grade, storage, color, carrier, cost, price and shelf. A status such as In stock, On quote or Repair / QC shows whether you can sell it today. You can add phones one at a time, paste a batch of IMEIs or import a CSV file.',
          'If you keep stock in more than one place, you move phones between shelves and stores in the same list. See how [phone inventory by IMEI](/inventory) works.'] },
      { id: 'repairs', h: 'Phone repair tickets on the same record',
        p: ['Open a ticket on a phone from your stock or on one that a customer brings in. The device keeps its IMEI record, so the fault, the parts and the test after the repair stay with it. Each ticket has a QC checklist and a log of every change.',
          `A phone in repair is marked Repair / QC in your inventory, so nobody sells it by mistake. Repairs is an add-on at ${REPAIRS} a month. Read about [repair tickets tied to the device](/repairs).`] },
      { id: 'sales', h: 'Sales orders, invoices and shipping for phones',
        p: ['Select phones in the stock list and send a quote for one device or a whole lot. Each phone on the quote is held for that buyer. The buyer can accept, or send back a price for each phone, and you see the estimated profit on every offer.',
          'When you agree, the invoice goes out by email. You then pack the order, add the tracking number and follow it to delivery. Read about [sales orders, invoices and shipping](/sales).'] }
    ],
    faqTitle: 'Questions phone store owners ask',
    faq: [
      { q: 'Does inphox have a free plan?', a: `Yes. The free plan costs $0 a month and includes ${FREE_CHECKS} device checks a month, one location and the stock list. A card is required when you sign up.` },
      { q: 'Do I need special hardware?', a: 'No. You can scan IMEIs with a phone camera. To test phones over USB you need a Mac or Windows computer, data cables and a powered USB hub.' },
      { q: 'Can I track phones across two stores?', a: `Yes, on ${GROWTH.name} and above. ${GROWTH.name} covers up to ${GROWTH.locations} locations, and ${BASICS.name} covers ${BASICS.locations}. You can move devices between locations and see where each one is.` },
      { q: 'Can I import my spreadsheet?', a: 'Yes, as a CSV file. Save the sheet with one column named IMEI, Serial, UPC, Barcode or Code. You add grades and prices before the phones go into stock.' },
      { q: 'Does inphox handle repairs?', a: `Yes. Repairs is an add-on at ${REPAIRS} a month for ${BASICS.name}, ${GROWTH.name} and Max. It covers repair tickets for your own stock and for customer phones.` }
    ]
  },
  es: {
    what: {
      h: 'Software de inventario de teléfonos usados para tiendas pequeñas',
      p: 'inphox es un software todo en uno para tiendas de teléfonos, talleres de reparación y revendedores que compran, reparan y venden dispositivos usados. Rastrea cada teléfono por IMEI desde la recepción hasta las pruebas, la calificación, las reparaciones, el inventario, las ventas y el envío. Tu equipo trabaja con un solo registro por dispositivo.'
    },
    parts: [
      { id: 'inventory', h: 'Inventario de teléfonos rastreado por IMEI',
        p: ['Cada teléfono tiene su propia línea en la lista, con IMEI, calificación, almacenamiento, color, operador, costo, precio y estante. Un estado como In stock, On quote o Repair / QC muestra si lo puedes vender hoy. Puedes agregar teléfonos uno por uno, pegar un grupo de IMEI o importar un archivo CSV.',
          'Si guardas inventario en más de un lugar, mueves los teléfonos entre estantes y tiendas en la misma lista. Mira cómo funciona el [inventario de teléfonos por IMEI](/inventory).'] },
      { id: 'repairs', h: 'Órdenes de reparación en el mismo registro',
        p: ['Abre una orden para un teléfono de tu inventario o para uno que trae un cliente. El dispositivo conserva su registro de IMEI, así que la falla, las piezas y la prueba después de la reparación se quedan con él. Cada orden tiene una lista de control de calidad y un registro de cada cambio.',
          `Un teléfono en reparación aparece como Repair / QC en tu inventario, para que nadie lo venda por error. Repairs es un complemento de ${REPAIRS} al mes. Lee sobre las [órdenes de reparación ligadas al dispositivo](/repairs).`] },
      { id: 'sales', h: 'Pedidos, facturas y envíos de teléfonos',
        p: ['Selecciona teléfonos en la lista y envía una cotización por un dispositivo o por un lote completo. Cada teléfono de la cotización queda apartado para ese comprador. El comprador puede aceptar o responder con un precio para cada teléfono, y tú ves la ganancia estimada de cada oferta.',
          'Cuando llegan a un acuerdo, la factura sale por correo. Después empacas el pedido, agregas el número de rastreo y lo sigues hasta la entrega. Lee sobre los [pedidos, facturas y envíos](/sales).'] }
    ],
    faqTitle: 'Preguntas de dueños de tiendas de teléfonos',
    faq: [
      { q: '¿inphox tiene un plan gratis?', a: `Sí. El plan gratis cuesta $0 al mes e incluye ${FREE_CHECKS} revisiones de dispositivos al mes, una ubicación y la lista de inventario. Se pide una tarjeta al registrarse.` },
      { q: '¿Necesito equipo especial?', a: 'No. Puedes escanear los IMEI con la cámara de un teléfono. Para probar teléfonos por USB necesitas una computadora Mac o Windows, cables de datos y un hub USB con alimentación.' },
      { q: '¿Puedo llevar teléfonos en dos tiendas?', a: `Sí, en ${GROWTH.name} y planes superiores. ${GROWTH.name} cubre hasta ${GROWTH.locations} ubicaciones y ${BASICS.name} cubre ${BASICS.locations}. Puedes mover dispositivos entre ubicaciones y ver dónde está cada uno.` },
      { q: '¿Puedo importar mi hoja de cálculo?', a: 'Sí, como archivo CSV. Guarda la hoja con una columna llamada IMEI, Serial, UPC, Barcode o Code. Agregas las calificaciones y los precios antes de que los teléfonos entren al inventario.' },
      { q: '¿inphox maneja reparaciones?', a: `Sí. Repairs es un complemento de ${REPAIRS} al mes para ${BASICS.name}, ${GROWTH.name} y Max. Cubre órdenes de reparación para tu inventario y para teléfonos de clientes.` }
    ]
  }
};
