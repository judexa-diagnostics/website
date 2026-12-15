import './faq.css';

/** Questions and answers as native disclosures: the answers are in the HTML, open or closed. The same items feed the
 *  page's FAQPage data (scripts/prerender.mjs), so the two can never differ. */
export default function Faq({ items }) {
  return (
    <div className="ix-faq">
      {items.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
    </div>
  );
}
