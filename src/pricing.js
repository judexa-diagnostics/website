// Plans, prices and pricing copy. Every number on the site about plans comes from
// the `pricing` object below, so a price change is one edit here. Names, monthly
// prices, included checks, staff and location limits and the feature ladder are the
// ones billing and entitlements sell (migrations 095 / 050; requirements S2-021..S2-023). Plain data and pure functions: no React and no DOM, so
// `npm test` imports this file directly.
//
// The website takes no payment and has no sign-up form of its own. Every plan button
// goes to the inphox hub's sign-up with the plan's code (`signupUrl`); the hub checks
// the code, takes the card and shows "You picked <Plan>".

import { AG_FAQ, AG_PAY, AG_SEPARATE, AG_US_ONLY, AG_PRICE_PAGE } from './autograding/faq.js';

/** Every device check past a plan's included amount costs this, on every plan. */
export const OVERAGE_PER_CHECK = 0.5;
/** The pricing page's note on Autograding: it is not on these plans. */
export const AG_NOTE = { h: 'Looking for Autograding prices?', p: `${AG_SEPARATE.en} ${AG_PAY.en} ${AG_US_ONLY.en}`, href: AG_PRICE_PAGE, cta: 'See Autograding prices', about: 'About Autograding' };

/** The inphox hub, where sign-up lives. VITE_HUB_URL (config.js) overrides it for previews. */
export const DEFAULT_HUB_URL = 'https://home.inphox.net';

/** The page a plan button opens when the hub does not answer. */
export const BUSY_HREF = '/signup-busy';

/**
 * The one label for every button that starts the sign-up (the Free plan at the hub). Header, menu,
 * hero, closing block, walkthrough, station, industries and the Free plan card all print this.
 */
export const START_FREE = 'Start free';

/** Where "Talk to sales" goes. */
export const SALES_HREF = '/contact';

/** The hub's sign-up address for a plan code. Only the codes this file sells are ever built. */
export function signupUrl(code, hub = DEFAULT_HUB_URL) {
  const plan = pricing.plans.find(p => p.code === code && p.hubCode);
  const base = String(hub || DEFAULT_HUB_URL).replace(/\/+$/, '');
  return plan ? `${base}/signup?plan=${encodeURIComponent(plan.code)}` : null;
}

/**
 * Feature ladder: each plan has everything of the plan before it. `adds` is what a plan
 * adds over the previous one, in the words a shop owner uses. `flags` are the plan
 * flags each line stands for: the template's central_sync --website checks them against
 * the plan truth, so a feature can not be shown on the wrong plan.
 * `soon: true` marks a feature the plan will include that is not in the product yet (2026-12-22: the six below are
 * sold on the plan but not released). A card prints it with COMING_SOON after its name and the compare table says
 * "Coming soon" instead of "Included". Take the mark off in the change that releases the feature.
 */
export const COMING_SOON = 'coming soon';
/** A feature line as a plan card prints it. */
export const addLabel = a => (a.soon ? `${a.label} (${COMING_SOON})` : a.label);
/** The features marked `soon`, by name: prose that mentions one says it is coming (tests/pricing.test.js). */
export const soonLabels = () => Object.values(ADDS).flat().filter(a => a.soon).map(a => a.label);
const ADDS = {
  free: [
    { label: 'Device scanning and lookups', flags: ['scanner', 'basic_lookup'] },
    { label: 'Stock list, receipts and CSV export', flags: ['stock_list', 'receipts', 'csv_export', 'export'] },
    { label: 'Card invoicing and crypto payments', flags: ['payments'] },
    // Chris 2026-11-03: every shop lists on the Marketplace (a shop needs a verified card anyway), not Max only.
    { label: 'Listing on the Marketplace', flags: ['listing'] }
  ],
  basics: [
    { label: 'Employees', flags: ['employees'] },
    { label: 'Customer records', flags: ['customers'] },
    { label: 'Shipping integration', flags: ['shipping'] },
    { label: 'Price-list import', flags: ['pricelist_import'] },
    { label: 'Editable locations and shelves', flags: ['locations_edit'] },
    { label: 'Event log', flags: ['event_log'] },
    { label: 'Device lock checks', flags: ['lock_checks'] }
  ],
  growth: [
    { label: 'inphox AI (Experimental)', flags: ['ai'] },
    { label: 'CRM: leads and pipeline', flags: ['crm'] },
    { label: 'Driver’s licence scan', flags: ['id_scan'] },
    { label: 'CAPSS compliance file', flags: ['capss'], soon: true },
    { label: 'Deep and OEM checks', flags: ['deep_checks'] },
    { label: 'Phone Intake', flags: ['intake'] },
    { label: 'Double Puff station app', flags: ['double_puff'] },
    { label: 'Secure erasure', flags: ['secure_erasure'] },
    { label: 'Automated diagnostics', flags: ['automated_diagnostics'] },
    { label: 'Accounting and export', flags: ['accounting', 'accounting_export'] },
    { label: 'Label printing', flags: ['label_printing'] }
  ],
  max: [
    { label: 'Outside repairers (with the Repairs add-on)', flags: ['repairs_pro'] },
    { label: 'Reverse logistics', flags: ['reverse_logistics'], soon: true },
    { label: 'Workflow automations', flags: ['workflow_automations'], soon: true },
    { label: 'Custom roles', flags: ['rbac'] },
    { label: 'API access', flags: ['api_access'], soon: true },
    { label: 'Warehouse management', flags: ['warehouse'], soon: true },
    { label: 'Compliance automation', flags: ['capss_automation'], soon: true }
  ]
};

