# inphox website

Marketing site for inphox: a multi-page React 18 app built with Vite. Every page is a real path (`/pricing`, `/es/pricing`, ...), listed once in `src/routes.js` with its title and description; there is no router library and no backend of its own. `npm run build` prerenders each route to its own HTML file (`scripts/prerender.mjs`: words, title, description, canonical, hreflang, JSON-LD), writes `dist/sitemap.xml` and `dist/404.html`, then runs `scripts/seo-check.mjs`, which fails the build on an SEO regression. Old `#/page` links still open the right page.

## Running it

```sh
npm install        # first time only
npm run dev        # http://localhost:5173
npm run build      # production bundle in dist/: the legal check first (needs GH_TOKEN, see below)
npm run build:site # the same bundle without the legal check (local work; the CI build job)
npm run preview    # serve the built bundle
npm test           # tests (Node's built-in runner, no extra dependencies)
```

## After a deploy

`.github/workflows/after-deploy.yml` runs when Vercel reports a successful Production deploy, once a day, and by hand:

- `node scripts/url-monitor.mjs`: every URL in the live sitemap answers 200, names itself as canonical, is indexable and has a title and description.
- `node scripts/indexnow.mjs --changed <previous production commit> --send`: tells IndexNow the pages whose words changed (from `src/lastmod.json`, so run `node scripts/lastmod.mjs --write` after a build and commit it with the change). Each URL is checked live first. The key is public by design.
- `node scripts/gsc-report.mjs` (daily and by hand, only when the repository secret `GSC_SERVICE_ACCOUNT_JSON` is set): reads Search Console, read-only, for each sitemap URL's index status and its clicks and impressions. Google's Indexing API is not used: it is only for job postings and livestreams.

`.github/workflows/weekly-search-report.yml` runs every Monday and by hand, when the same secret is set: `node scripts/gsc-report.mjs --queries FILE` adds the searches each page was shown for, and `node scripts/search-opportunities.mjs FILE` turns them into a short report (pages shown but not clicked, searches just off page one, questions asked in full sentences), kept as the run's `seo-weekly` artifact. It changes nothing. An optional assistant step, off unless the repository variable `SEO_ASSISTANT` is `true` and the secret `ANTHROPIC_API_KEY` is set (billed per use), writes suggested titles and descriptions to a second file on the run; it can only read files and write that one file.

## Where things live

- `src/SiteLogic.js`: page state, copy lists and the values every page renders.
- `src/pages/*.jsx`, `src/components/*.jsx`: the views.
- `src/pricing.js`: plans, prices, included checks, limits, the flat $0.50 overage and the pricing copy (FAQ, packs placeholder line). Every plan number on the site comes from here, so a price change is one edit in this file; `npm test` checks the numbers against what billing sells, so update `tests/pricing.test.js` with it. With JavaScript off the prerendered `/pricing` already shows every plan.
- `src/config.js`: the env vars below, with safe defaults.
- `vercel.json`: the security headers, including an enforced Content-Security-Policy: only the site's own scripts run (plus WebAssembly for the 3D models), and the page may call only the hosts the code calls (`connect-src`). A new host the site calls at run time (a new `VITE_*_URL`, a new app) goes into `connect-src` in the same change; `npm test` (`tests/headers.test.js`) fails until it does, fails on an allowed host no code names, and fails on any `https://` host in `src/` that is neither allowed nor listed as a link-only host. A `VITE_*_URL` set in the host's dashboard (not in `.env.production`) is not seen by the test: add its host to `connect-src` by hand.
- `src/tokens.css`: the apps' base template tokens (`--pmm-*`, `--pm-sem-*`, Satoshi), copied from the hub's `inphox-tokens.css` (light only), plus the one button style `.ix-btn` / `.ix-btn.is-primary`. New UI reads these names instead of writing colours; `npm test` fails on a raw hex in the home page, the header, menu, footer or plan cards.
- `src/legal/terms.txt`, `src/legal/privacy.txt`: byte-identical copies of the sign-in service's texts (inphox-id `app/data/legal/` on master), never edited by hand. `LEGAL_SOURCE_DIR=../inphox-id node scripts/sync-legal.mjs` (a fetched inphox-id checkout; or `GH_TOKEN=<token that can read inphox-id>`) rewrites them and their pin `src/legal/source.json` (the inphox-id commit and each file's sha256). `npm test` fails when a copy differs from its pin; `npm run check:legal` (and the CI step, with the `LEGAL_SOURCE_TOKEN` secret) fails when the pin is not inphox-id's current text. `npm run build` runs that check first, reading inphox-id master from GitHub only (never `LEGAL_SOURCE_DIR`), and stops when it fails, also when no token is set or GitHub refuses it (exit 2: an expired token stops every build). So the host that builds the site needs `GH_TOKEN` (or `LEGAL_SOURCE_TOKEN`, the CI secret's name; a token that can read inphox-id) in its production build settings. A Vercel preview build (`VERCEL_ENV=preview`) never stops at the check: it runs it when it can and prints "preview build, Terms and Privacy not checked: ..." when it cannot; `npm run build:site` is the build without the check. With `LEGAL_SOURCE_DIR` the check compares with that checkout's last-fetched `origin/master` (fetch first). The Spanish `src/legal/es/privacy.txt` and `es/terms.txt` are translations: they carry the English Version, one paragraph per English paragraph, and `src/legal/es/translated-from.json` names the sha256 of the English text each one translates, so after a sync `npm test` fails until the Spanish is translated and that hash updated. `src/legal/es/spanish-sha256.json` pins the sha256 of each Spanish text itself, so an edit inside the Spanish Terms or Privacy fails `npm test` until the new hash is set (the failure prints it; set it only after the wording is checked). The other Spanish legal texts (cookies, refunds, ...) have no pin.
- `src/home.js`, `src/home.css`: the home page's facts, steps and styles. Every sign-up button says `START_FREE` ("Start free", in `pricing.js`). Testimonials show only from `VERIFIED_QUOTES` in `home.js`, which is empty until real customers agree to be quoted.

