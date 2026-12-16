// The copy of /inventory, /repairs and /sales, in English and Spanish (src/pages/ProductPage.jsx draws it). Its own
// chunk, like the industry pages: only these pages download it. The titles and descriptions live in src/routes.js.
// Every fact here is one this repo already states: the Features and Platform lists (SiteLogic.js), the plans
// (pricing.js, never a typed number) or the customer guide (guide/pages). Where the founders still have to confirm
// something, a "TODO(inphox): confirm ..." comment sits next to it: the page then says only what the site already says.
// In a paragraph, [words](/path) is a link; on a Spanish page it opens the Spanish page.
import { pricing, findPlan, planCard, money, FREE_CHECKS } from '../pricing.js';

const [FREE, BASICS, GROWTH, MAX] = ['free', 'basics', 'growth', 'max'].map(findPlan);
const REPAIRS = money(BASICS.repairsAddon);
const ADDON_PLANS = pricing.plans.filter(p => p.repairsAddon).map(p => p.name);
const join = (names, and) => names.slice(0, -1).join(', ') + ` ${and} ` + names.at(-1);
const planEs = p => (p === FREE ? 'Siempre gratis' : p.name);

/** Plan, price, checks, locations and staff, straight from pricing.js. */
const planTable = es => ({
  head: es ? ['Plan', 'Precio al mes', 'Revisiones al mes', 'Ubicaciones', 'Personal'] : ['Plan', 'Price a month', 'Device checks a month', 'Locations', 'Staff'],
  rows: pricing.plans.filter(p => p.price != null).map(p => [
    es ? planEs(p) : p.name, planCard(p).priceStr, p.checksIncluded.toLocaleString('en-US'),
    p.locations == null ? (es ? 'Sin límite' : 'Unlimited') : String(p.locations),
    p.staff === 0 ? (es ? 'Solo el dueño' : 'Owner only') : p.staff == null ? (es ? 'Sin límite' : 'Unlimited') : String(p.staff)
  ])
});

// bottom: the part the text is about sits at the foot of the screen, so a cropped picture keeps the foot.
const shot = (src, en, es, bottom = false) => ({ src: `/assets/product/${src}.webp`, en, es, bottom });
const SHOTS = {
  list: shot('inventory-list', 'The inphox stock list on a phone: each device with its price, cost, grade, storage, color, carrier, days in stock and shelf', 'La lista de inventario de inphox en un teléfono: cada dispositivo con precio, costo, calificación, almacenamiento, color, operador, días en inventario y estante'),
  filter: shot('inventory-filter', 'The inphox stock filter with options for grade, storage, carrier, checks and how long a phone has been sitting', 'El filtro de inventario de inphox con opciones de calificación, almacenamiento, operador, revisiones y días en inventario'),
  move: shot('move-sell-share', 'Two devices selected in the inphox stock list, with Move, Sell and Share buttons below', 'Dos dispositivos seleccionados en la lista de inventario de inphox, con los botones Move, Sell y Share', true),
  add: shot('add-inventory', 'The Add Inventory cart in inphox: scanned iPhones with check results, a buy price and a sell price for each', 'El carrito Add Inventory de inphox: iPhones escaneados con sus revisiones, precio de compra y precio de venta'),
  actions: shot('device-actions', 'The menu for one device in inphox: Select, Device history, Edit device and Adjust cost', 'El menú de un dispositivo en inphox: Select, Device history, Edit device y Adjust cost', true),
  analytics: shot('analytics', 'Inventory Analytics in inphox for one month: revenue, profit, units sold and cost', 'Inventory Analytics de inphox para un mes: ingresos, ganancia, unidades vendidas y costo'),
  quote: shot('quote', 'A quote in inphox with three iPhones, the price, cost and estimated profit of each, and the order total', 'Una cotización en inphox con tres iPhones, el precio, el costo y la ganancia estimada de cada uno, y el total'),
  offer: shot('buyer-offer', 'The page a buyer sees for an inphox quote, with the offer price and a box for their own price on each phone', 'La página que ve un comprador en una cotización de inphox, con el precio ofrecido y un campo para su propio precio'),
  delivery: shot('delivery-check', 'The inphox delivery page where a buyer scans or types each IMEI and confirms what arrived', 'La página de entrega de inphox donde el comprador escanea o escribe cada IMEI y confirma lo que llegó'),
  customer: shot('customer-record', 'A customer record in inphox with orders, amount spent, devices sold to the shop and repairs', 'La ficha de un cliente en inphox con pedidos, total gastado, dispositivos vendidos a la tienda y reparaciones')
};

