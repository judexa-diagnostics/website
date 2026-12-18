// The words of the three product pages (/inventory, /repairs, /sales) and the home page's topic block and FAQ, in
// English and Spanish. Plain data, no React, so src/routes.js, the prerender (JSON-LD) and `npm test` read it directly.
// Each page is written for one group of searches (the `target` line). Every product fact here is one the site already
// states (the Features list in SiteLogic.js, pricing.js, the industries list); plan names and prices come from
// pricing.js, never typed. Facts a founder still has to confirm are marked TODO(inphox) and listed in the pull request.
// Inline links are written [anchor text](/path); ProductPage.jsx turns them into <a> tags (Spanish paths are /es/...).
// The Spanish copy is its own text here, so these pages are marked data-no-tr (the site's string swap leaves them alone).
import { findPlan, money, count, FREE_CHECKS } from './pricing.js';

const FREE = findPlan('free'), BASICS = findPlan('basics'), GROWTH = findPlan('growth'), MAX = findPlan('max');
const REPAIRS = money(BASICS.repairsAddon);

export const PRODUCT_PAGES = {
  inventory: {
    target: 'used phone inventory software',
    en: {
      title: 'Used phone inventory software with IMEI tracking | inphox',
      description: 'Used phone inventory software that tracks every device by IMEI: location down to the bin, grade, lock status, cost, price and how long it has sat.',
      kicker: 'inphox Inventory',
      h1: 'Phone inventory you can trust, tracked by IMEI.',
      lead: 'inphox is used phone inventory software for shops that buy, fix and resell phones. Every device gets one record, keyed by its IMEI or serial number, from the moment it comes in until it ships.',
      sections: [
        { h2: 'One record for every phone', p: [
          'Each device in inphox is its own record. The record holds the model, storage, color, carrier and lock status, cosmetic grade, location, cost and sell price.',
          'When a phone is plugged into a station, the device fills its own record: identity, storage, carrier, locks, battery and parts. Nobody types the IMEI by hand.',
          'Test results, the erasure certificate, repairs and the sale are written to the same record. When a buyer asks about a phone, its whole history is on one screen.'
        ] },
        { h2: 'Where every device is, down to the bin', p: [
          'Locations go down to warehouse, aisle and bin. Every scan is saved with the time, the person who scanned and the location.',
          'Each device also has a status, for example available, on hold, in repair or in transit, so a phone on the repair bench is not sold twice.'
        ] },
        { h2: 'More than one store', p: [
          'Stock can be moved between locations with transfers and move carts. The receiving store scans the devices in, and the count stays right at both ends.',
          `${GROWTH.name} covers up to ${count(GROWTH.locations)} locations and ${count(GROWTH.staff)} staff. ${MAX.name} has unlimited locations and adds warehouse management.`
        ] },
        { h2: 'Checks before a phone goes on the shelf', p: [
          'The IMEI, carrier and blacklist check runs as soon as a device is connected. iCloud and FRP locks are flagged before anyone works on the phone.',
          'Grades A to D are recorded with photos, and you can set what counts as A or B for each model. With [inphox Autograding](/autograding) the grade can come from photos in about 7 to 8 seconds.'
        ] },
        { h2: 'Prices and the value of your stock', p: [
          'inphox shows live secondary-market prices across major channels and recommends buy and resale prices by model, grade and specs.',
          'Dwell and aging show how long each device has been sitting. Margin is rolled up by model and grade from cost, repair and sale, so you can see which models make money and which ones sit.'
        ] },
        { h2: 'Reports and exports', p: [
          'Any list or report can be exported as CSV or PDF, for your accountant, a buyer or your own spreadsheet. The stock list and CSV export are on every plan, including the free one.'
        ] },
        { h2: 'Moving off a spreadsheet', p: [
          'Most shops start with a spreadsheet or a notebook, and that works for a while. When it gets hard to tell what is in stock, plug in the phones you have and the records fill themselves.',
          'If you have a price list, Basics and above can import it. [Talk to us](/contact) about bringing an existing stock list across.'
        ] },
        { h2: 'Plans that include inventory', p: [
          `Inventory management is part of every plan. ${FREE.name} costs ${money(FREE.price)} a month and includes ${FREE_CHECKS} device checks, the stock list and CSV export. ${BASICS.name} at ${money(BASICS.price)} a month adds staff, editable locations and shelves, and the event log. ${GROWTH.name} at ${money(GROWTH.price)} a month is where most shops start.`,
          'See every plan and what it adds on the [pricing page](/pricing).'
        ] }
      ],
      faq: [
        { q: 'Is there a free plan?', a: `Yes. ${FREE.name} costs ${money(FREE.price)} a month and includes ${FREE_CHECKS} device checks a month, the stock list, receipts and CSV export. A card is required, and it is not charged unless you go past the included checks.` },
        { q: 'Can I track phones across two stores?', a: `Yes. Stock moves between locations with transfers, and every scan records the location. ${BASICS.name} covers one location, ${GROWTH.name} up to ${count(GROWTH.locations)}, and ${MAX.name} has no limit.` },
        { q: 'Does inventory management work for tablets and laptops too?', a: 'Yes. inphox tracks used phones, tablets and laptops, each on its own record by IMEI or serial number.' },
        { q: 'Can I export my inventory?', a: 'Yes. Any list or report exports as CSV or PDF, on every plan.' }
      ],
      related: [['repair tickets tied to the device', '/repairs'], ['sales orders, invoices and shipping', '/sales'], ['cosmetic grading from photos', '/autograding'], ['plans and prices', '/pricing']]
    },
    es: {
      title: 'Software de inventario de teléfonos usados por IMEI | inphox',
      description: 'Software de inventario de teléfonos usados que rastrea cada equipo por IMEI: ubicación hasta el contenedor, calificación, bloqueo, costo, precio y antigüedad.',
      kicker: 'inphox Inventory',
      h1: 'Un inventario de teléfonos confiable, rastreado por IMEI.',
      lead: 'inphox es un software de inventario de teléfonos usados para negocios que compran, reparan y revenden teléfonos. Cada equipo tiene un registro, con su IMEI o número de serie, desde que entra hasta que se envía.',
      sections: [
        { h2: 'Un registro por cada teléfono', p: [
          'Cada equipo en inphox es un registro propio. El registro guarda el modelo, el almacenamiento, el color, el operador y el estado de bloqueo, la calificación cosmética, la ubicación, el costo y el precio de venta.',
          'Cuando un teléfono se conecta a una estación, el equipo llena su propio registro: identidad, almacenamiento, operador, bloqueos, batería y piezas. Nadie escribe el IMEI a mano.',
          'Los resultados de las pruebas, el certificado de borrado, las reparaciones y la venta se guardan en el mismo registro. Cuando un comprador pregunta por un teléfono, toda su historia está en una sola pantalla.'
        ] },
        { h2: 'Dónde está cada equipo, hasta el contenedor', p: [
          'Las ubicaciones llegan hasta almacén, pasillo y contenedor. Cada escaneo se guarda con la hora, la persona que escaneó y la ubicación.',
          'Cada equipo también tiene un estado, por ejemplo disponible, apartado, en reparación o en tránsito, para que un teléfono en el banco de reparación no se venda dos veces.'
        ] },
        { h2: 'Más de una tienda', p: [
          'El inventario se mueve entre ubicaciones con transferencias y carritos de traslado. La tienda que recibe escanea los equipos y el conteo queda correcto en ambos lados.',
          `${GROWTH.name} cubre hasta ${count(GROWTH.locations)} ubicaciones y ${count(GROWTH.staff)} usuarios. ${MAX.name} tiene ubicaciones ilimitadas y agrega la gestión de almacén.`
        ] },
        { h2: 'Revisiones antes de poner un teléfono a la venta', p: [
          'La revisión de IMEI, operador y lista negra corre en cuanto se conecta un equipo. Los bloqueos de iCloud y FRP se marcan antes de que alguien trabaje en el teléfono.',
          'Las calificaciones de A a D se guardan con fotos, y puedes definir qué cuenta como A o B para cada modelo. Con [inphox Autograding](/autograding) la calificación puede salir de fotos en unos 7 a 8 segundos.'
        ] },
        { h2: 'Precios y el valor de tu inventario', p: [
          'inphox muestra precios del mercado secundario en los principales canales y recomienda precios de compra y reventa por modelo, calificación y especificaciones.',
          'La antigüedad muestra cuánto tiempo lleva cada equipo en inventario. El margen se suma por modelo y calificación a partir del costo, la reparación y la venta, para ver qué modelos dejan ganancia y cuáles se quedan sin vender.'
        ] },
        { h2: 'Reportes y exportaciones', p: [
          'Cualquier lista o reporte se exporta en CSV o PDF, para tu contador, un comprador o tu propia hoja de cálculo. La lista de inventario y la exportación CSV están en todos los planes, incluido el gratuito.'
        ] },
        { h2: 'Dejar la hoja de cálculo', p: [
          'Muchos negocios empiezan con una hoja de cálculo o una libreta, y eso funciona un tiempo. Cuando cuesta saber qué hay en inventario, conecta los teléfonos que tienes y los registros se llenan solos.',
          'Si tienes una lista de precios, Basics y los planes superiores pueden importarla. [Habla con nosotros](/contact) para traer una lista de inventario existente.'
        ] },
        { h2: 'Planes que incluyen inventario', p: [
          `La gestión de inventario está en todos los planes. ${FREE.name} cuesta ${money(FREE.price)} al mes e incluye ${FREE_CHECKS} revisiones de dispositivos, la lista de inventario y la exportación CSV. ${BASICS.name}, a ${money(BASICS.price)} al mes, agrega usuarios, ubicaciones y estantes editables y el registro de eventos. ${GROWTH.name}, a ${money(GROWTH.price)} al mes, es donde empieza la mayoría de los negocios.`,
          'Mira cada plan y lo que agrega en la [página de precios](/pricing).'
        ] }
      ],
      faq: [
        { q: '¿Hay un plan gratuito?', a: `Sí. ${FREE.name} cuesta ${money(FREE.price)} al mes e incluye ${FREE_CHECKS} revisiones de dispositivos al mes, la lista de inventario, recibos y exportación CSV. Se requiere una tarjeta, y no se cobra a menos que pases las revisiones incluidas.` },
        { q: '¿Puedo rastrear teléfonos en dos tiendas?', a: `Sí. El inventario se mueve entre ubicaciones con transferencias, y cada escaneo guarda la ubicación. ${BASICS.name} cubre una ubicación, ${GROWTH.name} hasta ${count(GROWTH.locations)} y ${MAX.name} no tiene límite.` },
        { q: '¿La gestión de inventario sirve también para tabletas y laptops?', a: 'Sí. inphox rastrea teléfonos, tabletas y laptops usados, cada uno en su propio registro por IMEI o número de serie.' },
        { q: '¿Puedo exportar mi inventario?', a: 'Sí. Cualquier lista o reporte se exporta en CSV o PDF, en todos los planes.' }
      ],
      related: [['tickets de reparación ligados al equipo', '/repairs'], ['pedidos de venta, facturas y envíos', '/sales'], ['calificación cosmética con fotos', '/autograding'], ['planes y precios', '/pricing']]
    }
  },

  repairs: {
    target: 'phone repair shop software',
    en: {
      title: 'Phone repair shop software tied to each device | inphox',
      description: 'Phone repair shop software where every repair ticket stays on the device: parts with serials, technician work, retest before stock, and outside repairers.',
      kicker: 'inphox Repairs',
      h1: 'Repair tickets that stay attached to the phone.',
      lead: 'inphox is phone repair shop software for stores that fix customer phones and their own stock. A repair ticket is opened on the device record, so the fault, the parts, the work and the retest stay with that IMEI.',
      sections: [
        { h2: 'Open a repair on the device', p: [
          'Repair tickets cover customer repairs and internal ones, each with a status. For a walk-in, check in the customer device, log the fault and open the ticket. For your own stock, open the ticket on the phone already in inventory.',
          'Because the ticket lives on the device record, the IMEI, the lock check, the grade and earlier repairs are already there when the technician picks it up.'
        ] },
        { h2: 'Repairs in the inventory list', p: [
          'A phone with an open repair shows as in repair in the inventory list. It cannot be mistaken for sellable stock while it sits on the bench.',
          'After the repair, the device is retested automatically before it returns to stock. A phone that fails the retest goes back to the bench instead of onto the shelf.'
        ] },
        { h2: 'Parts with serials', p: [
          'Parts have their own inventory. When a technician pulls a part, its serial is linked to the device it went into. If a screen or battery comes back, you can see which phone it was fitted to and when.'
        ] },
        { h2: 'Technicians and throughput', p: [
          'Every scan and change is logged with the person who made it. Technician throughput shows how many devices each person tested and repaired.',
          'Roles and permissions decide who can grade, price or ship, so a technician can work tickets without touching prices.'
        ] },
        { h2: 'Customers and vendors', p: [
          'Customer records keep the contact, the history and every device the customer brought in. Vendor records do the same for suppliers. On Growth and above, the CRM adds leads and a pipeline.'
        ] },
        { h2: 'Outside repair partners', p: [
          'Some work goes out, such as board repair or recycling. Devices sent to outside repair or recycling partners are tracked while they are away and come back onto the same record. On Max with the Repairs add-on, outside repairers can work in inphox directly.'
        ] },
        { h2: 'Returns come back into testing', p: [
          'Returns are opened as an RMA. A returned phone goes back into the test and grade flow with its history intact, so you can see what was fixed before and what changed.'
        ] },
        { h2: 'What it costs', p: [
          `Repairs is an add-on at ${REPAIRS} a month on ${BASICS.name}, ${GROWTH.name} and ${MAX.name}. It is not part of ${FREE.name}. The plan you pick sets the staff, locations and device checks. See the [pricing page](/pricing) for each plan.`
        ] }
      ],
      faq: [
        { q: 'Does inphox handle customer repairs and my own stock?', a: 'Yes. Repair tickets cover customer repairs and internal repairs, each with a status on the device record.' },
        { q: 'Is a repaired phone tested again?', a: 'Yes. A repaired device is retested automatically before it returns to stock.' },
        { q: 'How much is the Repairs add-on?', a: `${REPAIRS} a month, on ${BASICS.name}, ${GROWTH.name} or ${MAX.name}.` },
        { q: 'Can I track phones I send to an outside repairer?', a: 'Yes. Devices sent to outside repair or recycling partners are tracked while they are out and return to the same record.' }
      ],
      related: [['phone inventory by IMEI', '/inventory'], ['sales orders, invoices and shipping', '/sales'], ['grading for repair shops', '/autograding/repair-shops'], ['plans and prices', '/pricing']]
    },
    es: {
      title: 'Software para talleres de reparación de teléfonos | inphox',
      description: 'Software para talleres de reparación de teléfonos donde cada ticket queda en el equipo: piezas con serie, trabajo del técnico, nueva prueba y reparadores externos.',
      kicker: 'inphox Repairs',
      h1: 'Tickets de reparación que se quedan con el teléfono.',
      lead: 'inphox es un software para talleres de reparación de teléfonos que arreglan equipos de clientes y su propio inventario. El ticket se abre en el registro del equipo, así que la falla, las piezas, el trabajo y la nueva prueba quedan con ese IMEI.',
      sections: [
        { h2: 'Abre una reparación en el equipo', p: [
          'Los tickets de reparación cubren reparaciones de clientes e internas, cada una con su estado. Para un cliente que llega, registra su equipo, anota la falla y abre el ticket. Para tu propio inventario, abre el ticket en el teléfono que ya está registrado.',
          'Como el ticket vive en el registro del equipo, el IMEI, la revisión de bloqueo, la calificación y las reparaciones anteriores ya están ahí cuando el técnico lo toma.'
        ] },
        { h2: 'Las reparaciones en la lista de inventario', p: [
          'Un teléfono con una reparación abierta aparece en reparación en la lista de inventario. No se confunde con inventario a la venta mientras está en el banco.',
          'Después de la reparación, el equipo se vuelve a probar automáticamente antes de regresar al inventario. Un teléfono que no pasa la prueba regresa al banco en lugar de ir al estante.'
        ] },
        { h2: 'Piezas con número de serie', p: [
          'Las piezas tienen su propio inventario. Cuando un técnico usa una pieza, su número de serie queda ligado al equipo donde se instaló. Si una pantalla o una batería regresa, puedes ver en qué teléfono se puso y cuándo.'
        ] },
        { h2: 'Técnicos y productividad', p: [
          'Cada escaneo y cada cambio se registra con la persona que lo hizo. La productividad por técnico muestra cuántos equipos probó y reparó cada persona.',
          'Los roles y permisos deciden quién puede calificar, poner precios o enviar, así un técnico trabaja sus tickets sin tocar los precios.'
        ] },
        { h2: 'Clientes y proveedores', p: [
          'Los registros de clientes guardan el contacto, el historial y cada equipo que el cliente trajo. Los registros de proveedores hacen lo mismo. En Growth y planes superiores, el CRM agrega prospectos y un embudo de ventas.'
        ] },
        { h2: 'Reparadores externos', p: [
          'Parte del trabajo sale del taller, como la reparación de placas o el reciclaje. Los equipos enviados a socios externos de reparación o reciclaje se rastrean mientras están fuera y regresan al mismo registro. En Max con el complemento Repairs, los reparadores externos pueden trabajar directamente en inphox.'
        ] },
        { h2: 'Las devoluciones regresan a pruebas', p: [
          'Las devoluciones se abren como RMA. Un teléfono devuelto vuelve al flujo de prueba y calificación con su historial completo, para ver qué se reparó antes y qué cambió.'
        ] },
        { h2: 'Cuánto cuesta', p: [
          `Repairs es un complemento de ${REPAIRS} al mes en ${BASICS.name}, ${GROWTH.name} y ${MAX.name}. No forma parte de ${FREE.name}. El plan que elijas define los usuarios, las ubicaciones y las revisiones de dispositivos. Mira la [página de precios](/pricing) para cada plan.`
        ] }
      ],
      faq: [
        { q: '¿inphox maneja reparaciones de clientes y de mi propio inventario?', a: 'Sí. Los tickets de reparación cubren reparaciones de clientes e internas, cada una con su estado en el registro del equipo.' },
        { q: '¿Un teléfono reparado se vuelve a probar?', a: 'Sí. Un equipo reparado se vuelve a probar automáticamente antes de regresar al inventario.' },
        { q: '¿Cuánto cuesta el complemento Repairs?', a: `${REPAIRS} al mes, en ${BASICS.name}, ${GROWTH.name} o ${MAX.name}.` },
        { q: '¿Puedo rastrear teléfonos que envío a un reparador externo?', a: 'Sí. Los equipos enviados a socios externos de reparación o reciclaje se rastrean mientras están fuera y regresan al mismo registro.' }
      ],
      related: [['inventario de teléfonos por IMEI', '/inventory'], ['pedidos de venta, facturas y envíos', '/sales'], ['calificación para talleres', '/autograding/repair-shops'], ['planes y precios', '/pricing']]
    }
  },

  sales: {
    target: 'phone wholesale and resale sales software',
    en: {
      title: 'Sales orders and invoices for phone resellers | inphox',
      description: 'Sales software for phone wholesale and resale: quotes, sales orders, invoices, offers with floor prices, lots for dealers, labels and outbound tracking.',
      kicker: 'inphox Sales',
      h1: 'Sell phones by the unit or by the lot, from the same inventory.',
      lead: 'inphox is phone wholesale and resale sales software. Quotes, sales orders and invoices are built from the devices in your inventory, so every unit you sell is a real IMEI with its grade, test results and erasure certificate.',
      sections: [
        { h2: 'Quotes, sales orders and invoices', p: [
          'Start with a quote, convert it to a sales order and invoice it. The order is made of the devices themselves, so the buyer sees the IMEI, model, grade and price of each unit.',
          'Card invoicing and crypto payments are on every plan. An erasure certificate per IMEI can be attached to the invoice when a buyer asks for proof.'
        ] },
        { h2: 'Offers and floor prices', p: [
          'Customer and vendor offers come into one queue instead of texts, DMs and email. You set floor prices, and auto-counter rules counter below-floor offers automatically.',
          'Live secondary-market prices and recommended buy and resale prices by model, grade and specs help you answer an offer quickly.'
        ] },
        { h2: 'Selling lots to dealers', p: [
          'Sell lots to vetted buyers, or buy from vendors, on the auction and vendor marketplace without leaving inphox. Every shop can list on the Marketplace, including on the free plan.',
          'Price lists set per-customer pricing by model and grade, so a regular dealer sees their own prices.'
        ] },
        { h2: 'Online listings', p: [
          'Graded stock is ready to list the moment it is graded. Connections to outside marketplaces are set up with you on request. [Tell us](/contact) which channels you sell on.'
        ] },
        { h2: 'Shipping from the order', p: [
          'Pick lists and packing slips are generated from the sales order, and orders are packed by scan. Carrier labels are bought and printed from the order, and the shipment status shows on the order.',
          `The shipping integration starts on ${BASICS.name}. Label printing is on ${GROWTH.name} and above.`
        ] },
        { h2: 'Returns', p: [
          'When a buyer sends a phone back, the return is opened as an RMA and the device goes back into testing and grading with its history. You can see what was sold, what came back and what changed.'
        ] },
        { h2: 'Knowing what each sale made', p: [
          'Margin by model and grade rolls up the cost, the repair and the sale. Any report exports as CSV or PDF for your books. On Growth and above, accounting and export are included.'
        ] }
      ],
      faq: [
        { q: 'Can I sell in lots and by the unit?', a: 'Yes. Sales orders are built from devices in your inventory, one unit or a whole lot, and lots can be sold to buyers on the auction and vendor marketplace.' },
        { q: 'Can I give a dealer their own prices?', a: 'Yes. Price lists set per-customer pricing by model and grade.' },
        { q: 'Does inphox print shipping labels?', a: `Yes. Carrier labels are bought and printed from the order. Label printing is on ${GROWTH.name} and above.` },
        { q: 'Do you connect to online marketplaces?', a: 'Graded stock is ready to list, and marketplace connections are set up with you on request.' }
      ],
      related: [['phone inventory by IMEI', '/inventory'], ['repair tickets tied to the device', '/repairs'], ['grading for wholesale', '/autograding/wholesale'], ['plans and prices', '/pricing']]
    },
    es: {
      title: 'Pedidos y facturas para revendedores de teléfonos | inphox',
      description: 'Software de ventas para mayoreo y reventa de teléfonos: cotizaciones, pedidos, facturas, ofertas con precio mínimo, lotes para distribuidores, etiquetas y rastreo.',
      kicker: 'inphox Sales',
      h1: 'Vende teléfonos por unidad o por lote, desde el mismo inventario.',
      lead: 'inphox es un software de ventas para mayoreo y reventa de teléfonos. Las cotizaciones, los pedidos y las facturas se arman con los equipos de tu inventario, así que cada unidad que vendes es un IMEI real con su calificación, sus pruebas y su certificado de borrado.',
      sections: [
        { h2: 'Cotizaciones, pedidos y facturas', p: [
          'Empieza con una cotización, conviértela en pedido de venta y factúrala. El pedido está hecho de los equipos mismos, así que el comprador ve el IMEI, el modelo, la calificación y el precio de cada unidad.',
          'La facturación con tarjeta y los pagos con cripto están en todos los planes. Un certificado de borrado por IMEI se puede adjuntar a la factura cuando un comprador pide pruebas.'
        ] },
        { h2: 'Ofertas y precios mínimos', p: [
          'Las ofertas de clientes y proveedores llegan a una sola cola en lugar de mensajes, DMs y correos. Tú defines los precios mínimos, y las reglas de contraoferta responden automáticamente a las ofertas por debajo del mínimo.',
          'Los precios del mercado secundario y los precios recomendados de compra y reventa por modelo, calificación y especificaciones te ayudan a responder rápido.'
        ] },
        { h2: 'Vender lotes a distribuidores', p: [
          'Vende lotes a compradores verificados, o compra a proveedores, en el marketplace de subastas y proveedores sin salir de inphox. Todas las tiendas pueden publicar en el Marketplace, incluso en el plan gratuito.',
          'Las listas de precios definen precios por cliente según modelo y calificación, así un distribuidor frecuente ve sus propios precios.'
        ] },
        { h2: 'Publicaciones en línea', p: [
          'El inventario calificado está listo para publicarse en cuanto se califica. Las conexiones con marketplaces externos se configuran contigo a pedido. [Dinos](/contact) en qué canales vendes.'
        ] },
        { h2: 'Envíos desde el pedido', p: [
          'Las listas de surtido y los comprobantes de empaque se generan desde el pedido de venta, y los pedidos se empacan escaneando. Las etiquetas de paquetería se compran e imprimen desde el pedido, y el estado del envío aparece en el pedido.',
          `La integración de envíos empieza en ${BASICS.name}. La impresión de etiquetas está en ${GROWTH.name} y planes superiores.`
        ] },
        { h2: 'Devoluciones', p: [
          'Cuando un comprador devuelve un teléfono, la devolución se abre como RMA y el equipo regresa a pruebas y calificación con su historial. Puedes ver qué se vendió, qué regresó y qué cambió.'
        ] },
        { h2: 'Saber cuánto dejó cada venta', p: [
          'El margen por modelo y calificación suma el costo, la reparación y la venta. Cualquier reporte se exporta en CSV o PDF para tu contabilidad. En Growth y planes superiores se incluyen la contabilidad y la exportación.'
        ] }
      ],
      faq: [
        { q: '¿Puedo vender por lote y por unidad?', a: 'Sí. Los pedidos de venta se arman con equipos de tu inventario, una unidad o un lote completo, y los lotes se pueden vender a compradores en el marketplace de subastas y proveedores.' },
        { q: '¿Puedo darle a un distribuidor sus propios precios?', a: 'Sí. Las listas de precios definen precios por cliente según modelo y calificación.' },
        { q: '¿inphox imprime etiquetas de envío?', a: `Sí. Las etiquetas de paquetería se compran e imprimen desde el pedido. La impresión de etiquetas está en ${GROWTH.name} y planes superiores.` },
        { q: '¿Se conectan con marketplaces en línea?', a: 'El inventario calificado está listo para publicarse, y las conexiones con marketplaces se configuran contigo a pedido.' }
      ],
      related: [['inventario de teléfonos por IMEI', '/inventory'], ['tickets de reparación ligados al equipo', '/repairs'], ['calificación para mayoristas', '/autograding/wholesale'], ['planes y precios', '/pricing']]
    }
  }
};

