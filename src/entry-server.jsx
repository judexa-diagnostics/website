// Build-time only: renders a page of the site to HTML so its words are in the file a crawler (or a browser with
// JavaScript off) receives. scripts/prerender.mjs calls render() once per route in src/routes.js.
import { renderToString } from 'react-dom/server';
import { LogicHost } from './lib/dcLogic.jsx';
import SiteLogic from './SiteLogic.js';
import Layout from './Layout.jsx';
import Autograding from './pages/Autograding.jsx';
import AgIndustry from './pages/AgIndustry.jsx';
import { setEagerAutograding, setEagerIndustry } from './pages/autogradingSlot.js';
import { putGuides, putGlossary, putShorts } from './learn/store.js';
import Features from './pages/Features.jsx';
import Platform from './pages/Platform.jsx';
import Careers from './pages/Careers.jsx';
import Legal from './pages/Legal.jsx';
import * as T from './i18n/translate.js';
import { setEagerPage, setTranslator } from './pages/pageSlots.js';
setEagerPage('features', Features); setEagerPage('platform', Platform); setEagerPage('careers', Careers); setEagerPage('legal', Legal);
setTranslator(T);
import glossary from './learn/content/glossary.json';
import SHORTS from './learn/shorts.json';

// The prerender writes the whole Autograding page into /autograding.html (crawlers get the words, not a loader).
setEagerAutograding(Autograding);
setEagerIndustry(AgIndustry);
// Every guide's words and the glossary are in the prerendered HTML (the browser fetches them per page).
putGuides(import.meta.glob('./learn/content/*.md', { query: '?raw', import: 'default', eager: true }));
putGlossary(glossary);
putShorts(SHORTS);

export { ROUTES, SITE, SITE_NAME, canonicalFor, routeFor, parentOf } from './routes.js';
export { renderMarkdown } from './learn/md.js';
export { cachedGuide } from './learn/store.js';
export { GUIDES } from './learn/guides.js';
export { HOME_FAQ } from './site/home.js';
export { PRODUCTS } from './site/products.js';
export { INDUSTRY_PAGES } from './site/industries.js';
export { TOOLS } from './site/tools.js';
export { OFFER, SOLUTION, POSITIONING } from './site/facts.js';
export { guideDates } from './learn/Learn.jsx';
export { wordsOf as shortWords } from './learn/Shorts.jsx';
export { SHORTS };
export { industryMeta } from './autograding/industryMeta.js';
export { pricing } from './pricing.js';
export { translateHtml } from './i18n/translate.js';
export { TEAM, personAlt, COMPANY_LEGAL_NAME, COMPANY_POSTAL_ADDRESS, COMPANY_PHONE, COMPANY_LINKEDIN, COMPANY_SOCIALS } from './config.js';

export function render(page, lang = 'en') {
  return renderToString(<LogicHost logic={SiteLogic} view={Layout} initialPage={page} initialLang={lang} />);
}
export const glossaryTerms = () => glossary;
export { AG_FAQ, AG_PRICE, AG_PAY, AG_SEPARATE, AG_PRICE_PAGE } from './autograding/faq.js';
export { INDUSTRIES } from './autograding/industries.js';
