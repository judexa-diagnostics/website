// First-party, anonymous visit statistics (2026-11-27): which pages people read and which buttons they press, so we know
// which industry page turns visitors into customers. Sent only to inphox's own app (autograding.inphox.net), never to
// another company. The website sets no cookie and sends no personal details: a random visit id kept in sessionStorage
// (gone when the tab closes). The receiver sees the request's IP address, and sendBeacon carries autograding.inphox.net's
// own cookies if the visitor has any (Opus review R5: the policy says so). Do Not Track or Global Privacy Control: no
// statistics and no visit id; links into the app still carry utm/ref/via/lang (chrome.js agQuery; cookies policy, section 2).
// The visit id also rides on links into the app (sid=), so the app can join a page view to the sign-up it led to.
import { AG_APP, visitId, visitorTags, visitorRef } from './chrome.js';
export { optedOut, visitId } from './chrome.js';

const ENDPOINT = AG_APP + '/api/site-events';
const clean = (v, n = 80) => (typeof v === 'string' && /^[A-Za-z0-9_.:/#?=&%-]{1,200}$/.test(v) ? v.slice(0, n) : undefined);

/** The body the app accepts: a visit id and up to 10 events, only the names and keys it knows. */
export function payload(sid, events) {
  return JSON.stringify({ sid, events: events.slice(0, 10).map(e => ({ name: e.name, props: Object.fromEntries(
    Object.entries(e.props || {}).filter(([, v]) => v != null).map(([k, v]) => [k, clean(String(v))]).filter(([, v]) => v !== undefined)) })) });
}

// Our own checks of the site: open any page once with the source tag set to internal (or test) and nothing is counted for the rest
// of that tab's visit, on any page. The tag is kept for the visit (chrome.js keepVisitorTags) and rides on links into the
// app, which leaves a trial opened with it out of its own numbers (the same two names). A check opened without the tag
// cannot be told from a visitor.
const OURS = ['internal', 'test'];
export function ownVisit() {
  const here = typeof location !== 'undefined' ? new URLSearchParams(location.search || '').get('utm_source') : null;
  return OURS.includes(String(here || (visitorTags() || {}).utm_source || '').toLowerCase());
}

function send(events) {
  if (ownVisit()) return;
  const sid = visitId();
  if (!sid) return;
  const body = payload(sid, events);
  // Never navigator.sendBeacon: it always sends cookies, and autograding.inphox.net is the same site as this one, so the
  // app's cookies would ride on every count (the cookie policy says counts are stored without cookies). keepalive lets
  // the request outlive the page; text/plain keeps it a "simple" request with no CORS preflight.
  try {
    fetch(ENDPOINT, { method: 'POST', body, keepalive: true, credentials: 'omit', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } }).catch(() => {});
  } catch (e) { /* statistics never get in the way */ }
}

let lastView = '';
/** A page was shown (path, language). Once per path per show. */
export function pageViewed(page, lang) {
  if (typeof location === 'undefined' || location.pathname === lastView) return;
  lastView = location.pathname;
  // the tags of the link the visitor arrived from, on every page of the visit: a page reached by a click inside the site
  // has none in its own address, and the page view that precedes a sign-up is usually that one (chrome.js keeps them)
  const q = new URLSearchParams(location.search), kept = visitorTags() || {};
  send([{ name: 'site_page_viewed', props: { page, lang, path: location.pathname, utm_source: q.get('utm_source') || kept.utm_source,
    utm_campaign: q.get('utm_campaign') || kept.utm_campaign, ref: q.get('ref') || visitorRef() } }]);
}

/** A click on a link into the app, the API docs or the contact page, or from an article to a product page: which page,
 * which button (via), where to. */
export function linkClicked(a, page) {
  let url;
  try { url = new URL(a.getAttribute('href'), location.href); } catch (e) { return; }
  const app = url.origin === AG_APP;
  const dest = app ? (url.pathname.startsWith('/api/docs') ? 'docs' : url.pathname.startsWith('/demo') ? 'demo' : url.pathname.startsWith('/developers') ? 'api_keys' : 'app')
    : /^\/(es\/)?contact$/.test(url.pathname) ? 'contact' : null;
  // from an article (a guide or a blog post), a link to a product page counts too: the article's call to action
  const article = /^(learn|blog|guides)\//.test(page);
  const product = article && typeof location !== 'undefined' && url.origin === location.origin && (/^\/(es\/)?(autograding|diagnostics)$/.exec(url.pathname) || [])[2];
  if (!dest && !product) return;
  // by placement: a button carries its own name (via). An article's plain text link to the API documentation has none,
  // so it is named after its article too (learn/NAME-text), and can be told from the box after the opening (NAME-opening)
  const unnamed = !article ? null : dest === 'docs' ? page + '-text' : 'article';
  send([{ name: 'site_cta_clicked', props: { page, dest: dest || product, via: url.searchParams.get('via') || unnamed } }]);
}
