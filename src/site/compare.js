// /compare and /compare/<slug>: used-phone software compared with inphox. Plain data, read by Compare.jsx, routes.js, the
// prerender and tests/compare.test.js. The rules every line here follows:
// - a fact about another company was read on that company's own public page on CHECKED and carries that page's address;
// - what we did not find is "not listed", never "does not have";
// - no claim about anyone's quality, accuracy, speed or reliability, and no superlative;
// - a fact about inphox is one another page of this site already states, with that page's path.
// To re-check: read every address again, fix what changed, then move CHECKED.
import { FREE_OFFER } from './facts.js';
import { pricing, money, FREE_CHECKS } from '../pricing.js';
import { AG_PAY, AG_SEPARATE, AG_US_ONLY } from '../autograding/faq.js';

export const CHECKED = '2026-12-27';
export const CORRECTIONS_HREF = '/contact';
export const trademarkLine = name => `${name} is a trademark of its owner; this page is not affiliated with or endorsed by it.`;

// The three things a table cell can say. A quote is copied word for word from the page at `src`.
const yes = src => ({ kind: 'yes', src });
const quote = (text, src) => ({ kind: 'quote', text, src });
const none = { kind: 'none' };
export const cellText = c => (c.kind === 'yes' ? 'Yes' : c.kind === 'none' ? `Not listed as of ${CHECKED}` : `“${c.text}”`);

const PC = 'https://www.phonecheck.com', NS = 'https://nsysgroup.com', M3 = 'https://m360soft.com', BB = 'https://www.blackbelt360.com';
const planPrices = pricing.plans.filter(p => p.price != null).map(p => `${p.name} ${money(p.price)}`).join(', ');

/** The tools in the hub's table, inphox first. `key` names the column in ROWS. */
export const TOOLS_COMPARED = [
  { key: 'inphox', name: 'inphox' },
  { key: 'phonecheck', name: 'Phonecheck' },
  { key: 'nsys', name: 'NSYS' },
  { key: 'm360', name: 'M360' },
  { key: 'blackbelt', name: 'Blackbelt360' }
];

