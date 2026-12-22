// No page says how long a grade takes (owner, 2026-12-22): no representative benchmark exists, so no number and no
// "in seconds". The only "seconds" allowed on a product page is the API's polling interval. In the articles, a rival's
// own published figure may be quoted; ours may not be stated.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DURATION = /\b(\d+(\s*(to|or|[–-])\s*\d+)?|a few|few|several|seven or eight|unos|pocos)[\s-]*(seconds?|secs?|segundos?|s\b)|\b(in|within|en) (seconds|segundos)\b|\binstant(ly)?\b/i;
const RIVAL = /\b(NSYS|Reconext|Phonecheck|Blancco|Apkudo|Loupe|OptiM|Circulate)\b/;
const US = /\binphox\b|\bAutograd(e|ing)\b/i;

export const timed = text => text.split(/\n\s*\n|\n(?=[-|#])/).flatMap(p => {
  const own = p.split(/(?<=[.!?:;])\s+/).filter(s => !RIVAL.test(s));
  return own.some(s => US.test(s)) ? own.filter(s => DURATION.test(s) && (US.test(s) || /\b(grades?|graded|grading|results?|scores?|it)\b/i.test(s))) : [];
});

test('the product pages state no duration', () => {
  for (const f of ['src/chrome.js', 'src/autograding/vals.js', 'src/autograding/industries.js']) {
    const lines = readFileSync(join(root, f), 'utf8').split('\n').filter(l => /\bseconds\b|\bsegundos\b|\b\d+ ?s\b/i.test(l) && !/poll every few seconds|consulta cada pocos segundos/.test(l));
    assert.deepEqual(lines.map(l => l.trim().slice(0, 120)), [], f + ' says how long a grade takes');
  }
});

// The Autograding page's example scan showed "7.0 s" (found 2026-12-22): it sat in template.js, which the check above
// did not read. Its text is read here with the markup and styles taken out (CSS has its own "0.3s").
test('the Autograding page template, its questions and the structured data state no duration', () => {
  const shown = f => readFileSync(join(root, f), 'utf8').replace(/style="[^"]*"/g, ' ').replace(/<[^>]*>/g, ' | ');
  for (const f of ['src/autograding/template.js', 'src/autograding/faq.js', 'scripts/prerender.mjs']) {
    const hits = shown(f).match(/\b\d+(\.\d+)?\s?(s|sec|secs|seconds|segundos)\b(?!\s*(\)|,|;|ease|linear|infinite))/gi) || [];
    assert.deepEqual(hits, [], f + ' says how long a grade takes');
  }
  assert.equal(('<text>7.0 s</text>'.replace(/<[^>]*>/g, ' | ').match(/\b\d+(\.\d+)?\s?s\b/g) || []).length, 1, 'the check sees the old example');
});

test('no article or glossary entry says how long our product takes', () => {
  const dir = join(root, 'src/learn/content');
  for (const f of readdirSync(dir)) {
    const raw = readFileSync(join(dir, f), 'utf8');
    const texts = f.endsWith('.json') ? JSON.parse(raw).flatMap(t => [t.short, t.body]) : [raw];
    assert.deepEqual(texts.flatMap(t => timed(t || '')), [], f);
  }
});

test('the check catches the old wording and leaves a rival\'s figure alone', () => {
  assert.equal(timed('Grade one device free on inphox Autograding. It takes about 8 seconds and you do not need an account.').length, 1);
  assert.equal(timed('inphox Autograding returns a grade in seconds from photos.').length, 1);
  assert.equal(timed('NSYS says its Autograding takes under a minute per phone. inphox Autograding is billed per photo.').length, 0);
});
