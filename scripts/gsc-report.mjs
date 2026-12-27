// Google Search Console, read-only: what Google says about each sitemap URL (indexed or not, and why) and the last 28 days
// of clicks and impressions per page. It never asks Google to index anything: Google's Indexing API is only for job
// postings and livestreams, so this site does not use it (the sitemap and IndexNow are how engines hear of changes).
//   GSC_SERVICE_ACCOUNT_JSON='{...}' node scripts/gsc-report.mjs [--json FILE] [--queries FILE]
// The value is a Google Cloud service account key whose email is added in Search Console (Settings > Users and
// permissions) as a Restricted user of the property below. It lives only in the repository secret of that name, never in
// a file. Scope asked for: webmasters.readonly. URL Inspection allows 2,000 URLs a day per property; the sitemap is under 100.
import fs from 'node:fs';
import crypto from 'node:crypto';

const PROPERTY = process.env.GSC_PROPERTY || 'sc-domain:inphox.net', SITE = 'https://www.inphox.net';
const raw = process.env.GSC_SERVICE_ACCOUNT_JSON;
if (!raw) { console.error('gsc-report: GSC_SERVICE_ACCOUNT_JSON is not set'); process.exit(2); }
const key = JSON.parse(raw), args = process.argv.slice(2), out = args.includes('--json') ? args[args.indexOf('--json') + 1] : '';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const claim = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 600 });
const jwt = claim + '.' + crypto.sign('RSA-SHA256', Buffer.from(claim), key.private_key).toString('base64url');
const tok = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + jwt })).json();
if (!tok.access_token) { console.error('gsc-report: Google refused the service account: ' + (tok.error_description || tok.error)); process.exit(1); }
const api = async (url, body) => {
  const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + tok.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) throw new Error(r.status + ' ' + (j.error && j.error.message));
  return j;
};
const urls = [...(await (await fetch(SITE + '/sitemap.xml')).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const day = d => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
let perf = {};
try {
  const a = await api(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(PROPERTY)}/searchAnalytics/query`, { startDate: day(30), endDate: day(2), dimensions: ['page'], rowLimit: 1000 });
  perf = Object.fromEntries((a.rows || []).map(r => [r.keys[0], { clicks: r.clicks, impressions: r.impressions, position: Math.round(r.position * 10) / 10 }]));
} catch (e) { console.error('gsc-report: search analytics: ' + e.message); process.exit(1); }
// --queries FILE: the same 28 days by page and search (what people typed to be shown each page), for the weekly report
// (scripts/search-opportunities.mjs). Google leaves out rare searches for privacy, so the rows add up to less than the page totals.
const queriesOut = args.includes('--queries') ? args[args.indexOf('--queries') + 1] : '';
if (args.includes('--queries') && (!queriesOut || queriesOut.startsWith('--'))) { console.error('gsc-report: --queries needs a file name'); process.exit(2); }
if (queriesOut) {
  try {
    const LIMIT = 5000, from = day(29), to = day(2);   // 28 days, ending two days ago (Google's numbers for the last two days are not final)
    const body = { startDate: from, endDate: to, rowLimit: LIMIT }, url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(PROPERTY)}/searchAnalytics/query`;
    const a = await api(url, { ...body, dimensions: ['page', 'query'] }), b = await api(url, { ...body, dimensions: ['page'] });
    fs.writeFileSync(queriesOut, JSON.stringify({ checked_at: new Date().toISOString(), property: PROPERTY, from, to,
      // the rows stop at the limit: when they reach it, the report says the week was cut short
      cut_short: (a.rows || []).length >= LIMIT,
      // each page's own totals: the rows below leave rare searches out, so clicks must be counted from here
      pages: (b.rows || []).map(r => ({ page: r.keys[0], clicks: r.clicks, impressions: r.impressions, position: Math.round(r.position * 10) / 10 })),
      rows: (a.rows || []).map(r => ({ page: r.keys[0], query: r.keys[1], clicks: r.clicks, impressions: r.impressions, position: Math.round(r.position * 10) / 10 })) }, null, 1) + '\n');
  } catch (e) { console.error('gsc-report: searches by page: ' + e.message); process.exit(1); }
}
const rows = [];
for (const u of urls) {
  try {
    const i = (await api('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', { inspectionUrl: u, siteUrl: PROPERTY })).inspectionResult.indexStatusResult || {};
    rows.push({ url: u, verdict: i.verdict, coverage: i.coverageState, last_crawl: i.lastCrawlTime || null, google_canonical: i.googleCanonical || null, ...(perf[u] || { clicks: 0, impressions: 0 }) });
  } catch (e) { rows.push({ url: u, verdict: 'ERROR', coverage: e.message }); }
}
if (out) fs.writeFileSync(out, JSON.stringify({ checked_at: new Date().toISOString(), property: PROPERTY, urls: rows }, null, 1) + '\n');
const indexed = rows.filter(r => r.verdict === 'PASS').length;
console.log(`gsc-report: ${indexed} of ${rows.length} sitemap URLs indexed by Google`);
for (const r of rows.filter(r => r.verdict !== 'PASS')) console.log(`  ${r.url}: ${r.coverage}`);
