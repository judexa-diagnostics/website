// FTC Act section 5 marketing claim guardrails (2026-12-14):
// - Never claim there is no plug-in/addon stack underneath (V1 shops run on Odoo 19 with addons).
// - Never claim erasure or stock is "certified" or "certified to NIST 800-88"; NIST publishes the guideline
//   and certifies nothing, and Rev. 2 expects verification and validation.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(root, p), 'utf8');
const walk = dir => readdirSync(dir).flatMap(f => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const FORBIDDEN = [
  /no stack of plug-?ins/i,
  /no plug-?in stack/i,
  /bundle of plug-?ins/i,
  /pila de complementos/i,
  /paquete de complementos/i,
  /certified to nist/i,
  /certified erasure/i,
  /erasure certified/i,
  /certified data erasure/i,
  /certified stock/i,
  /borrado certificado/i,
  /inventario certificado/i,
  // Founder, 2026-12-22: grading rates how bad a mark is and measures nothing, and no accuracy study is published.
  /high accuracy/i,
  /(gran|alta) precisión/i,
  /found and measured/i,
  /encontrados y medidos/i
];

test('no deceptive plug-in-free or NIST-certified marketing claims exist in site source or scripts', () => {
  const files = [
    join(root, 'index.html'),
    ...walk(join(root, 'src')).filter(f => /\.(jsx?|txt|tsv|json)$/.test(f)),
    ...walk(join(root, 'scripts')).filter(f => /\.(mjs|cjs|js|py)$/.test(f))
  ];
  for (const f of files) {
    const body = readFileSync(f, 'utf8');
    for (const re of FORBIDDEN) {
      assert.doesNotMatch(body, re, `${f} matched forbidden claim ${re}`);
    }
  }
});

test('platform, security, features and erasure policy use the NIST SP 800-88 Rev. 2 verified & logged wording', () => {
  const phrase = /sanitized by cryptographic erase \(purge\) per NIST SP 800-88 Rev\. 2, verified and logged/i;
  for (const f of ['src/SiteLogic.js', 'src/pages/Security.jsx', 'src/legal/erasure.txt']) {
    assert.match(read(f), phrase, `${f} must state the exact NIST SP 800-88 Rev. 2 purge + verification wording`);
  }
  assert.match(read('src/legal/erasure.txt'), /does not certify products, and we do not claim NIST certification/);
  assert.match(read('src/legal/es/erasure.txt'), /sanitizan mediante borrado criptográfico \(purga\) conforme a NIST SP 800-88 Rev\. 2, verificado y registrado/i);
  assert.doesNotMatch(read('src/pages/Platform.jsx'), /plug-?in/i);
});

// "Rated, not measured" also holds in the articles (2026-12-22): the list above reads no .md file, and twelve articles
// said Autograding "measures each flaw".
test('no article says our grading measures a flaw', () => {
  const dir = join(root, 'src/learn/content');
  const MEASURES = /\b(inphox|Autograd(e|ing)|It)\b[^.\n]*\b(measures\b|measured (score|flaws?|the same|instead|and photographed))/;
  for (const f of readdirSync(dir).filter(f => f.endsWith('.md'))) {
    const hit = read('src/learn/content/' + f).split('\n').filter(l => /inphox|Autograd/.test(l)).map(l => MEASURES.exec(l)).find(Boolean);
    assert.equal(hit && hit[0].slice(0, 100), undefined, f);
  }
  assert.match('inphox Autograding measures each flaw on six sides.', MEASURES);
});
