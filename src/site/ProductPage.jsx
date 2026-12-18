// /diagnostics, /inventory, /repair, /resale, /enterprise: the answer first, a real app screen, what it does in
// operator-level detail, the flow, the FAQ and links to the rest of the cluster (products, industries, guides, tools).
import { Phone, Crumbs, Faq, CtaBand, useReveal } from './ui.jsx';
import { OFFER_CTA, FREE_CTA, freeHref, DEMO_CTA, DEMO_HREF, offerHref } from './facts.js';
import { PRODUCTS } from './products.js';
import { routeFor } from '../routes.js';
import { crumbName } from './ui.jsx';

export default function ProductPage({ page }) {
  const p = PRODUCTS[page];
  const ref = useReveal();
  return (
    <article className="nx" ref={ref}>
      <header className="nx-page-hero">
        <div className="nx-wrap">
          <Crumbs page={page} />
          <div className="nx-hero-grid">
            <div className="nx-answer">
              <span className="nx-k">{p.kicker}</span>
              <h1 className="nx-h1">{p.h1}</h1>
              <div style={{ marginTop: '1.25rem' }}>{p.answer.map(a => <p key={a}>{a}</p>)}</div>
              <div className="nx-btns">
                {page === 'enterprise'
                  ? <><a className="ix-btn is-primary" href={DEMO_HREF}>{DEMO_CTA}</a><a className="ix-btn" href="/pricing">See plans</a></>
                  : <>{page === 'autograding' ? <a className="ix-btn is-primary" href={offerHref(page + '-hero')}>{OFFER_CTA}</a> : <a className="ix-btn is-primary" href={freeHref()}>{FREE_CTA}</a>}<a className="ix-btn" href={DEMO_HREF}>{DEMO_CTA}</a></>}
              </div>
            </div>
            <div className="nx-hero-art" style={{ minHeight: 0 }}>
              <Phone screen={p.screen} priority label="A screen from the inphox app" />
            </div>
          </div>
        </div>
      </header>

      <section className="nx-wrap nx-sec" aria-label={'What ' + p.name + ' does'}>
        <div className="nx-blocks">
          {p.sections.map((s, i) => (
            <div key={s.h} className={'nx-block nx-d' + (i % 2)} data-rv="">
              <h2 className="nx-h3">{s.h}</h2>
              <p className="nx-p">{s.p}</p>
              {s.list ? <ul>{s.list.map(x => <li key={x}>{x}</li>)}</ul> : null}
            </div>
          ))}
        </div>
      </section>

      <section className="nx-wrap nx-sec" aria-labelledby="flow-h">
        <h2 id="flow-h" className="nx-h2">The flow, step by step</h2>
        <ol className="nx-flow">{p.steps.map(s => <li key={s} data-rv=""><b>{s}</b></li>)}</ol>
      </section>

      <Faq items={p.faq} id={page + '-faq'} />

      <section className="nx-wrap nx-sec" aria-labelledby="rel-h">
        <h2 id="rel-h" className="nx-h3">Related</h2>
        <ul className="nx-chips">
          {p.related.map(r => <li key={r}><a href={routeFor(r).path}>{crumbName(r)}</a></li>)}
          <li><a href="/pricing">Pricing</a></li>
        </ul>
      </section>
      <CtaBand via={page + '-close'} />
    </article>
  );
}
