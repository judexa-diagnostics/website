// Tells Bing, Yandex and the other IndexNow search engines which pages changed, so they recrawl them soon instead of
// whenever they next visit. Run it by hand after a deploy that adds or changes pages (a new blog post, say):
//
//   npm run indexnow                                   every URL in the live sitemap
//   npm run indexnow -- https://www.inphox.net/blog/x   only these URLs
//
// The key is public by design: IndexNow checks it by fetching https://www.inphox.net/<key>.txt (public/<key>.txt).
// It proves only that the site owner sent the ping; it unlocks nothing. Google does not use IndexNow: after a new
// post, use Search Console's URL Inspection, then Request indexing (PUBLISHING.md).
const SITE = 'https://www.inphox.net';
const KEY = '5d1e413107b3d79c865166b8a97161b0';

let urls = process.argv.slice(2).filter(u => u.startsWith(SITE + '/') || u === SITE);
if (!urls.length) {
  const res = await fetch(SITE + '/sitemap.xml');
  if (!res.ok) throw new Error('indexnow: could not read the sitemap: HTTP ' + res.status);
  urls = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'www.inphox.net', key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls })
});
// 200 and 202 both mean accepted; 403 means the key file is not live yet (deploy first).
console.log(`indexnow: sent ${urls.length} URL(s), HTTP ${res.status}`);
if (res.status >= 300) process.exit(1);
