import { lazy } from 'react';

// The Autograding page is a separate chunk: the browser loads it only when someone opens /autograding.
// The build prerender (src/entry-server.jsx) swaps in the page itself, so crawlers get the full HTML, not a loader.
export let AutogradingPage = lazy(() => import('./Autograding.jsx'));
export const setEagerAutograding = page => { AutogradingPage = page; };
// The industry pages (/autograding/buyback ...) are one more chunk, loaded the same way.
export let IndustryPage = lazy(() => import('./AgIndustry.jsx'));
export const setEagerIndustry = page => { IndustryPage = page; };
// The policies (Terms, Privacy ...: about 100 kB of text in two languages) are a chunk of their own too: every visitor
// downloaded all of them with the home page (SEO pass 2026-12-08).
export let LegalPage = lazy(() => import('./Legal.jsx'));
export const setEagerLegal = page => { LegalPage = page; };
export const LEGAL_PAGES = ['terms', 'privacy', 'refunds', 'copyright', 'law-enforcement', 'subprocessors', 'erasure', 'cookies', 'accessibility'];
