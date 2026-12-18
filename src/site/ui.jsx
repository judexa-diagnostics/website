// Shared pieces of the redesigned pages: scroll reveal, the phone frame around real app screens, breadcrumbs, FAQ,
// the closing call to action and the illustrative Autograding result. Motion is CSS (site.css): this file only adds
// `nx-in` when an element scrolls into view. Without JavaScript, or with reduced motion, everything is simply shown.
import { useEffect, useRef, useState } from 'react';
import { SCREENS, OFFERS_NOTE, OFFER_CTA, FREE_CTA, freeHref, DEMO_CTA, DEMO_HREF, offerHref } from './facts.js';
import { routeFor, parentOf, pathFor } from '../routes.js';

/** Adds nx-in to every [data-rv] inside the returned ref once it enters the viewport (once). */
export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const els = [...root.querySelectorAll('[data-rv]')];
    if (typeof IntersectionObserver !== 'function') { els.forEach(e => e.classList.add('nx-in')); return undefined; }
    const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('nx-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
    return () => io.disconnect();
  }, []);
  return ref;
}

/** Which of several elements is nearest the middle of the screen (for the sticky "how it works" phone). */
export function useActiveIndex(count) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver !== 'function') return undefined;
    const steps = [...root.querySelectorAll('[data-step]')];
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActive(+e.target.dataset.step); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => io.observe(s));
    return () => io.disconnect();
  }, [count]);
  return [ref, active];
}

/** A real inphox app screen in a phone frame. `priority` for the hero image (LCP). */
export function Phone({ screen, priority = false, className = '', label }) {
  const s = SCREENS[screen] || SCREENS.stock;
  return (
    <figure className={'nx-phone ' + className}>
      <div className="nx-phone-body">
        <img src={s.src} alt={s.alt} width="390" height="844" loading={priority ? 'eager' : 'lazy'} decoding="async" {...(priority ? { fetchpriority: 'high' } : {})} />
      </div>
      {label ? <figcaption>{label}</figcaption> : null}
    </figure>
  );
}

export function Crumbs({ page }) {
  const trail = [];
  for (let p = page; p; p = parentOf(p)) trail.unshift(p);
  return (
    <nav aria-label="Breadcrumb" className="nx-crumbs">
      <ol>
        <li><a href="/">inphox</a></li>
        {trail.map((p, i) => <li key={p}>{i === trail.length - 1 ? <span aria-current="page">{crumbName(p)}</span> : <a href={pathFor(p)}>{crumbName(p)}</a>}</li>)}
      </ol>
    </nav>
  );
}
export const crumbName = p => routeFor(p).crumb || routeFor(p).title.split(/ \| |: /)[0];

export function Faq({ items, id = 'faq', title = 'Questions people ask' }) {
  return (
    <section className="nx-wrap nx-sec" aria-labelledby={id}>
      <h2 id={id} className="nx-h2">{title}</h2>
      <div className="nx-faq">
        {items.map(f => (
          <details key={f.q} data-rv="">
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function CtaBand({ via, title = 'Run your next device through inphox.', text }) {
  return (
    <section className="nx-wrap nx-sec" aria-labelledby={'cta-' + via}>
      <div className="nx-cta" data-rv="">
        <div>
          <h2 id={'cta-' + via} className="nx-h2">{title}</h2>
          <p>{text || OFFERS_NOTE}</p>
        </div>
        <div className="nx-cta-btns">
          <a className="ix-btn is-primary" href={freeHref()}>{FREE_CTA}</a>
          <a className="ix-btn" href={offerHref(via)}>{OFFER_CTA}</a>
          <a className="ix-btn" href={DEMO_HREF}>{DEMO_CTA}</a>
        </div>
      </div>
    </section>
  );
}

/** An illustrative Autograding result (the published report fields, example values). */
export function GradeCard({ className = '' }) {
  const rows = [['Front', 'Light scratches', 'minor'], ['Back', 'Moderate scuffs', 'moderate'], ['Left edge', 'One small nick', 'minor'], ['Right edge', 'No findings', 'none']];
  return (
    <div className={'nx-grade ' + className} role="img" aria-label="Example inphox Autograding result: score 84 of 100, grade B, worst side the back with moderate scuffs">
      <div className="nx-grade-top">
        <span className="nx-grade-k">inphox Autograding · example</span>
        <span className="nx-grade-score"><b>84</b><small>/100</small></span>
        <span className="nx-grade-letter">B</span>
      </div>
      <ul>
        {rows.map(([side, what, sev]) => <li key={side} className={'is-' + sev}><span>{side}</span><span>{what}</span></li>)}
      </ul>
      <div className="nx-grade-foot">Worst side: back · your standard v3</div>
    </div>
  );
}

/** The little status chips that float around the hero phone. */
export function Chip({ tone = 'ok', children, style }) {
  return <span className={'nx-chip is-' + tone} style={style} aria-hidden="true">{children}</span>;
}