## Configuration

Five optional env vars, read at build time (the table lists the three that change where forms go; `VITE_HUB_URL` and `VITE_SIGNUP_OPEN` are in `.env.example` and `src/config.js`). Copy `.env.example` to `.env.local` (git-ignored), or set them in the deploy environment, then rebuild.

| Variable | Unset | Set |
|---|---|---|
| `VITE_PLATFORM_URL` | If `VITE_BILLING_BASE_URL` is set (production sets it to `https://intake.inphox.net`), the Contact form POSTs to `<that>/billing/lead`; otherwise to `https://platform.inphox.net/inphox/lead`. | `off`: the form shows its success screen without sending anything (`npm run dev` only; a build refuses it). The site never takes payment. |
| `VITE_SHOP_DOMAIN` | Shops are at `<shop>.inphox.net`. | Shops are at `<shop>.<this domain>`. Every Sign in link opens `/signin` ("Sign in to your shop"), which asks for the shop's name and goes to `https://<shop>.<domain>/web/login`; the last shop is remembered in the browser. |

What the billing service receives:

- No checkout and no sign-up form on the website. Every plan button is a link to the hub, `https://home.inphox.net/signup?plan=<code>` (`free`, `basics`, `growth`, `max`); the hub checks the code, takes the card and shows "You picked <Plan>". Enterprise goes to the sales contact (`/contact`). A plain click first checks that the hub answers and otherwise opens `/signup-busy` ("Sign-up is busy, try again in a minute."). `VITE_HUB_URL` points the buttons at another hub (previews).
- `POST /billing/lead`, sent with `fetch` as `application/x-www-form-urlencoded` with `name`, `email`, `company`, `segment` (the "What kind of business?" choice) and `volume` (devices processed per month). The form also sends, when filled in, `company_website` (the visitor's website), `message` (at most 2000 characters), `locations`, the hidden spam-trap field `website` (never filled by a person), and `using_today`: the "What are you using today?" chips the visitor picked, in the order the form shows them, joined by ", " (for example `Spreadsheets, Paper / whiteboard`; English labels on every page; left out when none is picked). What the service stores of these extra keys is decided in the service, not here (audit b28; ledger b28-2: both lead services ignore `using_today` until they store it). The success card shows only on a 2xx response, so the service must allow the site's origin (`WEBSITE_ORIGIN` on the service). Anything else keeps the form and shows an inline "try again" line.
