import { useEffect, useMemo, useRef } from 'react';
import '../autograding/ag.css';
import { autogradingHtml } from './autogradingHtml.js';
import { visitorRef } from '../chrome.js';
import IndustryIndex from '../autograding/IndustryIndex.jsx';

// inphox Autograding: its own product, on its own page of this site. Loaded lazily (Layout), so the inphox Inventory
// pages never download it. The markup comes from the approved Claude Design board (src/autograding/*, generated), and
// is rendered to a string so the build prerender gives crawlers the same page a visitor sees.
// An incoming ?ref= is kept for the visit (chrome.js, from whichever page the visitor landed on), so every button on
// the page passes it on to the sign-up.

export default function Autograding({ v }) {
  const lang = v && v.langCode === 'ES' ? 'es' : 'en';
  const ref = useMemo(visitorRef, []);
  const html = useMemo(() => autogradingHtml(lang, ref), [lang, ref]);
  const root = useRef(null);

  // The "their grade, in your terms" card: drag left and right to compare the seller's report with your profile.
  useEffect(() => {
    const el = root.current; if (!el) return undefined;
    const range = el.querySelector('[data-norm="range"]'), lens = el.querySelector('[data-norm="lens"]'), edge = el.querySelector('[data-norm="edge"]');
    if (!range || !lens || !edge) return undefined;
    const move = () => {
      const x = Math.max(0, Math.min(100, Number(range.value) || 0));
      lens.classList.remove('ag-lens'); edge.classList.remove('ag-lens-edge');
      lens.style.clipPath = `inset(0 ${100 - x}% 0 0)`; edge.style.left = x + '%';
    };
    range.addEventListener('input', move);
    return () => range.removeEventListener('input', move);
  }, [html]);

  // data-no-tr: this page has its own Spanish copy; the site-wide translation layer (src/i18n) leaves it alone.
  // dangerouslySetInnerHTML is safe here only because the markup is build-time copy in which every printed value is
  // escaped and the one visitor value (?ref=) is cleaned twice (chrome.js, then the escaper): tests/agTemplateSafe.test.js
  // pins that, and the site's Content-Security-Policy (no inline script) stops anything that slips through from running.
  return (
    <>
      <div ref={root} className="ag" lang={lang} data-no-tr="" dangerouslySetInnerHTML={{ __html: html }} />
      <IndustryIndex lang={lang} />
    </>
  );
}
