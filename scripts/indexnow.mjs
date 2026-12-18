// Tells IndexNow (Bing, and through it ChatGPT search and Copilot; also Yandex, Seznam, Naver) which URLs changed, so
// they are re-crawled within hours instead of weeks. The key below is public by design: it is served at
// https://www.inphox.net/ab5591c7c3aae5b60a80eb87ef3af71e.txt so the engines can check the ping came from the site's owner.
//
//   node scripts/indexnow.mjs                 dry run: list the URLs whose lastmod is today (src/lastmod.json)
//   node scripts/indexnow.mjs --since 2026-12-18
//   node scripts/indexnow.mjs --send          send them (run after the production deploy is live, never before)
//   node scripts/indexnow.mjs --send https://www.inphox.net/diagnostics ...   send exactly these
// Never run --send against a preview: IndexNow should only hear about URLs that are live on www.inphox.net.
import fs from 'node:fs';
import path from 'node:path';

export const KEY = 'ab5591c7c3aae5b60a80eb87ef3af71e';
const HOST = 'www.inphox.net', SITE = 'https://' + HOST;
const args = process.argv.slice(2);
const send = args.includes('--send');
const since = args.includes('--since') ? args[args.indexOf('--since') + 1] : new Date().toISOString().slice(0, 10);
let urls = args.filter(a => a.startsWith('https://'));
if (!urls.length) {
  const lastmod = JSON.parse(fs.readFileSync(path.resolve('src/lastmod.json'), 'utf8'));
  urls = Object.entries(lastmod).filter(([, v]) => v.date >= since).map(([p]) => SITE + (p === '/' ? '/' : p));
}
if (urls.some(u => new URL(u).host !== HOST)) { console.error('indexnow: every URL must be on ' + HOST); process.exit(1); }
if (!fs.existsSync(path.resolve('public', KEY + '.txt'))) { console.error('indexnow: public/' + KEY + '.txt is missing'); process.exit(1); }
console.log(`indexnow: ${urls.length} URL(s) changed since ${since}`);
for (const u of urls) console.log('  ' + u);
if (!send) { console.log('indexnow: dry run. Add --send after the production deploy is live.'); process.exit(0); }
const body = { host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls.slice(0, 10000) };
const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
console.log(`indexnow: ${res.status} ${res.statusText}`, res.status === 200 || res.status === 202 ? '(accepted)' : await res.text());
process.exit(res.ok ? 0 : 1);
