import { Fragment, Suspense, lazy, useEffect, useRef, useState } from 'react';
import HeroConsole from '../redesign/HeroConsole.jsx';
import HeroPhone from '../redesign/HeroPhone.jsx';
import Station from '../redesign/Station.jsx';
import PlanCard from '../components/PlanCard.jsx';
import { FxScope } from '../redesign/fx/index.jsx';
import { proofFacts, HOW_STEPS, VERIFIED_QUOTES, CAPS_ON_PHONE } from '../home.js';
import { HOME_COPY } from '../homeCopy.js';
import Rich from '../components/Rich.jsx';
import Faq from '../components/Faq.jsx';
import { TEAM, personAlt } from '../config.js';
import '../home.css';
const Story = lazy(() => import('../redesign/Story.jsx'));

// The 3D walkthrough (three.js, ~2.4 MB of textures) is well below the fold: fetch and start it only when its place
// comes within half a screen below the viewport (still off screen, so the swap shifts nothing visible). Until then
// the stills stand in, exactly as the prerendered page shows them.
// Measured 2026-11-27 (Lighthouse, mobile): loading it with the page put home LCP at 14.6 s and blocking time at 7.9 s.
function WhenNear({ children, fallback }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near) return undefined;
    if (typeof IntersectionObserver !== 'function') { setNear(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '0px 0px 50% 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [near]);
  return <div ref={ref}>{near ? children : fallback}</div>;
}

// The stock-list mockup is a picture of the product made of real controls. Its demo phones are not the site's words, so
// search snippets skip it (data-nosnippet) and screen readers get one sentence instead (aria-hidden). What is hidden
// from them must not take keyboard focus either, so every control inside leaves the tab order; a mouse or a finger still
// plays the demo.
const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';
function Mockup({ label, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const untab = () => { for (const c of el.querySelectorAll(FOCUSABLE)) if (c.tabIndex !== -1) c.tabIndex = -1; };
    untab();
    const mo = new MutationObserver(untab);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return (
    <div className="hm-console">
      <p className="hm-sr">{label}</p>
      <div ref={ref} aria-hidden="true" data-nosnippet="">{children}</div>
    </div>
  );
}

// Home: hero with one call to action, proof, a short feature story, plan cards, then the close.
// Every colour, radius and font is a template token (tokens.css, home.css). The 3D walkthrough
// plays on its own; turned off (or with reduced motion) the stills show instead.
export default function Home({ v }) {
  const { caps, goTrial, startLabel, home, ledger, moreRef, walkRef, xf, xfRef } = v;
  const proof = proofFacts();
  const lang = v.langCode === 'ES' ? 'es' : 'en', copy = HOME_COPY[lang];
  return (
    <div className="hm">
      <section className="hm-hero" aria-label="inphox">
        <div className="hm-hero-copy">
          {/* The hero copy lives in the phone (swipe up from its home bar for the home screen and the Box it game). */}
          <HeroPhone goTrial={goTrial} startLabel={startLabel} />
          <p className="hm-trust">{home.trust.map((x, i) => <Fragment key={x}>{i ? <span aria-hidden="true"> · </span> : null}<span>{x}</span></Fragment>)}</p>
        </div>
        <Mockup label="Screenshot of the inphox inventory screen"><HeroConsole /></Mockup>
      </section>

      <section className="hm-wrap hm-what" aria-labelledby="hm-what" lang={lang} data-no-tr="">
        <h2 id="hm-what">{copy.what.h}</h2>
        <p>{copy.what.p}</p>
      </section>

      <section className="hm-wrap hm-proof" aria-label="inphox in numbers">
        {proof.map(f => (
          <div key={f.k} className="hm-fact">
            <b>{f.k}{f.tag ? <span className="hm-pill">{f.tag}</span> : null}</b>
            <span>{f.d}</span>
          </div>
        ))}
      </section>

      <section className="hm-wrap hm-sec hm-parts" lang={lang} data-no-tr="">
        {copy.parts.map(x => (
          <section key={x.id} className="hm-part" aria-labelledby={'hm-part-' + x.id}>
            <h2 id={'hm-part-' + x.id}>{x.h}</h2>
            {x.p.map(p => <p key={p}><Rich text={p} lang={lang} /></p>)}
          </section>
        ))}
      </section>

      <section id="how" className="hm-wrap hm-sec" aria-labelledby="hm-how">
        <div className="hm-sec-head">
          <span className="hm-kicker">How it works</span>
          <h2 id="hm-how">How a used phone moves from intake to the buyer.</h2>
        </div>
        <div className="hm-row">
          {home.walk
            ? <button type="button" className="ix-btn" onClick={home.closeWalk}>Turn the animation off</button>
            : <button type="button" className="ix-btn" onClick={home.openWalk}>Play the walkthrough</button>}
          <span className="hm-note">{home.walk ? 'Scroll through the seven steps in 3D.' : 'Seven steps in 3D, about two minutes.'}</span>
        </div>
      </section>
      {/* The walkthrough plays on its own; with the animation off (or reduced motion) the stills stand in. */}
      <div ref={walkRef}>
        {home.walk ? (
          <WhenNear fallback={<HowStills />}>
            <Suspense fallback={<HowStills />}>
              <Story goTrial={goTrial} />
            </Suspense>
          </WhenNear>
        ) : <section className="hm-wrap" aria-label="The walkthrough as stills"><HowStills /></section>}
      </div>

      <section className="hm-wrap hm-sec" aria-labelledby="hm-after">
        <div className="hm-sec-head hm-sec-head-row">
          <div>
            <span className="hm-kicker">After the sale</span>
            <h2 id="hm-after">Returns, listings and customer records.</h2>
            <p>For your customers and your vendors.</p>
          </div>
          <a className="hm-link" href="/features">See every feature →</a>
        </div>
        <ul className="hm-caps">
          {caps.map((c, j) => (
            <li key={c.t} className={'hm-card hm-cap' + (j >= CAPS_ON_PHONE ? ' hm-cap-more' : '')}>
              <h3>{c.t}</h3>
              <p>{c.d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section ref={moreRef}><Station goTrial={goTrial} /></section>

      <FxScope>
      <section ref={xfRef} className="hm-wrap hm-sec hm-xf" aria-labelledby="hm-xf">
        <div className="hm-xf-l">
          <span className="hm-kicker">Before and after</span>
          <h2 id="hm-xf">Phone store inventory before and with inphox.</h2>
          <p className="hm-xf-p">The work stays the same. The busywork goes away.</p>
          <div className={'fx-paper hm-ledger' + ((xf.length > 0 && xf[0].on) ? ' fx-ledger-on' : '')}>
            <span className="hm-ledger-margin" />
            <div className="hm-ledger-head"><span>INVENTORY · OCT</span><span>pg 14</span></div>
            {ledger.map((l, j) => (
              <div key={j} className={'fx-ledger-row hm-ledger-row' + (l.struck ? ' is-struck' : '')}>
                {!l.struck ? <span aria-hidden="true" className="fx-strike" style={{ transitionDelay: (150 + j * 110) + "ms" }} /> : null}
                <span>{l.d}</span>
                <span className="hm-ell">{l.m}</span>
                <span>{l.g}</span>
                <span className="hm-ell">{l.l}</span>
              </div>
            ))}
            <span aria-hidden="true" className="fx-stamp">Logged in inphox ✓</span>
          </div>
        </div>
        <div>
          <div className="hm-xf-head"><span>Before</span><span>With inphox</span></div>
          {xf.map((x, j) => (
            <div key={j} className={'hm-xf-row' + (x.on ? ' is-on' : '')}>
              <span className="hm-xf-b" style={{ transitionDelay: x.d }}>{x.b}</span>
              <span className="hm-xf-a" style={{ transitionDelay: x.d2 }}>{x.a}</span>
            </div>
          ))}
        </div>
      </section>
      </FxScope>

      {VERIFIED_QUOTES.length ? (
        <section className="hm-wrap hm-sec" aria-labelledby="hm-quotes">
          <div className="hm-sec-head"><h2 id="hm-quotes">Heard at the counter</h2></div>
          <div className="hm-quotes">
            {VERIFIED_QUOTES.map(t => (
              <figure key={t.q} className="hm-card hm-quote">
                <blockquote>“{t.q}”</blockquote>
                <figcaption><b>{t.n}</b><span>{t.r}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section className="hm-wrap hm-sec" aria-labelledby="hm-founders">
        <div className="hm-sec-head hm-sec-head-row">
          <div>
            <span className="hm-kicker">Founders</span>
            <h2 id="hm-founders">The founders of inphox.</h2>
          </div>
          <a className="hm-link" href="/about">Meet the team →</a>
        </div>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 15rem), 1fr))', gap: '1rem' }}>
          {TEAM.map(p => (
            <li key={p.name} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--pmm-surface)', border: '1px solid var(--pmm-border-soft)', borderRadius: 'var(--pmm-radius-card)', minWidth: 0 }}>
              <img src={p.image} alt={personAlt(p)} width="64" height="64" loading="lazy" style={{ width: '4rem', height: '4rem', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <a href="/about" style={{ display: 'block', fontSize: '1.0625rem', fontWeight: 650, color: 'var(--pmm-text)', textDecoration: 'none' }}>{p.name}</a>
                <span style={{ display: 'block', fontSize: '0.9375rem', color: 'var(--pmm-text-2)' }}>{p.title}</span>
                {p.linkedin ? <a href={p.linkedin} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.875rem', color: 'var(--pmm-brand-fill)' }}>LinkedIn</a> : null}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="hm-wrap hm-sec pl" aria-labelledby="hm-plans">
        <div className="hm-sec-head hm-sec-head-row">
          <div>
            <span className="hm-kicker">Plans</span>
            <h2 id="hm-plans">Plans for phone stores, starting free.</h2>
          </div>
          <a className="hm-link" href="/pricing">Compare all plans →</a>
        </div>
        <div className="hm-plans">
          {home.plans.map(t => <PlanCard key={t.code} t={t} compact headingLevel={3} />)}
        </div>
      </section>

      <section className="hm-wrap hm-sec" aria-labelledby="hm-faq" lang={lang} data-no-tr="">
        <h2 id="hm-faq">{copy.faqTitle}</h2>
        <Faq items={copy.faq} />
      </section>

      <section className="hm-wrap hm-sec hm-close" aria-labelledby="hm-close">
        <div className="hm-close-l">
          <h2 id="hm-close">How to start with inphox.</h2>
          <p>Start with one station. Add locations when you are ready.</p>
          <div className="hm-ctas">
            <button type="button" className="ix-btn is-primary hm-cta" onClick={goTrial}>{startLabel}</button>
            <a className="ix-btn hm-cta" href="/pricing">See plans</a>
          </div>
        </div>
        <ol className="hm-steps">
          <li><span className="hm-num">01</span><span><b>Create your account</b><span>Company, locations, and who's on the team.</span></span><span className="hm-meta">~2 min</span></li>
          <li><span className="hm-num">02</span><span><b>Pick a plan</b><span>Free, Basics, Growth, Max or Enterprise. Move up a plan when you need more checks.</span></span><a className="hm-meta" href="/pricing">Plans →</a></li>
          <li><span className="hm-num">03</span><span><b>Plug in your first device</b><span>Install the station app on a Mac or Windows PC and connect a USB hub.</span></span><span className="hm-meta">~15 min</span></li>
        </ol>
      </section>
    </div>
  );
}

function HowStills() {
  return (
    <ol className="hm-how">
      {HOW_STEPS.map(s => (
        <li key={s.n} className="hm-card hm-step">
          <img src={s.img} alt={s.alt} loading="lazy" width="960" height="600" />
          <div className="hm-step-body">
            <span className="hm-num">{s.n}</span>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
