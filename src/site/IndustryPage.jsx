// /industries/<slug>: the operator's problems in their words, the fix for each (with a real app screen), the
// workflow, more detail, the features that matter, an FAQ and the call to action.
import { Phone, Crumbs, Faq, CtaBand, useReveal, crumbName } from './ui.jsx';
import { OFFER, OFFER_CTA, DEMO_CTA, DEMO_HREF, offerHref } from './facts.js';
import { industryBySlug, INDUSTRY_PAGES } from './industries.js';
import { PRODUCTS } from './products.js';

export default function IndustryPage({ page }) {
  const slug = page.replace('industries/', '');
  const ind = industryBySlug(slug);
  const ref = useReveal();
  const others = INDUSTRY_PAGES.filter(i => i.slug !== slug);
  return (
    <article className="nx" ref={ref}>
      <header className="nx-page-hero">
        <div className="nx-wrap">
          <Crumbs page={page} />
          <div className="nx-hero-grid">
            <div className="nx-answer">
              <span className="nx-k">{'inphox Device Operations for ' + ind.nav.toLowerCase()}</span>
              <h1 className="nx-h1">{ind.h1}</h1>
              <div style={{ marginTop: '1.25rem' }}>{ind.answer.map(a => <p key={a}>{a}</p>)}</div>
              <div className="nx-btns">
                <a className="ix-btn is-primary" href={offerHref(slug + '-hero')}>{OFFER_CTA}</a>
                <a className="ix-btn" href={DEMO_HREF}>{DEMO_CTA}</a>
              </div>
              <p className="nx-note">{OFFER}</p>
            </div>
            <div className="nx-hero-art" style={{ minHeight: 0 }}>
              <Phone screen={ind.screen} priority label="A screen from the inphox app" />
            </div>
          </div>
        </div>
      </header>

      <section className="nx-wrap nx-sec" aria-labelledby="pains-h">
        <div className="nx-sub">
          <span className="nx-k">The problems</span>
          <h2 id="pains-h" className="nx-h2">What goes wrong, and how inphox fixes it</h2>
        </div>
        <ul className="nx-probs">
          {ind.pains.map((p, i) => (
            <li key={p.h} className={'nx-prob nx-d' + (i % 3)} data-rv="">
              <span className="nx-prob-k">The problem</span>
              <p className="nx-prob-q">{p.q}</p>
              <div className="nx-prob-a"><b>{p.h}</b><p>{p.a}</p></div>
              <a className="nx-link" href={p.link}>Learn more →</a>
            </li>
          ))}
        </ul>
      </section>

      <section className="nx-wrap nx-sec" aria-labelledby="wf-h">
        <h2 id="wf-h" className="nx-h2">{'The workflow for ' + ind.nav.toLowerCase()}</h2>
        <ol className="nx-flow">{ind.workflow.map(w => <li key={w.t} data-rv=""><b>{w.t}</b><span>{w.d}</span></li>)}</ol>
      </section>

      <section className="nx-wrap nx-sec" aria-label="In more detail">
        <div className="nx-blocks">
          {ind.detail.map(d => (
            <div key={d.h} className="nx-block" data-rv="">
              <h2 className="nx-h3">{d.h}</h2>
              <p className="nx-p">{d.p}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="nx-wrap nx-sec" aria-labelledby="feat-h">
        <h2 id="feat-h" className="nx-h3">The parts of inphox you will use</h2>
        <ul className="nx-chips">
          {ind.features.map(f => <li key={f}><a href={'/' + f}>{f === 'autograding' ? 'inphox Autograding' : PRODUCTS[f].name}</a></li>)}
          <li><a href={ind.ag}>Autograding for this industry</a></li>
        </ul>
      </section>

      <Faq items={ind.faq} id={slug + '-faq'} />

      <section className="nx-wrap nx-sec" aria-labelledby="other-h">
        <h2 id="other-h" className="nx-h3">Other industries</h2>
        <ul className="nx-chips">{others.map(o => <li key={o.slug}><a href={'/industries/' + o.slug}>{crumbName('industries/' + o.slug)}</a></li>)}</ul>
      </section>
      <CtaBand via={slug + '-close'} />
    </article>
  );
}
