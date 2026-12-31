import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { leadActionFor } from './src/config.js';
import { wordsIndex } from './src/learn/words.js';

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

/** The module "virtual:learn-words": every guide's distinct words (src/learn/words.js), read from src/learn/content/
 *  when the site is built, so the Learn search covers the articles' text and a new article needs no list to join it. */
function learnWords() {
  const ID = 'virtual:learn-words', dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'src', 'learn', 'content');
  return {
    name: 'inphox-learn-words',
    resolveId(id) { return id === ID ? '\0' + ID : null; },
    load(id) {
      if (id !== '\0' + ID) return null;
      const files = Object.fromEntries(fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort().map(f => [f, fs.readFileSync(path.join(dir, f), 'utf8')]));
      return 'export default ' + JSON.stringify(wordsIndex(files)) + ';';
    },
  };
}

// No <noscript> copy of the plans: scripts/prerender.mjs writes every page's real words (the plans on /pricing) into
// its HTML, so a crawler or a browser with JavaScript off already reads them. The old <noscript> block put a second
// <h1> and the whole plan list on every one of the 46 pages (2026-11-27).
export default defineConfig({
  plugins: [react(), refuseBuildWithoutLeadEndpoint(), learnWords()],
  // Absolute asset paths: pages are real paths now (/about), so assets must not resolve relative to the page.
  base: '/',
});
