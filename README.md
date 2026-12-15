# inphox website

Marketing site for inphox: a multi-page React 18 app built with Vite. Every page is a real path (`/pricing`, `/es/pricing`, ...), listed once in `src/routes.js` with its title and description; there is no router library and no backend of its own. `npm run build` prerenders each route to its own HTML file (`scripts/prerender.mjs`: words, title, description, canonical, hreflang, JSON-LD), writes `dist/sitemap.xml` and `dist/404.html`, then runs `scripts/seo-check.mjs`, which fails the build on an SEO regression. Old `#/page` links still open the right page.

## Running it

```sh
npm install        # first time only
npm run dev        # http://localhost:5173
npm run build      # production bundle in dist/
npm run preview    # serve the built bundle
npm test           # tests (Node's built-in runner, no extra dependencies)
```

## Where things live

- `src/SiteLogic.js`: page state, copy lists and the values every page renders.
- `src/pages/*.jsx`, `src/components/*.jsx`: the views.
- `src/pricing.js`: plans, prices, included checks, limits, the flat $0.50 overage and the pricing copy (FAQ, packs placeholder line). Every plan number on the site comes from here, so a price change is one edit in this file; `npm test` checks the numbers against what billing sells, so update `tests/pricing.test.js` with it. With JavaScript off the prerendered `/pricing` already shows every plan.
- `src/product/copy.js`, `src/pages/ProductPage.jsx`: `/inventory`, `/repairs` and `/sales`, one layout with each page's own English and Spanish copy, in a chunk only those pages download. `src/homeCopy.js` and `src/platformCopy.js` hold the written sections of the home page and `/platform` the same way. `TODO(inphox): confirm ...` comments mark facts the founders still have to confirm. The questions on a page are also its FAQPage data. `npm test` (`tests/productPages.test.js`) checks length, plain words, links, pictures and that plan numbers come from `pricing.js`.
- `updated` in `src/routes.js`: the day a page's words last changed. It becomes the sitemap's `<lastmod>`, so set it whenever you change a page's copy.
- `public/<32 letters and digits>.txt` and `scripts/indexnow.mjs`: tell search engines which pages changed. The text file is the public key that proves we own the site (to change it, replace the file with one named after the new key). `.github/workflows/indexnow.yml` runs the script when the host reports a production deployment as live. If those events do not reach this repo, run the workflow by hand from the Actions tab, or `node scripts/indexnow.mjs` after a deploy (`--dry-run` only prints the list).
- `src/config.js`: the env vars below, with safe defaults.
- `vercel.json`: the security headers, including an enforced Content-Security-Policy: only the site's own scripts run (plus WebAssembly for the 3D models), and the page may call only the hosts the code calls (`connect-src`). A new host the site calls at run time (a new `VITE_*_URL`, a new app) goes into `connect-src` in the same change; `npm test` (`tests/headers.test.js`) fails until it does, fails on an allowed host no code names, and fails on any `https://` host in `src/` that is neither allowed nor listed as a link-only host. A `VITE_*_URL` set in the host's dashboard (not in `.env.production`) is not seen by the test: add its host to `connect-src` by hand.
- `src/tokens.css`: the apps' base template tokens (`--pmm-*`, `--pm-sem-*`, Satoshi), copied from the hub's `inphox-tokens.css` (light only), plus the one button style `.ix-btn` / `.ix-btn.is-primary`. New UI reads these names instead of writing colours; `npm test` fails on a raw hex in the home page, the header, menu, footer or plan cards.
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
