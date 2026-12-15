import { PRODUCT_COPY } from '../product/copy.js';
import { pathFor } from '../routes.js';
import { START_FREE } from '../pricing.js';
import Rich from '../components/Rich.jsx';
import Faq from '../components/Faq.jsx';
import '../product/product.css';

// /inventory, /repairs and /sales: one layout, each page's own copy (src/product/copy.js). Its own chunk, like the
// industry pages; the build prerender hands it in eagerly so crawlers get the whole page. data-no-tr: the Spanish copy
// is written, not machine-swapped.
const UI = {
  en: { start: START_FREE, talk: 'Talk to us', home: 'inphox' },
  es: { start: 'Empieza gratis', talk: 'Habla con nosotros', home: 'inphox' }
};

// Every screenshot is 390 x 844, a phone screen of the shop app with demo data.
function Shot({ shot, lang, eager = false }) {
  return (
    <figure className={'pp-shot' + (eager ? ' is-whole' : '') + (shot.bottom ? ' is-foot' : '')}>
      <img src={shot.src} alt={shot[lang]} width="390" height="844" loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </figure>
  );
}

function Table({ t }) {
  return (
    <div className="pp-scroll" tabIndex={0} role="region" aria-label={t.head.join(', ')}>
      <table className="pp-table">
        <thead><tr>{t.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{t.rows.map(r => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Example({ x }) {
  return (
    <figure className="pp-example" aria-label={x.alt}>
      <figcaption><span className="pp-tag">{x.tag}</span><b>{x.title}</b></figcaption>
      <ol>{x.rows.map(([what, then]) => <li key={what}><b>{what}</b><span>{then}</span></li>)}</ol>
    </figure>
  );
}

export default function ProductPage({ v, page }) {
  const lang = v && v.langCode === 'ES' ? 'es' : 'en';
  const t = PRODUCT_COPY[page][lang], u = UI[lang];
  const ctas = (
    <div className="pp-ctas">
      <a className="ix-btn is-primary" href={pathFor('start', lang)}>{u.start}</a>
      <a className="ix-btn" href={pathFor('contact', lang)}>{u.talk}</a>
    </div>
  );
  return (
    <div className="pp" lang={lang} data-no-tr="">
      <section className="pp-wrap pp-hero" aria-labelledby="pp-h1">
        <div>
          <nav className="pp-crumb" aria-label="Breadcrumb"><a href={pathFor('home', lang)}>{u.home}</a> / <span aria-current="page">{t.kicker}</span></nav>
          <h1 id="pp-h1">{t.h1}</h1>
          <p className="pp-lead">{t.lead}</p>
          {ctas}
        </div>
        <Shot shot={t.shot} lang={lang} eager />
      </section>

      {t.sections.map(s => (
        <section key={s.id} id={s.id} className="pp-wrap pp-sec" aria-labelledby={'pp-' + s.id}>
          <div className={'pp-row' + (s.shot || s.example ? ' has-side' : '')}>
            <div className="pp-text">
              <h2 id={'pp-' + s.id}>{s.h}</h2>
              {s.p.map(p => <p key={p}><Rich text={p} lang={lang} /></p>)}
              {s.list ? <ul>{s.list.map(l => <li key={l}>{l}</li>)}</ul> : null}
              {s.table ? <Table t={s.table} /> : null}
              {s.code ? <figure className="pp-code"><figcaption>{s.code.label}</figcaption><pre><code>{s.code.text}</code></pre></figure> : null}
              {(s.after || []).map(p => <p key={p}><Rich text={p} lang={lang} /></p>)}
            </div>
            {s.shot ? <Shot shot={s.shot} lang={lang} /> : null}
            {s.example ? <Example x={s.example} /> : null}
          </div>
        </section>
      ))}

      <section className="pp-wrap pp-sec" aria-labelledby="pp-faq">
        <h2 id="pp-faq">{t.faqTitle}</h2>
        <Faq items={t.faq} />
      </section>

      <section className="pp-wrap pp-sec" aria-labelledby="pp-close">
        <div className="pp-close">
          <h2 id="pp-close">{t.close.h}</h2>
          <p><Rich text={t.close.p} lang={lang} /></p>
          {ctas}
        </div>
      </section>
    </div>
  );
}