/**
 * Flags a plan includes that the site does not advertise (tools/central_sync.py --website reads this): each needs a
 * reason. Chris 2026-12-18: the assistant is advertised again, as Beta (it ships off; the owner turns it on), under its
 * name "inphox AI" (Chris 2026-12-18 ~08:00Z "rename it all the inphox AI").
 */
export const WEBSITE_UNLISTED = {};

/** How many device checks the Always Free plan includes each month; every sentence that says so is built from this. */
export const FREE_CHECKS = 25;

/**
 * The card promise (redesign brief 2026-11-09 §5), word for word wherever a plan is picked: the Free card line, the
 * Create account page and the FAQ. A card is needed to open Free; it is only charged past the 25 included checks.
 */
export const CARD_PROMISE = `A credit or debit card is required. We will NEVER charge your card on the Free plan unless you exceed your ${FREE_CHECKS} included monthly checks.`;

/** Enterprise's price line: a contract, not a list price (redesign brief 2026-11-09 §5). */
export const CONTRACT_PRICE = 'Custom contract';
/** Shown with every price (tax handling 2026-12-03): taxes are calculated at checkout from the billing address and added on top. */
export const TAX_NOTE = 'Prices exclude applicable taxes.';

export const pricing = {
  plans: [
    {
      code: 'free', name: 'Always Free', hubCode: true, who: 'Try inphox on real devices',
      price: 0, checksIncluded: FREE_CHECKS, locations: 1, staff: 0,
      cardNote: CARD_PROMISE + ' A $20 hold is placed and released. Prepaid cards are not accepted.',
      adds: ADDS.free
    },
    {
      code: 'basics', name: 'Basics', hubCode: true, who: 'One shop with a small team',
      price: 30, checksIncluded: 125, locations: 1, staff: 3,
      adds: ADDS.basics, repairsAddon: 200
    },
    {
      code: 'growth', name: 'Growth', hubCode: true, who: 'A busy shop or a few locations', highlight: true,
      price: 150, checksIncluded: 1000, locations: 5, staff: 30,
      adds: ADDS.growth, repairsAddon: 200
    },
    {
      code: 'max', name: 'Max', hubCode: true, who: 'Many locations, your own workflows',
      price: 500, checksIncluded: 5000, locations: null, staff: null,
      customOverage: true,
      // Chris 2026-11-06: Repairs is not included in any plan, Max too; one $200/month add-on on Basics, Growth and Max
      adds: ADDS.max, repairsAddon: 200
    },
    {
      // Not self-serve: a contract. Its button goes to the sales contact, not to the hub.
      code: 'enterprise', name: 'Enterprise', hubCode: false, who: 'Multi-site operators and wholesalers',
      price: null, checksIncluded: null, locations: null, staff: null,
      customOverage: true, talkToSales: true,
      adds: [{ label: 'Checks and price set in your contract', flags: [] }]
    }
  ],
  // Chris 10-26: the site names no overage rate, only this line (the rate stays in OVERAGE_PER_CHECK for central_sync).
  usageLine: 'Prepaid and overage plans available.',
  // Prepaid check packs: the price table stays out until Chris sets Free and per-plan prices.
  // Set `show: true` and add `rows` to switch it on; the page needs no redesign.
  packs: { show: false, line: '', rows: [] },
  busy: { title: 'Sign-up is busy, try again in a minute.', retry: 'Back to plans' },
  faq: [
    {
      q: 'What happens when I go over my included checks?',
      a: 'Checks keep working, up to the spending limit you set; at the limit, new checks pause until you raise it. Prepaid and overage plans are available.'
    },
    {
      q: 'What counts as a device check?',
      a: 'One lookup of a device’s IMEI, blacklist, carrier and manufacturer data. Each lookup counts once, and a check that fails before the lookup runs is not counted.'
    },
    {
      q: 'Is Always Free really free?',
      a: `Yes. You get ${FREE_CHECKS} device checks a month. ` + CARD_PROMISE + ' We place a $20 hold that is released straight away. Prepaid cards are not accepted, and one card opens one Always Free account.'
    },
    {
      q: 'Where do I pay?',
      a: 'Not on this website. Pick a plan and you continue to inphox sign-up, where you add your card.'
    },
    { q: 'Do I need one of these plans to use Autograding?', a: AG_FAQ.en[0].a.replace(/^No\. /, 'No. These are inphox Device Operations plans. ') },
    { q: AG_FAQ.en[1].q, a: AG_FAQ.en[1].a },
    { q: AG_FAQ.en[4].q, a: AG_FAQ.en[4].a }
  ]
};

