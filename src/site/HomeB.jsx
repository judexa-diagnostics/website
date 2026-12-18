// Home, direction B ("pick your business"): a centred statement, then the visitor picks their industry and sees
// its problems first; the product is told as the life of one device record. Preview only (/preview/home-b).
import { useState } from 'react';
import { Phone, GradeCard, Faq, CtaBand, useReveal } from './ui.jsx';
import { OFFER, OFFER_CTA, DEMO_CTA, DEMO_HREF, offerHref } from './facts.js';
import { HOME_FAQ } from './home.js';
import { INDUSTRY_PAGES } from './industries.js';
import { PRODUCTS } from './products.js';
import { PriceTeaser } from './PriceTeaser.jsx';

const RECORD = [
  ['08:14', 'Received', 'IMEI scanned at intake; model, storage and colour filled in.'],
  ['08:15', 'Checked', 'Carrier unlocked · Blacklist clean · Find My off · MDM off.'],
  ['08:31', 'Read on the station', 'Battery Good · Parts original · Face ID works · functional tests pass.'],
  ['08:34', 'Erased', 'Cryptographic erase (purge) per NIST SP 800-88 Rev. 2, verified and logged; certificate issued.'],
  ['08:40', 'Graded', 'Six photos; score 84, grade B, worst side the back.'],
  ['09:30', 'Shelved', 'Location and shelf recorded with the scan.'],
  ['Next day', 'Sold', 'Offer accepted by link, paid, label printed, buyer scanned it on arrival.']
];

export default function HomeB({ v }) {
  const ref = useReveal();
  const [tab, setTab] = useState(0);
  const ind = INDUSTRY_PAGES[tab];
  return (
    <div className="nx" ref={ref}>
      <div className="nx-preview">Preview: homepage direction B. Not indexed.</div>
      <section className="nb-hero" aria-labelledby="b-h">
        <div className="nx-wrap">
          <span className="nx-k">inphox Device Operations</span>
          <h1 id="b-h" className="nx-h1" style={{ maxWidth: '58rem', margin: '0 auto' }}>The all-in-one device operations platform for used-electronics businesses.</h1>
          <p className="nx-lead">Intake, diagnostics, cosmetic autograding, inventory, repair and resale, on one record per device.</p>
          <div className="nx-btns">
            <a className="ix-btn is-primary" href={offerHref('homeb-hero')}>{OFFER_CTA}</a>
            <a className="ix-btn" href={DEMO_HREF}>{DEMO_CTA}</a>
          </div>
          <p className="nx-note">{OFFER}</p>
          <div className="nb-tabs" role="tablist" aria-label="Your business">
            {INDUSTRY_PAGES.map((i, k) => <button key={i.slug} type="button" role="tab" aria-selected={k === tab} onClick={() => setTab(k)}>{i.nav}</button>)}
          </div>
          <div className="nb-panel" role="tabpanel">
            <div>
              <h2 className="nx-h3">{ind.h1}</h2>
              <ul>{ind.pains.slice(0, 3).map(p => <li key={p.h}><b>{p.h}</b><span>{p.q}</span></li>)}</ul>
              <p style={{ marginTop: '1rem' }}><a className="nx-link" href={'/industries/' + ind.slug}>{'See the full workflow →'}</a></p>
            </div>
            <Phone screen={ind.screen} priority />
          </div>
        </div>
      </section>

      <section className="nx-wrap nx-sec" aria-labelledby="b-life">
        <div className="nx-sub" style={{ textAlign: 'center', marginLeft: 'auto', marginRight: 'auto' }}>
          <span className="nx-k">The life of one device</span>
          <h2 id="b-life" className="nx-h2">Everything that happens to a phone, on one record.</h2>
          <p className="nx-p">An illustrative record. Each line is written by the step that did the work, not typed in afterwards.</p>
        </div>
        <ol className="nb-record">
          {RECORD.map(([t, h, d]) => <li key={h} data-rv=""><time>{t}</time><h3 className="nx-h3">{h}</h3><p className="nx-p">{d}</p></li>)}
        </ol>
        <div style={{ maxWidth: '18rem', margin: '1rem auto 0' }}><GradeCard /></div>
      </section>

      <section className="nx-wrap nx-sec" aria-labelledby="b-prod">
        <h2 id="b-prod" className="nx-h2">The parts of inphox Device Operations</h2>
        <ul className="lx-cards">
          <li data-rv=""><a className="lx-card" href="/autograding"><small>Grade</small><b>inphox Autograding</b><span>Photo-based cosmetic grading to your own standard, in the app or by API.</span></a></li>
          {Object.values(PRODUCTS).map(p => <li key={p.page} data-rv=""><a className="lx-card" href={p.path}><small>{p.nav}</small><b>{p.name}</b><span>{p.description}</span></a></li>)}
        </ul>
      </section>
      <PriceTeaser v={v} via="homeb-plans" />
      <Faq items={HOME_FAQ} id="homeb-faq" />
      <CtaBand via="homeb-close" />
    </div>
  );
}
