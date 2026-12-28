// scripts/url-monitor.mjs: the daily crawl of the live site. Each case runs the real crawl against a small stand-in site
// on 127.0.0.1 that is healthy except for the one thing under test. Run with `npm test`.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, checkBase, crawl, judgeRobots, closedToAnswerEngines, judgeLlms, parsePage, summaryMarkdown } from '../scripts/url-monitor.mjs';

const script = join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'url-monitor.mjs');
const PATHS = ['/', '/es', '/about'];

const pageHtml = (base, path, o = {}) => `<!DOCTYPE html><html lang="${path === '/es' ? 'es' : 'en'}"><head>
<title>${o.title ?? 'Page ' + path}</title><meta name="description" content="${o.description ?? 'About ' + path}">
<meta name="robots" content="${o.robots ?? 'index, follow, max-image-preview:none'}">
<link rel="canonical" href="${o.canonical ?? base + path}">${o.head ?? ''}
<script type="application/ld+json">${o.jsonLd ?? '{"@type":"WebPage"}'}</script></head>
<body><!-- <a href="/commented-out">x</a> --><svg><title>icon</title></svg><h1>Hi</h1>
<a href="/">Home</a><a class="x" href='/about?a=1&amp;b=2#part'>About</a><a href="/es">ES</a>
<a href="https://example.com/">Elsewhere</a><a href="mailto:a@example.com">Mail</a>${o.body ?? ''}</body></html>`;

