import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { platformTurnedOff } from './src/config.js';

/** Refuses any build made with VITE_PLATFORM_URL=off (ledger b28-4). With it the Contact form shows "Request received"
 *  and sends nothing; that is fine on the dev server (a local preview), but a build is what the host deploys, and one
 *  made that way would drop every lead without anyone noticing. config.env holds the env files and the shell's VITE_
 *  variables, the same values the site reads. */
function refuseBuildWithPlatformOff() {
  return {
    name: 'inphox-refuse-build-with-platform-off',
    configResolved(config) {
      if (config.command !== 'build' || !platformTurnedOff(config.env.VITE_PLATFORM_URL)) return;
      throw new Error('VITE_PLATFORM_URL=off: the Contact form would show "Request received" and send nothing. '
        + 'Use it with `npm run dev` only; for a build, set VITE_PLATFORM_URL or VITE_BILLING_BASE_URL.');
    },
  };
}

// No <noscript> copy of the plans: scripts/prerender.mjs writes every page's real words (the plans on /pricing) into
// its HTML, so a crawler or a browser with JavaScript off already reads them. The old <noscript> block put a second
// <h1> and the whole plan list on every one of the 46 pages (2026-11-27).
export default defineConfig({
  plugins: [react(), refuseBuildWithPlatformOff()],
  // Absolute asset paths: pages are real paths now (/about), so assets must not resolve relative to the page.
  base: '/',
});
