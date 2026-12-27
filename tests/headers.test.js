// What the host sends with every page, and what the build does not ship (audit 2026-11-15, odm#1422 section 6).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('vercel.json sends the security headers on every path', () => {
  const rules = JSON.parse(read('vercel.json')).headers || [];
  const all = rules.find(r => r.source === '/(.*)');
  assert.ok(all, 'no header rule for every path');
  const h = Object.fromEntries(all.headers.map(x => [x.key.toLowerCase(), x.value]));
  assert.equal(h['x-content-type-options'], 'nosniff');
  assert.equal(h['x-frame-options'], 'DENY');
  assert.match(h['content-security-policy'], /frame-ancestors 'none'/);
  assert.equal(h['referrer-policy'], 'strict-origin-when-cross-origin');
  assert.match(h['permissions-policy'], /camera=\(\)/);
  assert.match(h['permissions-policy'], /microphone=\(\)/);
  assert.match(h['permissions-policy'], /geolocation=\(\)/);
});

// The Content-Security-Policy (SMALL-REV website (10), 2026-12-04). Every source below was found by a headless crawl of the
// built site in Chromium, WebKit and Firefox with this policy enforced (58 pages + plan button, Contact, Sign in, visit
// statistics: zero violations; ops logs b17_web c03-c05):
// - script-src 'wasm-unsafe-eval': three.js's meshopt decoder compiles WebAssembly (the 3D hand and people models).
//   Safari 15 (iOS 15) does not know 'wasm-unsafe-eval': there the 3D models do not load (the pages and forms work);
//   'unsafe-eval' would undo the policy, so that is accepted (review b17 #4);
// - style-src 'unsafe-inline': the prerendered pages and the Autograding markup use style="..." attributes;
// - connect-src blob: / img-src blob:: GLTFLoader reads a model's textures through blob: addresses, with fetch in current
//   engines and as <img> in Safari < 17 and Firefox < 98 (three's GLTFLoader.js:2590; the crawl's engines are all newer,
//   so img-src blob: is kept for older iPhones that stay on iOS 16); img-src data: for the small inline images;
// - connect-src hosts: the ones the code calls at run time, listed in RUNTIME_ORIGINS and checked against the code below.
//   platform.inphox.net is called only once VITE_PLATFORM_URL is set (config.js leadAction); it stays allowed so that
//   switch does not need a header change. A VITE_*_URL set in the host's dashboard instead of .env.production is not
//   seen by this test: its host must be added here by hand.
const policyOf = () => {
  const all = JSON.parse(read('vercel.json')).headers.find(r => r.source === '/(.*)');
  const header = all.headers.find(x => x.key.toLowerCase() === 'content-security-policy');
  return Object.fromEntries(header.value.split(';').map(d => d.trim()).filter(Boolean)
    .map(d => { const [name, ...sources] = d.split(/\s+/); return [name, sources]; }));
};
const RUNTIME_ORIGINS = async () => {
  const { AG_APP } = await import('../src/chrome.js');
  const config = await import('../src/config.js');
  const productionEnv = Object.fromEntries(read('.env.production').split('\n').filter(l => /^VITE_[A-Z_]+_URL=/.test(l))
    .map(l => l.split('=')));
  return [AG_APP, config.hubUrl, config.DEFAULT_PLATFORM_URL, ...Object.values(productionEnv)].map(u => new URL(u.trim()).origin);
};

test('the Content-Security-Policy is enforced (not report-only) and lets only the site\'s own scripts run', () => {
  const policy = policyOf();
  assert.deepEqual(policy['default-src'], ["'self'"]);
  assert.deepEqual(policy['script-src'], ["'self'", "'wasm-unsafe-eval'"], "no 'unsafe-inline', no 'unsafe-eval', no other host");
  assert.deepEqual(policy['object-src'], ["'none'"]);
  assert.deepEqual(policy['base-uri'], ["'self'"]);
  assert.deepEqual(policy['form-action'], ["'self'"]);
  assert.deepEqual(policy['frame-ancestors'], ["'none'"]);
  assert.deepEqual(policy['font-src'], ["'self'"]);
  assert.deepEqual(policy['img-src'], ["'self'", 'data:', 'blob:']);
  assert.deepEqual(policy['style-src'], ["'self'", "'unsafe-inline'"]);
});

test('the policy lets the page call exactly the hosts the code calls (statistics, hub check, leads, platform)', async () => {
  const allowed = policyOf()['connect-src'];
  const needed = await RUNTIME_ORIGINS();
  for (const origin of needed) assert.ok(allowed.includes(origin), `${origin} is called by the site but not in connect-src`);
  for (const source of allowed.filter(s => s.startsWith('https://'))) {
    assert.ok(needed.includes(source), `${source} is in connect-src but no code calls it`);
  }
  assert.deepEqual(allowed.filter(s => !s.startsWith('https://')).sort(), ["'self'", 'blob:']);
});

// Review b17 #2: the list above is the code's named constants; this catches a host typed anywhere else in src/. Every
// https host in the source is either one the page may call (connect-src) or a link the browser only navigates to.
const LINK_ONLY_ORIGINS = ['https://www.inphox.net', 'https://inphox.net', 'https://www.linkedin.com',
  'https://www.facebook.com', 'https://www.instagram.com', 'https://www.youtube.com', 'https://www.tiktok.com', 'https://x.com',
  // the sources of the comparison pages (src/site/compare.js): links a reader opens, never called by the page
  'https://www.phonecheck.com', 'https://nsysgroup.com', 'https://m360soft.com', 'https://www.blackbelt360.com',
  'https://bayareaphones.inphox.net' /* an example in a comment (shop.js) */];
const sourceFiles = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const path = join(dir, entry.name);
  if (entry.isDirectory()) return sourceFiles(path);
  return /\.(js|jsx|mjs)$/.test(entry.name) ? [path] : [];
});

test('every https host named in src/ is allowed in connect-src or is a link-only host', () => {
  const allowed = policyOf()['connect-src'];
  const src = fileURLToPath(new URL('../src', import.meta.url));
  for (const file of sourceFiles(src)) {
    for (const [origin] of readFileSync(file, 'utf8').matchAll(/https:\/\/[a-z0-9.-]+/gi)) {
      assert.ok(allowed.includes(origin) || LINK_ONLY_ORIGINS.includes(origin), `${origin} in ${file}: add it to connect-src or LINK_ONLY_ORIGINS`);
    }
  }
});

test('the build does not ship source maps', () => {
  assert.doesNotMatch(read('vite.config.js'), /sourcemap\s*:\s*(true|'inline'|'hidden'|"inline"|"hidden")/);
});

test('the committed production settings hold public addresses only', () => {
  for (const line of read('.env.production').split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const [name, value = ''] = line.split('=');
    assert.match(name, /^VITE_[A-Z_]+$/, name);       // a VITE_ name is public by design: it is copied into the page's script
    assert.doesNotMatch(value, /secret|token|key|password|sk_|pk_/i, name);
    assert.ok(/^(https:\/\/[a-z0-9.-]+|[01])$/.test(value.trim()), name + ' is not an https address or a 0/1 switch');
  }
});
