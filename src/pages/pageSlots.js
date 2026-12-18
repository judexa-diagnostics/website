import { lazy } from 'react';

// Pages that pull in the `motion` animation library (Features, Platform, Careers) are their own chunks, so the home
// page and the rest of the site do not download it. Same pattern as autogradingSlot.js: the build prerender hands in
// the pages themselves (entry-server.jsx), and main.jsx loads the chunk first when a visitor opens one directly.
export const loaders = {
  features: () => import('./Features.jsx'),
  platform: () => import('./Platform.jsx'),
  careers: () => import('./Careers.jsx'),
  // The legal texts (English and Spanish) are large and only the nine legal pages show them.
  legal: () => import('./Legal.jsx')
};
export const LEGAL_PAGES = ['terms', 'privacy', 'refunds', 'copyright', 'law-enforcement', 'subprocessors', 'erasure', 'cookies', 'accessibility'];
export const SlotPages = Object.fromEntries(Object.entries(loaders).map(([k, load]) => [k, lazy(load)]));
export const setEagerPage = (name, page) => { SlotPages[name] = page; };

// The Spanish dictionary (src/i18n) is a chunk too: only Spanish pages need it.
let translator = null;
export const loadTranslator = () => import('../i18n/translate.js').then(m => { translator = m; return m; });
export const getTranslator = () => translator;
export const setTranslator = m => { translator = m; };
