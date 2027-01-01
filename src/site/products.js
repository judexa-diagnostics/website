// The product pages of inphox Device Operations: /diagnostics, /inventory, /repair, /resale and /enterprise.
// (/autograding keeps its own page.) Every fact here is one the site, the pricing file or the user guide already
// states; nothing about customers, volumes or certifications. Plain data, read by ProductPage.jsx and the tests.
import { FREE_CHECKS, findPlan } from '../pricing.js';

const growth = findPlan('growth'), basics = findPlan('basics');

export const PRODUCTS = {
  diagnostics: {
    page: 'diagnostics', path: '/diagnostics', nav: 'Diagnostics', name: 'inphox Diagnostics',
    title: 'inphox Diagnostics: used phone testing and IMEI checks',
    description: 'Check IMEI, carrier, blacklist, Find My and MDM, test hardware and erase with a certificate. Start on the Always Free plan with 25 checks a month.',
    kicker: 'inphox Diagnostics',
    h1: 'Know what a used phone is before you pay for it.',
    answer: [
      'inphox Diagnostics checks a phone’s IMEI for carrier, blacklist and Find My status, looks up MDM, reads the model, storage, battery and parts over the cable, runs the functional tests and erases the phone with a signed certificate.',
      `The results land on that phone’s record in your inventory, so nobody copies them into a spreadsheet. The Always Free plan includes ${FREE_CHECKS} device checks a month.`
    ],
    screen: 'quote',
    sections: [
      { h: 'The checks that decide whether you buy', p: 'One device check covers the IMEI lookup (carrier, Find My, blacklist) and the MDM lookup together. A lock found means you do not buy it as a working phone, and the quote screen shows that before anyone names a price. Re-plugging a phone or opening it again never counts as another check.',
        list: ['Carrier and SIM lock status', 'Blacklist (clean or reported)', 'Find My and Google account lock', 'MDM and remote management', 'Model, storage, colour and serial read off the phone'] },
      { h: 'What the station reads over the cable', p: 'Plug a phone into the station app on a Windows PC or a Mac and it reads the model, storage, colour, IMEI, serial, battery and parts without using a check. It listens for Face ID or Touch ID, installs the inphox diagnostic app to run the functional tests and removes it again. Plug in as many phones at once as you have ports and data cables.',
        list: ['Battery health: Good at 85% and up, Fair at 80 to 84%, Service under 80%', 'Parts: Original, Replaced, or Not checked', 'Face ID and Touch ID', 'Screen, touch, cameras, speakers, sensors and charging'] },
      { h: 'Erasure with a certificate', p: 'The station erases phones by cryptographic erase (purge) per NIST SP 800-88 Rev. 2, verified and logged. Each erased phone gets a signed certificate with its MDM and Find My answers, ready to attach to the invoice. An erase never removes Activation Lock or a Google account lock, so the owner must sign out first and the operator confirms that before erasing.',
        list: ['Erase, or Erase and activate', 'Phones with Find My on are left out automatically', 'A certificate per IMEI, kept on the device record'] },
      { h: 'Grade and price in the same window', p: 'After the checks, pick the cosmetic grade (A looks new, B normal light wear, C heavy wear, D damaged or faulty) and the suggested buy price for that grade fills in. A battery under 80% or not genuine caps the suggested grade at B; your own grade always wins. Saving prints the label and opens the next phone.' }
    ],
    steps: ['Open a lot and plug the phone in', 'Checks run: carrier, Find My, blacklist, MDM', 'Station reads battery, parts and biometrics', 'Grade, price and print the label', 'Erase with a certificate', 'Sync to inventory'],
    faq: [
      { q: 'What counts as a device check?', a: 'One lookup of a device’s IMEI, blacklist, carrier and manufacturer data, together with its MDM lookup. Reading a phone over the cable, grading, printing labels and erasing never use a check.' },
      { q: 'How many checks does the free plan include?', a: `The Always Free plan includes ${FREE_CHECKS} device checks a month. Basics includes ${basics.checksIncluded}, Growth ${growth.checksIncluded.toLocaleString('en-US')}. Past your included checks you keep working up to the spending limit you set.` },
      { q: 'Which plans include the station app and secure erasure?', a: 'Growth and up. The station app, automated diagnostics, secure erasure, deep and OEM checks and label printing are all on Growth, Max and Enterprise.' },
      { q: 'Does the station run on a Mac?', a: 'Yes. It runs on a Windows PC or a Mac. You need Lightning or USB-C data cables; charge-only cables do not read.' },
      { q: 'Is the erasure NIST certified?', a: 'NIST publishes the SP 800-88 guideline and certifies no product. inphox sanitizes by cryptographic erase (purge) per NIST SP 800-88 Rev. 2, verifies the result and logs it on a certificate.' }
    ],
    related: ['autograding', 'inventory', 'tools/imei-checker', 'tools/data-erasure-checklist']
  },
  inventory: {
    page: 'inventory', path: '/inventory', nav: 'Inventory', name: 'inphox Inventory',
    title: 'Used phone inventory software, tracked by IMEI | inphox',
    description: 'Track every used device by IMEI: grade, cost, location, lock flags and history on one record, from intake to sale. Scan in, search, move and export.',
    kicker: 'Inventory',
    h1: 'One record per device, from the day it arrives to the day it ships.',
    answer: [
      'inphox Inventory keeps every device on its own record: IMEI and serial, model, storage, colour, grade, cost, price, location, lock results and everything that happened to it.',
      'You scan devices in with a phone camera or a scanner, find any of them by model, IMEI or serial, move them between shelves and locations, and export any list when your accountant asks.'
    ],
    screen: 'stock',
    sections: [
      { h: 'Scan in without typing', p: 'Tap Add, scan the IMEI or the sealed box barcode, and a card appears. When the check knows the phone, the model, storage, colour, carrier and the Blacklist, MDM and Find My results fill in on their own. Pick the grade (Sealed, Open Box, A, B, C, D or DOA), use the suggested buy price or type what you paid, and save. A stack of phones or a spreadsheet goes in through Upload inventory.' },
      { h: 'Find any device in seconds', p: 'Search by model, IMEI or serial from the top of Home. Filter by in stock, location, grade or flags, sort by age or price, and the list shows each device with its grade, storage, lock flags, days in stock and price. Hold a card for its menu: Device history, Edit device, Adjust cost.',
        list: ['Where it is: location and shelf', 'How long it has been sitting', 'What it cost and what it is listed at', 'Who touched it and when'] },
      { h: 'Locations, shelves and transfers', p: 'Editable locations and shelves start on Basics, so a device is on a named shelf rather than “somewhere in the back”. Select several devices and Move them in one step; the move is on each device’s history.' },
      { h: 'Money and margins', p: 'Home shows money this week; Analytics shows revenue, profit, margin, units sold and cost for the day, week, month or last 30 days, and flags units with an unknown cost so the margin is not quietly wrong.' }
    ],
    steps: ['Scan the IMEI or box', 'Checks fill in the details', 'Grade and set the cost', 'Shelve it at a location', 'Quote, list or sell it', 'Export any list as CSV'],
    faq: [
      { q: 'Can I import my existing spreadsheet?', a: 'Yes. Upload inventory takes a stack of phones or a spreadsheet. Price-list import is on Basics and up.' },
      { q: 'Does it track devices other than phones?', a: 'Yes. Tablets, laptops and watches have records too; the screens above show Apple Watch and iPad stock.' },
      { q: 'Can I export my data?', a: 'Stock list and CSV export are on every plan, including Always Free. Your records can be exported for 90 days after an account ends.' },
      { q: 'How many locations can I run?', a: 'Always Free and Basics have one location, Growth up to five, and Max and Enterprise have no location limit.' }
    ],
    related: ['diagnostics', 'resale', 'industries/buy-sell-trade-in-stores', 'learn/imei-explained']
  },
  repair: {
    page: 'repair', path: '/repair', nav: 'Repair', name: 'inphox Repairs',
    title: 'Repair shop software for tickets, parts and retests | inphox',
    description: 'Repair tickets, a repair board, parts, a QC checklist on every ticket and outside repairers, on the same device record as your stock. A $200/month add-on.',
    kicker: 'Repair',
    h1: 'Repairs that stay attached to the device they fixed.',
    answer: [
      'The inphox Repairs add-on gives your shop repair tickets, a Repair Board, parts, a QC checklist on each ticket and a log of every change, all on the device’s own record.',
      `It costs $${basics.repairsAddon} a month on Basics, Growth and Max, and is part of an Enterprise contract. On Max, outside repairers can also work on your tickets.`
    ],
    screen: 'history',
    sections: [
      { h: 'A board instead of a whiteboard', p: 'New Repair opens a ticket against a customer device or one of your own. The Repair Board shows every open job by status, My Repairs shows a technician their own queue, and In Repair Now shows what is on the bench. Each screen has a “How this works” expander so a new hire can follow it.' },
      { h: 'QC before it goes back', p: 'Every ticket carries a QC checklist, so a repaired phone is checked before it goes back to the customer or back into stock. Run the diagnostics again after the repair and the new result sits on the same record as the first one.' },
      { h: 'Send it out and still track it', p: 'Send a repair to another repairer and the ticket stays open in inphox while the device is out. On Max, outside repairers can work on your tickets directly, and the log shows who changed what.' },
      { h: 'Repairs that feed resale', p: 'A refurbished device keeps its full story: the intake checks, the grade before, the repair, the retest and the grade after. When a buyer asks what was replaced, the answer is in Device history rather than in a technician’s memory.' }
    ],
    steps: ['Check the device in', 'Open a ticket and log the fault', 'Repair on the board', 'QC checklist and retest', 'Back to the customer or into stock'],
    faq: [
      { q: 'Is Repairs included in a plan?', a: `No. It is one $${basics.repairsAddon} a month add-on on Basics, Growth and Max, and is in your contract on Enterprise. On the Free plan it shows locked until you upgrade.` },
      { q: 'Can outside repairers use it?', a: 'On Max, outside repairers can work on your tickets. On other plans you can still send a repair out and track it while the device is away.' },
      { q: 'Does it work for customer repairs and refurbishment?', a: 'Yes. A ticket can be for a customer’s device or for one of your own devices on its way to resale.' }
    ],
    related: ['diagnostics', 'industries/phone-repair-shops', 'industries/refurbishers', 'inventory']
  },
  resale: {
    page: 'resale', path: '/resale', nav: 'Resale', name: 'inphox Resale',
    title: 'Sell used devices: quotes, offers and shipping | inphox',
    description: 'Quote devices with their checks, share a link buyers can offer on, accept or counter by profit, take payment, ship with a label and confirm what arrived.',
    kicker: 'Resale',
    h1: 'Sell at the counter, by link or on the Marketplace, with the proof attached.',
    answer: [
      'inphox Resale turns graded stock into quotes, offers and paid orders. Every device on a quote carries its grade and its lock and blacklist results, so the buyer sees what you saw.',
      'Share a quote as a link, let buyers offer per device, accept or counter while you watch the estimated profit, take payment, pack with a shipping label and let the buyer scan what arrived.'
    ],
    screen: 'buyer',
    sections: [
      { h: 'Quotes that show the checks', p: 'A quote lists each device with its grade, storage, SIM lock, blacklist, MDM and Find My results, its cost and the estimated profit at the price you typed. The total and the profit update in the bottom bar as you change prices.' },
      { h: 'Offers you can compare', p: 'Share a quote and the buyer taps devices, types their own price per device and submits an offer, confirming their email the first time. In Offers you accept, counter or decline, compare several offers side by side, and see the estimated profit of each before you answer.' },
      { h: 'Get paid and ship', p: 'When an offer is accepted, the invoice and how to pay are emailed. With card payments on, it has a Pay now button; otherwise you mark it paid with the method and reference. With shipping set up, Pack Order buys and prints the label and the buyer gets tracking.',
        list: ['Card invoicing and crypto payments on every plan', 'Shipping integration on Basics and up', 'Listing on the inphox Marketplace on every plan'] },
      { h: 'No arguments about what arrived', p: 'The buyer checks the delivery on their link by scanning each device or typing its IMEI or serial, then confirms it. What they received is recorded against what you sent.' }
    ],
    steps: ['Quote graded stock', 'Share the link', 'Accept, counter or decline', 'Take payment', 'Pack with a label', 'Buyer confirms delivery'],
    faq: [
      { q: 'Do buyers need an inphox account?', a: 'No. They open your link, pick devices and submit an offer, confirming their email with a 6-digit code the first time.' },
      { q: 'Can I sell at the counter too?', a: 'Yes. Take Payment records who bought, how they paid and the amount, and takes the stock out of inventory.' },
      { q: 'What does the Marketplace cost?', a: 'Every shop can list on the inphox Marketplace, including on Always Free. Fees are shown on the pricing page.' }
    ],
    related: ['inventory', 'autograding', 'industries/online-sellers-and-marketplaces', 'industries/wholesalers-and-liquidators']
  },
  enterprise: {
    page: 'enterprise', path: '/enterprise', nav: 'Enterprise', name: 'inphox Device Operations for enterprise',
    title: 'inphox for enterprise device operations and ITAD',
    description: 'inphox Device Operations on a contract for multi-site operators, wholesalers and ITAD: custom roles and your own check volume. API access is coming soon.',
    kicker: 'Enterprise',
    h1: 'Device operations across sites, on a contract that fits your volume.',
    answer: [
      'Enterprise is inphox Device Operations on a contract: the checks and price are set in your agreement, with no location or staff limit, for operators that run several sites, a warehouse or an IT asset disposition program.',
      'It has everything in Max, including custom roles, and the Repairs add-on can be part of the contract. API access, warehouse management, workflow automations, reverse logistics and compliance automation are coming soon and are not in the product yet.'
    ],
    screen: 'analytics',
    sections: [
      { h: 'One standard across every site', p: 'Every site runs the same checks, the same grading standard and the same device record. inphox Autograding applies one versioned grading standard at every station, so a B in one building is a B in the next.' },
      { h: 'Roles, audit trail and access', p: 'Custom roles control who can grade, price, erase or ship. Every device keeps its history: who scanned it, where, and what changed. Staff access to your data on our side is logged.' },
      { h: 'Your systems, connected', p: 'The inphox Autograding API puts grades into the systems you already run, and exports come out as CSV or PDF for auditors and buyers. API access to device data is coming soon.' },
      { h: 'Erasure your clients can audit', p: 'Phones are sanitized by cryptographic erase (purge) per NIST SP 800-88 Rev. 2, verified and logged, with a certificate per IMEI that you can hand to the client whose devices they were.' }
    ],
    steps: ['Scope your sites and volume', 'Agree checks and price', 'Set roles and grading standard', 'Connect your systems', 'Run every site on one record'],
    faq: [
      { q: 'How is Enterprise priced?', a: 'By contract. The included checks and the price are set in your agreement; talk to sales for a quote.' },
      { q: 'Can we use our own grading standard?', a: 'Yes. inphox Autograding grades to your own standard, and normalization converts another seller’s autograded result into your terms.' },
      { q: 'Do you hold certifications such as R2v3 or SOC 2?', a: 'No certification is claimed on this site. Ask sales about your audit requirements and we will tell you plainly what we can document.' }
    ],
    related: ['industries/itad', 'industries/trade-in-programs', 'security', 'erasure']
  }
};
export const PRODUCT_PAGES = Object.keys(PRODUCTS);
