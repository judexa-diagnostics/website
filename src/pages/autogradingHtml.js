// The Autograding page's markup as one HTML string: the build prerender and the browser show the same page.
// Plain JS (no JSX) so `npm test` imports exactly what pages/Autograding.jsx puts into the page.
import { renderHero, renderMain } from '../autograding/template.js';
import { heroVals, mainVals } from '../autograding/vals.js';

// On the Spanish page, links into the site open its Spanish pages (/es/contact, /es/pricing).
const esLinks = html => html.replace(/href="\/(contact|pricing)([?"])/g, 'href="/es/$1$2');
export const autogradingHtml = (lang, ref = '') => {
  const html = renderMain(mainVals(lang, ref), renderHero(heroVals(lang, ref)));
  return lang === 'es' ? esLinks(html) : html;
};
