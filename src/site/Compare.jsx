// /compare and /compare/<slug>: the words and facts are in compare.js. Every fact about another company shows a link to
// the page it was read on, and each page says when it was last checked and how to correct it.
import { Crumbs, CtaBand, useReveal } from './ui.jsx';
import { FREE_CTA, freeHref, DEMO_CTA, DEMO_HREF } from './facts.js';
import { CHECKED, CHECKLIST, COMPARE_INDEX, CORRECTIONS_HREF, RIVALS, ROWS, TOOLS_COMPARED, cellText, rivalBySlug, rowsFor, sourcesOf, trademarkLine } from './compare.js';

const outside = href => (/^https:/.test(href) ? { target: '_blank', rel: 'noopener nofollow' } : {});
const Source = ({ href, about }) => <a href={href} {...outside(href)} aria-label={'Source: ' + about}>source</a>;

function Cell({ c, about }) {
  return <td>{cellText(c)}{c.note ? ' ' + c.note : ''}{c.src ? <>{' '}(<Source href={c.src} about={about} />)</> : null}</td>;
}

function Checked() {
  return (
    <p className="nx-note">
      <b>{'Last checked: ' + CHECKED}</b>. Prices and features change. If something here is wrong or out of date, <a href={CORRECTIONS_HREF}>tell us and we will correct it</a>.
    </p>
  );
}

// "Not listed" is about what we read, not about what a product can do: this line stands under every table.
const HowToRead = () => <p className="nx-note">{'“Not listed as of ' + CHECKED + '” means we did not find it on that company’s public pages on that day. It does not mean the product cannot do it. Words in quotation marks are copied from the linked page.'}</p>;

function Hero({ page, kicker, h1, lead }) {
  return (
    <header className="nx-page-hero">
      <div className="nx-wrap">
        <Crumbs page={page} />
        <div className="nx-answer" style={{ paddingTop: '1.5rem' }}>
          <span className="nx-k">{kicker}</span>
          <h1 className="nx-h1">{h1}</h1>
          <div style={{ marginTop: '1.25rem' }}>{lead.map(p => <p key={p}>{p}</p>)}</div>
          <Checked />
          <div className="nx-btns">
            <a className="ix-btn is-primary" href={freeHref()}>{FREE_CTA}</a>
            <a className="ix-btn" href={DEMO_HREF}>{DEMO_CTA}</a>
          </div>
        </div>
      </div>
    </header>
  );
}

export function CompareIndex() {
  const ref = useReveal();
  return (
    <article className="nx" ref={ref}>
      <Hero page="compare" kicker="Compare" h1={COMPARE_INDEX.h1} lead={COMPARE_INDEX.lead} />

      <section className="nx-wrap nx-sec" aria-labelledby="cmp-list">
        <h2 id="cmp-list" className="nx-h2">What to compare, job by job</h2>
        <div className="nx-blocks">
          {CHECKLIST.map(c => <div key={c.h} className="nx-block" data-rv=""><h3 className="nx-h3">{c.h}</h3><p className="nx-p">{c.p}</p></div>)}
        </div>
      </section>

      <section className="nx-wrap nx-sec" aria-labelledby="cmp-table">
        <h2 id="cmp-table" className="nx-h2">The tools side by side</h2>
        <div className="lx-table" tabIndex={0} role="region" aria-labelledby="cmp-table">
          <table style={{ minWidth: '64rem' }}>
            <thead><tr><th scope="col">Job</th>{TOOLS_COMPARED.map(t => <th key={t.key} scope="col">{t.name}</th>)}</tr></thead>
            <tbody>
              {ROWS.map(r => <tr key={r.job}><th scope="row">{r.job}</th>{TOOLS_COMPARED.map(t => <Cell key={t.key} c={r[t.key]} about={t.name + ', ' + r.job} />)}</tr>)}
            </tbody>
          </table>
        </div>
        <HowToRead />
      </section>

      <section className="nx-wrap nx-sec" aria-labelledby="cmp-pages">
        <h2 id="cmp-pages" className="nx-h2">One at a time</h2>
        <ul className="lx-cards">
          {RIVALS.map(r => <li key={r.slug} data-rv=""><a className="lx-card" href={'/compare/' + r.slug}><b>{r.name + ' and inphox'}</b><span>{r.description}</span></a></li>)}
        </ul>
        <div style={{ marginTop: '1.5rem' }}>{RIVALS.map(r => <p key={r.slug} className="nx-note">{trademarkLine(r.name)}</p>)}</div>
      </section>
      <CtaBand via="compare-close" />
    </article>
  );
}

