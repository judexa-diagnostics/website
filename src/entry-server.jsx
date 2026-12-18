// Build-time only: renders a page of the site to HTML so its words are in the file a crawler (or a browser with
// JavaScript off) receives. scripts/prerender.mjs calls render() once per route in src/routes.js.
import { renderToString } from 'react-dom/server';
import { LogicHost } from './lib/dcLogic.jsx';
import SiteLogic from './SiteLogic.js';
import Layout from './Layout.jsx';
import Autograding from './pages/Autograding.jsx';
import AgIndustry from './pages/AgIndustry.jsx';
import { setEagerAutograding, setEagerIndustry } from './pages/autogradingSlot.js';
import { setEagerBodies } from './blog/bodies.js';

// The prerender writes the whole Autograding page into /autograding.html (crawlers get the words, not a loader).
setEagerAutograding(Autograding);
setEagerIndustry(AgIndustry);
// Every blog post's body, so each post's words are in its prerendered HTML.
setEagerBodies(import.meta.glob('../generated/blog/posts/*.js', { import: 'default', eager: true }));

export { ROUTES, SITE, SITE_NAME, canonicalFor, POSTS } from './routes.js';
export { PRODUCT_PAGES, HOME_TOPICS, plainText } from './productPages.js';
export { industryMeta } from './autograding/industryMeta.js';
export { pricing } from './pricing.js';
export { translateHtml } from './i18n/translate.js';
export { TEAM, personAlt, COMPANY_LEGAL_NAME, COMPANY_POSTAL_ADDRESS, COMPANY_PHONE, COMPANY_LINKEDIN } from './config.js';

export function render(page, lang = 'en') {
  return renderToString(<LogicHost logic={SiteLogic} view={Layout} initialPage={page} initialLang={lang} />);
}
