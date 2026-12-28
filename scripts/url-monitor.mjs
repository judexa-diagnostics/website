// Checks the live site the way a search engine meets it: every URL in https://www.inphox.net/sitemap.xml must answer 200,
// name itself as canonical, not say noindex, and have a title and a description. Then a small crawl from those pages:
// robots.txt (named search and answer engine crawlers too), llms.txt, one title / H1 / canonical per page, duplicate titles and descriptions, JSON-LD, hreflang, lastmod, internal
// links, a made-up address (must be a 404) and the other addresses of the home page (must redirect in one hop).
//   node scripts/url-monitor.mjs              check production
//   node scripts/url-monitor.mjs --json FILE  also write the result (one row per URL) for the publishing manifest
// Exit 0: no errors (warnings are listed, they do not fail). Exit 1 lists what is wrong. Exit 2: the site could not be
// reached at all, which says nothing about its pages. In GitHub Actions the result is also written to the run's summary.
// Bounded (LIMITS below): GET only, only the site's own addresses, a redirect to anywhere else is never followed.
// Run by .github/workflows/after-deploy.yml after every production deploy and once a day. scripts/seo-check.mjs checks
// the build before it ships; this checks what is really being served.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

export const SITE = 'https://www.inphox.net';
export const LIMITS = {
  concurrency: 8,
  timeoutMs: 15_000,      // one request
  maxLinks: 300,          // distinct link targets that are not in the sitemap
  maxRequests: 1000,      // the whole run, retries and redirects included
  maxMs: 5 * 60_000,      // no new request after this (the workflow job stops at 10 minutes)
};
const MAX_HOPS = 5;
const USER_AGENT = 'inphox-site-monitor/1.0 (the site\'s own monitor; +https://www.inphox.net/)';
const MISSING_PATHS = ['/url-monitor-no-such-page', '/blog/url-monitor-no-such-page'];

/** The address to check: production, or a stand-in on this machine for the tests. Never another host. */
export function checkBase(base) {
  if (!base || base === SITE) return SITE;
  if (/^http:\/\/127\.0\.0\.1(:\d+)?$/.test(base)) return base;
  throw new Error('the base may only be ' + SITE + ' or http://127.0.0.1:PORT');
}

// ---- Reading what the site sends (pure) ----

const ENTITIES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };
const unesc = s => s.replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|(amp|quot|apos|lt|gt));/gi, (all, hex, dec, name) => {
  if (name) return ENTITIES[name.toLowerCase()];
  const code = hex ? parseInt(hex, 16) : Number(dec);
  return code <= 0x10ffff ? String.fromCodePoint(code) : all;
});

