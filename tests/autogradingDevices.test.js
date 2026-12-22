// Autograding is offered for phones, tablets, laptops and smartwatches (owner, 2026-12-22, replacing "phones only" of the
// same day): the kinds the app lists at autograding.inphox.net. A page may not say one of them is missing, and may not
// claim a kind the app does not offer. No accuracy is claimed for any kind (marketingClaims.test.js, noDuration.test.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AG_FAQ, AG_PAY } from '../src/autograding/faq.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(root, f), 'utf8');
const KINDS = { en: [/\bphones?\b/i, /\btablets?\b/i, /\blaptops?\b/i, /\b(smart)?watch(es)?\b/i], es: [/\bteléfonos?\b/i, /\btabletas?\b/i, /\blaptops?\b/i, /\breloj(es)?\b/i] };
const namesAll = (text, lang, where) => KINDS[lang].forEach(k => assert.match(text, k, where + ' (' + lang + ') does not name ' + k));

test('the places a buyer or a search engine reads first name all four kinds, in English and Spanish', () => {
  const ask = { en: /grade tablets, laptops or watches/, es: /Califica tabletas, laptops o relojes/ };
  for (const lang of ['en', 'es']) {
    const f = AG_FAQ[lang].find(x => ask[lang].test(x.q));
    assert.match(f.a, lang === 'en' ? /^Yes\./ : /^Sí\./);
    namesAll(f.a, lang, 'the Autograding page\'s answer');
    assert.doesNotMatch(AG_PAY[lang], /\bphone|teléfono/i, 'the price is per device, whatever its kind');
  }
  const line = (f, re) => { const m = re.exec(read(f)); assert.ok(m, f + ': ' + re); return m[0]; };
  namesAll(line('src/routes.js', /page: 'autograding'.*/), 'en', 'the page description');
  namesAll(line('src/routes.js', /^ {2}autograding: \[.*/m), 'es', 'the page description');
  namesAll(line('scripts/prerender.mjs', /'Cosmetic grading of used .*?'/), 'en', 'the structured data');
  namesAll(line('scripts/prerender.mjs', /'Calificación cosmética de .*?'/), 'es', 'the structured data');
  namesAll(line('src/pages/AgIndustry.jsx', /en: \{ home: .*/), 'en', 'the industry pages');
  namesAll(line('src/pages/AgIndustry.jsx', /es: \{ home: .*/), 'es', 'the industry pages');
});

// Paragraph by paragraph: the product name and the device kind are often two sentences apart. A sentence about a
// competitor in the same paragraph is not ours.
const RIVAL = /\b(NSYS|Reconext|Phonecheck|Blancco|Apkudo|Loupe|OptiM|Circulate|Blackbelt360|Greystone|ReGraded|mobileMD|Piceasoft)\b/;
const US = /\binphox\b|\bAutograd(e|ing)\b|\bour product\b/i;
const paragraphs = text => text.split(/\n\s*\n|\n(?=[-#])/).flatMap(p => (p.trimStart().startsWith('|') ? p.split('|') : [p]));
const oursIn = text => paragraphs(text).flatMap(unit => {
  const ours = unit.split(/(?<=[.!?:;])\s+/).filter(x => !RIVAL.test(x));
  return ours.some(x => US.test(x)) ? ours : [];
});
const DENIES = /\b(grad(es?|ing)|calific\w+|covers|offered for|service for)\b[^.]*\b(phones only|only phones|used phones today|phones today|solo teléfonos|teléfonos usados hoy)\b|\b(not|n't|no) (grade|califica)\b[^.]*\b(tablets?|laptops?|(smart)?watch(es)?|tabletas?|reloj(es)?)\b|\b(tablets?|laptops?|watches)\b[^.]*\bnot graded\b|photo grading service for used phones\b/i;
const OTHER = /\b(ear ?buds|AirPods|headphones|audífonos|game consoles?|consolas?|cameras? bodies|desktops?|drones?|e-readers?)\b/i;
export const denials = text => oursIn(text).filter(x => DENIES.test(x));
export const unoffered = text => oursIn(text).filter(x => OTHER.test(x) && /Autograd|\bgrades?\b|calific/i.test(x));

test('no page says Autograding leaves out one of the four, or claims a kind it does not offer', () => {
  const walk = d => readdirSync(join(root, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : /\.(jsx?|mjs|md)$/.test(e.name) ? [d + '/' + e.name] : []);
  for (const f of [...walk('src'), 'scripts/prerender.mjs', 'scripts/import-content.mjs'].filter(f => !f.startsWith('src/legal/'))) {
    const raw = read(f);
    const texts = f.endsWith('.md') ? [raw] : raw.match(/'(?:[^'\\\n]|\\.){20,}'|"(?:[^"\\\n]|\\.){20,}"|`[^`]{20,}`/g) || [];
    for (const [what, find] of [['leaves a kind out', denials], ['claims a kind the app does not offer', unoffered]]) {
      assert.deepEqual(texts.flatMap(find).map(x => x.slice(0, 140)), [], f + ' ' + what);
    }
    // a question and its answer are two strings, so "Not yet." is checked where the question is
    for (const m of raw.matchAll(/q: '([^']*(?:tablet|laptop|watch|reloj)[^']*)', a: '([^']*)'/gi)) assert.doesNotMatch(m[2], /^(Not yet|No[.,]|Todavía no)/, f + ': ' + m[1]);
  }
});

test('the checks catch the sentences they were written for', () => {
  for (const s of ['inphox Autograding rates each flaw. Today it grades phones only.', 'inphox Autograding is a photo grading service for used phones. It does not grade laptops yet.', 'Autograding califica teléfonos usados hoy.']) assert.ok(denials(s).length, s);
  assert.equal(denials('OptiM grades phones only. inphox Autograding works on phones, tablets, laptops and watches.').length, 0);
  assert.equal(unoffered('inphox Autograding grades phones and AirPods.').length, 1);
  assert.equal(unoffered('Phonecheck grades AirPods. inphox Autograding works on phones.').length, 0);
});