// TODO(inphox) for the founders (also in the pull request):
// - Inventory statuses: the page names "available, on hold, in repair, in transit" from the product demo. Confirm these
//   are the product's own words.
// - Importing an existing stock list (not only a price list): the page says "talk to us". Confirm what import exists.
// - Repairs: notifying the customer when a repair is done (SMS, email) is not described anywhere on the site, so the
//   page does not claim it.

/** The home page's block under the hero: what inphox is, the three product pages, and an FAQ (with FAQPage JSON-LD). */
export const HOME_TOPICS = {
  en: {
    h2: 'What inphox does',
    intro: 'inphox is inventory, repair and sales software for shops that buy, fix and resell used phones, tablets and laptops. It tracks each device by IMEI across intake, testing, grading, repairs, inventory, sales and shipping, so one record shows where a phone is and everything that has happened to it.',
    topics: [
      { h2: 'Inventory by IMEI', p: 'Every phone is one record with its model, storage, carrier and lock status, grade, location down to the bin, cost and price. Scans log who moved what and where. Transfers keep two or more stores in one count, and dwell time shows what has been sitting too long.', link: ['phone inventory by IMEI', '/inventory'] },
      { h2: 'Repairs on the same record', p: 'Open a repair ticket on the device, for a customer or for your own stock. Parts are linked by serial, the phone shows as in repair while it is on the bench, and it is retested automatically before it goes back to stock.', link: ['repair tickets tied to the device', '/repairs'] },
      { h2: 'Selling and shipping', p: 'Build quotes, sales orders and invoices from the devices you have. Offers come into one queue with your floor prices, lots can go to dealers on the marketplace, and orders print labels and track the shipment.', link: ['sales orders, invoices and shipping', '/sales'] }
    ],
    faqTitle: 'Questions shops ask',
    faq: [
      { q: 'Is there a free plan?', a: `Yes. ${FREE.name} costs ${money(FREE.price)} a month and includes ${FREE_CHECKS} device checks a month. A card is required, and it is not charged unless you go past the included checks.` },
      { q: 'Do I need special hardware?', a: 'To test devices, install the station app on a Mac or Windows PC and connect a USB hub.' },
      { q: 'Can I track phones across two stores?', a: `Yes. ${GROWTH.name} covers up to ${count(GROWTH.locations)} locations and ${MAX.name} has no limit. Stock moves between locations with transfers.` },
      { q: 'Does it handle repairs?', a: `Yes. Repair tickets, parts with serials and retest after repair come with the Repairs add-on, ${REPAIRS} a month on ${BASICS.name}, ${GROWTH.name} and ${MAX.name}.` },
      { q: 'Where do I pay?', a: 'Not on this website. Pick a plan and you continue to inphox sign-up, where you add your card.' }
    ]
  },
  es: {
    h2: 'Qué hace inphox',
    intro: 'inphox es un software de inventario, reparación y ventas para negocios que compran, reparan y revenden teléfonos, tabletas y laptops usados. Rastrea cada equipo por IMEI en la recepción, las pruebas, la calificación, las reparaciones, el inventario, las ventas y los envíos, así un solo registro muestra dónde está un teléfono y todo lo que le ha pasado.',
    topics: [
      { h2: 'Inventario por IMEI', p: 'Cada teléfono es un registro con su modelo, almacenamiento, operador y estado de bloqueo, calificación, ubicación hasta el contenedor, costo y precio. Los escaneos registran quién movió qué y adónde. Las transferencias mantienen dos o más tiendas en un solo conteo, y la antigüedad muestra lo que lleva demasiado tiempo en inventario.', link: ['inventario de teléfonos por IMEI', '/inventory'] },
      { h2: 'Reparaciones en el mismo registro', p: 'Abre un ticket de reparación en el equipo, para un cliente o para tu propio inventario. Las piezas se ligan por número de serie, el teléfono aparece en reparación mientras está en el banco y se vuelve a probar automáticamente antes de regresar al inventario.', link: ['tickets de reparación ligados al equipo', '/repairs'] },
      { h2: 'Vender y enviar', p: 'Arma cotizaciones, pedidos y facturas con los equipos que tienes. Las ofertas llegan a una sola cola con tus precios mínimos, los lotes pueden ir a distribuidores en el marketplace y los pedidos imprimen etiquetas y rastrean el envío.', link: ['pedidos de venta, facturas y envíos', '/sales'] }
    ],
    faqTitle: 'Preguntas frecuentes',
    faq: [
      { q: '¿Hay un plan gratuito?', a: `Sí. ${FREE.name} cuesta ${money(FREE.price)} al mes e incluye ${FREE_CHECKS} revisiones de dispositivos al mes. Se requiere una tarjeta, y no se cobra a menos que pases las revisiones incluidas.` },
      { q: '¿Necesito equipo especial?', a: 'Para probar equipos, instala la app de estación en una PC con Mac o Windows y conecta un hub USB.' },
      { q: '¿Puedo rastrear teléfonos en dos tiendas?', a: `Sí. ${GROWTH.name} cubre hasta ${count(GROWTH.locations)} ubicaciones y ${MAX.name} no tiene límite. El inventario se mueve entre ubicaciones con transferencias.` },
      { q: '¿Maneja reparaciones?', a: `Sí. Los tickets de reparación, las piezas con número de serie y la nueva prueba después de reparar vienen con el complemento Repairs, ${REPAIRS} al mes en ${BASICS.name}, ${GROWTH.name} y ${MAX.name}.` },
      { q: '¿Dónde pago?', a: 'No en este sitio. Elige un plan y continúas al registro de inphox, donde agregas tu tarjeta.' }
    ]
  }
};

/** "[text](/path)" in a sentence, split into text and link parts (shared by the page and the tests). */
export function inlineParts(s) {
  const out = [];
  let i = 0;
  for (const m of String(s).matchAll(/\[([^\]]+)\]\((\/[^)\s]*)\)/g)) {
    if (m.index > i) out.push({ text: s.slice(i, m.index) });
    out.push({ text: m[1], href: m[2] });
    i = m.index + m[0].length;
  }
  if (i < s.length) out.push({ text: s.slice(i) });
  return out;
}
/** A sentence with its link markup removed (for JSON-LD and word counts). */
export const plainText = s => inlineParts(s).map(p => p.text).join('');
