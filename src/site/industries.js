// /industries/<slug>: one page per kind of used-electronics business. Each page names the problems in the operator's
// own words, how inphox Device Operations answers each one, the workflow and an FAQ. The copy is written for each
// industry on its own (tests/site.test.js fails when two pages share too many phrases or one drops under 600 words).
// No customers, volumes, statistics or certifications: only what the product does.
export const INDUSTRY_PAGES = [
  {
    slug: 'phone-repair-shops', blurb: 'Tickets, parts, intake checks and the phones you buy, on one record per device.', nav: 'Phone repair shops', screen: 'history', ag: '/autograding/repair-shops',
    title: 'Software for phone repair shops that also sell | inphox',
    description: 'Repair tickets, intake checks, parts history and resale for independent phone repair shops, on one record per device. Start free, add Repairs when ready.',
    h1: 'For phone repair shops that fix, buy and sell on the same counter.',
    answer: [
      'inphox gives an independent repair shop one record per device: the intake checks, the repair ticket, the parts that went in, the QC before hand-back and, if you buy the phone, its grade, cost and sale.',
      'Most repair shops end up buying trade-ins and selling refurbished phones too. inphox lets that side of the business run on the same screens as the repairs, so a phone does not live in three notebooks.'
    ],
    pains: [
      { q: 'The customer says the Face ID worked before they dropped it off.', h: 'Record the condition at check-in', a: 'Run the checks when the phone comes in: the station reads battery health, replaced parts and Face ID or Touch ID, and optional photos record the front, back and sides. The ticket starts with that evidence attached, so a disagreement at pickup is settled by the record, not by memory.', link: '/diagnostics' },
      { q: 'Which phone is this part going into, and did we already replace it once?', h: 'Parts on the device record', a: 'The Repairs add-on keeps the ticket, the work and the QC checklist on the phone’s own history. When the same phone comes back, Device history shows what was done, by whom and when.', link: '/repair' },
      { q: 'Someone walks in wanting cash for their old phone and I have no idea if it is locked.', h: 'A lock check before you pay', a: 'One device check looks up carrier, Find My, blacklist and MDM by IMEI. A lock found means you do not buy it as a working phone, and the screen tells your staff that before a price is named.', link: '/tools/imei-checker' },
      { q: 'The refurbished phones in the drawer are tracked on sticky notes.', h: 'Stock you can actually find', a: 'Bought phones go into inventory with a grade, a cost and a shelf. Search by IMEI, see how long a phone has been sitting, and sell it at the counter with Take Payment or share it with a buyer as a link.', link: '/inventory' }
    ],
    workflow: [
      { t: 'Check in', d: 'Scan the IMEI, run the checks and take photos of the condition the customer handed over.' },
      { t: 'Ticket', d: 'Open a repair ticket with the fault, the customer and the quoted price.' },
      { t: 'Repair', d: 'Work from the Repair Board; send it to another repairer if needed and keep tracking it.' },
      { t: 'QC', d: 'Tick the QC checklist and re-run the diagnostics so the new result sits beside the first.' },
      { t: 'Hand back or resell', d: 'Return it to the customer, or grade it, price it and put it on a shelf for resale.' }
    ],
    detail: [
      { h: 'What a small shop actually needs on day one', p: 'You do not need a warehouse system to fix screens. On the Always Free plan you get scanning and lookups, a stock list, receipts, CSV export, card invoicing and a Marketplace listing, with 25 device checks a month. When you hire staff, Basics adds employees, customer records, shelves and lock checks; the Repairs add-on goes on top of Basics, Growth or Max.' },
      { h: 'Where the time goes in a repair shop', p: 'Most of a technician’s lost time is not the repair. It is finding the phone, finding the ticket, re-asking the customer what was wrong and writing the same IMEI in three places. Putting the check-in result, the ticket and the stock record on one device cuts out the re-typing and the searching, which is time a technician can spend at the bench.' },
      { h: 'Grading phones you buy', p: 'When you buy a phone you plan to resell, grade it the same way every time. inphox Autograding grades from photos taken with the phone in your pocket, gives a score with the visible flaws behind it and charges per device from prepaid credit, so a busy counter does not need a dedicated grading bench.' }
    ],
    features: ['diagnostics', 'repair', 'inventory', 'resale', 'autograding'],
    faq: [
      { q: 'Do I need the station app to use inphox in a repair shop?', a: 'No. Scanning, lookups, stock and receipts work from a phone or a browser. The station app (on Growth and up) adds over-the-cable reads, functional tests and secure erasure.' },
      { q: 'What does the Repairs add-on cost?', a: 'It is $200 a month on Basics, Growth or Max, and part of the contract on Enterprise.' },
      { q: 'Can I keep using my point-of-sale system?', a: 'Yes. inphox can sit beside it: use it for device checks, tickets and device stock, and export what your accountant needs as CSV.' },
      { q: 'Does a device check count when I re-plug a phone?', a: 'No. Re-plugging or reopening a phone shows the result you already have without using another check.' }
    ]
  },
  {
    slug: 'buy-sell-trade-in-stores', blurb: 'Lock checks before you pay, the same price for the same grade, seller records you can find.', nav: 'Buy, sell and trade-in stores', screen: 'quote', ag: '/autograding/buyback',
    title: 'Software for buy, sell and trade-in phone stores | inphox',
    description: 'Check locks before you pay, capture the seller’s ID and signature, grade and price at the counter and keep the records your state asks for.',
    h1: 'For buy, sell and trade-in stores that pay cash at the counter.',
    answer: [
      'At a trade-in counter the expensive mistake is paying for a phone you cannot resell. inphox checks carrier, Find My, blacklist and MDM by IMEI before you name a price, then records the seller, the grade, the price and the signature in one lot.',
      'The phones then go straight into stock with their checks attached, so the same proof follows them when you sell.'
    ],
    pains: [
      { q: 'We paid $300 for a phone that turned out to be blacklisted.', h: 'Checks before the offer', a: 'The grading window runs the IMEI check for carrier, Find My and blacklist, and the MDM line fills in by itself. Saving without the check warns your staff. A lock found means you do not buy it as a working phone.', link: '/diagnostics' },
      { q: 'Two of my staff quote the same phone $60 apart.', h: 'The same price for the same grade', a: 'Pick the cosmetic grade and the suggested buy price for that grade fills in, from your own price list. Staff can type over it, but they start from the same number. inphox Autograding takes the guesswork out of the grade itself.', link: '/autograding' },
      { q: 'The police asked for the seller’s details from last March.', h: 'Seller records you can find', a: 'Driver’s licence scan, the customer record and a signed bill of sale are part of the lot. A CAPSS compliance file for California’s secondhand dealer reporting is coming soon on Growth; until then you report from the records yourself. Check your own state and city rules; requirements differ.', link: '/learn/trade-in-counter-checklist' },
      { q: 'The paperwork takes longer than the phone.', h: 'One flow per lot', a: 'Open a lot, plug in the phones, grade and price each one, erase if you want, add the customer and sign. Sync to Cloud and the phones are in your inventory. Labels print as you save each phone.', link: '/inventory' },
      { q: 'Stock walks out the door and nobody notices for weeks.', h: 'Every device on a shelf', a: 'Each device has a location and a scan history with who and when. Days in stock show on every card, so slow movers and missing phones stand out.', link: '/inventory' }
    ],
    workflow: [
      { t: 'Tell the customer what you need', d: 'Photo ID, the phone unlocked in front of you, and Find My or the Google account removed.' },
      { t: 'Check the IMEI', d: 'Carrier, Find My, blacklist and MDM in one device check.' },
      { t: 'Test and grade', d: 'Battery, parts and biometrics over the cable; pick the grade and the price fills in.' },
      { t: 'Seller record', d: 'Scan the licence, add the customer and sign the bill of sale.' },
      { t: 'Erase and stock', d: 'Erase with a certificate, then sync the lot into inventory.' },
      { t: 'Resell', d: 'Quote it, share a link, sell at the counter or list it on the Marketplace.' }
    ],
    detail: [
      { h: 'Why the order of the counter steps matters', p: 'A phone that fails a lock check does not need a twenty-minute function test. inphox puts the IMEI check first in the grading window for that reason, and warns if someone tries to save a phone without it. The customer either signs out of their account in front of you or the deal stops there, before anyone has spent time or money on it.' },
      { h: 'Pricing that survives a busy Saturday', p: 'Each grade tile in the grading window shows what you would pay for that grade. Load your price list on Basics and up and every person at the counter starts from the same number. The quote screen also shows the estimated profit at the price you type, so a counter offer is a decision, not a guess.' },
      { h: 'State rules, not legal advice', p: 'Secondhand dealer and pawn laws vary by state and city: ID records, hold periods and reporting to police. inphox stores the seller’s ID, the signed bill of sale and the device identifiers together, and a CAPSS file for California reporting is coming soon on Growth. This is a summary, not legal advice; check your own statute.' }
    ],
    features: ['diagnostics', 'inventory', 'resale', 'autograding'],
    faq: [
      { q: 'Does inphox tell me what to pay for a phone?', a: 'It suggests a buy price for each grade from your price list, and shows the estimated profit on a quote. You always set the final price.' },
      { q: 'Which plan has the driver’s licence scan?', a: 'Growth, together with the CRM, Phone Intake, the station app and secure erasure. The CAPSS compliance file is coming soon on the same plan.' },
      { q: 'Can I see a phone’s condition before the customer comes in?', a: 'Yes, with inphox Autograding a seller can photograph a device so you see a score and the visible damage before it reaches the counter.' }
    ]
  },
  {
    slug: 'online-sellers-and-marketplaces', blurb: 'Consistent grades with photos, offers by link, labels and a buyer-side delivery check.', nav: 'Online sellers and marketplaces', screen: 'buyer', ag: '/autograding/marketplaces',
    title: 'Software for online used phone sellers | inphox',
    description: 'Grade consistently, list with the checks attached, take offers by link, ship with labels and record what the buyer received. Fewer returns over condition.',
    h1: 'For online sellers who live and die by returns and condition disputes.',
    answer: [
      'When you sell used phones online, most returns start with “not as described.” inphox puts a consistent grade, the lock and blacklist results and photos on every device before it is listed, and records what the buyer confirmed on delivery.',
      'Offers come in through a link you share, you answer them with the profit in front of you, and orders ship with a label from the same screen.'
    ],
    pains: [
      { q: 'The buyer says it’s a C, we listed it as a B.', h: 'A grade with its reasons', a: 'inphox Autograding grades each side from photos and returns a score, a grade and every visible finding with the side it is on. Share the report in one link and the buyer sees what you saw before they pay.', link: '/autograding' },
      { q: 'Every marketplace has its own condition words.', h: 'Your standard, mapped once', a: 'Grade once to your own standard. The grade scale guide and the normalization feature in Autograding help you map that standard to each channel’s condition terms instead of re-grading per listing.', link: '/tools/cosmetic-grade-guide' },
      { q: 'I find out a phone was iCloud-locked after it ships.', h: 'Locks caught before listing', a: 'The device check covers Find My, blacklist, carrier and MDM. Devices that fail are flagged on their card, so they never reach a listing as working phones.', link: '/diagnostics' },
      { q: 'Packing and labels eat my afternoon.', h: 'Pack, label, ship', a: 'With shipping set up, Pack Order buys and prints the label, emails the buyer tracking, and the carrier’s first scan marks it shipped. The buyer then scans what arrived on their link.', link: '/resale' }
    ],
    workflow: [
      { t: 'Source', d: 'Scan devices in from a lot, a trade-in or a supplier; checks fill in the details.' },
      { t: 'Grade', d: 'Photograph each side; get a score, a grade and the visible flaws.' },
      { t: 'List', d: 'List on the inphox Marketplace or share a quote link with a buyer.' },
      { t: 'Sell', d: 'Accept, counter or decline offers with the estimated profit shown.' },
      { t: 'Ship', d: 'Pack the order, print the label, send tracking.' },
      { t: 'Confirm', d: 'The buyer scans the devices they received and confirms the delivery.' }
    ],
    detail: [
      { h: 'Consistency is the product you sell', p: 'Online buyers cannot hold the phone. What they buy is your description, so the cost of an inconsistent grade is a return, a fee and a worse seller rating. A fixed, versioned grading standard means the same scratches get the same grade on Monday and on Friday, whoever is holding the camera.' },
      { h: 'Photos that settle disputes', p: 'Every Autograding finding comes with its photo and the side it is on. With zero data retention turned on, the photos are deleted the moment the grade is made and the grade and its reasons stay; leave it off if you want to keep the photos as evidence for disputes.' },
      { h: 'Returns that come back into the flow', p: 'When a device does come back, scan it and the record shows what was sold: the grade, the photos, the IMEI and the delivery check the buyer confirmed. If it is the same unit in the same condition, it goes back on a shelf; if it is not, you have the evidence for the marketplace case.' },
      { h: 'Starting small', p: 'You can start with Autograding alone: $2.00 in Autograding credit is added when you create your account, and after that you pay per graded device from prepaid credit, at most 10¢ a device on the starting tier. Add the inventory and resale side on Always Free when you want the stock list and Marketplace listing.' }
    ],
    features: ['autograding', 'diagnostics', 'resale', 'inventory'],
    faq: [
      { q: 'Does inphox list on outside marketplaces for me?', a: 'Every shop can list on the inphox Marketplace. Connections to other marketplaces are set up with you on request.' },
      { q: 'Is a device that fails to grade charged?', a: 'No. A device that fails to grade is never charged.' },
      { q: 'Can buyers see the grade report?', a: 'Yes. You can share a grade with its photos and reasons as one link.' }
    ]
  },
  {
    slug: 'wholesalers-and-liquidators', blurb: 'Grade lots on arrival, check every IMEI, sell by link and settle what arrived.', nav: 'Wholesalers and liquidators', screen: 'delivery', ag: '/autograding/wholesale',
    title: 'Software for used phone wholesalers and liquidators | inphox',
    description: 'Receive lots against the manifest, flag what does not match, grade to one standard, sell lots by link and let buyers scan what arrived. Fewer lot disputes.',
    h1: 'For wholesalers and liquidators who buy and sell by the lot.',
    answer: [
      'In wholesale the margin is lost in the gap between what a manifest says and what is in the box. inphox checks every unit on arrival, grades it to one standard and keeps the result on its record, so you pay for what arrived and sell what you can prove.',
      'Lots go out the same way: a link the buyer can offer on, an invoice, a label, and a delivery check where the buyer scans each unit they received.'
    ],
    pains: [
      { q: 'The manifest said 50 B-grade, half of them are C.', h: 'Grade on arrival, to your standard', a: 'Scan each unit in and grade it as it arrives. inphox Autograding applies one fixed standard, and normalization reads a seller’s autograded report in your terms, so the conversation with the supplier is about findings, not opinions.', link: '/autograding' },
      { q: 'Some of these are locked or reported, and we only find out when a customer complains.', h: 'Every IMEI checked', a: 'Each unit gets a device check for carrier, Find My, blacklist and MDM. The results sit on the unit’s card, so a locked phone is separated before it is resold.', link: '/diagnostics' },
      { q: 'The buyer swears three units were missing from the box.', h: 'A delivery check the buyer signs off', a: 'Buyers confirm delivery by scanning each unit on their link, or typing the IMEI or serial. What they confirmed is on the order next to what you shipped.', link: '/resale' },
      { q: 'Quoting a lot takes an afternoon in Excel.', h: 'Quotes with profit built in', a: 'Select devices on Home, share them as a quote, and each line shows grade, checks, cost and estimated profit. Compare open offers side by side and counter in a few taps.', link: '/resale' }
    ],
    workflow: [
      { t: 'Receive', d: 'Scan units in against what the supplier promised.' },
      { t: 'Check', d: 'IMEI, carrier, Find My, blacklist and MDM on every unit.' },
      { t: 'Grade', d: 'One standard, with the visible findings recorded per unit.' },
      { t: 'Sort', d: 'Into sellable, repair, parts or return-to-supplier.' },
      { t: 'Sell lots', d: 'Share a quote link; compare and answer offers.' },
      { t: 'Ship and confirm', d: 'Label, tracking and a buyer-side delivery scan.' }
    ],
    detail: [
      { h: 'Disputes are a data problem', p: 'Most lot disputes come down to two people describing the same unit differently. When every unit carries its IMEI result, its grade, its findings and the buyer’s own delivery scan, the dispute narrows to the specific units in question instead of the whole lot.' },
      { h: 'Normalization for incoming stock', p: 'Request a device from another shop that also uses inphox Autograding, and with your profile their autograded result is converted as if you had graded it yourself. That makes it possible to price a lot before it ships rather than after it is unpacked.' },
      { h: 'Volume without a new bench', p: 'Grading from photos needs a phone or a station camera, not a robot cell. Teams can grade many devices in parallel, and the price per device goes down as you add more credit over a year. Larger operations can put the checks and price in an Enterprise contract.' }
    ],
    features: ['autograding', 'diagnostics', 'resale', 'inventory', 'enterprise'],
    faq: [
      { q: 'Can I export a lot for a buyer’s system?', a: 'Yes. Any list comes out as CSV, and the Autograding API returns score, grade and reasons as JSON.' },
      { q: 'Does inphox handle the payment?', a: 'The invoice is emailed with how to pay. With card payments on, it has a Pay now button; otherwise you mark it paid with the method and reference.' },
      { q: 'Is there a contract option for high volume?', a: 'Yes. Enterprise sets the included checks and the price in your contract.' }
    ]
  },
  {
    slug: 'refurbishers', blurb: 'Test, erase, grade, repair and retest on one record, with margin by unit.', nav: 'Refurbishers', screen: 'analytics', ag: '/autograding/refurbishers',
    title: 'Refurbishing software for phones and tablets | inphox',
    description: 'Test, erase, grade, repair and retest used devices on one record, then sell with the proof attached. See margin by model and grade, not by guesswork.',
    h1: 'For refurbishers who need every unit tested, erased, graded and accounted for.',
    answer: [
      'A refurbisher’s line is a chain of steps: test, erase, grade, repair, retest, list. inphox keeps every step on one record per device, so the erasure certificate, the repair and the final grade travel with the unit to the buyer.',
      'Analytics then show revenue, profit and cost by period, and flag units with an unknown cost, so you can see which models and grades actually make money.'
    ],
    pains: [
      { q: 'We test in one tool, track in a spreadsheet and list somewhere else.', h: 'One record from intake to sale', a: 'Diagnostics, erasure, grading, repair and sales write to the same device. Nothing is copied at the end of a shift, and the record is complete when the buyer asks.', link: '/inventory' },
      { q: 'A buyer wants proof the data was wiped on 200 units.', h: 'A certificate per IMEI', a: 'Phones are sanitized by cryptographic erase (purge) per NIST SP 800-88 Rev. 2, verified and logged. Each one gets a signed certificate with its MDM and Find My answers, kept on the device.', link: '/diagnostics' },
      { q: 'Grades drift between techs and between shifts.', h: 'One versioned standard', a: 'inphox Autograding scores each side and applies a fixed, versioned rule table, so the same findings get the same grade on every bench. Anything unsure goes to your team rather than being guessed.', link: '/autograding' },
      { q: 'We repaired it, but did anyone retest it?', h: 'QC and retest on the ticket', a: 'Every repair ticket has a QC checklist, and a retest after the repair records the new result beside the first. A unit goes back to stock with both.', link: '/repair' }
    ],
    workflow: [
      { t: 'Intake', d: 'Scan units in; checks fill in model, storage, carrier and locks.' },
      { t: 'Diagnose', d: 'Over-the-cable reads and functional tests on the station.' },
      { t: 'Erase', d: 'Cryptographic erase with a certificate per IMEI.' },
      { t: 'Grade', d: 'Photo grading to your standard, with findings per side.' },
      { t: 'Repair and retest', d: 'Ticket, QC checklist and a second diagnostics run.' },
      { t: 'Sell', d: 'Quote, list or ship with every result attached.' }
    ],
    detail: [
      { h: 'Margin by model and grade', p: 'Cost, repair and sale sit on the same record, so profit is a property of each unit rather than an estimate at month end. Analytics show revenue, profit, margin and units sold, and call out units with an unknown cost so the margin is not silently overstated.' },
      { h: 'Battery and parts history buyers ask about', p: 'The station records battery health and whether parts are original or replaced. A battery under 80% or not genuine is flagged as needing service and caps the suggested grade at B, which keeps a weak battery from being sold as a top-grade unit by accident.' },
      { h: 'Routing by result, not by guesswork', p: 'Each unit’s results decide its next stop. A lock found sends it back to the supplier or to parts; a failed functional test sends it to a repair ticket; a clean, erased unit with a B grade goes to a shelf and a listing. Because the route comes from the record, a new technician sends units to the same place your most experienced one would.' },
      { h: 'Scaling the line', p: 'Growth adds the station app, automated diagnostics, secure erasure and label printing with up to five locations; Max adds custom roles with no location limit; warehouse management, workflow automations and API access are coming soon on Max. Multi-site refurbishers can move to an Enterprise contract.' }
    ],
    features: ['diagnostics', 'autograding', 'repair', 'inventory', 'resale'],
    faq: [
      { q: 'Does inphox grade laptops and watches?', a: 'inphox Autograding grades phones, tablets, laptops and watches from photos. The station diagnostics are for phones.' },
      { q: 'Can we use our own grade names?', a: 'Yes. Write your own rules or start from ours; every scan follows them.' },
      { q: 'Is the erasure NIST certified?', a: 'NIST certifies no product. inphox sanitizes by cryptographic erase (purge) per NIST SP 800-88 Rev. 2, verifies it and logs it on a certificate.' }
    ]
  },
  {
    slug: 'trade-in-programs', blurb: 'A photo grade before the device ships, a lock check when it arrives, fewer requotes.', nav: 'Trade-in program operators', screen: 'add', ag: '/autograding/buyback',
    title: 'Software for device trade-in and buyback programs | inphox',
    description: 'See a device’s condition from photos before it ships, check locks by IMEI on arrival and compare the quote with what receiving finds. Fewer requotes.',
    h1: 'For trade-in and buyback programs that quote before they see the device.',
    answer: [
      'A trade-in program quotes on the customer’s description and finds out the truth at receiving. inphox narrows that gap: the customer photographs the device for a grade before it ships, and receiving checks locks and condition against that grade when it arrives.',
      'Each device keeps its quote, its photo grade, its IMEI result and its receiving grade on one record, so a requote is explained by findings the customer can see.'
    ],
    pains: [
      { q: 'Half our requotes start an argument.', h: 'A grade the customer saw first', a: 'With inphox Autograding the customer’s own photos produce a score, a grade and the visible damage behind it before shipping. If receiving finds something different, the difference is on specific sides and findings.', link: '/autograding' },
      { q: 'Devices arrive still signed into iCloud.', h: 'Lock status on arrival', a: 'Receiving runs the device check for Find My, blacklist, carrier and MDM on the IMEI. Locked devices are flagged before anyone spends time grading or erasing them.', link: '/diagnostics' },
      { q: 'Our graders across sites don’t agree.', h: 'One standard at every site', a: 'One versioned grading standard runs at every station and on every customer’s phone, so the quote side and the receiving side apply the same rules.', link: '/enterprise' },
      { q: 'We can’t get grades into our own quoting system.', h: 'An API for grades', a: 'The Autograding API takes photos and returns the score, the grade and every reason as JSON, with a webhook when it is done and an idempotency key for safe retries.', link: '/autograding' }
    ],
    workflow: [
      { t: 'Quote', d: 'Customer describes the device and receives a provisional offer.' },
      { t: 'Photo grade', d: 'Customer photographs each side; a score and grade come back.' },
      { t: 'Ship', d: 'The device ships with its grade already on record.' },
      { t: 'Receive', d: 'IMEI check for locks and blacklist; condition compared with the photo grade.' },
      { t: 'Confirm or requote', d: 'Pay the quote, or requote with the specific findings shown.' },
      { t: 'Process', d: 'Erase, stock, repair or resell on the same record.' }
    ],
    detail: [
      { h: 'Why requotes happen', p: 'Requotes are usually not fraud. Customers miss hairline cracks, underestimate scuffs on the frame, or forget the phone is still signed in. A grade made from the customer’s own photos before shipping catches most visible issues early, and the lock check on arrival catches the account problems that photos cannot.' },
      { h: 'Grading on the customer’s phone', p: 'The Autograding screen guides each shot: front, back and each edge. The camera marks what it sees, a fixed rule table scores it, and anything it is unsure about goes to your team rather than being guessed.' },
      { h: 'Receiving without a backlog', p: 'Receiving teams scan the IMEI, see the customer’s photo grade beside the device and only look closely where the two disagree. Devices that match the quote move straight to erasure and stock; the ones that do not get a requote with the specific side and finding attached, which is a conversation a customer can follow.' },
      { h: 'Built into your flow', p: 'Programs that run their own quoting site use the API; smaller programs use the Autograding app directly. Either way the grade, the findings and the receiving result end up on the device’s record in inphox.' }
    ],
    features: ['autograding', 'diagnostics', 'inventory', 'enterprise'],
    faq: [
      { q: 'Does the photo grade replace a functional test?', a: 'No. Autograding grades cosmetic condition only. Locks, battery and functional tests come from inphox Diagnostics at receiving.' },
      { q: 'What happens to the customer’s photos?', a: 'With zero data retention on, every scan photo is deleted the moment the grade is made; the grade and its reasons stay.' },
      { q: 'How is a large program priced?', a: 'Autograding is prepaid per device with volume tiers; Device Operations at program scale is priced by Enterprise contract.' }
    ]
  },
  {
    slug: 'itad', blurb: 'MDM and lock checks on arrival, a certificate per IMEI and documented grades for each client.', nav: 'Enterprise IT asset disposition', screen: 'delivery', ag: '/autograding/itad',
    title: 'ITAD software for mobile devices | inphox',
    description: 'Receive client devices by asset, check locks and MDM, erase with a certificate per IMEI, grade to one standard and report back. Built for mobile ITAD.',
    h1: 'For ITAD teams that have to account for every client device.',
    answer: [
      'In IT asset disposition the client wants three answers per device: was it received, was the data destroyed, and what was it worth. inphox records all three on one record per device: the receiving scan, the erasure certificate and the grade.',
      'MDM and lock checks run on arrival, because a corporate phone still enrolled in device management cannot be resold until the client releases it.'
    ],
    pains: [
      { q: 'Half the phones from this client are still enrolled in MDM.', h: 'MDM status on every device', a: 'The device check looks up MDM alongside Find My, carrier and blacklist. Enrolled devices are flagged at receiving, so you can send the client a list to release before erasure.', link: '/diagnostics' },
      { q: 'The client’s auditor wants a certificate for every serial.', h: 'A certificate per IMEI', a: 'Phones are sanitized by cryptographic erase (purge) per NIST SP 800-88 Rev. 2, verified and logged. Each certificate is signed and carries the MDM and Find My answers.', link: '/erasure' },
      { q: 'Our valuation depends on who graded the device.', h: 'Documented cosmetic grades', a: 'inphox Autograding adds a documented grade to each device from photos and carries your asset IDs on every result, with batches exported as CSV.', link: '/autograding' },
      { q: 'Reporting back to the client is a manual spreadsheet.', h: 'Exports and an API', a: 'Any list or report comes out as CSV or PDF. API access on Max and Enterprise, to put device data into the systems you already use, is coming soon.', link: '/enterprise' }
    ],
    workflow: [
      { t: 'Receive', d: 'Scan each device against the client’s asset list.' },
      { t: 'Check', d: 'MDM, Find My, carrier and blacklist on every IMEI.' },
      { t: 'Release', d: 'Send the client the list of locked or enrolled devices.' },
      { t: 'Erase', d: 'Cryptographic erase, verified, with a certificate per IMEI.' },
      { t: 'Grade', d: 'Documented cosmetic grade with your asset ID.' },
      { t: 'Report and remarket', d: 'Export the report; resell, recycle or return.' }
    ],
    detail: [
      { h: 'Chain of custody on one record', p: 'Every scan carries who scanned it, where and when. Moves between locations and stations are on the device history. When a client asks where serial number X is, the answer is one search away rather than a phone call to the warehouse.' },
      { h: 'What we do not claim', p: 'inphox does not claim R2v3, e-Stewards, NAID AAA or other certifications on this site, and NIST certifies no product. We describe exactly what the erasure does and how it is verified, so your own certification audit can judge it.' },
      { h: 'Remarketing value per client', p: 'Each client’s devices carry their own records, so the report you send back can list every serial with its lock status, erasure certificate, cosmetic grade and what happened to it: resold, returned, sent to repair or recycled. That turns the end of a project into an export instead of a week of spreadsheet work, and it gives the client a document their own auditors can check line by line.' },
      { h: 'Roles for client-facing work', p: 'Custom roles decide who can erase, grade, price or ship. Staff access on our side is logged. Larger ITAD operations run on an Enterprise contract with the volume and price in the agreement.' }
    ],
    features: ['diagnostics', 'autograding', 'inventory', 'enterprise'],
    faq: [
      { q: 'Does an erase remove MDM or Activation Lock?', a: 'No. An erase never removes Activation Lock or a Google account lock, and an enrolled device must be released by the organization that manages it.' },
      { q: 'Can the certificate go to our client?', a: 'Yes. It is a signed PDF per IMEI that you can attach to the client report or invoice.' },
      { q: 'Do you support laptops?', a: 'inphox Autograding grades laptops from photos. The station erasure described here is for phones.' }
    ]
  }
];
export const INDUSTRY_SLUGS = INDUSTRY_PAGES.map(i => i.slug);
export const industryBySlug = slug => INDUSTRY_PAGES.find(i => i.slug === slug);
