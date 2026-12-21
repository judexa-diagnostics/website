// Checks the live site the way a search engine meets it: every URL in https://www.inphox.net/sitemap.xml must answer 200,
// name itself as canonical, not say noindex, and have a title and a description. Exit 1 lists what is wrong.
//   node scripts/url-monitor.mjs              check production
//   node scripts/url-monitor.mjs --json FILE  also write the result (one row per URL) for the publishing manifest
// Run by .github/workflows/after-deploy.yml after every production deploy and once a day.
import fs from 'node:fs';

const SITE = 'https://www.inphox.net';
const args = process.argv.slice(2), out = args.includes('--json') ? args[args.indexOf('--json') + 1] : '';
const get = async u => { try { const r = await fetch(u, { redirect: 'manual' }); return { status: r.status, text: r.status === 200 ? await r.text() : '' }; } catch (e) { return { status: 0, text: '', error: e.message }; } };
const map = await get(SITE + '/sitemap.xml');
if (map.status !== 200) { console.error('url-monitor: sitemap.xml answers ' + map.status); process.exit(1); }
const urls = [...map.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const rows = [], bad = [];
for (let i = 0; i < urls.length; i += 8) {
  await Promise.all(urls.slice(i, i + 8).map(async u => {
    const r = await get(u), head = r.text.slice(0, r.text.indexOf('</head>'));
    const canonical = (head.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || '';
    const title = (head.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    const problems = [];
    if (r.status !== 200) problems.push('answers ' + (r.status || r.error));
    else {
      if (canonical !== u) problems.push('canonical is ' + (canonical || 'missing'));
      if (/<meta name="robots" content="[^"]*noindex/.test(head)) problems.push('noindex');
      if (!title) problems.push('no title');
      if (!/<meta name="description" content="[^"]+"/.test(head)) problems.push('no description');
    }
    rows.push({ url: u, status: r.status, canonical, title, ok: !problems.length, problems });
    if (problems.length) bad.push(u + ': ' + problems.join(', '));
  }));
}
rows.sort((a, b) => urls.indexOf(a.url) - urls.indexOf(b.url));
if (out) fs.writeFileSync(out, JSON.stringify({ checked_at: new Date().toISOString(), site: SITE, urls: rows }, null, 1) + '\n');
for (const b of bad) console.error('url-monitor: ' + b);
console.log(`url-monitor: ${rows.length} sitemap URLs, ${bad.length} with a problem`);
process.exit(bad.length ? 1 : 0);
