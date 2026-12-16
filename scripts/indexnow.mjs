// Tells the search engines behind IndexNow which pages changed. Run it after a deploy is live (the workflow
// .github/workflows/indexnow.yml does); it never runs inside the build, where the old pages are still the live ones.
//   node scripts/indexnow.mjs                    pages whose sitemap <lastmod> is within the last 2 days
//   node scripts/indexnow.mjs --since 2026-12-14 pages changed on or after a day
//   node scripts/indexnow.mjs /inventory /es     exactly these pages
//   add --dry-run to print the list and send nothing
// The list comes from the live sitemap, so a page is only ever named once it can be opened. The key is public by design:
// the file public/<key>.txt proves the sender controls the site. It is read from there and is in no page or script.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

export const SITE = 'https://www.inphox.net';
export const ENDPOINT = 'https://api.indexnow.org/indexnow';

/** The key is the name of the one public/<32 hex>.txt file, and the file holds the same key. */
export function readKey(dir = 'public') {
  const files = fs.readdirSync(dir).filter(f => /^[a-f0-9]{32}\.txt$/.test(f));
  if (files.length !== 1) throw new Error(`indexnow: ${files.length} key files in ${dir}, need exactly one`);
  const key = files[0].slice(0, -4);
  if (fs.readFileSync(`${dir}/${files[0]}`, 'utf8').trim() !== key) throw new Error('indexnow: the key file does not hold its own key');
  return key;
}

/** The sitemap's pages changed on or after `since` (YYYY-MM-DD). A page with no <lastmod> is never picked. */
export function changedUrls(sitemap, since) {
  return [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)]
    .map(m => ({ loc: /<loc>([^<]*)<\/loc>/.exec(m[1])?.[1], day: /<lastmod>([^<]*)<\/lastmod>/.exec(m[1])?.[1] }))
    .filter(u => u.loc && u.day && u.day >= since).map(u => u.loc);
}

export const payload = (key, urlList) => ({ host: new URL(SITE).host, key, keyLocation: `${SITE}/${key}.txt`, urlList });

async function main(args) {
  const dry = args.includes('--dry-run'), at = args.indexOf('--since');
  const since = at >= 0 ? args[at + 1] : new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(since || '')) throw new Error('indexnow: --since needs a day like 2026-12-14');
  const key = readKey();
  const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`indexnow: ${url} answered ${r.status}`); return r.text(); };
  const sitemap = await get(SITE + '/sitemap.xml');
  const listed = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1]);
  const asked = args.filter((a, i) => a.startsWith('/') && i !== at + 1).map(p => SITE + p);
  for (const u of asked) if (!listed.includes(u)) throw new Error(`indexnow: ${u} is not in the live sitemap`);
  const urls = asked.length ? asked : changedUrls(sitemap, since);
  if (!urls.length) return console.log(`indexnow: no page changed since ${since}, nothing sent`);
  console.log(`indexnow: ${urls.length} page(s)\n  ` + urls.join('\n  '));
  if (dry) return console.log('indexnow: dry run, nothing sent');
  if ((await get(`${SITE}/${key}.txt`)).trim() !== key) throw new Error('indexnow: the live key file is wrong');
  const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(payload(key, urls)) });
  if (![200, 202].includes(r.status)) throw new Error(`indexnow: refused with ${r.status}`);
  console.log(`indexnow: sent, answer ${r.status}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exit(1); });
