// The Dec 2026 redesign (judexa-diagnostics/website, branch redesign/seo-overhaul-dec18): product, industry, tool and
// learn pages. Checks the founder's fixed decisions in the source (seo-check checks the built HTML), that each industry
// page is substantial and its own, and the tools' logic.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INDUSTRY_PAGES } from '../src/site/industries.js';
import { PRODUCTS } from '../src/site/products.js';
import { HOME_PROBLEMS, HOME_FAQ, HOME_STEPS } from '../src/site/home.js';
import { OFFER, FREE_OFFER, POSITIONING } from '../src/site/facts.js';
import { luhnCheckDigit, inspectIdentifier, gradeFrom, ERASURE_STEPS } from '../src/site/tools.js';
import { ROUTES, routeFor } from '../src/routes.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const words = o => { const out = []; const w = v => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(w); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => !['slug', 'screen', 'ag', 'link', 'features'].includes(k) && w(x)); }; w(o); return out.join(' '); };

test('the positioning line and the offer are the founder’s words', () => {
  assert.equal(POSITIONING, 'inphox Device Operations is the all-in-one device operations platform for used-electronics businesses, from intake and diagnostics through cosmetic autograding, inventory, repair and resale.');
  // Two separate offers (founder, 2026-12-18): the Always Free plan and the one-time $2.00 Autograding credit.
  assert.equal(FREE_OFFER, 'Always Free plan: 25 device checks a month, every month.');
  assert.equal(OFFER, 'Autograding is billed separately: new Autograding accounts get a one-time $2.00 credit.');
});

test('no "inphox Autograde", no station or device-capacity number, the free grade only with its conditions, anywhere in src/', () => {
  const files = walk(join(root, 'src')).filter(f => /\.(jsx?|json|tsv|md)$/.test(f) && !f.includes('i18n/es.js') && !f.endsWith('strings-en.json') && !/i18n\/es\/0[1-4]-/.test(f));
  for (const f of files) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /inphox autograde(?!ing)/i, f);
    assert.doesNotMatch(s, /up to 40|40 devices|twelve phones|a dozen at a time|40-store/i, f);
    assert.doesNotMatch(s, /free credits?\b(?! card)|about 20 devices/i, f);
    // the free grade (owner, 2026-12-22): only as the approved sentence, and only with when it is paused and who can use it
    const free = s.match(/grade one device free/gi) || [];
    assert.equal(free.length, (s.match(/You can grade one device free without an account\./g) || []).length, f + ': the free grade in other words');
    if (free.length) assert.ok(s.includes('The free grade without an account can be paused when the daily trial budget is used up.') && s.includes('inphox Autograding is available to customers in the United States only.'), f + ': the free grade without its conditions');
  }
});

test('each industry page: 3 to 5 problems, a workflow, an FAQ, 600+ words, its own words', () => {
  const sh = s => { const w = s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean); const o = new Set(); for (let i = 0; i + 2 < w.length; i++) o.add(w.slice(i, i + 3).join(' ')); return o; };
  const all = INDUSTRY_PAGES.map(i => [i.slug, sh(words(i))]);
  for (const i of INDUSTRY_PAGES) {
    assert.ok(i.pains.length >= 3 && i.pains.length <= 5, i.slug);
    assert.ok(i.workflow.length >= 4 && i.faq.length >= 3, i.slug);
    const n = words(i).split(/\s+/).filter(Boolean).length;
    assert.ok(n >= 600, `${i.slug}: ${n} words`);
    assert.ok(routeFor('industries/' + i.slug).path === '/industries/' + i.slug, i.slug);
  }
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
    const [x, y] = [all[a][1], all[b][1]], shared = [...x].filter(t => y.has(t)).length;
    assert.ok(shared / (x.size + y.size - shared) < 0.12, `${all[a][0]} vs ${all[b][0]}`);
  }
});

test('every product page answers first, has steps, an FAQ and links that resolve', () => {
  const paths = new Set(ROUTES.map(r => r.path));
  for (const p of Object.values(PRODUCTS)) {
    assert.ok(p.answer.length >= 1 && p.answer[0].length > 80, p.page);
    assert.ok(p.steps.length >= 4 && p.faq.length >= 3, p.page);
    for (const r of p.related) assert.ok(paths.has(routeFor(r).path) && routeFor(r).page === r, `${p.page} -> ${r}`);
  }
  assert.ok(HOME_PROBLEMS.every(p => p.href.startsWith('/')) && HOME_FAQ.length >= 5 && HOME_STEPS.length === 5);
});

test('the IMEI tool: Luhn, TAC and serial, IMEISV and the other shapes', () => {
  assert.equal(luhnCheckDigit('35000011234567'), 9);   // the worked example in /learn/imei-explained
  const ok = inspectIdentifier('35-000011-234567-9');
  assert.equal(ok.kind, 'imei'); assert.ok(ok.ok); assert.equal(ok.tac, '35000011'); assert.equal(ok.serial, '234567');
  const bad = inspectIdentifier('350000112345670');
  assert.equal(bad.ok, false); assert.equal(bad.expected, 9);
  assert.equal(inspectIdentifier('3500001123456712').kind, 'imeisv');
  assert.equal(inspectIdentifier('3500001123456712').imei, '350000112345679');
  assert.equal(inspectIdentifier('A10000ABCDEF01').kind, 'meid');
  assert.equal(inspectIdentifier('').kind, 'empty');
  assert.equal(inspectIdentifier('hello world!').ok, false);
});

test('the grade guide follows the A to D scale and the battery rule', () => {
  const all = { screen: 'none', back: 'none', frame: 'none', function: 'yes', battery: 'good' };
  assert.equal(gradeFrom(all).grade, 'A');
  assert.equal(gradeFrom({ ...all, battery: 'service' }).grade, 'B');
  assert.equal(gradeFrom({ ...all, back: 'heavy' }).grade, 'C');
  assert.equal(gradeFrom({ ...all, function: 'no' }).grade, 'D');
  assert.equal(gradeFrom({ ...all, screen: 'crack' }).grade, 'D');
  assert.ok(gradeFrom(all).complete);
  assert.ok(ERASURE_STEPS.length >= 8);
});

test('new pages are English only and every route has a breadcrumb parent that exists', () => {
  for (const r of ROUTES.filter(x => x.en)) {
    assert.ok(!ROUTES.some(x => x.lang === 'es' && x.page === r.page), r.page);
    if (r.parent) assert.ok(ROUTES.some(x => x.page === r.parent && !x.lang), `${r.page}: parent ${r.parent}`);
  }
  for (const r of ROUTES.filter(x => x.page.startsWith('preview/'))) assert.equal(r.index, false, r.page);
});

test('the guides keep their sources and FAQ, and drop the social posts and the old offer wording', () => {
  const dir = join(root, 'src/learn/content');
  for (const f of readdirSync(dir).filter(f => f.endsWith('.md'))) {
    const s = readFileSync(join(dir, f), 'utf8');
    assert.match(s, /\n## Sources\n/, f);
    assert.match(s, /\n## FAQ\n/, f);
    assert.doesNotMatch(s, /## Social posts|data study|8 seconds|do not need an account/i, f);
  }
});