/** The attributes of every <name ...> tag, in any order and with either quote. */
function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}(?=[\\s/>])((?:"[^"]*"|'[^']*'|[^'">])*)>`, 'gi'))].map(m => {
    const attrs = {};
    for (const a of m[1].matchAll(/([^\s=/"'>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
      attrs[a[1].toLowerCase()] ??= unesc(a[2] ?? a[3] ?? a[4] ?? '').trim();
    }
    return attrs;
  });
}

/** Whether a robots meta tag or X-Robots-Tag header keeps the page out of search ("max-image-preview:none" does not). */
const saysNoindex = value => value.toLowerCase().split(',').some(p => /^(?:[\w-]+:\s*)?(noindex|none)$/.test(p.trim()) && !/^max-/.test(p.trim()));

/** What the monitor needs from one page. */
export function parsePage(html, robotsHeader = '') {
  const cut = html.search(/<\/head>/i), rawHead = cut < 0 ? html : html.slice(0, cut);
  const plain = s => s.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/gi, ' ');
  const head = plain(rawHead), whole = plain(html), metas = tags(head, 'meta'), links = tags(head, 'link');
  const meta = name => metas.filter(m => (m.name || '').toLowerCase() === name).map(m => m.content || '');
  const rel = (l, name) => (l.rel || '').toLowerCase().split(/\s+/).includes(name);
  const jsonLdErrors = [];
  for (const m of html.replace(/<!--[\s\S]*?-->/g, ' ').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/\btype\s*=\s*["']?application\/ld\+json/i.test(m[1])) continue;
    try { JSON.parse(m[2]); } catch (e) { jsonLdErrors.push(e.message); }
  }
  return {
    lang: (tags(html, 'html')[0] || {}).lang || '',
    // <svg> may carry its own <title>; only the document's head counts.
    titles: [...head.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/gi)].map(m => unesc(m[1]).replace(/\s+/g, ' ').trim()),
    descriptions: meta('description'),
    canonicals: links.filter(l => rel(l, 'canonical')).map(l => l.href || ''),
    noindex: [...meta('robots'), ...meta('googlebot'), robotsHeader].some(saysNoindex),
    h1: (whole.match(/<h1[\s>]/gi) || []).length,
    alternates: links.filter(l => rel(l, 'alternate') && l.hreflang).map(l => ({ lang: l.hreflang, href: l.href || '' })),
    hrefs: tags(whole, 'a').filter(a => a.href).map(a => a.href),
    jsonLdErrors,
  };
}

/** What is wrong with one sitemap URL's own answer. Every one is an error: the build already refuses to ship them. */
export function judgePage(url, res, page) {
  if (res.status !== 200) return ['answers ' + (res.status || res.error)];
  const problems = [];
  if (page.canonicals.length > 1) problems.push(page.canonicals.length + ' canonicals');
  else if (page.canonicals[0] !== url) problems.push('canonical is ' + (page.canonicals[0] || 'missing'));
  if (page.noindex) problems.push('noindex');
  if (page.titles.length > 1) problems.push(page.titles.length + ' titles');
  else if (!page.titles[0]) problems.push('no title');
  if (!page.descriptions[0]) problems.push('no description');
  if (page.h1 !== 1) problems.push(page.h1 + ' H1 headings');
  for (const e of page.jsonLdErrors) problems.push('JSON-LD does not parse: ' + e);
  return problems;
}

/** robots.txt must not keep every crawler out, and must name the sitemap. */
export function judgeRobots(text, sitemapUrl) {
  const everyone = [], sitemaps = [];
  let agents = [], inRules = false;
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i.exec(line.replace(/#.*/, ''));
    if (!m) continue;
    const key = m[1].toLowerCase(), value = m[2];
    if (key === 'sitemap') sitemaps.push(value);
    else if (key === 'user-agent') { if (inRules) { agents = []; inRules = false; } agents.push(value); }
    else if (key === 'allow' || key === 'disallow') { inRules = true; if (agents.includes('*')) everyone.push([key, value]); }
  }
  const whole = key => everyone.some(([k, v]) => k === key && (v === '/' || v === '/*'));
  const problems = [];
  if (whole('disallow') && !whole('allow')) problems.push('disallows the whole site for all crawlers');
  if (!sitemaps.includes(sitemapUrl)) problems.push('does not name the sitemap ' + sitemapUrl);
  return problems;
}

// The crawlers of the search and answer engines the site wants to be read by (robots.txt names them on purpose).
export const ANSWER_ENGINES = ['Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'];

/** The crawlers of ANSWER_ENGINES that robots.txt keeps out of the whole site: by their own group, else by the one for all. */
export function closedToAnswerEngines(text) {
  const groups = new Map();
  let agents = [], inRules = false;
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i.exec(line.replace(/#.*/, ''));
    if (!m) continue;
    const key = m[1].toLowerCase(), value = m[2];
    if (key === 'user-agent') { if (inRules) { agents = []; inRules = false; } agents.push(value.toLowerCase()); }
    else if (key === 'allow' || key === 'disallow') { inRules = true; for (const a of agents) groups.set(a, [...(groups.get(a) || []), [key, value]]); }
  }
  const shut = rules => { const whole = k => rules.some(([key, v]) => key === k && (v === '/' || v === '/*')); return whole('disallow') && !whole('allow'); };
  return ANSWER_ENGINES.filter(name => { const own = groups.get(name.toLowerCase()); return shut(own || groups.get('*') || []); });
}

/** llms.txt, the plain list of pages for answer engines: it must start with a "# " title line, and every address it names
 *  on this site must be a page of the sitemap (a page taken down must not stay recommended). Returns problems. */
export function judgeLlms(text, site, listed) {
  const problems = [];
  if (!/^# \S/.test(text.trimStart())) problems.push('does not start with a "# " title line');
  const named = [...new Set([...text.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map(m => m[1]))];
  const ours = named.filter(u => URL.canParse(u) && new URL(u).origin === site);
  if (!ours.length) problems.push('names no page of this site');
  const gone = ours.filter(u => !listed.has(u.replace(/#.*$/, '')));
  if (gone.length) problems.push(`names ${gone.length} address(es) that are not in the sitemap: ${gone.slice(0, 5).join(', ')}${gone.length > 5 ? ', ...' : ''}`);
  return problems;
}

/** One entry per <url> of the sitemap. */
export function parseSitemap(xml) {
  const entries = (xml.match(/<url>[\s\S]*?<\/url>/g) || []).map(block => ({
    url: unesc((/<loc>\s*([^<]+?)\s*<\/loc>/.exec(block) || [])[1] || ''),
    lastmod: (/<lastmod>\s*([^<]+?)\s*<\/lastmod>/.exec(block) || [])[1] || '',
    alternates: tags(block, 'xhtml:link').filter(l => l.hreflang).map(l => ({ lang: l.hreflang, href: l.href || '' })),
  })).filter(e => e.url);
  return [...new Map(entries.map(e => [e.url, e])).values()];
}

/** The same-site page a link goes to, without its #part and ?query (the pages are static files), or '' for any other link. */
export function internalTarget(href, from) {
  let u;
  try { u = new URL(href, from); } catch { return ''; }
  return u.origin === new URL(from).origin ? u.origin + u.pathname : '';
}

const list = (items, n = 3) => items.slice(0, n).join(', ') + (items.length > n ? ` and ${items.length - n} more` : '');

/** Two pages in one language with the same title or description (a page and its translation may share one). */
export function findDuplicates(pages) {
  const findings = [];
  for (const [what, key] of [['title', 'titles'], ['description', 'descriptions']]) {
    const seen = new Map();
    for (const { url, page } of pages) {
      const value = page[key][0];
      if (!value) continue;
      const k = page.lang + '|' + value;
      seen.set(k, [...(seen.get(k) || []), url]);
    }
    for (const urls of seen.values()) {
      if (urls.length > 1) findings.push({ severity: 'warning', check: 'duplicate-' + what, url: urls[0], message: `same ${what} as ${list(urls.slice(1))}` });
    }
  }
  return findings;
}

/** A followed address: did it end on a page, and how directly? null when all is well. */
export function judgeTarget({ hops, status, error, offsite, end }) {
  if (offsite) return { severity: 'warning', message: `redirects off the site to ${end} (not followed)` };
  if (status !== 200) return { severity: 'error', message: `answers ${status || error}` + (hops ? ` after ${hops} redirect(s), at ${end}` : '') };
  if (hops > 1) return { severity: 'error', message: `goes through a chain of ${hops} redirects to ${end}` };
  if (hops === 1) return { severity: 'warning', message: `redirects to ${end}: link there directly` };
  return null;
}

/** Another address of a page: it must redirect to the page itself, in one hop. */
export function judgeVariant({ hops, status, error, end }, to) {
  if (!hops && !status) return { severity: 'warning', message: `could not be checked: ${error}` };
  if (!hops) return { severity: 'error', message: `answers ${status}, it should redirect to ${to}` };
  if (end !== to) return { severity: 'error', message: `redirects to ${end}, not to ${to}` };
  if (status !== 200) return { severity: 'error', message: `redirects to ${to}, which answers ${status || error}` };
  if (hops > 1) return { severity: 'warning', message: `takes ${hops} redirects to reach ${to}, it should take one` };
  return null;
}

/** A page that does not exist must say so: any other answer lets made-up addresses into search. */
export function judgeMissing({ status, error }) {
  if (status === 404 || status === 410) return null;
  if (!status) return { severity: 'warning', message: `could not be checked: ${error}` };
  return { severity: 'error', message: `a made-up address answers ${status}, not 404` + (status === 200 ? ' (soft 404)' : '') };
}

// ---- The crawl ----

/** The other addresses of the home page. The Spanish home page stands in for the trailing slash: "/" always has one. */
function homeVariants(site, listed) {
  const out = listed.has(site + '/es') ? [{ from: site + '/es/', to: site + '/es' }] : [];
  if (site === SITE) for (const from of ['http://www.inphox.net/', 'https://inphox.net/', 'http://inphox.net/']) out.push({ from, to: SITE + '/' });
  return out;
}

async function pool(items, size, work) {
  const queue = items.entries();
  await Promise.all(Array.from({ length: size }, async () => { for (const [, item] of queue) await work(item); }));
}

/**
 * Runs every check. `rows` is one row per sitemap URL (null when the sitemap could not be read), `findings` is everything
 * found, `crawl` the summary. `variants` replaces the home page's other addresses in the tests.
 */
export async function crawl({ base, limits = {}, variants } = {}) {
  const site = checkBase(base), max = { ...LIMITS, ...limits }, started = Date.now();
  const origins = new Set(site === SITE ? [SITE, 'http://www.inphox.net', 'https://inphox.net', 'http://inphox.net'] : [site]);
  const findings = [];
  const add = (severity, check, url, message) => findings.push({ severity, check, url, message });
  let requests = 0, linksChecked = 0, cutShort = false;

  const spent = () => requests >= max.maxRequests || Date.now() - started >= max.maxMs;
  async function getOnce(url, wantText) {
    if (!origins.has(new URL(url).origin)) throw new Error('refusing to fetch ' + url);
    if (spent()) { cutShort = true; return { status: 0, text: '', robots: '', location: '', skipped: true, error: 'not checked, the run reached its request or time limit' }; }
    requests++;
    try {
      const r = await fetch(url, { redirect: 'manual', headers: { 'user-agent': USER_AGENT }, signal: AbortSignal.timeout(max.timeoutMs) });
      let text = '';
      if (wantText && r.status === 200) text = await r.text();
      else await r.body?.cancel();
      return { status: r.status, text, robots: r.headers.get('x-robots-tag') || '', location: r.headers.get('location') || '' };
    } catch (e) {
      const error = e.name === 'TimeoutError' ? `nothing within ${max.timeoutMs / 1000} s` : 'nothing (' + (e.cause?.code || e.cause?.message || e.message) + ')';
      return { status: 0, text: '', robots: '', location: '', error };
    }
  }
  /** One GET, tried once more when no answer came, so a single lost connection does not fail the run. */
  async function get(url, wantText = false) {
    const r = await getOnce(url, wantText);
    if (r.status || r.skipped) return r;
    const again = await getOnce(url, wantText);
    return again.skipped ? r : again;
  }
  /** Follows redirects by hand, only within the site's own addresses. */
  async function follow(url) {
    for (let hops = 0, at = url; ; hops++) {
      const r = await get(at);
      if (r.status < 300 || r.status >= 400 || !r.location) return { ...r, hops, end: at };
      let next;
      try { next = new URL(r.location, at); } catch { return { ...r, hops, end: at }; }
      next.hash = '';
      if (!origins.has(next.origin)) return { ...r, hops: hops + 1, end: next.origin + next.pathname, offsite: true };
      if (hops >= MAX_HOPS) return { ...r, hops: hops + 1, end: next.href };
      at = next.href;
    }
  }
  const finish = (rows, unreachable = false) => {
    const errors = findings.filter(f => f.severity === 'error').length;
    return {
      rows, findings,
      crawl: {
        outcome: unreachable ? 'unreachable' : errors ? 'problems' : 'ok',
        pages: rows ? rows.length : 0, links_checked: linksChecked, errors, warnings: findings.length - errors,
        cut_short: cutShort, requests, duration_ms: Date.now() - started,
      },
    };
  };

  const [robots, map] = await Promise.all([get(site + '/robots.txt', true), get(site + '/sitemap.xml', true)]);
  if (!robots.status && !map.status) {
    add('error', 'unreachable', site, 'the site could not be reached: it answers ' + map.error);
    return finish(null, true);
  }
  if (robots.status !== 200) add('error', 'robots', site + '/robots.txt', 'answers ' + (robots.status || robots.error));
  else {
    const said = judgeRobots(robots.text, site + '/sitemap.xml');
    for (const p of said) add('error', 'robots', site + '/robots.txt', p);
    // shut to everyone is said once, above; this names a search or answer engine shut out on its own
    const shut = said.some(p => p.startsWith('disallows the whole site')) ? [] : closedToAnswerEngines(robots.text);
    if (shut.length) add('error', 'answer-engines', site + '/robots.txt', 'keeps out ' + shut.join(', '));
  }
  if (map.status !== 200) {
    add('error', 'sitemap', site + '/sitemap.xml', 'answers ' + (map.status || map.error));
    return finish(null);
  }
  const entries = parseSitemap(map.text), listed = new Set(entries.map(e => e.url));
  if (!entries.length) add('error', 'sitemap', site + '/sitemap.xml', 'lists no pages');
  const undated = entries.filter(e => !/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(e.lastmod)).map(e => e.url);
  if (undated.length) add('warning', 'lastmod', site + '/sitemap.xml', `${undated.length} URL(s) without a lastmod date: ${list(undated)}`);

  // Every page of the sitemap.
  const byUrl = new Map(), pages = [], unchecked = [];
  await pool(entries, max.concurrency, async ({ url }) => {
    if (!URL.canParse(url) || new URL(url).origin !== site) {
      byUrl.set(url, { url, status: 0, canonical: '', title: '', ok: false, problems: ['is not on ' + site] });
      return;
    }
    const r = await get(url, true);
    if (r.skipped) { unchecked.push(url); return; }
    const page = r.status === 200 ? parsePage(r.text, r.robots) : null, problems = judgePage(url, r, page);
    if (page) pages.push({ url, page });
    byUrl.set(url, { url, status: r.status, canonical: page?.canonicals[0] || '', title: page?.titles[0] || '', ok: !problems.length, problems });
  });
  const order = new Map(entries.map((e, i) => [e.url, i]));
  pages.sort((a, b) => order.get(a.url) - order.get(b.url));
  const rows = entries.map(e => byUrl.get(e.url)).filter(Boolean);
  for (const row of rows) for (const p of row.problems) add('error', 'page', row.url, p);
  if (unchecked.length) {
    add('error', 'cut-short', site + '/sitemap.xml', `${unchecked.length} sitemap URL(s) were not checked: the run reached its request or time limit`);
  }
  if (rows.length && !pages.length && rows.every(r => !r.status)) return finish(rows, true);
  findings.push(...findDuplicates(pages));

  // The list of pages for answer engines, after the pages themselves (they come first in the budget). One request; a
  // missing or stale list is a warning, not a failed run. Not asked when the sitemap lists nothing to compare it with.
  if (entries.length) {
    const llms = await get(site + '/llms.txt', true);
    if (llms.skipped) { /* the limit was reached: said once, by cut-short */ }
    else if (llms.status !== 200) add('warning', 'answer-engines', site + '/llms.txt', 'answers ' + (llms.status || llms.error));
    else for (const p of judgeLlms(llms.text, site, listed)) add('warning', 'answer-engines', site + '/llms.txt', p);
  }

  // Other addresses first: they are few, so the link check can not use up the budget before them.
  const others = [
    ...MISSING_PATHS.map(p => ({ url: site + p, check: 'soft-404', run: async u => judgeMissing(await get(u)) })),
    ...(variants || homeVariants(site, listed)).map(v => ({ url: v.from, check: 'home-redirect', run: async u => judgeVariant(await follow(u), v.to) })),
  ];
  await pool(others, max.concurrency, async o => { const f = await o.run(o.url); if (f) add(f.severity, o.check, o.url, f.message); });

  // Where the pages link to, and their hreflang alternates. A sitemap URL was checked above; the rest are asked once each.
  const targets = new Map(), offsite = new Map();
  const note = (map_, key, from) => { if (!map_.has(key)) map_.set(key, new Set()); map_.get(key).add(from); };
  const alternates = [...entries.map(e => ({ url: e.url, list: e.alternates })), ...pages.map(p => ({ url: p.url, list: p.page.alternates }))];
  for (const { url, list: alts } of alternates) {
    if (!URL.canParse(url)) continue;
    for (const { lang, href } of alts) { const t = internalTarget(href, url); note(t ? targets : offsite, t || href, `${url} (hreflang ${lang})`); }
  }
  for (const [href, from] of offsite) add('warning', 'hreflang', href || '(empty)', `is not a page of this site, named by ${list([...from])}`);
  for (const { url, page } of pages) for (const href of page.hrefs) { const t = internalTarget(href, url); if (t) note(targets, t, url); }
  const extra = [...targets.keys()].filter(t => !listed.has(t)), asked = extra.slice(0, max.maxLinks);
  linksChecked = targets.size - extra.length;
  await pool(asked, max.concurrency, async target => {
    const r = await follow(target);
    if (r.skipped) return;
    linksChecked++;
    const f = judgeTarget(r);
    if (f) add(f.severity, 'link', target, `${f.message}; linked from ${list([...targets.get(target)])}`);
  });
  const left = targets.size - linksChecked;
  if (left) {
    cutShort = true;
    add('warning', 'cut-short', site, `${left} of ${targets.size} link targets were not checked: the run reached its limit`);
  }
  return finish(rows);
}

// ---- Reporting ----

const oneLine = s => String(s).replace(/\s+/g, ' ').trim();
// Text from the site goes into the run summary as text, never as markup.
const cell = s => oneLine(s).replace(/[&<>|`*_[\]\\]/g, c => `&#${c.codePointAt(0)};`);

