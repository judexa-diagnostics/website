// Home, direction A ("the floor"): what inphox does in the first screen, the shop problems it fixes, how a device
// moves through it (a sticky phone showing the real app beside the steps), the industries, plans and FAQ.
// Real HTML text throughout; real app screens, no 3D. This is the live home page (src/Layout.jsx).
import { Phone, GradeCard, Chip, Faq, CtaBand, useReveal, useActiveIndex } from './ui.jsx';
import { OFFER, OFFER_CTA, DEMO_CTA, DEMO_HREF, offerHref } from './facts.js';
import { HOME_PROBLEMS, HOME_STEPS, HOME_FAQ, HOME_FOR } from './home.js';
import { INDUSTRY_PAGES } from './industries.js';
import { PriceTeaser } from './PriceTeaser.jsx';
import { VERIFIED_QUOTES } from '../home.js';

export default function HomeA({ v, preview = false }) {
  const ref = useReveal();
  const [howRef, active] = useActiveIndex(HOME_STEPS.length);
  return (
    <div className="nx" ref={ref}>
      <div className="nx-progress" aria-hidden="true" />
      {preview ? <div className="nx-preview">Preview: homepage direction A (live on /). Not indexed.</div> : null}
      <section className="nx-hero" aria-labelledby="hero-h">
        <div className="nx-wrap nx-hero-grid">
          <div>
            <span className="nx-k">inphox Device Operations</span>
            <h1 id="hero-h" className="nx-h1">The all-in-one device operations platform for used-electronics businesses.</h1>
            <p className="nx-lead">From intake and diagnostics through cosmetic autograding, inventory, repair and resale. Every phone, tablet, laptop or watch gets one record that follows it from the counter to the buyer.</p>
            <ul className="nx-for" aria-label="Built for">
              {HOME_FOR.map(f => <li key={f}>{f}</li>)}
            </ul>
            <div className="nx-btns">
              <a className="ix-btn is-primary" href={offerHref('home-hero')}>{OFFER_CTA}</a>
              <a className="ix-btn" href={DEMO_HREF}>{DEMO_CTA}</a>
            </div>
            <p className="nx-note">{OFFER}</p>
          </div>
          <div className="nx-hero-art">
            <Chip tone="ok" style={{ left: '2%', top: '12%' }}>Blacklist: Clean</Chip>
            <Chip tone="bad" style={{ right: '4%', top: '6%', animationDelay: '-2s' }}>Find My: On</Chip>
            <Chip tone="info" style={{ left: '-2%', top: '52%', animationDelay: '-4s' }}>MDM: Off</Chip>
            <Phone screen="stock" priority label="The inphox app: stock with grade, locks and price per device" />
            <GradeCard />
          </div>
        </div>
      </section>

      <section className="nx-wrap nx-sec" aria-labelledby="probs-h">
        <div className="nx-sub">
          <span className="nx-k">Problems we solve</span>
          <h2 id="probs-h" className="nx-h2">Where used-device businesses lose money, and what fixes it.</h2>
          <p className="nx-p">Buying a locked phone, grading the same phone two ways, losing a device on the shelf, arguing with a buyer about what arrived. Each one has a fix in inphox, and each fix writes to the same device record.</p>
        </div>
        <ul className="nx-probs">
          {HOME_PROBLEMS.map((p, i) => (
            <li key={p.q} className={'nx-prob nx-d' + (i % 3)} data-rv="">
              <p className="nx-prob-q">{p.q}</p>
              <div className="nx-prob-a"><b>{p.fixName}</b><p>{p.a}</p></div>
              <a className="nx-link" href={p.href}>{p.cta}</a>
            </li>
          ))}
        </ul>
      </section>

      <section className="nx-dark nx-sec" aria-labelledby="how-h" style={{ marginTop: 'clamp(3.5rem,8vw,6.5rem)' }}>
        <div className="nx-wrap">
          <div className="nx-sub">
            <span className="nx-k">How it works</span>
            <h2 id="how-h" className="nx-h2">One device, five stops, one record.</h2>
            <p className="nx-p">Intake, diagnose, autograde, repair or list, resell. Scroll through the steps; the screens are the inphox app.</p>
          </div>
          <div className="nx-how" ref={howRef}>
            <div className="nx-how-stage" aria-hidden="true">
              <div className="nx-stack">
                {HOME_STEPS.map((s, i) => s.screen === 'grade'
                  ? <div key={s.t} className={i === active ? 'is-on' : ''}><GradeCard /></div>
                  : <div key={s.t} className={i === active ? 'is-on' : ''}><Phone screen={s.screen} /></div>)}
              </div>
            </div>
            <ol className="nx-steps">
              {HOME_STEPS.map((s, i) => (
                <li key={s.t} className={'nx-step' + (i === active ? ' is-on' : '')} data-step={i}>
                  <span className="nx-step-n">{'0' + (i + 1)}</span>
                  <div>
                    <h3 className="nx-h3">{s.t}</h3>
                    <p className="nx-p">{s.d}</p>
                    <ul>{s.list.map(x => <li key={x}>{x}</li>)}</ul>
                    <div className="nx-step-img">{s.screen === 'grade' ? <GradeCard /> : <Phone screen={s.screen} />}</div>
                    <p style={{ margin: '1rem 0 0' }}><a className="nx-link is-light" href={s.href}>{s.cta}</a></p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="nx-wrap nx-sec" aria-labelledby="ind-h">
        <div className="nx-sub">
          <span className="nx-k">Industries</span>
          <h2 id="ind-h" className="nx-h2">Built for every business that buys, fixes or resells devices.</h2>
          <p className="nx-p">The counter, the bench, the warehouse and the online store have different problems. Pick yours to see them in your own words, with the workflow that fixes them.</p>
        </div>
        <ul className="nx-inds">
          {INDUSTRY_PAGES.map((i, k) => (
            <li key={i.slug} data-rv="" className={'nx-d' + (k % 3)}>
              <a className="nx-ind" href={'/industries/' + i.slug}>
                <b>{i.nav}</b>
                <span>{i.blurb}</span>
                <i>See how it works →</i>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {VERIFIED_QUOTES.length ? (
        <section className="nx-wrap nx-sec" aria-labelledby="quotes-h">
          <h2 id="quotes-h" className="nx-h2">Heard at the counter</h2>
          {VERIFIED_QUOTES.map(t => <figure key={t.q}><blockquote>“{t.q}”</blockquote><figcaption>{t.n}, {t.r}</figcaption></figure>)}
        </section>
      ) : null}

      <PriceTeaser v={v} via="home-plans" />
      <Faq items={HOME_FAQ} id="home-faq" />
      <CtaBand via="home-close" title="Put your next device through inphox." />
    </div>
  );
}
