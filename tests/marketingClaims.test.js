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

// 2026-12-22: the plans listed six features the product does not have yet (CAPSS compliance file on Growth; reverse
// logistics, workflow automations, API access, warehouse management and compliance automation on Max). A plan may
// name a feature it will include, but the site says "coming soon" wherever it does: on the card, in the compare
// table and in every sentence that mentions one. Taking `soon` off a feature in src/pricing.js (when it is released)
// is what lets the plain wording back in.
test('a feature that is not released yet is marked coming soon on the plan card and in the compare table', async () => {
  const P = await import('../src/pricing.js');
  assert.deepEqual(P.soonLabels().sort(), ['API access', 'CAPSS compliance file', 'Compliance automation', 'Reverse logistics',
    'Warehouse management', 'Workflow automations']);
  const items = code => P.planCard(P.findPlan(code)).items.map(i => i.x);
  assert.ok(items('growth').includes('CAPSS compliance file (coming soon)'), items('growth').join(' | '));
  for (const l of ['Reverse logistics', 'Workflow automations', 'API access', 'Warehouse management', 'Compliance automation']) {
    assert.ok(items('max').includes(`${l} (coming soon)`), l);
    assert.ok(!items('max').includes(l), `${l} is not printed as if it were available`);
  }
  assert.ok(items('max').includes('Custom roles'), 'a released feature keeps its plain name');
  const by = Object.fromEntries(P.compareRows().map(r => [r[0], r.slice(1)]));
  assert.deepEqual(by['Warehouse management'], ['—', '—', '—', 'Coming soon', 'Coming soon']);
  assert.deepEqual(by['CAPSS compliance file'], ['—', '—', 'Coming soon', 'Coming soon', 'Coming soon']);
  assert.deepEqual(by['Custom roles'], ['—', '—', '—', 'Included', 'Included']);
});

test('no sentence on the site presents a coming-soon feature as available', async () => {
  const P = await import('../src/pricing.js');
  // how prose names them (a plan line says "Warehouse management", a sentence may say "warehouse tools")
  const NAMES = { 'CAPSS compliance file': /capss/i, 'Compliance automation': /compliance automation/i, 'Reverse logistics': /reverse logistics/i,
    'Workflow automations': /workflow automations?/i, 'API access': /api access/i, 'Warehouse management': /warehouse (management|tools)/i };
  const soon = P.soonLabels();
  for (const l of soon) assert.ok(NAMES[l], `say how prose names "${l}"`);
  const files = walk(join(root, 'src')).filter(f => /\.(jsx?)$/.test(f))
    .filter(f => !/[\\/]src[\\/](pricing\.js|i18n[\\/]|legal[\\/])/.test(f));
  const bad = [];
  for (const f of files) {
    for (const sentence of readFileSync(f, 'utf8').split(/[.!?](?=\s|['"`])|['"`\n<>]/)) {
      for (const l of soon) {
        if (NAMES[l].test(sentence) && !/coming soon/i.test(sentence)) bad.push(`${f.replace(root, '')}: ${sentence.trim().slice(0, 140)}`);
      }
    }
  }
  assert.deepEqual(bad, []);
});
