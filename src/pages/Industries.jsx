// /industries: the hub of the industry cluster. Links to one page per industry (/industries/<slug>) and to the
// Autograding-by-industry pages (/autograding/<slug>). The 3D stage that was here is gone (2026-12-18 redesign).
import { Crumbs, CtaBand, useReveal } from '../site/ui.jsx';
import { INDUSTRY_PAGES } from '../site/industries.js';
import { INDUSTRY_META } from '../autograding/industryMeta.js';
import '../site/site.css';

export default function Industries() {
  const ref = useReveal();
  return (
    <div className="nx" ref={ref}>
      <header className="nx-page-hero">
        <div className="nx-wrap">
          <Crumbs page="industries" />
          <div className="nx-answer" style={{ paddingTop: '1.5rem' }}>
            <span className="nx-k">Industries</span>
            <h1 className="nx-h1">Built for every business that buys, fixes or resells devices.</h1>
            <p className="nx-lead">inphox Device Operations runs a single repair counter, a trade-in store, an online shop, a wholesale floor, a refurbishing line or an ITAD program on the same device record. Pick your business to see its problems and the workflow that fixes them.</p>
          </div>
        </div>
      </header>
      <section className="nx-wrap nx-sec" aria-labelledby="ind-list">
        <h2 id="ind-list" className="nx-h2">Choose your industry</h2>
        <ul className="nx-inds">
          {INDUSTRY_PAGES.map((i, k) => (
            <li key={i.slug} data-rv="" className={'nx-d' + (k % 3)}>
              <a className="nx-ind" href={'/industries/' + i.slug}><b>{i.nav}</b><span>{i.blurb}</span><i>See how it works →</i></a>
            </li>
          ))}
        </ul>
      </section>
      <section className="nx-wrap nx-sec" aria-labelledby="ag-list">
        <h2 id="ag-list" className="nx-h2">inphox Autograding by industry</h2>
        <p className="nx-p nx-sub">Photo-based cosmetic grading on its own, for teams that only need the grade.</p>
        <ul className="nx-chips">{INDUSTRY_META.map(m => <li key={m.slug}><a href={m.path}>{m.en.nav}</a></li>)}</ul>
      </section>
      <CtaBand via="industries-close" />
    </div>
  );
}
