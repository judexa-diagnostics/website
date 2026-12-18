import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { execFileSync } from 'node:child_process';
import { leadActionFor } from './src/config.js';

// Stable code at the start of the refusal, for tests and for anyone searching a failed deploy's log.
const LEAD_ENDPOINT_MISSING = 'LEAD_ENDPOINT_MISSING';

/** Refuses any build for which the Contact form has no endpoint (ledger b28-4): it would show "Request received" and
 *  send nothing. VITE_PLATFORM_URL=off does that on purpose for a local preview, which is fine on the dev server, but a
 *  build is what the host deploys, and one made that way drops every lead without anyone noticing. The endpoint comes
 *  from the site's own rule (leadActionFor); config.env holds the env files and the shell's VITE_ variables, the same
 *  values import.meta.env gets. */
function refuseBuildWithoutLeadEndpoint() {
  return {
    name: 'inphox-refuse-build-without-lead-endpoint',
    configResolved(config) {
      if (config.command !== 'build') return;
      const { VITE_PLATFORM_URL: platformSetting, VITE_BILLING_BASE_URL: billingSetting } = config.env;
      if (leadActionFor(platformSetting, billingSetting) !== null) return;
      throw new Error(`${LEAD_ENDPOINT_MISSING}: the Contact form would show "Request received" and send nothing `
        + `(VITE_PLATFORM_URL=${JSON.stringify(platformSetting ?? '')}). VITE_PLATFORM_URL=off is for \`npm run dev\` only. `
        + 'For a build, remove VITE_PLATFORM_URL=off and set VITE_PLATFORM_URL to the platform address, or leave it '
        + 'empty with VITE_BILLING_BASE_URL set.');
    },
  };
}

// No <noscript> copy of the plans: scripts/prerender.mjs writes every page's real words (the plans on /pricing) into
// its HTML, so a crawler or a browser with JavaScript off already reads them. The old <noscript> block put a second
// <h1> and the whole plan list on every one of the 46 pages (2026-11-27).
// The blog's posts (content/blog/*.md) become generated/blog/ before Vite reads src/routes.js, whichever command started
// Vite for a build (npm scripts run scripts/blog.mjs too; this covers a host whose build command calls vite directly).
// Not on the dev server: `npm run dev` already ran it with drafts, and the tests start dev servers in parallel.
function blogPosts() {
  return {
    name: 'inphox-blog-posts',
    configResolved(config) {
      if (config.command === 'build' && !config.build.ssr) execFileSync(process.execPath, ['scripts/blog.mjs'], { stdio: 'inherit' });
    },
  };
}

export default defineConfig({
  plugins: [blogPosts(), react(), refuseBuildWithoutLeadEndpoint()],
  // Absolute asset paths: pages are real paths now (/about), so assets must not resolve relative to the page.
  base: '/',
});
