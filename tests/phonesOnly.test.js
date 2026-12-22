// Grading is claimed for phones only (owner, 2026-12-22) until tablets, laptops and watches are sufficiently tested.
// A grading page may name another kind of device only to say it is not graded yet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OTHER = /\b([Tt]ablets?|[Ll]aptops?|[Ss]martwatch(es)?|watch(es)?|Watches|[Tt]abletas?|[Rr]eloj(es)?)\b/;   // not the verb "Watch the ..."
const NOT_YET = /Not yet\.|Todavía no\.|Does it grade laptops\?|¿Califica laptops\?|Does inphox grade laptops and watches\?|Do you support laptops\?|Does it grade tablets, laptops or watches\?|¿Califica tabletas, laptops o relojes\?/;

test('no grading page claims tablets, laptops or watches', () => {
  const files = ['src/chrome.js', 'src/pages/AgIndustry.jsx', ...readdirSync(join(root, 'src/autograding')).filter(f => f.endsWith('.js')).map(f => 'src/autograding/' + f)];
  for (const f of files) {
    const hits = readFileSync(join(root, f), 'utf8').split('\n').filter(l => OTHER.test(l.replace(/'[^']*'/g, s => NOT_YET.test(s) ? '' : s)) && !/^\s*\/\//.test(l));
    assert.deepEqual(hits.map(l => l.trim().slice(0, 110)), [], f);
  }
});

test('no sentence anywhere says Autograding grades another kind of device', () => {
  const walk = d => readdirSync(join(root, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : /\.(jsx?|md|json)$/.test(e.name) ? [d + '/' + e.name] : []);
  for (const f of walk('src').filter(f => !f.includes('/redesign/'))) {
    const m = /Autograd(e|ing)\b[^.|\n'"]*\b(tablets?|laptops?|watch(es)?|smartwatch(es)?|tabletas?|reloj(es)?)\b/i.exec(readFileSync(join(root, f), 'utf8'));
    assert.equal(m && m[0].slice(0, 100), null, f);
  }
});

// Paragraph by paragraph (2026-12-22). The check above wants the product name and the device kind in one sentence, so it
// missed "Autograding grades from photos. ... It works on phones, tablets, laptops and watches." in four articles and
// the structured data. Here a paragraph that names us may not name another kind of device in any sentence of ours,
// unless that sentence says it is not graded.
const RIVAL = /\b(NSYS|Reconext|Phonecheck|Blancco|Apkudo|Loupe|OptiM|Circulate|Blackbelt360|Greystone|ReGraded|mobileMD|Piceasoft)\b/;
const US = /\binphox\b|\bAutograd(e|ing)\b|\bour product\b/i;
const KIND = /\b(tablets?|laptops?|smartwatch(es)?|watch(es)?|iPads?|MacBooks?|tabletas?|reloj(es)?)\b/i;
const SAYS_NO = /\b(not|never|no|only|todavía no|solo)\b|\bwatch (the|a|for|how|out)\b/i;
export const otherKinds = text => text.split(/\n\s*\n|\n(?=[-#])/).flatMap(p => (p.trimStart().startsWith('|') ? p.split('|') : [p]).flatMap(unit => {
  const ours = unit.split(/(?<=[.!?:;])\s+/).filter(x => !RIVAL.test(x));
  return ours.some(x => US.test(x)) ? ours.filter(x => KIND.test(x) && !SAYS_NO.test(x)) : [];
}));

test('no paragraph about our product names another kind of device, in articles, questions or structured data', () => {
  const dir = join(root, 'src/learn/content');
  for (const f of readdirSync(dir)) {
    const raw = readFileSync(join(dir, f), 'utf8');
    const texts = f.endsWith('.json') ? JSON.parse(raw).flatMap(t => [t.short, t.body]) : [raw];
    assert.deepEqual(texts.flatMap(t => otherKinds(t || '')).map(x => x.slice(0, 110)), [], f);
  }
  for (const f of ['scripts/prerender.mjs', 'src/autograding/faq.js', 'src/site/facts.js']) {
    const strings = readFileSync(join(root, f), 'utf8').match(/'[^'\n]{20,}'|`[^`]{20,}`/g) || [];
    assert.deepEqual(strings.flatMap(x => otherKinds(x)).map(x => x.slice(0, 110)), [], f);
  }
});

test('the paragraph check catches the sentence it was written for', () => {
  assert.equal(otherKinds('### inphox Autograding\n\nAutograding grades from photos. It has an open API, and it works on phones, tablets, laptops and watches.').length, 1);
  assert.equal(otherKinds("'AI cosmetic grading for used phones, tablets, laptops and watches from photos, by inphox.'").length, 1);
  assert.equal(otherKinds('OptiM is a station for phones and tablets. inphox Autograding grades phones only; tablets are not graded yet.').length, 0);
});