export const findPlan = code => pricing.plans.find(p => p.code === code) || null;
const planIndex = code => pricing.plans.findIndex(p => p.code === code);

export const money = (n, digits = 0) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const count = n => n.toLocaleString('en-US');

/** The one usage sentence shown next to every price: no rate on the site. */
export function overageLine() {
  return pricing.usageLine;
}

/** Everything one plan card prints. `adds` lists only what this plan adds over the one before. */
export function planCard(plan) {
  const i = planIndex(plan.code);
  const prev = i > 0 ? pricing.plans[i - 1] : null;
  const items = [];
  if (prev && !plan.talkToSales) items.push({ x: `Everything in ${prev.name}, plus`, strong: true });
  if (plan.talkToSales) items.push({ x: 'Everything in Max, plus', strong: true });
  for (const a of plan.adds) items.push({ x: addLabel(a) });
  const card = {
    code: plan.code, name: plan.name, who: plan.who,
    tag: plan.highlight ? 'Most shops start here' : '',
    priceStr: plan.price == null ? CONTRACT_PRICE : money(plan.price),
    per: plan.price == null ? '' : '/ month',
    checks: plan.checksIncluded == null ? 'Checks included are set in your contract' : `${count(plan.checksIncluded)} device checks included a month`,
    overage: overageLine(plan),
    tax: TAX_NOTE,
    limits: plan.talkToSales ? ['Unlimited staff and locations'] : [
      plan.staff === 0 ? 'Owner only, no staff accounts' : `${plan.staff == null ? 'Unlimited' : 'Up to ' + count(plan.staff)} staff`,
      plan.locations == null ? 'Unlimited locations' : plan.locations === 1 ? '1 location' : `Up to ${count(plan.locations)} locations`
    ],
    cardNote: plan.cardNote || '',
    cta: plan.talkToSales ? 'Talk to sales' : plan.price === 0 ? START_FREE : `Start with ${plan.name}`,
    items
  };
  return card;
}

/**
 * The home page's trust line under the hero buttons, built from the Free plan so it cannot drift:
 * "Always Free plan: 25 device checks a month · prepaid and overage plans available · card required, never charged within 25 checks".
 * No rate here: the site names no overage rate (Chris 10-26, see usageLine).
 */
export function trustLine() {
  const free = findPlan('free');
  return [
    `${free.name} plan: ${count(free.checksIncluded)} device checks a month`,
    'prepaid and overage plans available',
    `card required, never charged within ${count(free.checksIncluded)} checks`
  ];
}

/**
 * The plans the home page shows as cards: the self-serve plans up to the highlighted one
 * (Free, Basics, Growth). The same objects and the same planCard() as the Plans page.
 */
export function teaserPlans() {
  const end = pricing.plans.findIndex(p => p.highlight);
  return pricing.plans.slice(0, end + 1);
}

/** Rows for the "Compare plans" table: [label, value per plan]. */
export function compareRows() {
  const P = pricing.plans;
  const rows = [
    ['Price a month', ...P.map(p => (p.price == null ? CONTRACT_PRICE : money(p.price)))],
    ['Device checks included a month', ...P.map(p => (p.checksIncluded == null ? 'By contract' : count(p.checksIncluded)))],
    ['Staff', ...P.map(p => (p.staff === 0 ? 'Owner only' : p.staff == null ? 'Unlimited' : count(p.staff)))],
    ['Locations', ...P.map(p => (p.locations == null ? 'Unlimited' : count(p.locations)))],
    ['Repairs', ...P.map(p => (p.repairsAddon ? `Add-on, ${money(p.repairsAddon)} a month` : p.talkToSales ? 'By contract' : '—'))]
  ];
  P.forEach((plan, i) => {
    if (plan.talkToSales) return;
    for (const a of plan.adds) {
      rows.push([a.label, ...P.map((p, j) => (j >= i ? (a.soon ? 'Coming soon' : 'Included') : '—'))]);
    }
  });
  return rows;
}

/** The text shown with JavaScript off: the plans, their prices and the overage sentence. */
export function plainPlans() {
  return pricing.plans.map(p => {
    const c = planCard(p);
    return { name: c.name, price: c.priceStr + (c.per ? ' ' + c.per : ''), checks: c.checks, overage: c.overage, tax: c.tax, note: c.cardNote };
  });
}
