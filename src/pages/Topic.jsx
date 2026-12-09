import { topic } from '../topics.js';
import { pathFor } from '../routes.js';

// One topic page (/phone-diagnostic-software, /imei-check, /data-erasure-software): a heading, a lead, and a section
// per thing the page says, each with a link to the page that says more. The words are in src/topics.js, in English and
// Spanish, so the text block is data-no-tr; the buttons under it are ordinary site strings the Spanish layer translates.
const mono = "'JetBrains Mono',monospace";
const A = { color: '#C2470A', fontSize: '0.9375rem' };

export default function Topic({ v, page }) {
  const t = topic(page);
  if (!t) return null;
  const lc = v.chrome.lc === 'es' ? 'es' : 'en', c = t[lc];
  return (
    <section style={{ maxWidth: '46rem', margin: '0 auto', padding: 'clamp(2rem,6vw,4rem) 1rem', minWidth: 0 }}>
      <div data-no-tr="">
        <div style={{ fontFamily: mono, fontSize: '0.6875rem', letterSpacing: '.06em', textTransform: 'uppercase', color: '#6B6257' }}>{c.kicker}</div>
        <h1 style={{ margin: '0.5rem 0 1rem', fontSize: 'clamp(2rem,5vw,3rem)', lineHeight: 1.05, fontWeight: 600, textWrap: 'balance' }}>{c.h1}</h1>
        <p style={{ margin: '0 0 2rem', fontSize: '1.0625rem', lineHeight: 1.6, color: '#3A342D' }}>{c.lead}</p>
        {c.sections.map(s => (
          <div key={s.h} style={{ padding: '1.25rem 0', borderTop: '1px solid rgba(22,19,15,.12)' }}>
            <h2 style={{ margin: 0, fontSize: '1.25rem', lineHeight: 1.25, fontWeight: 650 }}>{s.h}</h2>
            {s.p.map(p => <p key={p} style={{ margin: '0.5rem 0 0', fontSize: '1rem', lineHeight: 1.65, color: '#3A342D', overflowWrap: 'anywhere' }}>{p}</p>)}
            {s.to ? <a href={pathFor(s.to[0], lc)} style={{ ...A, display: 'inline-block', marginTop: '0.5rem' }}>{s.to[1]}</a> : null}
          </div>
        ))}
        <nav aria-label={c.also} style={{ padding: '1.25rem 0', borderTop: '1px solid rgba(22,19,15,.12)' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', lineHeight: 1.25, fontWeight: 650 }}>{c.also}</h2>
          <ul style={{ listStyle: 'none', margin: '0.5rem 0 0', padding: 0, display: 'flex', flexWrap: 'wrap', gap: '0.375rem 1.25rem' }}>
            {c.links.map(([to, words]) => <li key={to}><a href={pathFor(to, lc)} style={A}>{words}</a></li>)}
          </ul>
        </nav>
      </div>
      <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap', paddingTop: '1.25rem', borderTop: '1px solid rgba(22,19,15,.12)' }}>
        <button type="button" className="ix-btn is-primary" onClick={v.goTrial}>{v.startLabel}</button>
        <a className="ix-btn" href="/contact">Talk to sales</a>
      </div>
    </section>
  );
}