export const ROWS = [
  { job: 'Who it says it is for',
    inphox: quote('The all-in-one device operations platform for used-electronics businesses.', '/'),
    phonecheck: quote('built for buyback programs, refurbishers, and ITAD operators', PC + '/'),
    nsys: quote('Resellers & Refurbishers', NS + '/'),
    m360: quote('Phone repair centres and service providers', M3 + '/what-is-m360'),
    blackbelt: quote('For refurbishers, resellers and ITAD providers', BB + '/en/') },
  { job: 'IMEI and blacklist checks',
    inphox: yes('/diagnostics'), phonecheck: yes(PC + '/premium-imei-checks'), nsys: yes(NS + '/products/nsys-inventory/'),
    m360: yes(M3 + '/features'), blackbelt: yes(BB + '/diagnostics-for-mobile') },
  { job: 'Functional tests on phones',
    inphox: quote('Screen, touch, cameras, speakers, sensors and charging', '/diagnostics'),
    phonecheck: quote('80+ point diagnostics', PC + '/diagnostics'),
    nsys: quote('60+ tests', NS + '/products/nsys-diagnostics/'),
    m360: quote('80+ point diagnostic tests', M3 + '/'),
    blackbelt: quote('44 tests on Apple, 38 on Android', BB + '/diagnostics-for-mobile') },
  { job: 'Tests on Macs or Windows PCs',
    inphox: quote('The station diagnostics are for phones.', '/industries/refurbishers'),
    phonecheck: yes(PC + '/diagnostics'),
    nsys: quote('native Mac diagnostics', NS + '/blog/nsys-diagnostics-for-mac/'),
    m360: none,
    blackbelt: yes(BB + '/diagnostics-computer') },
  { job: 'Cosmetic grading',
    inphox: quote('Autograding grades used phones, tablets, laptops and smartwatches from photos', '/autograding'),
    phonecheck: quote('AI Cosmetic Grading for Every Device', PC + '/loupe'),
    nsys: quote('Start grading with your smartphone', NS + '/products/nsys-autograding/'),
    m360: quote('Use a 1-5 Stars or A-F letters system', M3 + '/help/application-help/m360-2-0/device-features/grading'),
    blackbelt: quote('turns diagnostic results into a consistent, repeatable grade', BB + '/blackbelt360-grade') },
  { job: 'Erasure',
    inphox: quote('Each erased phone gets a signed certificate', '/diagnostics'),
    phonecheck: quote('signed certificate of erasure', PC + '/data-eraser'),
    nsys: quote('Retrieve a certificate for each device', NS + '/products/nsys-data-erasure/'),
    m360: quote('Certified device data erasure', M3 + '/pricing'),
    blackbelt: quote('A certificate for every device', BB + '/datawipe-for-mobile') },
  { job: 'Outside test of the erasure',
    inphox: none,
    phonecheck: quote('ADISA Product Claims Tested', PC + '/data-eraser'),
    nsys: quote('Certified by ADISA', NS + '/products/nsys-data-erasure/'),
    m360: quote('Certified by ADISA', M3 + '/features'),
    blackbelt: quote('passed ADPC252 at Assurance Level 4', BB + '/blackbelt360-accreditations') },
  { job: 'Stock inventory by location',
    inphox: quote('Editable locations and shelves start on Basics', '/inventory'),
    phonecheck: none,
    nsys: quote('Manage multiple locations with ease', NS + '/products/nsys-inventory/'),
    m360: none,
    blackbelt: quote('Warehouse Management', BB + '/about-us') },
  { job: 'Repair tickets',
    inphox: { ...quote('repair tickets, a Repair Board, parts, a QC checklist on each ticket', '/repair'), note: 'a paid add-on' },
    phonecheck: none, nsys: none, m360: none, blackbelt: none },
  { job: 'A marketplace of its own to sell on',
    inphox: quote('Listing on the inphox Marketplace on every plan', '/resale'),
    phonecheck: none, nsys: none, m360: none, blackbelt: none },
  { job: 'Links to outside marketplaces',
    inphox: quote('Connections to other marketplaces are set up with you on request.', '/industries/online-sellers-and-marketplaces'),
    phonecheck: quote('Grade A devices are listed on the marketplace', PC + '/platform/automations'),
    nsys: none,
    m360: quote('Connect M360 with various marketplace platforms', M3 + '/industry/marketplaces'),
    blackbelt: quote('Marketplace Integrations', BB + '/about-us') },
  { job: 'API',
    inphox: quote('Max adds warehouse management, workflow automations, custom roles and API access', '/industries/refurbishers'),
    phonecheck: quote('A 2-way API and per-profile webhooks', PC + '/diagnostics'),
    nsys: quote('supports API data transfer to external business systems', NS + '/blog/data-transfer-via-api-a-convenient-tool-for-your-business/'),
    m360: quote('Customer API access', M3 + '/pricing'),
    blackbelt: quote('exposes industry-standard APIs and Webhooks', BB + '/partners-integrations') },
  { job: 'Published price',
    inphox: { ...yes('/pricing'), note: `(${planPrices} a month)` },
    phonecheck: none,
    nsys: { ...quote('$133/month', NS + '/products/nsys-autograding/'), note: 'on the Autograding page' },
    m360: { ...quote('€29 /month Billed €348 annually', M3 + '/pricing'), note: 'for its lowest paid plan' },
    blackbelt: { ...quote('pay-as-you-go', BB + '/blog/how-to-really-slash-your-data-erasure-software-bill'), note: 'for computer erasure; no rate shown' } },
  { job: 'Free plan',
    inphox: quote(`You get ${FREE_CHECKS} device checks a month.`, '/pricing'),
    phonecheck: none, nsys: none,
    m360: { ...quote('Pilot €0 Forever', M3 + '/pricing'), note: '4 unique devices a month' },
    blackbelt: none }
];

