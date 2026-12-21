import terms from '../legal/terms.txt?raw';
import privacy from '../legal/privacy.txt?raw';
import refunds from '../legal/refunds.txt?raw';
import copyright from '../legal/copyright.txt?raw';
import lawEnforcement from '../legal/law-enforcement.txt?raw';
import subprocessors from '../legal/subprocessors.txt?raw';
import erasure from '../legal/erasure.txt?raw';
import cookies from '../legal/cookies.txt?raw';
import accessibility from '../legal/accessibility.txt?raw';
import { parseLegal, isDraftLegal, isDraftVersion, versionLine } from '../legalDoc.js';
// Spanish versions (src/legal/es): a translation for reading; each one says the English text governs.
const ES_FILES = import.meta.glob('../legal/es/*.txt', { query: '?raw', import: 'default', eager: true });
const DOCS_ES = Object.fromEntries(Object.entries(ES_FILES).map(([f, t]) => [f.replace(/^.*\/|\.txt$/g, ''), parseLegal(t)]));
import ObfuscatedEmail from '../components/ObfuscatedEmail.jsx';

const TEXTS = {
  terms,
  privacy,
  refunds,
  copyright,
  'law-enforcement': lawEnforcement,
  subprocessors,
  erasure,
  cookies,
  accessibility,
};
const DOCS = Object.fromEntries(Object.entries(TEXTS).map(([doc, text]) => [doc, parseLegal(text)]));
// Ledger b28-9: a page is a draft while its English text is one (Version or Status line), in both languages: the
// Spanish text translates the English and says the English governs.
const DRAFT = Object.fromEntries(Object.entries(TEXTS).map(([doc, text]) => [doc, isDraftLegal(text)]));
const mono = "'JetBrains Mono',monospace";
// "7. Plans, payments and no refunds. ...": the numbered heading is bold so the sections can be scanned.
const HEAD = /^(\d+\. [^.]+\.)\s+/;
const para = p => { const m = p.match(HEAD); return m ? [<strong key="h" style={{ color: '#16130F' }}>{m[1]}</strong>, ' ' + p.slice(m[0].length)] : p; };

export default function Legal({ doc, lang = 'en' }) {
  const shown = DOCS[doc] ? doc : 'terms';
  const d = (lang === 'es' && DOCS_ES[doc]) || DOCS[shown];
  const other = doc === 'privacy' ? ['/terms', 'Terms of Service'] : ['/privacy', 'Privacy Policy'];
  // A draft shows a plain banner and "(Draft)" after its Version date (website#20 / odm#1333; Status line: b28-9).
  // Published pages carry a plain date.
  const isDraft = DRAFT[shown] || isDraftVersion(d.version);
  return (
    <section style={{ maxWidth: '46rem', margin: '0 auto', padding: 'clamp(2rem,6vw,4rem) 1rem', minWidth: 0 }}>
      {isDraft ? (
        <div role="note" style={{ margin: '0 0 1.25rem', padding: '0.75rem 1rem', borderRadius: '0.5rem', background: 'var(--pmm-brand-soft, #FBEEE6)', color: '#6B3A12', fontSize: '0.875rem', lineHeight: 1.5 }}>
          This page is a draft and may change before it takes effect.
        </div>
      ) : null}
      <div style={{ fontFamily: mono, fontSize: '0.6875rem', color: '#6B6257' }}>{versionLine(d.version, isDraft)}</div>
      <h1 style={{ margin: '0.5rem 0 1.5rem', fontSize: 'clamp(2rem,5vw,3rem)', lineHeight: 1.05, fontWeight: 600 }}>{d.title}</h1>
      {d.paragraphs.map((p, i) => (
        <p key={i} style={{ margin: '0 0 1rem', fontSize: '1rem', lineHeight: 1.65, color: '#3A342D', overflowWrap: 'anywhere' }}>{para(p)}</p>
      ))}
      <p style={{ marginTop: '2rem', fontSize: '0.875rem' }}>
        <a href={other[0]} style={{ color: '#C2470A' }}>{other[1]}</a>{' · '}
        <ObfuscatedEmail style={{ color: '#C2470A' }} />
      </p>
    </section>
  );
}
