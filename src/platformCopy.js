// The written sections of /platform in English and Spanish: each stage of the workflow, and what one device record
// holds (src/pages/Platform.jsx draws them under the module list). [words](/path) is a link.
// Facts only from the Features list (SiteLogic.js), pricing.js and the customer guide.
import { findPlan, money } from './pricing.js';

const [BASICS, GROWTH] = ['basics', 'growth'].map(findPlan);
const REPAIRS = money(BASICS.repairsAddon);

export const PLATFORM_COPY = {
  en: {
    h: 'What happens to a phone at each stage',
    intro: 'A used phone passes through several hands before it sells. At each stage, the person doing the work adds to the same record.',
    stages: [
      ['Intake', `A phone comes in by camera scan, by a pasted list of IMEIs, from a CSV file or as part of a lot. The IMEI, carrier and blacklist check fills in what it can. On ${GROWTH.name} and above, a station computer reads the phone over USB.`],
      ['Testing and erasure', `The 42-point functional test covers the screen, touch, cameras, speakers, sensors and charging. Locked devices are flagged before anyone works on them. Erasure is cryptographic, is logged on the record and comes with a certificate. Both are on ${GROWTH.name} and above.`],
      ['Grading', 'You give each phone a grade, and you can define what counts as A or B for each model. If you want grades from photos, [inphox Autograding](/autograding) is a separate product for that.'],
      ['Inventory', 'The phone goes to a shelf, and the shelf decides whether it is for sale. The stock list shows its status, cost, price and days in stock. Read more about [phone inventory by IMEI](/inventory).'],
      ['Repair', `A phone that needs work gets a ticket and leaves the stock for sale until it is done. Parts can be linked to the device by serial number. Repairs is an add-on at ${REPAIRS} a month. Read more about [repair tickets tied to the device](/repairs).`],
      ['Sale and shipping', 'The phone goes onto a quote, which holds it for that buyer. After the sale, the invoice, the payment and the tracking number are on the order. Read more about [sales orders, invoices and shipping](/sales).']
    ],
    recordH: 'What one device record answers',
    record: ['What did we pay for this phone, and who sold it to us?', 'Which tests did it pass, and when was it erased?', 'Who changed the price, the grade or the shelf?', 'Which part was fitted in the last repair?', 'Which order is it on, and has it shipped?'],
    recordP: 'You open the record by scanning or typing the IMEI. Roles decide who can grade, price or ship, so each person changes only what their job covers.'
  },
  es: {
    h: 'Qué pasa con un teléfono en cada etapa',
    intro: 'Un teléfono usado pasa por varias manos antes de venderse. En cada etapa, la persona que hace el trabajo agrega datos al mismo registro.',
    stages: [
      ['Recepción', `Un teléfono entra con un escaneo de cámara, con una lista de IMEI pegada, desde un archivo CSV o como parte de un lote. La revisión de IMEI, operador y lista negra llena lo que puede. En ${GROWTH.name} y planes superiores, una computadora de estación lee el teléfono por USB.`],
      ['Pruebas y borrado', `La prueba funcional de 42 puntos cubre pantalla, tacto, cámaras, altavoces, sensores y carga. Los dispositivos bloqueados se marcan antes de que alguien trabaje en ellos. El borrado es criptográfico, queda en el registro y tiene un certificado. Ambos están en ${GROWTH.name} y planes superiores.`],
      ['Calificación', 'Das una calificación a cada teléfono y puedes definir qué cuenta como A o B en cada modelo. Si quieres calificar con fotos, [inphox Autograding](/autograding) es un producto aparte para eso.'],
      ['Inventario', 'El teléfono va a un estante, y el estante decide si está a la venta. La lista muestra su estado, costo, precio y días en inventario. Lee más sobre el [inventario de teléfonos por IMEI](/inventory).'],
      ['Reparación', `Un teléfono que necesita trabajo recibe una orden y sale de la venta hasta que está listo. Las piezas se pueden ligar al dispositivo por número de serie. Repairs es un complemento de ${REPAIRS} al mes. Lee más sobre las [órdenes de reparación ligadas al dispositivo](/repairs).`],
      ['Venta y envío', 'El teléfono entra en una cotización, que lo aparta para ese comprador. Después de la venta, la factura, el pago y el número de rastreo están en el pedido. Lee más sobre los [pedidos, facturas y envíos](/sales).']
    ],
    recordH: 'Qué responde el registro de un dispositivo',
    record: ['¿Cuánto pagamos por este teléfono y quién nos lo vendió?', '¿Qué pruebas pasó y cuándo se borró?', '¿Quién cambió el precio, la calificación o el estante?', '¿Qué pieza se instaló en la última reparación?', '¿En qué pedido está y ya se envió?'],
    recordP: 'Abres el registro al escanear o escribir el IMEI. Los roles deciden quién puede calificar, poner precios o enviar, así que cada persona cambia solo lo que le toca.'
  }
};