/** The summary of one run, for the GitHub Actions run page. */
export function summaryMarkdown({ crawl: c, findings }, site, checkedAt, maxRows = 100) {
  const verdict = { ok: 'No errors', problems: 'Errors found', unreachable: 'The site could not be reached' }[c.outcome];
  const lines = [`## Live site crawl: ${verdict}`, '', `${site}, ${checkedAt}`, '',
    '| Pages | Links checked | Errors | Warnings | Cut short | Requests | Seconds |', '| --- | --- | --- | --- | --- | --- | --- |',
    `| ${c.pages} | ${c.links_checked} | ${c.errors} | ${c.warnings} | ${c.cut_short ? 'yes' : 'no'} | ${c.requests} | ${(c.duration_ms / 1000).toFixed(1)} |`, ''];
  if (findings.length) {
    lines.push('| Severity | Check | Address | Finding |', '| --- | --- | --- | --- |');
    for (const f of bySeverity(findings).slice(0, maxRows)) lines.push(`| ${f.severity} | ${f.check} | ${cell(f.url)} | ${cell(f.message)} |`);
    if (findings.length > maxRows) lines.push('', `${findings.length - maxRows} more in the log.`);
    lines.push('');
  }
  return lines.join('\n') + '\n';
}
const bySeverity = findings => [...findings].sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'error' ? -1 : 1));

