// /learn (guides + glossary + tools), /blog, each guide or post, and /learn/glossary.
// Guides are imported from the content repo (scripts/import-content.mjs) and rendered from Markdown (md.js).
import { useEffect, useRef, useState } from 'react';
import { Crumbs, CtaBand, useReveal } from '../site/ui.jsx';
import { GUIDES } from './guides.js';
import { TRY_FREE, API_BOX } from './cta.js';
import { agTryUrl, agDocsUrl } from '../chrome.js';
import { TOOLS } from '../site/tools.js';
import { renderMarkdown, wordCount } from './md.js';
import { cachedGuide, loadGuide, cachedGlossary, loadGlossary } from './store.js';
import { TEAM } from '../config.js';
import DATES from './dates.json';
import { SORTS, CLEARED, topicsOf, inOrder, view, pickTopic, readQuery, writeQuery } from './find.js';
import '../site/site.css';

// When a guide was published and last changed: scripts/lastmod.mjs records both (src/lastmod.json) and writes them to
// dates.json. Published is the day the page was first added; updated moves only when its words change. No date on
// record: no date shown, never a constant and never today's. The span is marked so the dates do not count as a change.
export const guideDates = path => { const d = DATES[path]; return d ? { published: d[0], updated: d[1] } : null; };
function Dates({ path }) {
  const d = guideDates(path);
  if (!d) return null;
  const day = v => <time dateTime={v}>{v}</time>;
  return (
    <span data-dates="">
      {d.published ? <>{'Published '}{day(d.published)}</> : null}
      {d.updated && d.updated !== d.published ? <>{(d.published ? ', updated ' : 'Updated ')}{day(d.updated)}</> : null}
    </span>
  );
}
const personOf = name => TEAM.find(p => p.name === name) || null;

// The name an article's button carries into the app (via=): the article's own page and the spot, learn/<slug>-top. The app
// reads the page as everything before the last hyphen, which is the page name its visits and clicks are counted under,
// so a sign-up is credited to the article that sent it and not to one "guide" row shared by every article.
export const buttonOf = (g, spot) => g.path.slice(1) + '-' + spot;
/** An article's text in two parts: its opening (everything before the first section heading) and the rest, so a box
 *  can stand between them. An article with no section heading is all opening. */
export const openingOf = html => { const i = html.indexOf('<h2'); return i < 0 ? [html, ''] : [html.slice(0, i), html.slice(i)]; };

// what a guide links to at its end: its own topic first, then the rest, twelve at most
export const related = g => [...GUIDES.filter(x => x.slug !== g.slug && x.topic === g.topic), ...GUIDES.filter(x => x.topic !== g.topic)].slice(0, 12);

const topicId = t => 't-' + t.toLowerCase().replace(/[^a-z]+/g, '-');
const Card = ({ g }) => (
  <li><a className="lx-card" href={g.path}><img className="lx-card-pic" src={'/assets/og/guides/' + g.slug + '.jpg'} alt={g.title} width="1200" height="630" loading="lazy" decoding="async" /><small>{g.topic}</small><b>{g.title}</b><span>{g.description}</span></a></li>
);