/** Starts a healthy site; `change(routes, base)` breaks it. A route is { status, body, headers } or 'hang'. */
async function withSite(change, run) {
  const seen = [], routes = {};
  const server = http.createServer((req, res) => {
    seen.push({ method: req.method, url: req.url, agent: req.headers['user-agent'] });
    const r = routes[req.url] || routes['*'] || { status: 404, body: 'not found' };
    if (r === 'hang') return;
    res.writeHead(r.status || 200, r.headers || {});
    res.end(r.body || '');
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const base = `http://127.0.0.1:${server.address().port}`;
  routes['/robots.txt'] = { body: `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n` };
  routes['/llms.txt'] = { body: `# The site\n\n- [Home](${base}/): the home page\n` };
  routes['/sitemap.xml'] = { body: `<urlset>${PATHS.map(p => `<url><loc>${base + p}</loc><lastmod>2026-12-01</lastmod></url>`).join('')}</urlset>` };
  for (const p of PATHS) routes[p] = { body: pageHtml(base, p) };
  routes['/es/'] = { status: 308, headers: { location: '/es' } };
  change?.(routes, base);
  try { return await run(base, seen); } finally { server.closeAllConnections(); await new Promise(done => server.close(done)); }
}

/** The crawl of a site changed by `change`: its result, with findings as short "severity check path: message" lines. */
const crawlOf = (change, options = {}) => withSite(change, async (base, seen) => {
  const { variants, ...limits } = options;
  const result = await crawl({ base, limits, variants: variants?.(base) });
  return { ...result, seen, lines: result.findings.map(f => `${f.severity} ${f.check} ${f.url.replace(base, '')}: ${f.message.replaceAll(base, '')}`) };
});
const page = (path, o) => (routes, base) => { routes[path] = { body: pageHtml(base, path, o) }; };

/** The script itself, as the workflow runs it. */
async function runScript(base, args = [], env = {}) {
  const child = spawn(process.execPath, [script, ...args], { env: { ...process.env, GITHUB_STEP_SUMMARY: '', URL_MONITOR_BASE: base, ...env } });
  let output = '';
  child.stdout.on('data', d => { output += d; });
  child.stderr.on('data', d => { output += d; });
  const code = await new Promise(done => child.on('close', done));
  return { code, output };
}

describe('a healthy site', () => {
  test('passes with no findings, using only polite GETs to its own address', async () => {
    const r = await crawlOf();
    assert.deepEqual(r.lines, []);
    assert.equal(r.crawl.outcome, 'ok');
    assert.equal(r.crawl.cut_short, false);
    assert.equal(r.crawl.pages, 3);
    assert.equal(r.crawl.links_checked, 3);
    assert.equal(r.crawl.requests, r.seen.length);
    assert.ok(r.seen.every(s => s.method === 'GET' && s.agent.includes('monitor')));
    assert.ok(!r.seen.some(s => s.url === '/commented-out'));
    assert.deepEqual(Object.keys(r.rows[0]), ['url', 'status', 'canonical', 'title', 'ok', 'problems']);
  });

  test('a page and its translation may share a title', async () => {
    const r = await crawlOf((routes, base) => { page('/', { title: 'Same' })(routes, base); page('/es', { title: 'Same' })(routes, base); });
    assert.deepEqual(r.lines, []);
  });
});

describe('a page that is wrong', () => {
  const cases = [
    ['a 404', routes => { delete routes['/about']; }, 'answers 404'],
    ['noindex', page('/about', { robots: 'noindex, follow' }), 'noindex'],
    ['noindex in a header', (routes, base) => { routes['/about'] = { body: pageHtml(base, '/about'), headers: { 'x-robots-tag': 'noindex' } }; }, 'noindex'],
    ['another canonical', page('/about', { canonical: 'https://example.com/' }), 'canonical is https://example.com/'],
    ['two canonicals', page('/about', { head: '<link href="/x" rel="canonical">' }), '2 canonicals'],
    ['two titles', page('/about', { head: '<title>Again</title>' }), '2 titles'],
    ['no title', page('/about', { title: '' }), 'no title'],
    ['no description', page('/about', { description: '' }), 'no description'],
    ['two H1', page('/about', { body: '<h1 class="b">Again</h1>' }), '2 H1 headings'],
  ];
  for (const [name, change, problem] of cases) {
    test(`${name} is an error on its row`, async () => {
      const r = await crawlOf(change);
      assert.deepEqual(r.lines, ['error page /about: ' + problem]);
      const row = r.rows.find(x => x.url.endsWith('/about'));
      assert.equal(row.ok, false);
      assert.deepEqual(r.rows.filter(x => x.ok).length, 2);
      assert.equal(r.crawl.outcome, 'problems');
    });
  }

  test('JSON-LD that does not parse is an error', async () => {
    const r = await crawlOf(page('/about', { jsonLd: '{"@type":' }));
    assert.equal(r.lines.length, 1);
    assert.match(r.lines[0], /^error page \/about: JSON-LD does not parse/);
  });

  test('duplicate titles and descriptions in one language are warnings', async () => {
    const r = await crawlOf(page('/about', { title: 'Page /', description: 'About /' }));
    assert.deepEqual(r.lines, ['warning duplicate-title /: same title as /about', 'warning duplicate-description /: same description as /about']);
    assert.equal(r.crawl.outcome, 'ok');
  });

  test('no lastmod is a warning', async () => {
    const r = await crawlOf(routes => { routes['/sitemap.xml'].body = routes['/sitemap.xml'].body.replace('<lastmod>2026-12-01</lastmod>', ''); });
    assert.deepEqual(r.lines, ['warning lastmod /sitemap.xml: 1 URL(s) without a lastmod date: /']);
  });
});

describe('links', () => {
  test('a broken link is an error that names the page it is on, and is asked for once', async () => {
    const r = await crawlOf((routes, base) => { for (const p of PATHS) page(p, { body: '<a href="/gone">x</a><a href="/gone#a">y</a>' })(routes, base); });
    assert.deepEqual(r.lines, ['error link /gone: answers 404; linked from /, /es, /about']);
    assert.equal(r.seen.filter(s => s.url === '/gone').length, 1);
    assert.ok(r.rows.every(x => x.ok), 'the pages themselves are fine');
  });

  test('a page outside the sitemap that answers 200 is fine', async () => {
    const r = await crawlOf((routes, base) => { routes['/file.pdf'] = { body: 'pdf' }; page('/', { body: '<a href="/file.pdf">x</a>' })(routes, base); });
    assert.deepEqual(r.lines, []);
    assert.equal(r.crawl.links_checked, 4);
  });

  test('one redirect is a warning, a chain is an error, a loop ends', async () => {
    const to = location => ({ status: 308, headers: { location } });
    const r = await crawlOf((routes, base) => {
      Object.assign(routes, { '/old': to('/about'), '/older': to('/old'), '/loop': to('/loop') });
      page('/', { body: '<a href="/old">1</a><a href="/older">2</a><a href="/loop">3</a>' })(routes, base);
    });
    assert.deepEqual(r.lines.sort(), [
      'error link /loop: answers 308 after 6 redirect(s), at /loop; linked from /',
      'error link /older: goes through a chain of 2 redirects to /about; linked from /',
      'warning link /old: redirects to /about: link there directly; linked from /',
    ]);
  });

  test('a redirect off the site is reported and never followed', async () => {
    let asked = 0;
    const other = http.createServer((_, res) => { asked++; res.end('x'); });
    await new Promise(done => other.listen(0, '127.0.0.1', done));
    try {
      const r = await crawlOf((routes, base) => {
        routes['/out'] = { status: 302, headers: { location: `http://127.0.0.1:${other.address().port}/x` } };
        page('/', { body: '<a href="/out">x</a>' })(routes, base);
      });
      assert.equal(r.lines.length, 1);
      assert.match(r.lines[0], /^warning link \/out: redirects off the site to .* \(not followed\)/);
      assert.equal(asked, 0);
    } finally { other.close(); }
  });

  test('an hreflang alternate must be a page, on this site', async () => {
    const r = await crawlOf(page('/', { head: '<link rel="alternate" hreflang="fr" href="/fr"><link rel="alternate" hreflang="de" href="https://example.com/de">' }));
    assert.deepEqual(r.lines.sort(), ['error link /fr: answers 404; linked from / (hreflang fr)', 'warning hreflang https://example.com/de: is not a page of this site, named by / (hreflang de)']);
  });
});

describe('limits', () => {
  const manyLinks = (routes, base) => page('/', { body: [1, 2, 3, 4, 5].map(n => { routes['/f' + n] = { body: 'x' }; return `<a href="/f${n}">x</a>`; }).join('') })(routes, base);

  test('the link cap is reported, not passed over', async () => {
    const r = await crawlOf(manyLinks, { maxLinks: 2 });
    assert.equal(r.crawl.cut_short, true);
    assert.deepEqual(r.lines, ['warning cut-short : 3 of 8 link targets were not checked: the run reached its limit']);
    assert.equal(r.seen.filter(s => /^\/f\d/.test(s.url)).length, 2);
  });

  test('sitemap pages left unchecked are an error, and the request budget holds', async () => {
    const r = await crawlOf(undefined, { maxRequests: 4, concurrency: 1 });
    assert.equal(r.seen.length, 4);
    assert.equal(r.crawl.cut_short, true);
    assert.equal(r.crawl.outcome, 'problems');
    assert.ok(r.lines.includes('error cut-short /sitemap.xml: 1 sitemap URL(s) were not checked: the run reached its request or time limit'));
  });

  test('a page that never answers times out after one more try', async () => {
    const r = await crawlOf(routes => { routes['/about'] = 'hang'; }, { timeoutMs: 300 });
    assert.deepEqual(r.lines, ['error page /about: answers nothing within 0.3 s']);
    assert.equal(r.seen.filter(s => s.url === '/about').length, 2);
    assert.equal(r.crawl.outcome, 'problems');
  });
});

describe('the site as a whole', () => {
  test('a made-up address that answers 200 is a soft 404', async () => {
    const r = await crawlOf(routes => { routes['*'] = { body: 'welcome' }; });
    assert.equal(r.lines.length, 2);
    assert.ok(r.lines.every(l => /^error soft-404 .*: a made-up address answers 200, not 404 \(soft 404\)$/.test(l)));
  });

  test('robots.txt: missing, closed to everyone, or without the sitemap', async () => {
    assert.deepEqual((await crawlOf(routes => { delete routes['/robots.txt']; })).lines, ['error robots /robots.txt: answers 404']);
    const closed = await crawlOf(routes => { routes['/robots.txt'].body = routes['/robots.txt'].body.replace('Allow', 'Disallow'); });
    assert.deepEqual(closed.lines, ['error robots /robots.txt: disallows the whole site for all crawlers']);
    const map = 'https://a.test/sitemap.xml', end = `\nSitemap: ${map}`;
    assert.deepEqual(judgeRobots('User-agent: *\nDisallow:' + end, map), []);
    assert.deepEqual(judgeRobots('User-agent: BadBot\nDisallow: /\n\nUser-agent: *\nDisallow: /private' + end, map), []);
    assert.equal(judgeRobots('User-agent: BadBot\nUser-agent: *\nDisallow: / # all' + end, map).length, 1);
    assert.deepEqual(judgeRobots('User-agent: *\nAllow: /', map), ['does not name the sitemap ' + map]);
  });

  test('the home page\'s other addresses redirect to it in one hop', async () => {
    const to = location => ({ status: 308, headers: { location } });
    const r = await crawlOf(routes => {
      Object.assign(routes, { '/v-one': to('/'), '/v-two': to('/v-one'), '/v-same': { body: 'x' }, '/v-wrong': to('/about') });
    }, { variants: base => ['one', 'two', 'same', 'wrong'].map(v => ({ from: `${base}/v-${v}`, to: base + '/' })) });
    assert.deepEqual(r.lines.sort(), [
      'error home-redirect /v-same: answers 200, it should redirect to /',
      'error home-redirect /v-wrong: redirects to /about, not to /',
      'warning home-redirect /v-two: takes 2 redirects to reach /, it should take one',
    ]);
  });

  test('a sitemap that answers 500, or lists nothing, is a problem of the site', async () => {
    const broken = await crawlOf(routes => { routes['/sitemap.xml'] = { status: 500 }; });
    assert.deepEqual(broken.lines, ['error sitemap /sitemap.xml: answers 500']);
    assert.equal(broken.crawl.outcome, 'problems');
    assert.equal(broken.rows, null);
    assert.deepEqual((await crawlOf(routes => { routes['/sitemap.xml'].body = '<urlset></urlset>'; })).lines, ['error sitemap /sitemap.xml: lists no pages']);
  });

  test('search and answer engines: a named crawler shut out is an error; a missing or stale llms.txt is a warning', async () => {
    const end = '\nSitemap: https://x.example/sitemap.xml';
    assert.deepEqual(closedToAnswerEngines('User-agent: *\nAllow: /' + end), []);
    assert.deepEqual(closedToAnswerEngines('User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /' + end), ['GPTBot']);
    assert.deepEqual(closedToAnswerEngines('User-agent: gptbot\nUser-agent: ClaudeBot\nDisallow: /*' + end), ['GPTBot', 'ClaudeBot'], 'names are matched in any case, a shared group counts for each');
    assert.deepEqual(closedToAnswerEngines('User-agent: *\nDisallow: /\n\nUser-agent: GPTBot\nAllow: /' + end).includes('GPTBot'), false, 'its own group wins over the one for all');
    assert.deepEqual(closedToAnswerEngines('User-agent: GPTBot\nDisallow: /private' + end), [], 'a closed folder is not the whole site');
    const shut = await crawlOf(routes => { routes['/robots.txt'].body += '\nUser-agent: PerplexityBot\nDisallow: /\n'; });
    assert.deepEqual(shut.lines, ['error answer-engines /robots.txt: keeps out PerplexityBot']);
    assert.equal(shut.crawl.outcome, 'problems');
    const none = await crawlOf(routes => { delete routes['/llms.txt']; });
    assert.deepEqual(none.lines, ['warning answer-engines /llms.txt: answers 404']);
    assert.equal(none.crawl.errors, 0, 'a warning does not fail the run');
    const stale = await crawlOf((routes, base) => { routes['/llms.txt'].body += '- [Gone](' + base + '/taken-down): old\n- [Elsewhere](https://elsewhere.example/x): not ours\n'; });
    assert.deepEqual(stale.lines, ['warning answer-engines /llms.txt: names 1 address(es) that are not in the sitemap: /taken-down']);
    const S = 'https://x.example', listed = new Set([S + '/', S + '/a']);
    assert.deepEqual(judgeLlms('# T\n- [A](' + S + '/a)', S, listed), []);
    assert.deepEqual(judgeLlms('no title\n- [A](' + S + '/a)', S, listed), ['does not start with a "# " title line']);
    assert.deepEqual(judgeLlms('# T\nnothing here', S, listed), ['names no page of this site']);
  });

  test('a sitemap URL on another host is an error and is not fetched', async () => {
    const r = await crawlOf(routes => { routes['/sitemap.xml'].body = routes['/sitemap.xml'].body.replace('</urlset>', '<url><loc>https://example.com/x</loc><lastmod>2026-12-01</lastmod></url></urlset>'); });
    assert.equal(r.lines.length, 1);
    assert.match(r.lines[0], /^error page https:\/\/example\.com\/x: is not on /);
  });
});

describe('the script', () => {
  test('writes the manifest rows and the run summary; warnings pass, errors exit 1', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'url-monitor-')), out = join(dir, 'status.json'), summary = join(dir, 'summary.md');
    try {
      await withSite(page('/about', { title: 'Page /' }), async base => {
        const ok = await runScript(base, ['--json', out], { GITHUB_STEP_SUMMARY: summary });
        assert.equal(ok.code, 0, ok.output);
        const json = JSON.parse(readFileSync(out, 'utf8'));
        assert.equal(json.site, base);
        assert.ok(json.checked_at);
        assert.equal(json.urls.length, 3);
        assert.equal(json.crawl.warnings, 1);
        assert.match(readFileSync(summary, 'utf8'), /## Live site crawl: No errors[\s\S]*duplicate-title/);
      });
      await withSite(page('/about', { robots: 'noindex' }), async base => assert.equal((await runScript(base)).code, 1));
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  test('exits 2 when the site can not be reached at all, and writes no rows', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'url-monitor-')), out = join(dir, 'status.json');
    try {
      const base = await withSite(undefined, async b => b); // closed again by now
      const r = await runScript(base, ['--json', out]);
      assert.equal(r.code, 2, r.output);
      assert.match(r.output, /could not be reached/);
      assert.equal(existsSync(out), false);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  test('only production or this machine can be the base', () => {
    assert.equal(checkBase(''), SITE);
    assert.equal(checkBase('http://127.0.0.1:8080'), 'http://127.0.0.1:8080');
    for (const other of ['https://example.com', 'http://127.0.0.1.example.com', 'http://127.0.0.1:80@example.com', 'http://localhost:80']) assert.throws(() => checkBase(other));
  });

  test('text from the site is text in the summary, not markup', () => {
    const md = summaryMarkdown({
      crawl: { outcome: 'problems', pages: 1, links_checked: 0, errors: 1, warnings: 0, cut_short: false, requests: 1, duration_ms: 5 },
      findings: [{ severity: 'error', check: 'page', url: 'https://a.test/', message: 'canonical is <img src=x> | [a](b)\n# big' }],
    }, SITE, 'now');
    assert.ok(!md.includes('<img') && !md.includes('[a]') && !md.includes('\n# big'));
  });

  test('attributes are read in any order and quote style', () => {
    const p = parsePage(`<head><meta content='a &amp; b' name=description><link href="/x" rel=canonical></head><a data-x="a>b" href=/y>y</a>`);
    assert.deepEqual([p.descriptions, p.canonicals, p.hrefs], [['a & b'], ['/x'], ['/y']]);
  });
});
