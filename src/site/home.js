// The home page's words as plain data (no React), so tests read them and the Spanish table can cover them.
// Every claim is one the product pages, the pricing file or the user guide already make.
import { FREE_CHECKS } from '../pricing.js';
import { OFFER } from './facts.js';

export const HOME_FOR = ['Phone repair shops', 'Buy, sell and trade-in stores', 'Online sellers', 'Wholesalers', 'Refurbishers', 'Trade-in programs', 'ITAD'];

export const HOME_PROBLEMS = [
  { q: 'You paid cash for a phone and found out later it was blacklisted or still signed in to Find My.', fixName: 'Checks before you pay',
    a: 'One device check covers carrier, Find My, blacklist and MDM by IMEI. The result is on screen before anyone names a price.', href: '/diagnostics', cta: 'inphox Diagnostics →' },
  { q: 'Two people grade the same phone and land on different grades, so prices and returns follow the person.', fixName: 'One grading standard',
    a: 'inphox Autograding scores each side from photos against one versioned standard. Same findings, same grade, on every bench.', href: '/autograding', cta: 'inphox Autograding →' },
  { q: 'Test results, grades and costs are copied into a spreadsheet at the end of every shift.', fixName: 'One record per device',
    a: 'Checks, grade, erasure, repairs and the sale all write to the device itself. Nobody re-types an IMEI.', href: '/inventory', cta: 'inphox Inventory →' },
  { q: '“Which shelf is it on?” Devices go missing, and slow stock sits for months without anyone noticing.', fixName: 'Locations and days in stock',
    a: 'Every device has a location, a scan history and a days-in-stock count. Search by model, IMEI or serial.', href: '/inventory', cta: 'Track stock →' },
  { q: 'A buyer says the phone is not as described, or that units were missing from the box.', fixName: 'Proof that travels with the device',
    a: 'Share a grade with its photos and reasons, quote with the lock results attached, and let the buyer scan what arrived.', href: '/resale', cta: 'inphox Resale →' },
  { q: 'A client or a buyer asks for proof the data was wiped, and the answer is a factory reset.', fixName: 'A certificate per IMEI',
    a: 'Phones are sanitized by cryptographic erase (purge) per NIST SP 800-88 Rev. 2, verified and logged, with a signed certificate.', href: '/tools/data-erasure-checklist', cta: 'Erasure checklist →' }
];

export const HOME_STEPS = [
  { t: 'Intake', screen: 'add', href: '/inventory', cta: 'How intake works →',
    d: 'Scan the IMEI or the box. When the check knows the phone, the model, storage, colour and carrier fill in on their own, with a suggested buy price for each grade.',
    list: ['Camera or scanner, no typing', 'Spreadsheets in through Upload inventory', 'Seller ID and bill of sale at the counter'] },
  { t: 'Diagnose', screen: 'quote', href: '/diagnostics', cta: 'What the checks cover →',
    d: 'Carrier, Find My, blacklist and MDM by IMEI. On the station, battery health, replaced parts, Face ID or Touch ID and the functional tests are read over the cable.',
    list: ['A lock found: don’t buy it as a working phone', 'Battery under 80% caps the suggested grade at B', 'Erase with a certificate per IMEI'] },
  { t: 'Autograde', screen: 'grade', href: '/autograding', cta: 'How Autograding works →',
    d: 'Photograph the front, back and each edge. inphox Autograding finds the visible flaws on each side, scores them out of 100 and bands the score into your grade.',
    list: ['Your own grading standard', 'Every finding with its side and photo', 'Anything unsure goes to your team'] },
  { t: 'Repair or list', screen: 'history', href: '/repair', cta: 'Repairs and retests →',
    d: 'Route each device by its results: repair tickets with a QC checklist and a retest, or straight to a shelf and a listing.',
    list: ['Repair Board and My Repairs', 'Outside repairers on Max', 'Device history shows every step'] },
  { t: 'Resell', screen: 'buyer', href: '/resale', cta: 'Selling with inphox →',
    d: 'Quote with the checks attached, share a link buyers can offer on, accept or counter by profit, take payment and ship with a label.',
    list: ['Card invoicing on every plan', 'Listing on the inphox Marketplace', 'The buyer scans what arrived'] }
];

export const HOME_FAQ = [
  { q: 'What is inphox Device Operations?', a: 'One platform for businesses that buy, fix and resell used electronics: intake, diagnostics, cosmetic autograding, inventory, repair and resale, with one record per device from the day it arrives to the day it ships.' },
  { q: 'Who is it for?', a: 'Phone repair shops, buy, sell and trade-in stores, online sellers, wholesalers and liquidators, refurbishers, trade-in programs and IT asset disposition teams.' },
  { q: 'What does it cost to start?', a: `inphox Diagnostics and Inventory have an Always Free plan with ${FREE_CHECKS} device checks a month. inphox Autograding is billed separately, and new Autograding accounts get a one-time $2.00 credit. After that you pay per graded device from prepaid credit.` },
  { q: 'Do I need special hardware?', a: 'No. Scanning, checks, stock and selling work from a phone or a browser, and Autograding uses the camera in your pocket. The station app for over-the-cable diagnostics and erasure runs on a Windows PC or a Mac with ordinary data cables.' },
  { q: 'Is the erasure NIST certified?', a: 'NIST publishes SP 800-88 and certifies no product. inphox sanitizes phones by cryptographic erase (purge) per NIST SP 800-88 Rev. 2, verifies the result and records it on a certificate per IMEI.' },
  { q: 'Can I use only Autograding?', a: 'Yes. inphox Autograding works on its own in the app or through the API, or inside the rest of inphox Device Operations.' }
];
