// Pricing in one row: Always Free, Basics, Growth and Max from src/pricing.js (Diagnostics pricing unchanged), Autograding's
// sign-up credit, and Enterprise. The full table stays on /pricing.
import { findPlan, money, count, TAX_NOTE } from '../pricing.js';
import { OFFER_CTA, offerHref } from './facts.js';

export function PriceTeaser({ v, via }) {
  const free = findPlan('free'), basics = findPlan('basics'), growth = findPlan('growth'), max = findPlan('max');
  return (
    <section className="nx-wrap nx-sec" aria-labelledby={via + '-h'}>
      <div className="nx-sub">
        <span className="nx-k">Pricing</span>
        <h2 id={via + '-h'} className="nx-h2">Start free. Pay for more when you use more.</h2>
        <p className="nx-p">Every price is published. Move up a plan when you need more checks, staff or locations.</p>
      </div>
      <div className="nx-prices">
        <div className="nx-price" data-rv="">
          <span className="nx-k">{free.name}</span>
          <b>{money(free.price) + ' / month'}</b>
          <ul>
            <li>{`${count(free.checksIncluded)} device checks a month`}</li>
            <li>Scanning, stock list, receipts and CSV export</li>
            <li>Card invoicing and a Marketplace listing</li>
          </ul>
          <button type="button" className="ix-btn" onClick={v.goTrial}>{v.startLabel}</button>
        </div>
        <div className="nx-price nx-d1" data-rv="">
          <span className="nx-k">{basics.name}</span>
          <b>{money(basics.price) + ' / month'}</b>
          <ul>
            <li>{`${count(basics.checksIncluded)} device checks a month`}</li>
            <li>{`${basics.locations} location and ${basics.staff} staff`}</li>
            <li>Customer records, shipping and device lock checks</li>
          </ul>
          <a className="ix-btn" href="/pricing">Compare all plans</a>
        </div>
        <div className="nx-price is-hi nx-d1" data-rv="">
          <span className="nx-k">{growth.name}</span>
          <b>{money(growth.price) + ' / month'}</b>
          <ul>
            <li>{`${count(growth.checksIncluded)} device checks a month`}</li>
            <li>{`Up to ${growth.locations} locations and ${growth.staff} staff`}</li>
            <li>Station app, secure erasure and label printing</li>
          </ul>
          <a className="ix-btn" href="/pricing">Compare all plans</a>
        </div>
        <div className="nx-price nx-d2" data-rv="">
          <span className="nx-k">{max.name}</span>
          <b>{money(max.price) + ' / month'}</b>
          <ul>
            <li>{`${count(max.checksIncluded)} device checks a month`}</li>
            <li>No location or staff limit</li>
            <li>Custom roles, and outside repairers with the Repairs add-on</li>
          </ul>
          <a className="ix-btn" href="/pricing">Compare all plans</a>
        </div>
        <div className="nx-price nx-d2" data-rv="">
          <span className="nx-k">inphox Autograding</span>
          <b>Billed separately</b>
          <ul>
            <li>New Autograding accounts get a one-time $2.00 credit</li>
            <li>Then prepaid, at most 10¢ a graded device on the starting tier</li>
            <li>A device that fails to grade is never charged</li>
          </ul>
          <a className="ix-btn" href={offerHref(via)}>{OFFER_CTA}</a>
        </div>
        <div className="nx-price nx-d3" data-rv="">
          <span className="nx-k">Enterprise</span>
          <b>Contract</b>
          <ul>
            <li>Checks and price set in your contract</li>
            <li>No location or staff limit</li>
            <li>Custom roles, API access, warehouse tools</li>
          </ul>
          <a className="ix-btn" href="/enterprise">Talk to sales</a>
        </div>
      </div>
      <p className="nx-p nx-tax">{TAX_NOTE}</p>
    </section>
  );
}