const Facts = ({ items, name }) => (
  <ul>{items.map(f => <li key={f.t}>{f.t} (<Source href={f.src} about={name + ': ' + f.t.slice(0, 60)} />{f.src2 ? <>, <Source href={f.src2} about={name + ', second page'} /></> : null})</li>)}</ul>
);

export function ComparePage({ page }) {
  const r = rivalBySlug(page.replace('compare/', ''));
  const ref = useReveal();
  return (
    <article className="nx" ref={ref}>
      <Hero page={page} kicker={'inphox and ' + r.name} h1={r.h1} lead={r.lead} />

      <section className="nx-wrap nx-sec lx-body" aria-labelledby="suits-h">
        <h2 id="suits-h">{'Who ' + r.name + ' suits, and where it covers more'}</h2>
        <Facts items={r.suits} name={r.name} />
        <h2>{'What ' + r.name + ' covers'}</h2>
        <Facts items={r.covers} name={r.name} />
        <h3>{'Not listed on their site as of ' + CHECKED}</h3>
        <ul>{r.notListed.map(n => <li key={n}>{n[0].toUpperCase() + n.slice(1)}</li>)}</ul>
      </section>

      <section className="nx-wrap nx-sec" aria-labelledby="diff-h">
        <h2 id="diff-h" className="nx-h2">How inphox differs</h2>
        <div className="nx-blocks">
          {r.differs.map(d => <div key={d.h} className="nx-block" data-rv=""><h3 className="nx-h3">{d.h}</h3><p className="nx-p">{d.p}</p><a className="nx-link" href={d.href}>Read more →</a></div>)}
        </div>
      </section>

      <section className="nx-wrap nx-sec" aria-labelledby="side-h">
        <h2 id="side-h" className="nx-h2">Side by side</h2>
        <div className="lx-table" tabIndex={0} role="region" aria-labelledby="side-h">
          <table style={{ minWidth: '36rem' }}>
            <thead><tr><th scope="col">Job</th><th scope="col">inphox</th><th scope="col">{r.name}</th></tr></thead>
            <tbody>
              {rowsFor(r.key).map(x => <tr key={x.job}><th scope="row">{x.job}</th><Cell c={x.inphox} about={'inphox, ' + x.job} /><Cell c={x.rival} about={r.name + ', ' + x.job} /></tr>)}
            </tbody>
          </table>
        </div>
        <HowToRead />
      </section>

      <section className="nx-wrap nx-sec lx-body" aria-labelledby="switch-h">
        <h2 id="switch-h">{'If you are switching from ' + r.name}</h2>
        <ol>{r.switching.map(s => <li key={s}>{s}</li>)}</ol>
        <h2>{'Sources, checked on ' + CHECKED}</h2>
        <ul>{sourcesOf(r).map(s => <li key={s}><a href={s} {...outside(s)}>{s}</a></li>)}</ul>
        <p>{trademarkLine(r.name)}</p>
      </section>

      <section className="nx-wrap nx-sec" aria-labelledby="more-h">
        <h2 id="more-h" className="nx-h3">Related</h2>
        <ul className="nx-chips">
          <li><a href="/compare">All tools compared</a></li>
          {r.guide ? <li><a href={r.guide.href}>{r.guide.label}</a></li> : null}
          {RIVALS.filter(x => x !== r).map(x => <li key={x.slug}><a href={'/compare/' + x.slug}>{x.name + ' alternative'}</a></li>)}
          <li><a href="/pricing">Pricing</a></li>
        </ul>
      </section>
      <CtaBand via={r.slug + '-close'} />
    </article>
  );
}