async function main() {
  const args = process.argv.slice(2), out = args.includes('--json') ? args[args.indexOf('--json') + 1] : '';
  const site = checkBase(process.env.URL_MONITOR_BASE);
  const result = await crawl({ base: site }), { rows, findings, crawl: c } = result, checkedAt = new Date().toISOString();
  // Without a sitemap there is no row to report, so no file: an empty list would read as "no page is live".
  if (out && rows) fs.writeFileSync(out, JSON.stringify({ checked_at: checkedAt, site, urls: rows, crawl: c, findings: bySeverity(findings) }, null, 1) + '\n');
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summaryMarkdown(result, site, checkedAt));
  for (const f of bySeverity(findings)) console.error(`url-monitor: ${f.severity}: ${oneLine(f.url)}: ${oneLine(f.message)}`);
  if (rows) console.log(`url-monitor: ${rows.length} sitemap URLs, ${rows.filter(r => !r.ok).length} with a problem`);
  console.log(`url-monitor: ${c.outcome}: ${c.errors} error(s), ${c.warnings} warning(s), ${c.links_checked} link targets checked, ${c.requests} requests in ${(c.duration_ms / 1000).toFixed(1)} s${c.cut_short ? ', CUT SHORT' : ''}`);
  process.exitCode = c.outcome === 'unreachable' ? 2 : c.errors ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) await main();