// The list of a hub page with its finder: search words, one topic, an order (find.js). The page as built, and with
// scripts off, is the whole list topic by topic; a search or a filter only narrows what is already there. The state
// lives in the address (?q=, ?topic=, ?sort=), so a filtered list can be linked and Back returns to it.
function Finder({ page, items }) {
  // read once, when the page opens (the build has no window: it renders the plain list)
  const [state, setState] = useState(() => (typeof window === 'undefined' ? { q: '', topic: '', sort: 'topic' } : readQuery(window.location.search, items)));
  const box = useRef(null);
  // The articles' own words, so a search reads the text and not only the titles. Fetched the first time someone uses
  // the search box (or opens a link that already holds a search); until it arrives, titles and descriptions answer.
  // `words` says where that fetch stands (find.js view): while it is on its way an empty result reads "Searching", not
  // "Nothing matches"; if it fails (offline, or a file from before a new release) the page says titles only were
  // searched and the next keystroke tries again.
  const [index, setIndex] = useState(null);
  const [words, setWords] = useState('idle');
  const asked = useRef(false);
  const loadIndex = () => {
    if (asked.current) return;
    asked.current = true; setWords('loading');
    import('virtual:learn-words').then(m => { setIndex(m.default); setWords('ready'); }, () => { asked.current = false; setWords('failed'); });
  };
  useEffect(() => { if (state.q) loadIndex(); }, []);
  // The Learn link in the menu, pressed while the list is filtered, and Back and Forward between two filtered addresses,
  // leave this component in place: read the address again (SiteLogic.goto announces the first).
  useEffect(() => {
    const again = () => setState(readQuery(window.location.search, items));
    window.addEventListener('popstate', again); window.addEventListener('inphox:nav', again);
    return () => { window.removeEventListener('popstate', again); window.removeEventListener('inphox:nav', again); };
  }, []);
  const change = patch => {
    const next = { ...state, ...patch };
    setState(next);
    try { window.history.replaceState(window.history.state, '', window.location.pathname + writeQuery(next) + window.location.hash); } catch (e) { /* the list still narrows */ }
  };
  const topics = topicsOf(items), { kind, shown, titlesOnly } = view(items, state, DATES, index, words), plainList = kind === 'plain';
  const noun = page === 'blog' ? 'articles' : 'guides';
  return (
    <section className="nx-wrap nx-sec" aria-label="Articles">
      <form className="lx-find" role="search" action={'/' + page} method="get" onSubmit={e => e.preventDefault()}>
        <div className="lx-find-row">
          <input ref={box} className="lx-find-q" type="search" name="q" value={state.q} onFocus={loadIndex} onChange={e => { loadIndex(); change({ q: e.target.value }); }} placeholder={'Search the ' + noun} aria-label={'Search the ' + noun} autoComplete="off" enterKeyHint="search" maxLength={80} />
          <label className="lx-find-sort"><span>Sort</span>
            <select name="sort" value={state.sort} onChange={e => change({ sort: e.target.value })}>
              {SORTS.map(([k, name]) => <option key={k} value={k}>{name}</option>)}
            </select>
          </label>
        </div>
        {topics.length > 1 ? (
          <div className="lx-find-topics" role="group" aria-label="Topic">
            <button type="button" aria-pressed={!state.topic} onClick={() => change(pickTopic(state, ''))}>{'All'}<i>{items.length}</i></button>
            {topics.map(t => <button key={t.topic} type="button" aria-pressed={state.topic === t.topic} onClick={() => change(pickTopic(state, t.topic))}>{t.topic}<i>{t.count}</i></button>)}
          </div>
        ) : null}
        <p className="lx-find-n" role="status">{kind === 'searching' ? 'Searching the ' + noun + '…' : (shown.length === items.length ? items.length + ' ' + noun : shown.length + ' of ' + items.length + ' ' + noun) + (titlesOnly ? '. Only titles and descriptions were searched: the full text did not load.' : '')}</p>
      </form>
      {plainList ? topics.map(t => (
        <div key={t.topic} style={{ marginBottom: '2.5rem' }}>
          {topics.length > 1 ? <h2 className="nx-h3" id={topicId(t.topic)}>{t.topic}</h2> : null}
          <ul className="lx-cards">{inOrder(items).filter(g => g.topic === t.topic).map(g => <Card key={g.path} g={g} />)}</ul>
        </div>
      )) : shown.length ? (
        <ul className="lx-cards">{shown.map(g => <Card key={g.path} g={g} />)}</ul>
      ) : kind === 'searching' ? null : (
        <div className="lx-find-none">
          <p><b>{'Nothing matches that.'}</b>{' Try fewer words or another topic, or look the word up in the '}<a href="/learn/glossary">glossary</a>{'.'}</p>
          <button type="button" className="ix-btn" onClick={() => { change(CLEARED); if (box.current) box.current.focus(); }}>{'Show all ' + noun}</button>
        </div>
      )}
    </section>
  );
}