/** The hub's buyer's checklist: one question or two per job. */
export const CHECKLIST = [
  { h: 'Intake', p: 'How does a device get in: phone camera, scanner, cable or spreadsheet? Which IMEI, blacklist, carrier, Find My and MDM answers come back before you pay for it?' },
  { h: 'Diagnostics', p: 'List the device types you handled in the last 90 days, including watches, earbuds and computers. Check that each type is tested, not only phones.' },
  { h: 'Grading', p: 'Does the grade come from photos, from test results or from a person picking a letter? Can you set your own standard, and does the evidence stay with the device?' },
  { h: 'Erasure', p: 'Ask for a sample certificate. Check the method, the standard and its revision, the device identifier and the result. If a contract asks for outside testing, ask for the register entry.' },
  { h: 'Inventory', p: 'Is stock held in the same tool, by location and shelf, or sent to another system through an API? Count how many times one IMEI is typed or imported.' },
  { h: 'Repair', p: 'Is there a ticket with parts and a retest, or only a test before and after? Does the repair stay on the device’s history?' },
  { h: 'Resale channel', p: 'Where do you sell: counter, link, wholesale lot, outside marketplace? Check which certificate or report those buyers accept.' },
  { h: 'Pricing model', p: 'Per month, per device, per photo or by quote? Work out a year at your real volume, with add-ons, hardware and what happens past the included amount.' },
  { h: 'Who it suits', p: 'A one-bench shop and a warehouse need different things. Ask for a run on 20 of your own devices, and compare the results line by line.' }
];

