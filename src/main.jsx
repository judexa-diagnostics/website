import { createRoot } from 'react-dom/client';
import { LogicHost } from './lib/dcLogic.jsx';
import SiteLogic from './SiteLogic.js';
import Layout from './Layout.jsx';
import { pageFromPath, routeFor, langFromPath } from './routes.js';
import { setEagerAutograding, setEagerIndustry } from './pages/autogradingSlot.js';
import { isIndustryPage } from './autograding/industryMeta.js';
import { loaders, setEagerPage, loadTranslator, LEGAL_PAGES } from './pages/pageSlots.js';
import { keepVisitorTags } from './chrome.js';
import { linkClicked } from './analytics.js';
import './styles/fonts.css';
import './tokens.css';
import './index.css';
import './interactions.css';

// Reveal-on-scroll hides only what has not been revealed yet, and only once this script runs (site.css).
document.documentElement.classList.add('nx-js');
// Easter egg for the people who open the console.
console.log('%cinphox%c  Hello, fellow tinkerer. If you read consoles for fun, we should talk: https://www.inphox.net/careers\n(Also try the Konami code.)', 'font:700 20px system-ui;color:#C67139', 'font:14px system-ui;color:inherit');
// A visitor's own utm_* tags (an email, an ad), kept from whichever page they land on, go on with them to the app.
keepVisitorTags(location.search);
// Which button sent someone into the app or to Contact (first-party, anonymous: analytics.js). Capture phase, so it runs
// before the in-site router turns the click into a page change.
document.addEventListener('click', e => {
  const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
  if (a) linkClicked(a, pageFromPath(location.pathname) || 'notfound');
}, true);

const mount = () => createRoot(document.getElementById('root')).render(
  <LogicHost logic={SiteLogic} view={Layout} />
);
// Opened straight on /autograding: fetch its chunk first, so the prerendered page stays on screen until the live one
// is ready (no blank frame in between). Every other page mounts at once and never downloads Autograding.
const opened = pageFromPath(location.pathname);
// What the opened page needs before it can replace the prerendered HTML without a blank frame.
const before = [];
if (langFromPath(location.pathname) === 'es') before.push(loadTranslator());
const slot = LEGAL_PAGES.includes(opened) ? 'legal' : opened;
if (loaders[slot]) before.push(loaders[slot]().then(m => setEagerPage(slot, m.default)));
const ready = Promise.all(before).catch(() => {});
if (opened === 'autograding') {
  Promise.all([ready, import('./pages/Autograding.jsx').then(m => setEagerAutograding(m.default), () => {})]).then(mount);
} else if (isIndustryPage(opened)) {
  Promise.all([ready, import('./pages/AgIndustry.jsx').then(m => setEagerIndustry(m.default), () => {})]).then(mount);
} else if (opened === 'learn/videos') {
  Promise.all([ready, import('./learn/store.js').then(m => m.loadShorts(), () => {})]).then(mount);
} else if (opened === 'learn/glossary') {
  Promise.all([ready, import('./learn/store.js').then(m => m.loadGlossary(), () => {})]).then(mount);
} else if (opened && routeFor(opened).guide) {
  Promise.all([ready, import('./learn/store.js').then(m => m.loadGuide(routeFor(opened).guide), () => {})]).then(mount);
} else ready.then(mount);