function Hub({ page, kicker, h1, lead, items, extra }) {
  const ref = useReveal();
  return (
    <div className="nx" ref={ref}>
      <header className="nx-page-hero">
        <div className="nx-wrap">
          <Crumbs page={page} />
          <div className="nx-answer" style={{ paddingTop: '1.5rem' }}>
            <span className="nx-k">{kicker}</span>
            <h1 className="nx-h1">{h1}</h1>
            <p className="nx-lead">{lead}</p>
          </div>
        </div>
      </header>
      <Finder page={page} items={items} />
      {extra}
      <CtaBand via={page + '-close'} />
    </div>
  );
}

export function LearnIndex() {
  return (
    <Hub page="learn" kicker="Learn" h1="Guides for people who test, grade and resell used devices."
      lead="Written for the counter and the bench: how grading scales work, how to check a phone for locks before you pay, what an IMEI tells you, and what to record when you buy. Each guide lists its sources."
      items={GUIDES.filter(g => g.section === 'learn')}
      extra={(
        <section className="nx-wrap nx-sec" aria-labelledby="learn-more">
          <h2 id="learn-more" className="nx-h2">Reference and tools</h2>
          <ul className="lx-cards">
            <li data-rv=""><a className="lx-card" href="/learn/glossary"><small>Reference</small><b>Used device glossary</b><span>Plain definitions of grading, lock, IMEI, erasure and trade-in terms, with sources.</span></a></li>
            {TOOLS.map(t => <li key={t.slug} data-rv=""><a className="lx-card" href={'/tools/' + t.slug}><small>Tool</small><b>{t.name}</b><span>{t.short}</span></a></li>)}
            <li data-rv=""><a className="lx-card" href="/blog"><small>Blog</small><b>The inphox blog</b><span>Articles on requotes, erasure and the business of used devices.</span></a></li>
          </ul>
        </section>
      )} />
  );
}

export function BlogIndex() {
  return (
    <Hub page="blog" kicker="Blog" h1="Notes from the used device trade."
      lead="Articles for people who buy, test, grade and resell used phones. For step-by-step guides, see Learn."
      items={GUIDES.filter(g => g.section === 'blog')} />
  );
}

export function GuidePage({ page }) {
  const g = GUIDES.find(x => x.path === '/' + page);
  const [md, setMd] = useState(() => cachedGuide(g.slug) || null);
  useEffect(() => { if (md == null) loadGuide(g.slug).then(setMd); }, [g.slug, md]);
  const ref = useReveal();
  const r = md ? renderMarkdown(md) : null;
  const author = personOf(g.author);
  const minutes = md ? Math.max(1, Math.round(wordCount(md) / 230)) : null;
  return (
    <article className="nx" ref={ref}>
      <header className="nx-page-hero">
        <div className="nx-wrap">
          <Crumbs page={page} />
          <div className="lx-article" style={{ paddingTop: '1.5rem' }}>
            <span className="nx-k">{g.topic}</span>
            <h1 className="nx-h1" style={{ fontSize: 'clamp(1.875rem,4vw,3rem)' }}>{g.h1}</h1>
            <div className="lx-meta">
              {author ? <span>{'By '}<a href="/about">{author.name}</a>{', ' + author.title}</span> : <span>{'By ' + g.author}</span>}
              <Dates path={g.path} />
              {minutes ? <span>{minutes + ' min read'}</span> : null}
            </div>
          </div>
        </div>
      </header>
      <div className="nx-wrap nx-sec" style={{ paddingTop: '2.5rem' }}>
        {g.cta === 'ag' ? (
          <aside className="lx-try" aria-label="Try inphox Autograding">
            <div>
              <b>{TRY_FREE.offer}</b>
              <small>{TRY_FREE.terms}</small>
            </div>
            <a className="ix-btn is-primary" href={agTryUrl(buttonOf(g, 'top'))}>{TRY_FREE.button}</a>
          </aside>
        ) : null}
        <div className="lx-layout">
          {!r ? <div className="lx-article lx-body" style={{ minHeight: '100vh' }} /> : g.cta !== 'ag-api' ? <div className="lx-article lx-body" dangerouslySetInnerHTML={{ __html: r.html }} /> : (
            <div className="lx-article lx-body">
              <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: openingOf(r.html)[0] }} />
              <aside className="lx-try is-api" aria-label="inphox Autograding API">
                <div>
                  <b>{API_BOX.offer}</b>
                  <small>{API_BOX.terms}</small>
                </div>
                <a className="ix-btn is-primary" href={agDocsUrl(buttonOf(g, 'opening'))}>{API_BOX.button}</a>
              </aside>
              <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: openingOf(r.html)[1] }} />
            </div>
          )}
          <aside className="lx-toc" aria-label="On this page">
            <b>On this page</b>
            {r ? <ol>{r.toc.map(t => <li key={t.id}><a href={'#' + t.id}>{t.text}</a></li>)}</ol> : null}
          </aside>
        </div>
      </div>
      <section className="nx-wrap nx-sec" aria-labelledby="more-h">
        <h2 id="more-h" className="nx-h3">Keep reading</h2>
        <ul className="nx-chips">
          {related(g).map(x => <li key={x.slug}><a href={x.path}>{x.title.split(':')[0]}</a></li>)}
          <li><a href="/learn/glossary">Glossary</a></li>
          <li><a href="/tools">Free tools</a></li>
        </ul>
      </section>
      <CtaBand via={buttonOf(g, 'close')} />
    </article>
  );
}