export const RIVALS = [
  {
    slug: 'phonecheck-alternative', key: 'phonecheck', name: 'Phonecheck', site: PC,
    title: 'Phonecheck alternative: a sourced comparison | inphox',
    description: 'Phonecheck and inphox side by side: device types, erasure, inventory, repair, resale and price. Every Phonecheck fact links to its own page.',
    h1: 'Phonecheck alternative: what each one covers, with sources.',
    lead: [
      'Phonecheck is a platform for diagnostics, certification and erasure. inphox covers intake and diagnostics too, then keeps the same device record going through inventory, repair and sale.',
      'If you process computers, need ADISA-tested erasure or sell to buyers who ask for its report, Phonecheck covers things inphox does not. If you want stock, repair tickets and selling in the same place as the checks, read on.'
    ],
    suits: [
      { t: 'Floors with computers as well as phones. It erases iPhone, iPad, Android phones and tablets, Mac, Chromebook and Windows, plus Apple Watch and Samsung watches.', src: PC + '/data-eraser' },
      { t: 'Contracts that ask for outside testing of the erasure. Phonecheck says it has passed ADISA’s Product Claims Test on five device types.', src: PC + '/data-eraser' },
      { t: 'Sellers whose buyers ask for its Device History Report. Phonecheck says most major marketplaces recognize it.', src: PC + '/' },
      { t: 'Warehouses that want each device routed by rules, from receiving to diagnostics, erasure and the next step.', src: PC + '/platform/automations' }
    ],
    covers: [
      { t: '80+ point diagnostics on phones and tablets, with Apple Watch, Galaxy Watch and AirPods in the same software.', src: PC + '/diagnostics' },
      { t: 'IMEI checks in bulk: lost or stolen reports, blacklist status and carrier financing.', src: PC + '/premium-imei-checks' },
      { t: 'iPhone parts reported as Genuine, Not Genuine or N/A.', src: PC + '/diagnostics' },
      { t: 'Loupe, its AI cosmetic grading unit. The page says it is running with a first group of customers now.', src: PC + '/loupe' },
      { t: 'A public IMEI checker page.', src: PC + '/imei-checker' },
      { t: 'A 2-way API and webhooks, so a warehouse system can read the results.', src: PC + '/platform/automations' }
    ],
    notListed: ['a price for its plans', 'a free plan', 'stock inventory by location', 'repair tickets', 'a marketplace of its own'],
    differs: [
      { h: 'The record goes on after the test', p: 'inphox Inventory keeps every device on its own record: IMEI and serial, model, storage, colour, grade, cost, price, location, lock results and everything that happened to it.', href: '/inventory' },
      { h: 'Repair tickets on the same device', p: `The inphox Repairs add-on has tickets, a Repair Board, parts and a QC checklist. It is ${money(pricing.plans[1].repairsAddon)} a month on Basics, Growth and Max.`, href: '/repair' },
      { h: 'Prices on the page', p: `${planPrices} a month, and Enterprise by contract. The station app, automated diagnostics and secure erasure start on Growth.`, href: '/pricing' },
      { h: 'Where inphox stops', p: 'The station diagnostics and erasure are for phones, and no certification is claimed on this site.', href: '/enterprise' }
    ],
    switching: [
      'List every device type you processed in the last 90 days. If computers are on it, keep a tool that covers them.',
      'Ask your marketplaces and buyers in writing whether they need the Device History Report. If they do, count that before anything else.',
      'Download your past reports and erasure certificates and store them where you can reach them without a login.',
      'Export your current stock list and bring it in through Upload inventory.',
      'Run the same 20 devices through both and compare the lock, battery and parts results line by line.',
      'Move one station first. Move the rest when a full lot has gone from intake to sale.'
    ],
    guide: { href: '/learn/phonecheck-alternative', label: 'The longer guide: when to pick Phonecheck and when to pick inphox' }
  },
  {
    slug: 'nsys-alternative', key: 'nsys', name: 'NSYS', site: NS,
    title: 'NSYS alternative: modules and prices compared | inphox',
    description: 'NSYS and inphox compared on diagnostics, photo grading, buyback, inventory, repair and price. Every NSYS fact links to the page it came from.',
    h1: 'NSYS alternative: its modules next to ours, with sources.',
    lead: [
      'NSYS sells linked modules for used phones: diagnostics, erasure, photo grading, buyback and inventory, plus a testing robot. That is close to what inphox covers, and photo grading or a shared device record is not a difference between the two.',
      'NSYS lists a white-label trade-in app and a robot, which inphox does not. inphox lists repair tickets, a marketplace to sell on and a free plan, which we did not find on the NSYS site.'
    ],
    suits: [
      { t: 'Trade-in programs that want their own branded mobile app or a website script where customers value a device at home.', src: NS + '/products/nsys-buyback/' },
      { t: 'High-volume floors that want a robot. Reeva Nova runs the tests, the cosmetic check, trade-in pricing and erasure.', src: NS + '/robotics/' },
      { t: 'Shops that test Apple Watches or Macs next to phones.', src: NS + '/blog/nsys-diagnostics-for-mac/' },
      { t: 'Teams that need help in several languages. NSYS says its specialists speak 9.', src: NS + '/products/nsys-buyback/' }
    ],
    covers: [
      { t: '60+ tests on iOS and Android phones and tablets, with SIM lock, MDM and finance status from the IMEI.', src: NS + '/products/nsys-diagnostics/' },
      { t: 'Photo grading with a smartphone from 6 sides, with grades you can adjust.', src: NS + '/products/nsys-autograding/' },
      { t: 'Inventory by IMEI across several warehouses, with returns (RMA) and supplier reports.', src: NS + '/products/nsys-inventory/' },
      { t: 'Erasure of several devices at once, with a certificate for each.', src: NS + '/products/nsys-data-erasure/' },
      { t: 'API transfer of diagnostic data to other business systems.', src: NS + '/blog/data-transfer-via-api-a-convenient-tool-for-your-business/' },
      { t: 'A published figure of $133/month on the Autograding page. For Diagnostics, the page asks you to schedule a demo and get a quote.', src: NS + '/products/nsys-autograding/', src2: NS + '/products/nsys-diagnostics/' }
    ],
    notListed: ['a free plan', 'repair tickets', 'a marketplace of its own', 'links to outside marketplaces'],
    differs: [
      { h: 'Grading is paid per device, not per month', p: `${AG_PAY.en} ${AG_SEPARATE.en} ${AG_US_ONLY.en}`, href: '/autograding' },
      { h: 'A place to sell', p: 'Quote graded stock, share a link buyers can offer on, take payment and ship. Listing on the inphox Marketplace is on every plan.', href: '/resale' },
      { h: 'Repair tickets', p: 'Tickets, a Repair Board, parts and a QC checklist on every ticket, on the same device record as your stock. It is a paid add-on.', href: '/repair' },
      { h: 'Start without a demo', p: `${FREE_OFFER} A credit or debit card is required.`, href: '/pricing' }
    ],
    switching: [
      'Write down which NSYS modules you use today. Diagnostics alone is a different move from Diagnostics, Buyback and Inventory together.',
      'If customers use your NSYS trade-in app or widget, plan that part separately. inphox does not list one.',
      'Map your grade cutoffs. Take 20 graded devices, grade them again in inphox Autograding and adjust your standard until both sheets agree on what an A is.',
      'Export stock with IMEI, cost and location, and bring it in through Upload inventory.',
      'Compare a year of cost at your real volume: monthly modules on one side, a plan plus per-device grading on the other.',
      'Keep read access to old reports until your return window has passed.'
    ],
    guide: { href: '/learn/nsys-alternative', label: 'The longer guide: NSYS and inphox on grading, testing and price' }
  },
  {
    slug: 'm360-alternative', key: 'm360', name: 'M360', site: M3,
    title: 'M360 Diagnostics alternative: plans compared | inphox',
    description: 'M360 Diagnostics and inphox compared: both have a free plan. See device limits, erasure, grading, inventory, repair and price, each with a source.',
    h1: 'M360 alternative: two free plans, two different jobs.',
    lead: [
      'M360 is phone diagnostics and erasure software from Atlas Soft Ltd. in Budapest, with public prices and a free plan. So a free plan is not what sets inphox apart here.',
      'The difference is scope. M360 tests, grades by hand, erases and reports on a device. inphox also holds the stock, the repair ticket, the quote and the sale on that device’s record.'
    ],
    suits: [
      { t: 'Shops that want device testing on its own, with a price they can read before they sign up.', src: M3 + '/pricing' },
      { t: 'A small bench trying erasure for free. The €0 Pilot plan lists diagnostics, grading, certification and erasure for 4 unique devices a month.', src: M3 + '/pricing' },
      { t: 'Repair shops already on MyGadgetRepairs, which M360 connects to.', src: M3 + '/help/application-help/mgr-mygadgetrepairs-integration' },
      { t: 'Refurbishing lines that want a robot to run the tests. M360 works with the MATT robot.', src: M3 + '/matt-robot' }
    ],
    covers: [
      { t: 'Plans at €29, €129 and €239 a month, billed annually, for 200, 1,000 and 2,000 unique devices a month.', src: M3 + '/pricing' },
      { t: 'Desktop and mobile apps for Android 5.0+ and iOS 12.0+ devices.', src: M3 + '/features' },
      { t: 'A grading menu where a person records stars or letters and adds photos.', src: M3 + '/help/application-help/m360-2-0/device-features/grading' },
      { t: 'Purchase cost, extra costs and sale price recorded per device.', src: M3 + '/help/application-help/m360-2-0/device-features/expenses' },
      { t: 'Batches, a label designer, CSV export and a client manager.', src: M3 + '/features' },
      { t: 'Apple Watch diagnostics are marked as coming, with a waitlist.', src: M3 + '/' }
    ],
    notListed: ['tests on Macs or Windows PCs', 'stock inventory by location', 'repair tickets of its own', 'a marketplace of its own'],
    differs: [
      { h: 'Stock, not only sessions', p: 'Search by model, IMEI or serial, filter by location or grade, and see days in stock and price for each device. Always Free and Basics have one location, Growth up to five.', href: '/inventory' },
      { h: 'Quotes, offers and payment', p: 'A quote lists each device with its grade and lock results. The buyer offers per device on your link, and you accept, counter or decline.', href: '/resale' },
      { h: 'Grading from photos', p: `inphox Autograding returns a score, an A to D grade and visible flaws from photos. ${AG_PAY.en} ${AG_US_ONLY.en}`, href: '/autograding' },
      { h: 'What the free plans include', p: `${FREE_OFFER} A device check is a lookup of IMEI, blacklist, carrier and manufacturer data. Secure erasure and automated diagnostics start on Growth, so for free erasure the M360 Pilot plan covers something ours does not.`, href: '/pricing' }
    ],
    switching: [
      'Count unique devices, blacklist checks and SIM lock checks in your last three months. The plans count these differently, so compare on your own numbers.',
      'Export your work history to CSV and save the certificates you may need later.',
      'If your repair software pulls results from M360, decide which system will hold the ticket before you change anything.',
      'Compare like with like: M360 publishes prices in euros and billed annually, inphox in US dollars a month before tax.',
      'Start on both free plans with the same four devices and compare the reports.',
      'Rebuild your label layout and print a test sheet before the first live batch.'
    ]
  },
  {
    slug: 'blackbelt360-alternative', key: 'blackbelt', name: 'Blackbelt360', site: BB,
    title: 'Blackbelt360 alternative: a sourced comparison | inphox',
    description: 'Blackbelt360 and inphox compared on computers, erasure accreditation, grading, pricing, repair and resale. Every fact links to its own source page.',
    h1: 'Blackbelt360 alternative: accreditation first, or the sale first?',
    lead: [
      'Blackbelt360 is built around four steps: test, wipe, grade and price, for mobiles and computers. It publishes a longer list of accreditations than inphox, which claims none.',
      'inphox starts at the same intake bench and goes on to the repair ticket, the quote, the payment and the shipment. Which one fits depends on whether your buyer asks for an audit file or an offer link.'
    ],
    suits: [
      { t: 'IT asset disposition and refurbishing teams with many computers. It lists erasure of many computers from a single machine over the network.', src: BB + '/solutions-refurbishers' },
      { t: 'Suppliers that are audited. Its page states ISO 27001 since 2022, ISO 9001 since 2015 and ADISA tests passed at Assurance Level 4.', src: BB + '/blackbelt360-accreditations' },
      { t: 'Shops that take in AirPods and want them checked in the same workflow.', src: BB + '/diagnostics-for-airpods' },
      { t: 'Operations that keep their own ERP or warehouse system and want results sent to it.', src: BB + '/partners-integrations' }
    ],
    covers: [
      { t: '44 tests on Apple and 38 on Android, with lock, blacklist, carrier and MDM status.', src: BB + '/diagnostics-for-mobile' },
      { t: 'Grades worked out from the test results, to your own profile or to global standards.', src: BB + '/blackbelt360-grade' },
      { t: 'Prices from a matrix you fill in, for trade-in, disposition and resale.', src: BB + '/blackbelt360-price' },
      { t: 'Erasure of many phones and tablets at once, with a certificate for each.', src: BB + '/datawipe-for-mobile' },
      { t: 'Trade-in apps, warehouse management and marketplace integrations, named on its About page.', src: BB + '/about-us' },
      { t: 'A demo first, then a custom trial.', src: BB + '/en/' }
    ],
    notListed: ['a price in figures', 'a free plan', 'repair tickets', 'a marketplace of its own'],
    differs: [
      { h: 'The grade comes from photos', p: 'inphox Autograding looks at photos of the device and returns a score, an A to D grade and visible flaws. It grades cosmetic condition only, and no accuracy study of it has been published, so test it on your own devices.', href: '/autograding' },
      { h: 'Repair and retest', p: 'Every ticket carries a QC checklist, and a retest after the repair sits on the same record as the first test. Repairs is a paid add-on.', href: '/repair' },
      { h: 'Offers and delivery', p: 'Share a quote, compare offers, take payment, and let the buyer scan what arrived so it is recorded against what you sent.', href: '/resale' },
      { h: 'What inphox can document', p: 'Phones are erased by cryptographic erase (purge) per NIST SP 800-88 Rev. 2, verified and logged, with a certificate per IMEI. No certification such as R2v3 or SOC 2 is claimed on this site.', href: '/enterprise' }
    ],
    switching: [
      'Read your customer contracts for named accreditations. If one asks for ADISA or ISO 27001, inphox does not claim it, so stop there or keep both.',
      'Separate your mobile volume from your computer volume. The inphox station tests and erases phones.',
      'Export certificates and audit records for as long as your contracts and the law ask you to keep them.',
      'Copy your grade profiles and price matrix into a sheet. Agree which grade letters mean what before you grade the first lot.',
      'If results flow into an ERP, check that the API access you need is on the plan you are pricing. On inphox it is on Max.',
      'Run one full lot from intake to sale, with the buyer confirming the delivery, before you move a second bench.'
    ]
  }
];
export const rivalBySlug = slug => RIVALS.find(r => r.slug === slug) || null;
/** The rival's column of the hub's table, beside ours. */
export const rowsFor = key => ROWS.map(r => ({ job: r.job, inphox: r.inphox, rival: r[key] }));
/** Every page of the rival that a line on its page rests on, once each. */
export const sourcesOf = r => [...new Set([...r.suits, ...r.covers].flatMap(f => [f.src, f.src2]).concat(ROWS.map(x => x[r.key].src)).filter(Boolean))];

export const COMPARE_INDEX = {
  title: 'Used-phone software compared: intake to resale | inphox',
  description: 'Compare used-phone software job by job: checks, diagnostics, grading, erasure, inventory, repair, resale and price. Every fact has a source.',
  h1: 'Used-phone software compared: intake to resale',
  lead: [
    'Most used-phone software does some of the work between buying a device and selling it. This page sets five tools side by side, one job at a time, so you can see which jobs you would still do somewhere else.',
    'inphox is ours, so read our column with that in mind. What it offers is one device record from intake to sale. Photo grading and a free plan are not unique to it: other tools in the table have them too.'
  ]
};
