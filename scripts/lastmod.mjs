// Keeps src/lastmod.json honest: for every page in the built dist/, a hash of what a reader sees (title, description
// and the words in <main>) and the date that hash last changed. Run after `npm run build:site` when you change pages:
//   node scripts/lastmod.mjs          report pages whose words changed since their recorded date
//   node scripts/lastmod.mjs --write  record today's date for those pages (commit src/lastmod.json with the change)
// The prerender reads the file for the sitemap's <lastmod> and the guides' dateModified; seo-check warns when stale.
// Each page also keeps `published`: the day it was first recorded, set once and never moved. --write copies both dates
// of every guide to src/learn/dates.json, which is what the guide page shows (never a constant, never just today).
// The line that shows the dates (<span data-dates>) is left out of the hash: a date is not a change of the page's words.
// It reads the BUILT site, so it refuses to run without one, and --write refuses to drop more than a tenth of the
// recorded pages at once (2026-12-22: run on a fresh checkout with no dist/, it wrote an empty file, which would have
// deployed a sitemap with no dates). A real clear-out of pages: add --allow-removals.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const dist = path.resolve('dist'), file = path.resolve('src/lastmod.json'), shown = path.resolve('src/learn/dates.json');
const { ROUTES } = await import('../src/routes.js');
const today = new Date().toISOString().slice(0, 10);
export function pageHash(html) {
  const head = html.slice(0, html.indexOf('</head>'));
  const t = (head.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  const d = (head.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const main = (html.match(/<main[\s\S]*<\/main>/) || [''])[0].replace(/<span data-dates[^>]*>[\s\S]*?<\/span>/g, ' ').replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return crypto.createHash('sha256').update(t + '\n' + d + '\n' + main).digest('hex').slice(0, 16);
}
/** What a guide page shows: { path: [published, updated] }, from the recorded dates alone. A page with no published date
 * on record shows only when it was updated. */
export function guideDates(lastmod, routes) {
  return Object.fromEntries(routes.filter(r => r.guide && lastmod[r.path]).map(r => [r.path, [lastmod[r.path].published || null, lastmod[r.path].date]]));
}
if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('lastmod: there is no built site in dist/. Run npm run build:site first. Nothing was changed.');
  process.exit(2);
}
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
const next = {}, changed = [];
for (const r of ROUTES.filter(r => r.index !== false)) {
  const f = path.join(dist, r.path === '/' ? 'index.html' : r.path.slice(1) + '.html');
  if (!fs.existsSync(f)) continue;
  const h = pageHash(fs.readFileSync(f, 'utf8'));
  if (old[r.path] && old[r.path].hash === h) next[r.path] = old[r.path];
  // a page seen for the first time is published today; a page whose words changed keeps the day it was published
  else { next[r.path] = { date: today, hash: h, published: old[r.path] ? old[r.path].published : today }; changed.push(r.path); }
}
const gone = Object.keys(old).filter(p => !next[p]);
if (process.argv.includes('--write') && gone.length > Object.keys(old).length / 10 && !process.argv.includes('--allow-removals')) {
  console.error(`lastmod: ${gone.length} of ${Object.keys(old).length} recorded pages are missing from dist/ (${gone.slice(0, 5).join(', ')}...). That looks like a broken or partial build, so nothing was changed. If the pages really went away: --allow-removals.`);
  process.exit(2);
}
if (process.argv.includes('--write')) {
  fs.writeFileSync(file, JSON.stringify(next, null, 1) + '\n');
  fs.mkdirSync(path.dirname(shown), { recursive: true });
  fs.writeFileSync(shown, JSON.stringify(guideDates(next, ROUTES), null, 1) + '\n');
  console.log(`lastmod: ${changed.length} page(s) dated ${today}`);
} else console.log(changed.length ? `lastmod: words changed on ${changed.length} page(s) since their recorded date: ${changed.join(', ')}\n  run node scripts/lastmod.mjs --write` : 'lastmod: all dates current');
