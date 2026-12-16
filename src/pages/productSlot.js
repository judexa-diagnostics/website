import { lazy } from 'react';

// /inventory, /repairs and /sales are one separate chunk: the browser loads their copy only when someone opens one of
// them. The build prerender (src/entry-server.jsx) swaps in the page itself, so crawlers get the full HTML.
export const PRODUCT_PAGES = ['inventory', 'repairs', 'sales'];
export const isProductPage = page => PRODUCT_PAGES.includes(page);
export let ProductPage = lazy(() => import('./ProductPage.jsx'));
export const setEagerProduct = page => { ProductPage = page; };
