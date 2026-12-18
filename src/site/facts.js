// The few sentences every new page repeats word for word: the positioning line, the sign-up offer and the product
// names. One edit here changes every page, and scripts/seo-check.mjs fails the build when a page says something that
// conflicts with them (a station count, the old product name, another free offer). Plain data: tests import it directly.
import { agStartUrl } from '../chrome.js';
import { FOUNDER_LINKEDIN } from '../config.js';

export const BRAND = 'inphox';
export const SOLUTION = 'inphox Device Operations';
export const POSITIONING = 'inphox Device Operations is the all-in-one device operations platform for used-electronics businesses, from intake and diagnostics through cosmetic autograding, inventory, repair and resale.';
/** The one sign-up offer on the site (founder decision 2026-12-18). */
export const OFFER = '$2.00 in Autograding credit, added when you create your account.';
export const OFFER_CTA = 'Start free with $2.00 Autograding credit';
export const DEMO_CTA = 'Book a demo';
export const DEMO_HREF = '/contact';
/** The account that carries the $2.00 credit today is the Autograding account (autograding.inphox.net). */
export const offerHref = via => agStartUrl(via, 'en');

/** The public author of the guides (founder to confirm the byline: see the PR). */
export const AUTHOR = { name: 'Christopher Luk', jobTitle: 'Founder & CEO, inphox', url: '/about', sameAs: FOUNDER_LINKEDIN };

/** Real screens from the inphox app (the same ones the user guide shows), with what each one shows. */
export const SCREENS = {
  stock: { src: '/assets/ui/stock-list.webp', alt: 'inphox app, Home: stock count, money this week and the in-stock list with grade, storage, lock flags and price per device' },
  quote: { src: '/assets/ui/quote-checks.webp', alt: 'inphox app, a quote: three iPhones with grade, SIM lock, blacklist, MDM and Find My results, price, cost and estimated profit' },
  add: { src: '/assets/ui/add-inventory.webp', alt: 'inphox app, Add inventory: scanned phones with lock and blacklist results and suggested buy prices' },
  history: { src: '/assets/ui/device-menu.webp', alt: 'inphox app, a device menu: Select, Device history, Edit device and Adjust cost' },
  buyer: { src: '/assets/ui/buyer-offer.webp', alt: 'inphox app, the buyer page: devices with their checks and an offer price, then Submit offer' },
  delivery: { src: '/assets/ui/delivery-check.webp', alt: 'inphox app, delivery check: the buyer scans each device that arrived and confirms the delivery' },
  analytics: { src: '/assets/ui/analytics.webp', alt: 'inphox app, Inventory Analytics: revenue, profit, units sold and cost for the month' },
  payment: { src: '/assets/ui/take-payment.webp', alt: 'inphox app, Take Payment: find the customer, the amount and how they paid' }
};
