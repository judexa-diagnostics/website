// Read-only audit of what a build will deploy (dist/): one row per prerendered HTML page with its title and
// description lengths, H1, canonical, hreflang count, JSON-LD types, visible word count and internal links, then the
// problems found (lengths outside 30-60 / 120-155, duplicates, missing canonicals, broken internal links).
// Usage: node scripts/seo-audit.mjs [distDir] [--json out.json]. Never fails the build; scripts/seo-check.mjs does.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const dist = path.resolve(args.find(a => !a.startsWith('--') && !a.endsWith('.json')) || 'dist');
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const unesc = s => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>');
const walk = d => fs.readdirSync(d).flatMap(f => { const p = path.join(d, f); return fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
const files = walk(dist).filter(f => !f.includes(`${path.sep}assets${path.sep}`) && !f.includes(`${path.sep}guide${path.sep}`));
const routeOf = f => { const r = '/' + path.relative(dist, f).replace(/\\/g, '/').replace(/\.html$/, ''); return r === '/index' ? '/' : r; };
const known = new Set(files.map(routeOf));
const rows = [];
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const get = re => { const m = re.exec(head); return m ? unesc(m[1]) : null; };
  const title = get(/<title>([^<]*)<\/title>/);
  const description = get(/<meta name="description" content="([^"]*)"/);
  const canonical = get(/<link rel="canonical" href="([^"]*)"/);
  const robots = get(/<meta name="robots" content="([^"]*)"/) || '';
  const hreflang = (head.match(/hreflang=/g) || []).length;
  const types = new Set();
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { const j = JSON.parse(m[1]); const visit = o => { if (Array.isArray(o)) return o.forEach(visit); if (o && typeof o === 'object') { if (o['@type']) [].concat(o['@type']).forEach(t => types.add(t)); Object.values(o).forEach(visit); } }; visit(j); } catch { types.add('INVALID'); }
  }
  const main = (html.match(/<main[\s\S]*<\/main>/) || [html])[0];
  const h1 = [...main.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map(m => unesc(m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()));
  const text = unesc(main.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' '));
  const words = text.split(/\s+/).filter(w => /[A-Za-zÀ-ÿ0-9]/.test(w)).length;
  const links = [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map(m => unesc(m[1]));
  const internal = links.filter(h => h.startsWith('/') && !h.startsWith('//') || h.startsWith('https://www.inphox.net'));
  const broken = [...new Set(internal.map(h => (h.replace('https://www.inphox.net', '') || '/').split(/[?#]/)[0].replace(/(.)\/$/, '$1') || '/')
    .filter(p => !known.has(p) && !fs.existsSync(path.join(dist, p))))];
  rows.push({ route: routeOf(f), title, titleLen: title ? title.length : 0, description, descLen: description ? description.length : 0, h1, canonical, noindex: /noindex/.test(robots), hreflang, schema: [...types].sort(), words, internalLinks: new Set(internal).size, broken });
}
rows.sort((a, b) => a.route.localeCompare(b.route));
const issues = [];
const idx = rows.filter(r => !r.noindex && r.route !== '/404');
for (const r of idx) {
  if (r.titleLen < 30 || r.titleLen > 60) issues.push(`${r.route}: title ${r.titleLen} chars`);
  if (r.descLen < 120 || r.descLen > 155) issues.push(`${r.route}: meta description ${r.descLen} chars`);
  if (!r.canonical) issues.push(`${r.route}: no canonical`);
  else if (!r.canonical.startsWith('https://www.inphox.net')) issues.push(`${r.route}: canonical ${r.canonical} is not https://www`);
  if (r.h1.length !== 1) issues.push(`${r.route}: ${r.h1.length} H1`);
  for (const b of r.broken) issues.push(`${r.route}: broken internal link ${b}`);
}
for (const key of ['title', 'description']) {
  const seen = new Map();
  for (const r of idx) { if (!r[key]) continue; if (seen.has(r[key])) issues.push(`duplicate ${key}: ${seen.get(r[key])} and ${r.route}`); else seen.set(r[key], r.route); }
}
const sm = fs.existsSync(path.join(dist, 'sitemap.xml')) ? fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8') : '';
const lastmods = (sm.match(/<lastmod>/g) || []).length, locs = (sm.match(/<loc>/g) || []).length;
if (locs && lastmods < locs) issues.push(`sitemap.xml: ${locs - lastmods} of ${locs} URLs have no <lastmod>`);
const pad = (s, n) => String(s).padEnd(n).slice(0, n);
console.log(pad('route', 34), pad('T', 3), pad('D', 4), pad('words', 6), pad('links', 5), pad('hl', 3), 'schema');
for (const r of rows) console.log(pad(r.route, 34), pad(r.titleLen, 3), pad(r.descLen, 4), pad(r.words, 6), pad(r.internalLinks, 5), pad(r.hreflang, 3), r.schema.join(',') + (r.noindex ? ' [noindex]' : ''));
console.log(`\n${rows.length} pages, ${idx.length} indexable, sitemap ${locs} URLs (${lastmods} with lastmod)`);
console.log(`${issues.length} issue(s)\n  ` + issues.join('\n  '));
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ rows, issues }, null, 2));
