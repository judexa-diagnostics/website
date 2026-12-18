import { Fragment } from 'react';
import { PRODUCT_PAGES, inlineParts } from '../productPages.js';
import { esHref } from '../i18n/translate.js';
import '../content.css';

// /inventory, /repairs and /sales (and /es/...): one layout, the words from productPages.js. The Spanish text is
// written there, so the page is marked data-no-tr and its links are pointed at the Spanish pages here.
const START = { en: 'Start free', es: 'Empieza gratis' };
const TALK = { en: 'Talk to us', es: 'Habla con nosotros' };
const FAQ = { en: 'Questions', es: 'Preguntas frecuentes' };
const RELATED = { en: 'Related pages', es: 'Páginas relacionadas' };
const CLOSE = { en: ['Try it on your own phones.', 'Start free, plug in a few devices and see the records fill in. Move up a plan when you need more.'],
  es: ['Pruébalo con tus propios teléfonos.', 'Empieza gratis, conecta algunos equipos y mira cómo se llenan los registros. Sube de plan cuando necesites más.'] };

/** A path in the reader's language: /pricing on a Spanish page is /es/pricing (when that page exists in Spanish). */
export const hrefIn = (lc, href) => (lc === 'es' ? esHref(href) || href : href);

/** A sentence with its [text](/path) links as real links. */
export function Inline({ text, lc }) {
  return inlineParts(text).map((p, i) => (p.href ? <a key={i} href={hrefIn(lc, p.href)}>{p.text}</a> : <Fragment key={i}>{p.text}</Fragment>));
}

export function Faq({ items, title, lc }) {
  return (
    <section className="ct-faq" aria-labelledby="ct-faq">
      <h2 id="ct-faq">{title}</h2>
      {items.map(f => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p><Inline text={f.a} lc={lc} /></p>
        </details>
      ))}
    </section>
  );
}

export function StartButtons({ v, lc }) {
  return (
    <div className="ct-ctas">
      <a className="ix-btn is-primary" href={hrefIn(lc, "/start")} onClick={v.goTrial}>{START[lc]}</a>
      <a className="ix-btn" href={hrefIn(lc, '/contact')}>{TALK[lc]}</a>
    </div>
  );
}

export default function ProductPage({ v, page }) {
  const lc = v.chrome.lc === 'es' ? 'es' : 'en';
  const t = PRODUCT_PAGES[page][lc];
  return (
    <article className="ct" data-no-tr="">
      <header className="ct-head">
        <span className="ct-kicker">{t.kicker}</span>
        <h1>{t.h1}</h1>
        <p className="ct-lead">{t.lead}</p>
        <StartButtons v={v} lc={lc} />
      </header>
      <div className="ct-body">
        {t.sections.map(s => (
          <section key={s.h2}>
            <h2>{s.h2}</h2>
            {s.p.map((x, i) => <p key={i}><Inline text={x} lc={lc} /></p>)}
          </section>
        ))}
      </div>
      <Faq items={t.faq} title={FAQ[lc]} lc={lc} />
      <nav className="ct-related" aria-label={RELATED[lc]}>
        <h2>{RELATED[lc]}</h2>
        <ul>{t.related.map(([label, href]) => <li key={href}><a href={hrefIn(lc, href)}>{label}</a></li>)}</ul>
      </nav>
      <section className="ct-close">
        <h2>{CLOSE[lc][0]}</h2>
        <p>{CLOSE[lc][1]}</p>
        <StartButtons v={v} lc={lc} />
      </section>
    </article>
  );
}
