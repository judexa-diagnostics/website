// Grading is claimed for phones only (owner, 2026-12-22) until tablets, laptops and watches are sufficiently tested.
// A grading page may name another kind of device only to say it is not graded yet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OTHER = /\b([Tt]ablets?|[Ll]aptops?|[Ss]martwatch(es)?|watch(es)?|Watches|[Tt]abletas?|[Rr]eloj(es)?)\b/;   // not the verb "Watch the ..."
const NOT_YET = /Not yet\.|Todavía no\.|Does it grade laptops\?|¿Califica laptops\?|Does inphox grade laptops and watches\?|Do you support laptops\?/;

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