export function GlossaryPage() {
  const [terms, setTerms] = useState(() => cachedGlossary());
  useEffect(() => { if (!terms) loadGlossary().then(setTerms); }, [terms]);
  const ref = useReveal();
  const letters = terms ? [...new Set(terms.map(t => t.name[0].toUpperCase()))].filter(l => /[A-Z]/.test(l)) : [];
  const firstOf = l => terms.find(t => t.name[0].toUpperCase() === l).id;
  return (
    <div className="nx" ref={ref}>
      <header className="nx-page-hero">
        <div className="nx-wrap">
          <Crumbs page="learn/glossary" />
          <div className="nx-answer" style={{ paddingTop: '1.5rem' }}>
            <span className="nx-k">Glossary</span>
            <h1 className="nx-h1">Used device glossary</h1>
            <p className="nx-lead">{(terms ? terms.length : 'Nearly 300') + ' terms from the used phone, tablet and laptop trade: grades, locks, IMEI and ESN, erasure standards, repair, trade-in and wholesale words. Each one in plain English, most with a source.'}</p>
          </div>
        </div>
      </header>
      <div className="nx-wrap nx-sec" style={{ paddingTop: '2rem' }}>
        {terms ? (
          <>
            <nav className="lx-letters" aria-label="Jump to a letter">{letters.map(l => <a key={l} href={'#' + firstOf(l)}>{l}</a>)}</nav>
            <dl className="lx-gloss lx-article" style={{ maxWidth: '52rem' }}>
              {terms.map(t => (
                <div key={t.id}>
                  <dt id={t.id}>{t.name}{t.category ? <small>{t.category}</small> : null}</dt>
                  <dd>
                    <p><strong>{t.short}</strong></p>
                    {t.also ? <p>{'Also called: ' + t.also}</p> : null}
                    {t.body ? <p>{t.body.replace(/\s*\((https?:\/\/[^)]+)\)\s*$/, '')}</p> : null}
                    {/\((https?:\/\/[^)]+)\)\s*$/.test(t.body) ? <p><small>{'Source: '}{t.body.match(/\((https?:\/\/[^)]+)\)\s*$/)[1].split(', ').map((u, i) => <a key={u} href={u} rel="noopener" style={{ marginRight: '.5rem' }}>{'[' + (i + 1) + ']'}</a>)}</small></p> : null}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : <div style={{ minHeight: '100vh' }} />}
      </div>
      <CtaBand via="glossary-close" />
    </div>
  );
}