export const PRODUCT_COPY = {
  inventory: {
    en: {
      kicker: 'Inventory',
      h1: 'Phone inventory you can trust, tracked by IMEI.',
      lead: 'inphox is used phone inventory software for stores that buy, fix and resell devices. Every phone, tablet or laptop has one record under its IMEI or serial number. The record shows what the device is, where it sits, what you paid and what it should sell for.',
      shot: SHOTS.list,
      sections: [
        { id: 'record', h: 'IMEI inventory tracking, one record per device',
          p: ['Each device is its own line in the stock list. Two iPhone 13s in the same size and color are two records, because each has its own cost and history. The same IMEI cannot be added twice.', 'A device record holds:'],
          list: ['Model, storage and color', 'Carrier, and whether the SIM is locked or unlocked', 'Blacklist, MDM and Find My results', 'Grade: Sealed, Open Box, A, B, C, D or DOA', 'Location, status, cost and sell price', 'Days in stock, with a warning mark from 30 days'],
          after: ['Hold a device in the list and open Device history to see what changed, when it changed and who changed it.'] },
        // TODO(inphox): confirm the one-line meaning of each status. The names are the product's own filter; the guide does
        // not define every one of them.
        { id: 'status', h: 'Phone stock by status', shot: SHOTS.filter,
          p: ['A phone can be in the building and still not be for sale, so every phone has a status. You can filter the list by any of these:'],
          table: { head: ['Status', 'What it means'], rows: [
            ['In stock', 'On hand, on a shelf that is marked for sale'],
            ['Available', 'In stock and not on an open order'],
            ['On quote', 'On an open order, so it cannot go on another one'],
            ['Awaiting Shipment', 'Sold or set aside to ship, not packed yet'],
            ['Sold / Packing', 'Sold and on its way out'],
            ['Repair / QC', 'On the repair bench or in a quality check'],
            ['On Hold', 'Kept aside and not for sale'],
            ['In Transit', 'Moving between locations'],
            ['Storage', 'On a shelf that is not for sale'],
            ['Customer Owned', 'Belongs to a customer, not to the shop']
          ] },
          after: ['Filters also cover grade, storage, carrier, sell price and locks. For example, In stock with No locks shows the phones without a known lock.'] },
        { id: 'locations', h: 'Stock in two stores, a back room and a repair bench', shot: SHOTS.move,
          p: ['You can track devices down to the warehouse, aisle and bin. To move phones, select them in the list, press Move and pick the new shelf. Every scan is kept with its time, user and location.',
            'You decide which shelves are for sale. Phones on a shelf marked Available count as in stock. Phones anywhere else are kept in the system, but they are not for sale until you move them.',
            `The plan sets how many locations you can have. ${BASICS.name} covers ${BASICS.locations} location, and ${GROWTH.name} covers up to ${GROWTH.locations}.`] },
        { id: 'intake', h: 'Adding phones one at a time, in a batch or by lot', shot: SHOTS.add,
          p: ['Press Add and scan the IMEI with the camera. When the check knows the phone, the model, storage, color and carrier fill in, usually within about 30 seconds. You pick the grade and enter what you paid.',
            'For a stack of phones, use IMEI batch scan. You can scan the IMEIs or paste a list of them. Repeats and typing errors are left out before anything is sent.',
            `On ${GROWTH.name} and above you can also take phones in as a lot. You plug each phone into a computer running Double Puff, the inphox station app. It reads the model, storage, color, IMEI, battery, locks and parts from the phone.`,
            'If you want grades from photos, [inphox Autograding](/autograding) does that as a separate product.'] },
        { id: 'pricing', h: 'Cost, sell price and profit per phone', shot: SHOTS.actions,
          // TODO(inphox): confirm where the live secondary-market prices come from and which plans show them.
          p: ['Each phone keeps the price you paid, and the profit on its sale comes from that number. The suggested sell price is your cost plus your markup. The markup is 10% unless you change it, and the suggestion is never below cost.',
            'inphox also recommends buy and resale prices by model, grade and specs. You can type over any suggestion. If a repair or a part changes what a phone cost you, use Adjust cost and enter a reason.'] },
        { id: 'reports', h: 'Reports and exports', shot: SHOTS.analytics,
          // TODO(inphox): confirm that "Margin by model & grade" (Features page) is a report every plan can open.
          p: ['Analytics shows revenue, profit, units sold and cost for the period you pick. Margin by model and grade adds up cost, repair and sale. Dwell time shows how long each device has been sitting, and you can filter for stock older than 30, 60 or 90 days.',
            'Any selection or report can be exported as PDF, CSV or XLSX. Export is in every plan, and it follows the role of the person who is signed in.'] },
        { id: 'spreadsheet', h: 'Moving your stock list from a spreadsheet',
          // TODO(inphox): confirm whether inphox helps a new shop bring over costs, grades and notes, not only identifiers.
          p: ['You can bring in an existing list as a CSV file. Save the sheet with one column named IMEI, Serial, UPC, Barcode or Code, and put one value in each row. On a computer, open Add, choose CSV import and pick the file.',
            'The devices go into a cart first. There you set who they came from and where they go, and you can add grades and prices. Nothing is in stock until you save.'],
          code: { label: 'Example CSV file', text: 'IMEI\n356781234567890\n356781234567891' } },
        { id: 'plans', h: 'Which plans include phone inventory management',
          p: [`Every plan includes the stock list, starting with ${FREE.name} at ${money(FREE.price)} a month. Phones in stock are never counted, so there is no limit on how many you buy, store or sell. Plans differ in device checks, locations, staff and features.`],
          table: planTable(false),
          after: ['Enterprise is a custom contract. The full list of features is on the [pricing page](/pricing).'] }
      ],
      faqTitle: 'Questions about phone inventory software',
      faq: [
        { q: 'Is there a limit on how many phones I can keep in inventory?', a: 'No. Phones in stock are never counted on any plan. What a plan counts is device checks, such as an IMEI, blacklist and carrier lookup.' },
        { q: 'Do I need a scanner or a special computer?', a: `No. You can scan IMEIs with a phone camera. A station computer and data cables are only needed to read phones over USB, which is on ${GROWTH.name} and above.` },
        { q: 'Can I track cases, chargers and other items without an IMEI?', a: 'Yes. inphox keeps those items by quantity. Scan or paste the UPC or EAN barcode, and scanning the same barcode again adds one more.' },
        { q: 'Can I see which phones are blacklisted or locked?', a: 'Yes. Check results show on each device, and you can filter for blacklisted, MDM on, account lock on and SIM locked.' },
        { q: 'Can I get my inventory out of inphox?', a: 'Yes. You can export your stock as PDF, CSV or XLSX on every plan. If you cancel, the shop becomes read-only and you can still export.' }
      ],
      close: { h: 'Put your first phones in', p: `${FREE.name} includes ${FREE_CHECKS} device checks a month. See also [repair tickets tied to the device](/repairs) and [sales orders, invoices and shipping](/sales).` }
    },
    es: {
      kicker: 'Inventario',
      h1: 'Un inventario de teléfonos confiable, rastreado por IMEI.',
      lead: 'inphox es un software de inventario de teléfonos usados para tiendas que compran, reparan y revenden dispositivos. Cada teléfono, tableta o laptop tiene un registro con su IMEI o número de serie. El registro muestra qué dispositivo es, dónde está, cuánto pagaste y a cuánto debería venderse.',
      shot: SHOTS.list,
      sections: [
        { id: 'record', h: 'Control de inventario por IMEI, un registro por dispositivo',
          p: ['Cada dispositivo es una línea propia en la lista. Dos iPhone 13 de la misma capacidad y color son dos registros, porque cada uno tiene su costo y su historial. El mismo IMEI no se puede agregar dos veces.', 'El registro de un dispositivo incluye:'],
          list: ['Modelo, almacenamiento y color', 'Operador, y si la SIM está bloqueada o libre', 'Resultados de lista negra, MDM y Find My', 'Calificación: Sealed, Open Box, A, B, C, D o DOA', 'Ubicación, estado, costo y precio de venta', 'Días en inventario, con un aviso a partir de 30 días'],
          after: ['Mantén presionado un dispositivo en la lista y abre Device history para ver qué cambió, cuándo y quién lo cambió.'] },
        { id: 'status', h: 'Teléfonos en inventario por estado', shot: SHOTS.filter,
          p: ['Un teléfono puede estar en la tienda y no estar a la venta, por eso cada uno tiene un estado. Puedes filtrar la lista por cualquiera de estos, que en la app aparecen en inglés:'],
          table: { head: ['Estado', 'Qué significa'], rows: [
            ['In stock', 'En la tienda, en un estante marcado para la venta'],
            ['Available', 'En inventario y sin un pedido abierto'],
            ['On quote', 'En un pedido abierto, así que no puede entrar en otro'],
            ['Awaiting Shipment', 'Vendido o apartado para envío, aún sin empacar'],
            ['Sold / Packing', 'Vendido y en proceso de salida'],
            ['Repair / QC', 'En la mesa de reparación o en control de calidad'],
            ['On Hold', 'Apartado y fuera de venta'],
            ['In Transit', 'En camino entre ubicaciones'],
            ['Storage', 'En un estante que no es de venta'],
            ['Customer Owned', 'Es de un cliente, no de la tienda']
          ] },
          after: ['También hay filtros por calificación, almacenamiento, operador, precio de venta y bloqueos. Por ejemplo, In stock con No locks muestra los teléfonos sin bloqueos conocidos.'] },
        { id: 'locations', h: 'Inventario en dos tiendas, una bodega y una mesa de reparación', shot: SHOTS.move,
          p: ['Puedes ubicar los dispositivos por almacén, pasillo y contenedor. Para mover teléfonos, selecciónalos en la lista, presiona Move y elige el nuevo estante. Cada escaneo queda guardado con hora, usuario y ubicación.',
            'Tú decides qué estantes son de venta. Los teléfonos en un estante marcado como Available cuentan como inventario disponible. Los demás quedan en el sistema, pero no están a la venta hasta que los mueves.',
            `El plan define cuántas ubicaciones puedes tener. ${BASICS.name} cubre ${BASICS.locations} ubicación y ${GROWTH.name} cubre hasta ${GROWTH.locations}.`] },
        { id: 'intake', h: 'Agrega teléfonos uno por uno, en grupo o por lote', shot: SHOTS.add,
          p: ['Presiona Add y escanea el IMEI con la cámara. Cuando la revisión reconoce el teléfono, el modelo, el almacenamiento, el color y el operador se llenan solos, por lo general en unos 30 segundos. Tú eliges la calificación y escribes cuánto pagaste.',
            'Para varios teléfonos, usa IMEI batch scan. Puedes escanear los IMEI o pegar una lista. Los repetidos y los errores de captura se descartan antes de enviar.',
            `En ${GROWTH.name} y planes superiores también puedes recibir teléfonos por lote. Conectas cada teléfono a una computadora con Double Puff, la app de estación de inphox. La app lee del teléfono el modelo, el almacenamiento, el color, el IMEI, la batería, los bloqueos y las piezas.`,
            'Si quieres calificar con fotos, [inphox Autograding](/autograding) lo hace como producto aparte.'] },
        { id: 'pricing', h: 'Costo, precio de venta y ganancia por teléfono', shot: SHOTS.actions,
          p: ['Cada teléfono guarda el precio que pagaste, y la ganancia de su venta sale de ese número. El precio de venta sugerido es tu costo más tu margen. El margen es de 10% salvo que lo cambies, y la sugerencia nunca queda por debajo del costo.',
            'inphox también recomienda precios de compra y de reventa por modelo, calificación y especificaciones. Puedes escribir otro precio en cualquier momento. Si una reparación o una pieza cambia el costo de un teléfono, usa Adjust cost y anota el motivo.'] },
        { id: 'reports', h: 'Reportes y exportaciones', shot: SHOTS.analytics,
          p: ['Analytics muestra ingresos, ganancia, unidades vendidas y costo del periodo que elijas. El margen por modelo y calificación suma el costo, la reparación y la venta. El tiempo en inventario muestra cuánto lleva cada dispositivo sin venderse, y puedes filtrar los que pasan de 30, 60 o 90 días.',
            'Cualquier selección o reporte se exporta en PDF, CSV o XLSX. La exportación está en todos los planes y depende del rol de la persona que inició sesión.'] },
        { id: 'spreadsheet', h: 'Pasa tu lista de inventario desde una hoja de cálculo',
          p: ['Puedes traer una lista existente como archivo CSV. Guarda la hoja con una columna llamada IMEI, Serial, UPC, Barcode o Code, con un valor por fila. En una computadora, abre Add, elige CSV import y selecciona el archivo.',
            'Los dispositivos entran primero a un carrito. Ahí indicas de quién vienen y a dónde van, y puedes agregar calificaciones y precios. Nada entra al inventario hasta que guardas.'],
          code: { label: 'Ejemplo de archivo CSV', text: 'IMEI\n356781234567890\n356781234567891' } },
        { id: 'plans', h: 'Qué planes incluyen la gestión de inventario',
          p: [`Todos los planes incluyen la lista de inventario, desde ${planEs(FREE)} a ${money(FREE.price)} al mes. Los teléfonos en inventario nunca se cuentan, así que no hay límite en cuántos compras, guardas o vendes. Los planes cambian en revisiones, ubicaciones, personal y funciones.`],
          table: planTable(true),
          after: ['Enterprise es un contrato a la medida. La lista completa de funciones está en la [página de precios](/pricing).'] }
      ],
      faqTitle: 'Preguntas sobre el software de inventario de teléfonos',
      faq: [
        { q: '¿Hay un límite de teléfonos en inventario?', a: 'No. Los teléfonos en inventario no se cuentan en ningún plan. Lo que cuenta un plan son las revisiones de dispositivos, como una consulta de IMEI, lista negra y operador.' },
        { q: '¿Necesito un escáner o una computadora especial?', a: `No. Puedes escanear los IMEI con la cámara de un teléfono. La computadora de estación y los cables de datos solo hacen falta para leer teléfonos por USB, disponible en ${GROWTH.name} y planes superiores.` },
        { q: '¿Puedo llevar fundas, cargadores y otros artículos sin IMEI?', a: 'Sí. Esos artículos se llevan por cantidad. Escanea o pega el código UPC o EAN, y al escanear el mismo código otra vez se suma uno más.' },
        { q: '¿Puedo ver qué teléfonos están en lista negra o bloqueados?', a: 'Sí. Los resultados aparecen en cada dispositivo, y puedes filtrar por lista negra, MDM activo, bloqueo de cuenta activo y SIM bloqueada.' },
        { q: '¿Puedo sacar mi inventario de inphox?', a: 'Sí. Puedes exportar tu inventario en PDF, CSV o XLSX en todos los planes. Si cancelas, la tienda queda en modo de solo lectura y todavía puedes exportar.' }
      ],
      close: { h: 'Registra tus primeros teléfonos', p: `${planEs(FREE)} incluye ${FREE_CHECKS} revisiones de dispositivos al mes. Mira también las [órdenes de reparación ligadas al dispositivo](/repairs) y los [pedidos, facturas y envíos](/sales).` }
    }
  },

  repairs: {
    en: {
      kicker: 'Repairs',
      h1: 'Repair tickets that stay attached to the phone.',
      lead: `inphox is phone repair shop software that shares one device record with your inventory. Open a ticket on a phone you own or on one a customer brings in. Repairs is an add-on for ${join(ADDON_PLANS, 'and')} at ${REPAIRS} a month.`,
      shot: SHOTS.actions,
      sections: [
        { id: 'tickets', h: 'Repair tickets for your stock and for walk-in customers',
          // TODO(inphox): confirm the fields New Repair asks for and that a customer's phone shows as Customer Owned, and replace the example below with a real screenshot
          // of a ticket (alt text: "A repair ticket in inphox with the device, the fault, the parts and the QC checklist").
          p: ['New Repair starts a ticket. The phone can be one of yours that needs work before it sells, or one that belongs to a customer. A customer phone carries the status Customer Owned, so it is never mixed up with stock you can sell.',
            'A typical job runs from check-in to finding the fault, pulling the part, the repair, a second test and the handover. The history of that work stays with the device.'],
          example: { tag: 'Illustrative', title: 'One phone, from fault to shelf', alt: 'Example history of one repaired phone, from the failed test to the shelf',
            rows: [['Functional test 41/42', 'Rear camera failed'], ['Repair ticket opened', 'Phone moves to the repair bench'], ['Rear camera replaced', 'Part serial linked to the device'], ['Retest 42/42', 'Graded A'], ['Shelved', 'For sale again']] } },
        { id: 'board', h: 'Repair status you can see from the stock list',
          // TODO(inphox): confirm the column names on the Repair Board and add a real screenshot of it
          // (alt text: "The inphox Repair Board with open tickets grouped by stage").
          p: ['The Repairs menu has a Repair Board for all tickets and My Repairs for your own. It also has Repair Visits, and In Repair Now for what is on the bench.',
            'The same information reaches your inventory. A phone in repair shows as Repair / QC in the stock list and is not for sale. You can filter for that status to find every phone that is tied up in repair.'] },
        { id: 'parts', h: 'Parts, serial numbers and repair cost',
          // TODO(inphox): confirm whether parts used on a ticket are added to the phone's cost by themselves.
          p: ['Parts have their own stock, and a part serial number can be linked to the device it went into. If a customer comes back, you can look up which part was fitted.',
            'A repair adds to what a phone has cost you. Use Adjust cost to put that amount on the device with a reason. Margin by model and grade then counts the purchase, the repair and the sale.'] },
        { id: 'qc', h: 'QC checklist and retest before a phone goes back to stock',
          p: ['Each ticket has a QC checklist, so the same points are checked on every repair. A device is tested again after the repair and before it returns to stock.',
            `The functional test covers 42 points, including the screen, touch, cameras, speakers, sensors and charging. Automated diagnostics are on ${GROWTH.name} and above.`] },
        { id: 'team', h: 'Who did the work, and how much',
          // TODO(inphox): confirm how a ticket is assigned to a technician (by hand, automatically, or both).
          p: ['My Repairs gives each technician a list of their own tickets. Technician throughput shows how many devices each person has tested and repaired.',
            'Every change on a ticket is logged. If someone questions a price or a part later, you can open the log and see who changed it.'] },
        { id: 'outside', h: 'Sending a phone to an outside repairer',
          p: ['Some repairs go to a board-level specialist or a partner shop. From the ticket, you can send the repair out to another repairer and track the device while it is away.',
            `On ${MAX.name}, outside repairers can also work on your tickets themselves. On ${BASICS.name} and ${GROWTH.name}, your own team keeps the ticket up to date.`] },
        { id: 'customers', h: 'Customers, vendors and returned phones', shot: SHOTS.customer,
          // TODO(inphox): confirm the steps of a return (RMA) today, and which plans include it.
          p: ['The customer record lists orders, devices sold to you and repairs in one place. Search by name, email or phone number. The Repairs filter shows the customers who have had one. Vendors have records too, with history, terms and contacts.',
            'When a sold device comes back, it goes through test and grade again. It keeps the same record, so you can see the earlier tests and repairs.',
            `Customer records are on ${BASICS.name} and above. The CRM pipeline for leads is on ${GROWTH.name} and above.`] },
        { id: 'price', h: 'What the Repairs add-on costs',
          p: [`Repairs costs ${REPAIRS} a month on top of ${join(ADDON_PLANS, 'or')}. It is not sold with ${FREE.name}. The owner adds it under Billing, Change plan, Add-ons, and the menu appears on the next page load.`,
            `${BASICS.name} is ${money(BASICS.price)} a month and ${GROWTH.name} is ${money(GROWTH.price)} a month. Compare them on the [pricing page](/pricing).`] }
      ],
      faqTitle: 'Questions about cell phone repair ticket software',
      // TODO(inphox): confirm whether customers get repair updates by text message or email. Not answered here until then.
      // TODO(inphox): confirm how a repair ticket is paid at the counter (phone repair POS). Not answered here until then.
      faq: [
        { q: 'Is repair software included in every inphox plan?', a: `No. Repairs is an add-on at ${REPAIRS} a month for ${join(ADDON_PLANS, 'and')}. In an Enterprise contract it is agreed with you.` },
        { q: 'Can I use it as repair work order software for phones I own?', a: 'Yes. You can open a ticket on a phone from your own stock or on a customer phone. Phones from stock show as Repair / QC until they are ready.' },
        { q: 'Does a repaired phone keep its history?', a: 'Yes. Tests, repairs, part serials and sales stay on one record under the IMEI or serial number.' },
        { q: 'Can an outside repair shop work on my tickets?', a: `You can send a repair to an outside repairer on any plan with the add-on. Outside repairers can work on the tickets themselves on ${MAX.name}.` }
      ],
      close: { h: 'Keep repairs and stock on one record', p: 'See how [phone inventory by IMEI](/inventory) works, how repaired phones move into [sales orders, invoices and shipping](/sales), or how [photo grading](/autograding) works on its own.' }
    },
    es: {
      kicker: 'Reparaciones',
      h1: 'Órdenes de reparación que se quedan con el teléfono.',
      lead: `inphox es un software para talleres de reparación de celulares que comparte un solo registro por dispositivo con tu inventario. Abre una orden para un teléfono tuyo o para uno que trae un cliente. Repairs es un complemento de ${join(ADDON_PLANS, 'y')} por ${REPAIRS} al mes.`,
      shot: SHOTS.actions,
      sections: [
        { id: 'tickets', h: 'Órdenes de reparación para tu inventario y para clientes de mostrador',
          p: ['New Repair inicia una orden. El teléfono puede ser tuyo y necesitar trabajo antes de venderse, o puede ser de un cliente. El teléfono de un cliente lleva el estado Customer Owned, así que nunca se confunde con el inventario a la venta.',
            'Un trabajo típico va de la recepción al diagnóstico de la falla, la pieza, la reparación, una segunda prueba y la entrega. El historial de ese trabajo se queda con el dispositivo.'],
          example: { tag: 'Ilustrativo', title: 'Un teléfono, de la falla al estante', alt: 'Ejemplo del historial de un teléfono reparado, desde la prueba fallida hasta el estante',
            rows: [['Prueba funcional 41/42', 'Falló la cámara trasera'], ['Orden de reparación abierta', 'El teléfono pasa a la mesa de reparación'], ['Cámara trasera reemplazada', 'Serie de la pieza ligada al dispositivo'], ['Segunda prueba 42/42', 'Calificación A'], ['En el estante', 'De nuevo a la venta']] } },
        { id: 'board', h: 'El estado de la reparación, visible en el inventario',
          p: ['El menú Repairs tiene un Repair Board con todas las órdenes y My Repairs con las tuyas. También tiene Repair Visits, e In Repair Now con lo que está en la mesa.',
            'La misma información llega a tu inventario. Un teléfono en reparación aparece como Repair / QC en la lista y no está a la venta. Puedes filtrar por ese estado para encontrar todos los teléfonos que están en reparación.'] },
        { id: 'parts', h: 'Piezas, números de serie y costo de la reparación',
          p: ['Las piezas tienen su propio inventario, y el número de serie de una pieza se puede ligar al dispositivo donde se instaló. Si un cliente regresa, puedes consultar qué pieza se puso.',
            'Una reparación aumenta lo que te costó un teléfono. Con Adjust cost sumas ese monto al dispositivo y anotas el motivo. El margen por modelo y calificación cuenta entonces la compra, la reparación y la venta.'] },
        { id: 'qc', h: 'Lista de control de calidad y segunda prueba antes de volver al inventario',
          p: ['Cada orden tiene una lista de control de calidad, para revisar los mismos puntos en cada reparación. El dispositivo se prueba otra vez después de la reparación y antes de volver al inventario.',
            `La prueba funcional cubre 42 puntos, entre ellos pantalla, tacto, cámaras, altavoces, sensores y carga. El diagnóstico automático está en ${GROWTH.name} y planes superiores.`] },
        { id: 'team', h: 'Quién hizo el trabajo y cuánto',
          p: ['My Repairs le da a cada técnico la lista de sus propias órdenes. El rendimiento por técnico muestra cuántos dispositivos probó y reparó cada persona.',
            'Cada cambio en una orden queda registrado. Si después hay dudas sobre un precio o una pieza, abres el registro y ves quién lo cambió.'] },
        { id: 'outside', h: 'Envía un teléfono a un taller externo',
          p: ['Algunas reparaciones van a un especialista en placas o a un taller asociado. Puedes enviar la reparación a otro técnico desde la orden y seguir el dispositivo mientras está fuera.',
            `En ${MAX.name}, los talleres externos también pueden trabajar en tus órdenes. En ${BASICS.name} y ${GROWTH.name}, tu propio equipo mantiene la orden al día.`] },
        { id: 'customers', h: 'Clientes, proveedores y teléfonos devueltos', shot: SHOTS.customer,
          p: ['La ficha del cliente reúne pedidos, dispositivos que te vendió y reparaciones. Busca por nombre, correo o teléfono. El filtro Repairs muestra a los clientes que han tenido una. Los proveedores también tienen ficha, con historial, condiciones y contactos.',
            'Cuando un dispositivo vendido regresa, pasa otra vez por prueba y calificación. Conserva el mismo registro, así que puedes ver las pruebas y reparaciones anteriores.',
            `Las fichas de clientes están en ${BASICS.name} y planes superiores. El CRM con prospectos está en ${GROWTH.name} y planes superiores.`] },
        { id: 'price', h: 'Cuánto cuesta el complemento Repairs',
          p: [`Repairs cuesta ${REPAIRS} al mes, además de ${join(ADDON_PLANS, 'o')}. No se vende con ${planEs(FREE)}. El dueño lo agrega en Billing, Change plan, Add-ons, y el menú aparece al cargar la siguiente página.`,
            `${BASICS.name} cuesta ${money(BASICS.price)} al mes y ${GROWTH.name} cuesta ${money(GROWTH.price)} al mes. Compáralos en la [página de precios](/pricing).`] }
      ],
      faqTitle: 'Preguntas sobre el software de órdenes de reparación',
      faq: [
        { q: '¿Las reparaciones están incluidas en todos los planes de inphox?', a: `No. Repairs es un complemento de ${REPAIRS} al mes para ${join(ADDON_PLANS, 'y')}. En un contrato Enterprise se acuerda contigo.` },
        { q: '¿Puedo usarlo para órdenes de trabajo de teléfonos propios?', a: 'Sí. Puedes abrir una orden para un teléfono de tu inventario o para uno de un cliente. Los de tu inventario aparecen como Repair / QC hasta que están listos.' },
        { q: '¿Un teléfono reparado conserva su historial?', a: 'Sí. Pruebas, reparaciones, series de piezas y ventas quedan en un solo registro con el IMEI o número de serie.' },
        { q: '¿Un taller externo puede trabajar en mis órdenes?', a: `Puedes enviar una reparación a un taller externo en cualquier plan con el complemento. Los talleres externos pueden trabajar directamente en las órdenes en ${MAX.name}.` }
      ],
      close: { h: 'Reparaciones e inventario en un solo registro', p: 'Mira cómo funciona el [inventario de teléfonos por IMEI](/inventory), cómo pasan los teléfonos reparados a [pedidos, facturas y envíos](/sales), o cómo funciona la [calificación con fotos](/autograding) por separado.' }
    }
  },

  sales: {
    en: {
      kicker: 'Sales',
      h1: 'Sell phones by the unit or by the lot, from the same inventory.',
      lead: 'inphox is phone wholesale and resale sales software that works from your stock list. Pick the phones, send a quote, agree on a price, then invoice and ship. Each phone is sold by its IMEI, so it cannot be on two orders at once.',
      shot: SHOTS.quote,
      sections: [
        { id: 'quotes', h: 'Quotes and sales orders for used phones', shot: SHOTS.move,
          p: ['Select one phone or many in the stock list and press Sell. They go onto a quote with their grade, storage, carrier and check results. You can also start from Sales, choose New and scan the phones in.',
            'Each line shows what you paid, the price and the estimated profit. Change a price and the profit updates as you type. When the buyer agrees, the same quote becomes the sales order, so you do not type the phones in again.'] },
        { id: 'reserve', h: 'Phones on a quote are held for that buyer',
          p: ['A phone on an open quote shows On quote with the order number. It leaves the available stock and cannot be added to another order. If someone tries, inphox names the order it is on. Remove it from the quote and it is available again.',
            'If you edit a phone that is on an open offer, the buyer sees the new details and has to confirm again. The agreed price does not change by itself.'] },
        { id: 'offers', h: 'Selling phone lots to dealers with a shared link', shot: SHOTS.offer,
          p: ['Press Share to send a buyer a link to the devices. The buyer taps the ones they want, can enter their own price for each, and submits an offer. They confirm their email with a 6-digit code the first time.',
            'Every offer shows its estimated profit. You can Accept, Counter or Decline, and Compare puts several offers side by side. When you accept, the devices are reserved and the invoice goes out by email.'] },
        { id: 'invoices', h: 'Invoicing for phone resellers',
          p: ['Invoices list each device and can carry its erasure certificate. If you connect card payments, the invoice has a Pay now button. The money is paid straight to your bank and does not pass through inphox.',
            'You can also show your bank or payment app details on every invoice and press Mark paid when the money arrives. Part payments are recorded, and the order shows what is still owed. inphox does not add sales tax to orders.',
            'For a sale at the counter, Take Payment & Complete records cash, card, bank transfer, payment app or check. The bill of sale is emailed to the customer.'] },
        { id: 'shipping', h: 'Packing, shipping labels and tracking', shot: SHOTS.delivery,
          p: ['When the box is ready, press Pack Order. With shipping set up, inphox buys and prints the label, and the buyer gets an email with the tracking number. The first carrier scan marks the order as shipped.',
            'The buyer can then scan the devices on their link and confirm the delivery or report a problem. Without a connected carrier account, you enter the carrier and tracking number yourself.',
            `Shipping is on ${BASICS.name} and above. You connect your own account with the shipping provider, and it charges you for each label.`] },
        { id: 'listings', h: 'Online listings and the inphox Marketplace',
          // TODO(inphox): confirm which outside marketplaces can be connected today. None is named until then.
          // TODO(inphox): confirm in which areas the inphox Marketplace is open, and its fees.
          p: ['Graded stock is ready to list as soon as it is graded. Connections to outside marketplaces are set up with you on request. [Tell us](/contact) where you sell and we will say what works today.',
            'inphox also has its own Marketplace, where shops list, bid on and buy devices from each other. You can sell lots at auction or buy from vendors there. Listing is included in every plan. The Marketplace opens area by area, and your account shows whether it is open in yours.'] },
        { id: 'buyers', h: 'Buyer accounts and price lists', shot: SHOTS.customer,
          // TODO(inphox): confirm that price lists per customer, by model and grade, are live and on which plans.
          p: ['A buyer whose online offer you accept gets a sign-in to see their orders and invoices. Your record of that buyer has their contacts, addresses, order history and total spent.',
            'Price lists let you set prices by model and grade for each customer. A wholesale buyer and a retail customer can see different prices for the same phone.'] },
        { id: 'returns', h: 'Returns that go back through testing',
          // TODO(inphox): confirm the steps of a return (RMA) today, and which plans include it.
          p: ['A returned phone goes back into test and grade before it is for sale again. Its record still has the earlier test results, the repairs and the sale. If it needs work, open a [repair ticket tied to the device](/repairs).'] },
        { id: 'plans', h: 'Which plans include sales',
          p: [`Invoicing and Marketplace listing start with ${FREE.name}. ${BASICS.name}, at ${money(BASICS.price)} a month, adds shipping, customer records and up to ${BASICS.staff} staff. ${GROWTH.name}, at ${money(GROWTH.price)} a month, adds the CRM pipeline, label printing and up to ${GROWTH.locations} locations. All plans are on the [pricing page](/pricing).`] }
      ],
      faqTitle: 'Questions about selling phones with inphox',
      faq: [
        { q: 'Can I sell a whole lot of phones on one order?', a: 'Yes. Filter the stock list, use Select all and press Sell. All the phones go onto one quote, each with its own IMEI and price.' },
        { q: 'Can my buyers pay an invoice by card?', a: 'Yes, once you connect card payments. The invoice then has a Pay now button, and the money is paid to your own bank account.' },
        { q: 'Does inphox add sales tax?', a: 'No. inphox does not add sales tax to orders.' },
        { q: 'Can I list on outside marketplaces?', a: 'Those connections are set up with you on request. Contact us with the places you sell and we will tell you what works today.' }
      ],
      close: { h: 'Send your first quote', p: 'Start with the phones you already have. See how [phone inventory by IMEI](/inventory) works, or grade from photos with [inphox Autograding](/autograding).' }
    },
    es: {
      kicker: 'Ventas',
      h1: 'Vende teléfonos por unidad o por lote, desde el mismo inventario.',
      lead: 'inphox es un software de ventas para mayoreo y reventa de teléfonos que trabaja desde tu inventario. Elige los teléfonos, envía una cotización, acuerda el precio, factura y envía. Cada teléfono se vende por su IMEI, así que no puede estar en dos pedidos a la vez.',
      shot: SHOTS.quote,
      sections: [
        { id: 'quotes', h: 'Cotizaciones y pedidos de teléfonos usados', shot: SHOTS.move,
          p: ['Selecciona uno o muchos teléfonos en la lista y presiona Sell. Pasan a una cotización con su calificación, almacenamiento, operador y revisiones. También puedes empezar en Sales, elegir New y escanear los teléfonos.',
            'Cada línea muestra cuánto pagaste, el precio y la ganancia estimada. Si cambias un precio, la ganancia se actualiza mientras escribes. Cuando el comprador acepta, la misma cotización se convierte en el pedido, así que no vuelves a escribir los teléfonos.'] },
        { id: 'reserve', h: 'Los teléfonos en una cotización quedan apartados',
          p: ['Un teléfono en una cotización abierta muestra On quote con el número de pedido. Sale del inventario disponible y no se puede agregar a otro pedido. Si alguien lo intenta, inphox dice en qué pedido está. Quítalo de la cotización y vuelve a estar disponible.',
            'Si editas un teléfono que está en una oferta abierta, el comprador ve los datos nuevos y tiene que confirmar otra vez. El precio acordado no cambia solo.'] },
        { id: 'offers', h: 'Vende lotes de teléfonos a otros comercios con un enlace', shot: SHOTS.offer,
          p: ['Presiona Share para enviar a un comprador un enlace con los dispositivos. El comprador toca los que quiere, puede escribir su propio precio para cada uno y envía una oferta. La primera vez confirma su correo con un código de 6 dígitos.',
            'Cada oferta muestra su ganancia estimada. Puedes usar Accept, Counter o Decline, y Compare pone varias ofertas lado a lado. Cuando aceptas, los dispositivos quedan apartados y la factura sale por correo.'] },
        { id: 'invoices', h: 'Facturación para revendedores de teléfonos',
          p: ['Las facturas enumeran cada dispositivo y pueden llevar su certificado de borrado. Si conectas pagos con tarjeta, la factura tiene un botón Pay now. El dinero llega directo a tu banco y no pasa por inphox.',
            'También puedes mostrar los datos de tu banco o app de pagos en cada factura y presionar Mark paid cuando llega el dinero. Los pagos parciales se registran, y el pedido muestra lo que falta. inphox no agrega impuesto a las ventas a los pedidos.',
            'En una venta de mostrador, Take Payment & Complete registra efectivo, tarjeta, transferencia, app de pagos o cheque. El comprobante de venta se envía por correo al cliente.'] },
        { id: 'shipping', h: 'Empaque, etiquetas de envío y rastreo', shot: SHOTS.delivery,
          p: ['Cuando la caja está lista, presiona Pack Order. Con los envíos configurados, inphox compra e imprime la etiqueta, y el comprador recibe un correo con el número de rastreo. El primer escaneo del transportista marca el pedido como enviado.',
            'Después el comprador puede escanear los dispositivos en su enlace y confirmar la entrega o reportar un problema. Sin una cuenta de envíos conectada, escribes tú el transportista y el número de rastreo.',
            `Los envíos están en ${BASICS.name} y planes superiores. Conectas tu propia cuenta con el proveedor de envíos, que te cobra cada etiqueta.`] },
        { id: 'listings', h: 'Publicaciones en línea y el Marketplace de inphox',
          p: ['El inventario calificado queda listo para publicarse en cuanto se califica. Las conexiones con marketplaces externos se configuran contigo a pedido. [Cuéntanos](/contact) dónde vendes y te diremos qué funciona hoy.',
            'inphox también tiene su propio Marketplace, donde las tiendas publican, ofertan y se compran dispositivos entre sí. Ahí puedes vender lotes en subasta o comprar a proveedores. Publicar está incluido en todos los planes. El Marketplace abre zona por zona, y tu cuenta muestra si ya está abierto en la tuya.'] },
        { id: 'buyers', h: 'Cuentas de compradores y listas de precios', shot: SHOTS.customer,
          p: ['Un comprador cuya oferta en línea aceptas recibe un acceso para ver sus pedidos y facturas. Su ficha tiene contactos, direcciones, historial de pedidos y total gastado.',
            'Las listas de precios te permiten fijar precios por modelo y calificación para cada cliente. Un comprador de mayoreo y un cliente de menudeo pueden ver precios distintos para el mismo teléfono.'] },
        { id: 'returns', h: 'Devoluciones que vuelven a pasar por pruebas',
          p: ['Un teléfono devuelto pasa otra vez por prueba y calificación antes de volver a la venta. Su registro conserva las pruebas anteriores, las reparaciones y la venta. Si necesita trabajo, abre una [orden de reparación ligada al dispositivo](/repairs).'] },
        { id: 'plans', h: 'Qué planes incluyen ventas',
          p: [`La facturación y las publicaciones en el Marketplace empiezan con ${planEs(FREE)}. ${BASICS.name}, a ${money(BASICS.price)} al mes, agrega envíos, fichas de clientes y hasta ${BASICS.staff} personas. ${GROWTH.name}, a ${money(GROWTH.price)} al mes, agrega el CRM con prospectos, la impresión de etiquetas y hasta ${GROWTH.locations} ubicaciones. Todos los planes están en la [página de precios](/pricing).`] }
      ],
      faqTitle: 'Preguntas sobre vender teléfonos con inphox',
      faq: [
        { q: '¿Puedo vender un lote completo de teléfonos en un pedido?', a: 'Sí. Filtra la lista, usa Select all y presiona Sell. Todos los teléfonos pasan a una cotización, cada uno con su IMEI y su precio.' },
        { q: '¿Mis compradores pueden pagar una factura con tarjeta?', a: 'Sí, una vez que conectas los pagos con tarjeta. La factura muestra entonces un botón Pay now, y el dinero llega a tu propia cuenta bancaria.' },
        { q: '¿inphox agrega impuesto a las ventas?', a: 'No. inphox no agrega impuesto a las ventas a los pedidos.' },
        { q: '¿Puedo publicar en marketplaces externos?', a: 'Esas conexiones se configuran contigo a pedido. Escríbenos dónde vendes y te diremos qué funciona hoy.' }
      ],
      close: { h: 'Envía tu primera cotización', p: 'Empieza con los teléfonos que ya tienes. Mira cómo funciona el [inventario de teléfonos por IMEI](/inventory), o califica con fotos con [inphox Autograding](/autograding).' }
    }
  }
};

/** Every word a reader sees on a product page in one language (the tests and the PR's word counts read this). */
export function productWords(page, lang = 'en') {
  const out = [], skip = new Set(['id', 'shot', 'alt']);
  const walk = v => {
    if (typeof v === 'string') out.push(v.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'));
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!skip.has(k)) walk(x);
  };
  walk(PRODUCT_COPY[page][lang]);
  return out.join(' ');
}
