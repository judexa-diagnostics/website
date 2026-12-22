// One-off importer: copies the reviewed guides from a checkout of judexa-diagnostics/website-content into
// src/learn/content/ (cleaned markdown) and src/learn/guides.js (their metadata). Run it again after the content
// repo changes a page:  node scripts/import-content.mjs ../website-content
// What it does to each page: drops the front matter's internal fields (data study ideas, social posts), drops the H1
// (the page renders it), swaps the product call to action for the site's one offer line, and keeps a link only when
// it points at a page this site has (other links keep their words, without the link).
import fs from 'node:fs';
import path from 'node:path';
import { CTAS as CTA, allowed } from '../src/learn/cta.js';

// Nothing is written until every page has passed every check: a run that fails leaves the last good import untouched.
// IMPORT_ROOT (where src/learn is written) and IMPORT_PICK (a JSON file of rows like PICK below) are for the tests.
const src = path.resolve(process.argv[2] || '../website-content');
const root = path.resolve(process.env.IMPORT_ROOT || '.');
const out = path.join(root, 'src/learn/content');
const writes = new Map();

// file in the content repo -> where it lives here, and which call to action it ends with
const BUILT_IN = [
  ['pages/grading/G01-phone-grading-scale.md', '/learn/phone-grading-scale', 'ag', 'Grading'],
  ['pages/grading/G06-how-ai-cosmetic-grading-works.md', '/learn/how-ai-cosmetic-grading-works', 'ag', 'Grading'],
  ['pages/testing-locks-imei/T02-imei-explained.md', '/learn/imei-explained', 'diag', 'Locks and IMEI'],
  ['pages/testing-locks-imei/T01-check-used-phone-before-buying.md', '/learn/check-used-phone-before-buying', 'diag', 'Locks and IMEI'],
  ['pages/business/B02-trade-in-counter-checklist.md', '/learn/trade-in-counter-checklist', 'diag', 'Buying and selling'],
  ['pages/erasure-compliance/C03-factory-reset-vs-data-erasure.md', '/blog/factory-reset-vs-data-erasure', 'diag', 'Erasure'],
  ['pages/business/B01-why-trade-in-requotes-happen.md', '/blog/why-trade-in-requotes-happen', 'ag', 'Buying and selling'],
  ['pages/testing-locks-imei/T03-blacklisted-phone-clean-vs-bad-esn.md', '/learn/blacklisted-phone-clean-vs-bad-esn', 'diag', 'Locks and IMEI'],
  ['pages/business/B03-buy-wholesale-phone-lots.md', '/learn/buy-wholesale-phone-lots', 'ag', 'Buying and selling'],
  ['pages/business/B04-track-used-phone-inventory-by-imei.md', '/learn/track-used-phone-inventory-by-imei', 'diag', 'Buying and selling'],
  ['pages/grading/G05-photo-vs-bench-vs-robotic-grading.md', '/blog/photo-vs-bench-vs-robotic-grading', 'ag', 'Grading'],
  ['pages/grading/G11-phone-grading-software-pilot.md', '/learn/phone-grading-software-pilot', 'ag', 'Grading'],
  ['pages/business/B05-repair-intake-condition-documentation.md', '/learn/repair-intake-condition-documentation', 'ag', 'Buying and selling'],
  ['pages/business/B06-repair-shop-refurbished-phone-business.md', '/blog/repair-shop-refurbished-phone-business', 'ag', 'Buying and selling'],
  ['pages/business/B07-marketplace-condition-rules.md', '/learn/marketplace-condition-rules', 'ag', 'Buying and selling'],
  ['pages/business/B08-used-phone-market-numbers.md', '/blog/used-phone-market-numbers', 'diag', 'Buying and selling'],
  ['pages/business/B09-used-phone-industry-trivia.md', '/blog/used-phone-industry-trivia', 'ag', 'Buying and selling'],
  ['pages/comparisons/X06-do-you-need-robotics-to-grade-phones.md', '/blog/do-you-need-robotics-to-grade-phones', 'ag', 'Comparisons'],
  ['pages/comparisons/X01-phonecheck-alternative.md', '/learn/phonecheck-alternative', 'diag-demo', 'Comparisons'],
  ['pages/comparisons/X02-nsys-alternative.md', '/learn/nsys-alternative', 'ag', 'Comparisons'],
  ['pages/comparisons/X03-blancco-alternative.md', '/learn/blancco-alternative', 'diag-demo', 'Comparisons'],
  ['pages/comparisons/X04-pricing.md', '/learn/phone-diagnostics-software-pricing', 'diag-demo', 'Comparisons'],
  ['pages/comparisons/X05-best-phone-grading-software.md', '/blog/best-phone-grading-software', 'ag', 'Comparisons'],
  ['pages/comparisons/X07-phonecheck-vs-nsys.md', '/learn/phonecheck-vs-nsys', 'diag-demo', 'Comparisons'],
  ['pages/defects/D00-defects.md', '/learn/phone-defect-library', 'ag', 'Defects'],
  ['pages/defects/D01-screen-scratches-micro-vs-deep.md', '/learn/screen-scratches-micro-vs-deep', 'ag', 'Defects'],
  ['pages/defects/D02-hairline-crack.md', '/learn/hairline-crack', 'ag', 'Defects'],
  ['pages/defects/D03-cracked-back-glass.md', '/learn/cracked-back-glass', 'ag', 'Defects'],
  ['pages/defects/D04-frame-dents-and-chips.md', '/learn/frame-dents-and-chips', 'ag', 'Defects'],
  ['pages/defects/D05-bent-frame.md', '/learn/bent-frame', 'ag', 'Defects'],
  ['pages/defects/D06-camera-lens-scratches-and-cracks.md', '/learn/camera-lens-scratches-and-cracks', 'ag', 'Defects'],
  ['pages/defects/D07-oled-burn-in.md', '/learn/oled-burn-in', 'ag', 'Defects'],
  ['pages/defects/D08-lcd-backlight-bleed-and-clouding.md', '/learn/lcd-backlight-bleed-and-clouding', 'ag', 'Defects'],
  ['pages/defects/D09-dead-and-stuck-pixels.md', '/learn/dead-and-stuck-pixels', 'ag', 'Defects'],
  ['pages/defects/D10-oled-green-pink-lines.md', '/learn/oled-green-pink-lines', 'ag', 'Defects'],
  ['pages/defects/D11-pressure-marks-white-spots.md', '/learn/pressure-marks-white-spots', 'ag', 'Defects'],
  ['pages/defects/D12-mura-uneven-tint.md', '/learn/mura-uneven-tint', 'ag', 'Defects'],
  ['pages/defects/D13-ghost-touch.md', '/learn/ghost-touch', 'ag', 'Defects'],
  ['pages/defects/D14-screen-delamination-coating-wear.md', '/learn/screen-delamination-coating-wear', 'ag', 'Defects'],
  ['pages/defects/D15-swollen-battery.md', '/learn/swollen-battery', 'ag', 'Defects'],
  ['pages/defects/D16-liquid-damage-lci.md', '/learn/liquid-damage-lci', 'ag', 'Defects'],
  ['pages/defects/D17-charging-port-wear-lint-corrosion.md', '/learn/charging-port-wear-lint-corrosion', 'ag', 'Defects'],
  ['pages/defects/D18-face-id-touch-id-failure.md', '/learn/face-id-touch-id-failure', 'ag', 'Defects'],
  ['pages/defects/D19-true-tone-missing.md', '/learn/true-tone-missing', 'ag', 'Defects'],
  ['pages/defects/D20-non-genuine-part-message.md', '/learn/non-genuine-part-message', 'ag', 'Defects'],
  ['pages/defects/D21-discoloration-yellowing-sticker-residue.md', '/learn/discoloration-yellowing-sticker-residue', 'ag', 'Defects'],
  ['pages/defects/D22-engraving-personalization.md', '/learn/engraving-personalization', 'ag', 'Defects'],
  ['pages/defects/D23-prior-repair-signs.md', '/learn/prior-repair-signs', 'ag', 'Defects'],
  ['pages/defects/D24-foldable-crease-hinge-wear.md', '/learn/foldable-crease-hinge-wear', 'ag', 'Defects'],
  ['pages/erasure-compliance/C01-nist-800-88-rev-2-phones.md', '/learn/nist-800-88-rev-2-phones', 'diag', 'Erasure'],
  ['pages/erasure-compliance/C02-certificate-of-erasure.md', '/learn/certificate-of-erasure', 'diag', 'Erasure'],
  ['pages/erasure-compliance/C04-r2-e-stewards-naid-adisa.md', '/learn/r2-e-stewards-naid-adisa', 'diag', 'Erasure'],
  ['pages/erasure-compliance/C06-right-to-repair-parts-pairing-laws.md', '/learn/right-to-repair-parts-pairing-laws', 'diag', 'Compliance'],
  ['pages/erasure-compliance/C07-eu-battery-and-ecodesign-rules-2027.md', '/blog/eu-battery-and-ecodesign-rules-2027', 'diag', 'Compliance'],
  ['pages/grading/G02-grading-scales-compared.md', '/learn/grading-scales-compared', 'ag', 'Grading'],
  ['pages/grading/G03-why-shops-grade-the-same-phone-differently.md', '/blog/why-shops-grade-the-same-phone-differently', 'ag', 'Grading'],
  ['pages/grading/G04-grade-normalization.md', '/learn/grade-normalization', 'ag', 'Grading'],
  ['pages/grading/G07-how-to-take-grading-photos.md', '/learn/how-to-take-grading-photos', 'ag', 'Grading'],
  ['pages/grading/G08-condition-score-vs-letter-grade.md', '/blog/condition-score-vs-letter-grade', 'ag', 'Grading'],
  ['pages/grading/G09-grade-d-phones.md', '/blog/grade-d-phones', 'ag', 'Grading'],
  ['pages/grading/G10-resolve-grade-disputes-with-photos.md', '/learn/resolve-grade-disputes-with-photos', 'ag', 'Grading'],
  ['pages/model-guides/M00-grade.md', '/learn/grading-guides-by-model', 'ag', 'Grading by model'],
  ['pages/model-guides/M01-iphone-11.md', '/learn/grade-iphone-11', 'ag', 'Grading by model'],
  ['pages/model-guides/M02-iphone-se.md', '/learn/grade-iphone-se', 'ag', 'Grading by model'],
  ['pages/model-guides/M03-iphone-12.md', '/learn/grade-iphone-12', 'ag', 'Grading by model'],
  ['pages/model-guides/M04-iphone-13.md', '/learn/grade-iphone-13', 'ag', 'Grading by model'],
  ['pages/model-guides/M05-iphone-14.md', '/learn/grade-iphone-14', 'ag', 'Grading by model'],
  ['pages/model-guides/M06-iphone-15.md', '/learn/grade-iphone-15', 'ag', 'Grading by model'],
  ['pages/model-guides/M07-iphone-16.md', '/learn/grade-iphone-16', 'ag', 'Grading by model'],
  ['pages/model-guides/M08-iphone-17.md', '/learn/grade-iphone-17', 'ag', 'Grading by model'],
  ['pages/model-guides/M09-galaxy-s21.md', '/learn/grade-galaxy-s21', 'ag', 'Grading by model'],
  ['pages/model-guides/M10-galaxy-s22.md', '/learn/grade-galaxy-s22', 'ag', 'Grading by model'],
  ['pages/model-guides/M11-galaxy-s23.md', '/learn/grade-galaxy-s23', 'ag', 'Grading by model'],
  ['pages/model-guides/M12-galaxy-s24.md', '/learn/grade-galaxy-s24', 'ag', 'Grading by model'],
  ['pages/model-guides/M13-galaxy-s25.md', '/learn/grade-galaxy-s25', 'ag', 'Grading by model'],
  ['pages/model-guides/M14-galaxy-z-fold.md', '/learn/grade-galaxy-z-fold', 'ag', 'Grading by model'],
  ['pages/model-guides/M15-galaxy-z-flip.md', '/learn/grade-galaxy-z-flip', 'ag', 'Grading by model'],
  ['pages/model-guides/M16-pixel-6.md', '/learn/grade-pixel-6', 'ag', 'Grading by model'],
  ['pages/model-guides/M17-pixel-7.md', '/learn/grade-pixel-7', 'ag', 'Grading by model'],
  ['pages/model-guides/M18-pixel-8.md', '/learn/grade-pixel-8', 'ag', 'Grading by model'],
  ['pages/model-guides/M19-pixel-9.md', '/learn/grade-pixel-9', 'ag', 'Grading by model'],
  ['pages/model-guides/M20-pixel-10.md', '/learn/grade-pixel-10', 'ag', 'Grading by model'],
  ['pages/model-guides/M21-ipad.md', '/learn/grade-ipad', 'ag-phones', 'Grading by model'],
  ['pages/model-guides/M22-ipad-pro.md', '/learn/grade-ipad-pro', 'ag-phones', 'Grading by model'],
  ['pages/model-guides/M23-apple-watch.md', '/learn/grade-apple-watch', 'ag-phones', 'Grading by model'],
  ['pages/model-guides/M24-macbook.md', '/learn/grade-macbook', 'ag-phones', 'Grading by model'],
  ['pages/testing-locks-imei/T04-carrier-unlock-rules.md', '/learn/carrier-unlock-rules', 'diag', 'Locks and IMEI'],
  ['pages/testing-locks-imei/T05-financed-phones-buyback-risk.md', '/blog/financed-phones-buyback-risk', 'diag', 'Locks and IMEI'],
  ['pages/testing-locks-imei/T06-used-phone-test-checklist.md', '/learn/used-phone-test-checklist', 'diag', 'Testing'],
  ['pages/testing-locks-imei/T07-battery-health-resale.md', '/learn/battery-health-resale', 'diag', 'Testing'],
  ['pages/testing-locks-imei/T08-iphone-parts-and-service-history.md', '/learn/iphone-parts-and-service-history', 'diag', 'Testing'],
  ['pages/testing-locks-imei/T09-mdm-remote-management-lock.md', '/learn/mdm-remote-management-lock', 'diag', 'Locks and IMEI']
];
// Pages the content repository lists itself (pages/site-pages.json, written by its build/articles.py when the owner's
// article policy is on): a new low-risk article is published without a change here. Each row is checked as strictly as
// the rows above, and a row that is wrong stops the whole import, so a bad list never publishes half of itself.
function listedByContent() {
  const f = path.join(src, 'pages/site-pages.json');
  if (!fs.existsSync(f)) return [];
  const rows = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (!Array.isArray(rows)) throw new Error('pages/site-pages.json is not a list');
  return rows.map((r, i) => {
    const at = 'pages/site-pages.json row ' + (i + 1);
    for (const k of ['file', 'path', 'cta', 'topic']) if (typeof r[k] !== 'string') throw new Error(at + ': no ' + k);
    if (!/^pages\/[a-z0-9-]+\/[A-Z]+\d+-[a-z0-9-]+\.md$/.test(r.file)) throw new Error(at + ': the file is not a page in pages/: ' + r.file);
    if (!/^\/learn\/[a-z0-9]+(-[a-z0-9]+)*$/.test(r.path)) throw new Error(at + ': the address must be /learn/lower-case-words: ' + r.path);
    if (!fs.existsSync(path.join(src, r.file))) throw new Error(at + ': the file is not in the content repository: ' + r.file);
    return [r.file, r.path, r.cta, r.topic];
  });
}
const PICK = [...(process.env.IMPORT_PICK ? JSON.parse(fs.readFileSync(process.env.IMPORT_PICK, 'utf8')) : BUILT_IN), ...listedByContent()];
// the same file, address or page name twice would let one page silently replace another
for (const i of [0, 1]) {
  const seen = new Set();
  for (const row of PICK) { if (seen.has(row[i])) throw new Error('listed twice: ' + row[i]); seen.add(row[i]); }
}
const names = PICK.map(r => r[1].split('/').pop());
for (const n of names) if (names.indexOf(n) !== names.lastIndexOf(n)) throw new Error('two pages would be saved under the name ' + n);
// content-repo address -> this site's address
const MOVED = new Map(PICK.map(([f, to]) => [fm(read(f)).slug, to]));
const SITE_PAGES = new Set(['/', '/pricing', '/autograding', '/autograding/buyback', '/autograding/itad', '/autograding/repair-shops', '/autograding/wholesale',
  '/autograding/refurbishers', '/autograding/marketplaces', '/diagnostics', '/inventory', '/repair', '/resale', '/enterprise', '/erasure', '/security', '/contact']);
const REMAP = { '/features': '/diagnostics', '/glossary': '/learn/glossary' };
const dropped = new Set();

function read(f) { return fs.readFileSync(path.join(src, f), 'utf8'); }
function fm(text) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  const meta = {};
  for (const line of m[1].split('\n')) { const k = /^([a-z0-9_]+):\s*(.*)$/.exec(line); if (k && k[2] && !k[2].startsWith('[')) meta[k[1]] = k[2].replace(/^"|"$/g, ''); }
  meta.body = text.slice(m[0].length);
  return meta;
}
function link(href) {
  const [p, hash] = href.split('#');
  if (REMAP[p]) return REMAP[p] + (hash ? '#' + hash : '');
  if (MOVED.has(p)) return MOVED.get(p) + (hash ? '#' + hash : '');
  if (p.startsWith('/glossary/')) return '/learn/glossary#' + p.slice('/glossary/'.length);
  if (SITE_PAGES.has(p)) return href;
  return null;
}
const meta = [];
for (const [file, to, cta, topic] of PICK) {
  const m = fm(read(file));
  if (!allowed(topic, cta)) throw new Error(file + ': the call to action "' + cta + '" does not fit the topic ' + topic);
  let body = m.body.replace(/\n## Social posts[\s\S]*$/, '\n');
  body = body.replace(/^\s*# .*\n+/, '');                      // the page renders the H1 itself
  body = body.replace(/\n## Get started\n+[^\n]*\n/, '\n');  // replaced by the CTA below
  // the old product lines: the free-offer wording waits on a decision (content#3), so they go
  body = body.split('\n').filter(l => !/^If you (want|buy phones in volume)/.test(l) && !/^We built inphox Autograde/.test(l) && !/^On our Growth plan, inphox/.test(l)).join('\n');
  body = body.replace(/\[([^\]]+)\]\(((?:\/)[^)\s]*)\)/g, (all, words, href) => { const to2 = link(href); if (to2) return `[${words}](${to2})`; dropped.add(href); return words; });
  // the same old offer when it sits inside a paragraph: the sentence goes, with the one after it about seconds or accounts
  body = body.replace(/[ \t]*(?:If you|Once your)[^.\n]*grade one device free[^.\n]*\.(?:[ \t]+[^.\n]*(?:8 seconds|account|sign[- ]up)[^.\n]*\.)?/g, '');
  body = body.replace(/\bAutograde\b/g, 'Autograding');
  body = body.replace(/\n## FAQ\n/, `\n${CTA[cta]}\n\n## FAQ\n`);
  if (/\bAutograde\b|Odoo/i.test(body)) throw new Error(file + ': forbidden name left');
  if (/\[VERIFY|Ask us/.test(body)) throw new Error(file + ': an unconfirmed cell is left');
  const slug = to.split('/').pop();
  writes.set(path.join(out, slug + '.md'), body.trim() + '\n');
  meta.push({ slug, path: to, section: to.split('/')[1], id: m.id, topic, cta, title: m.title, h1: m.h1, description: m.meta_description, author: m.author, source: file, was: m.slug });
}
writes.set(path.join(root, 'src/learn/guides.js'), '// GENERATED by scripts/import-content.mjs from judexa-diagnostics/website-content. Edit there, then re-run it.\nexport const GUIDES = ' + JSON.stringify(meta, null, 2) + ';\n');

// The glossary: every term with its short definition and its longer note (the source link kept as a link).
const g = read('glossary/glossary.md');
const terms = [];
for (const block of g.split(/\n### /).slice(1)) {
  const [name, ...lines] = block.split('\n');
  const t = { name: name.trim() };
  for (const l of lines) { const k = /^([a-z_]+):\s*(.*)$/.exec(l); if (k) t[k[1]] = k[2].trim(); }
  if (!t.slug || !t.short_definition) continue;
  terms.push({ id: t.slug.replace('/glossary/', ''), name: t.name, also: t.also_called || '', category: t.category || '', short: t.short_definition, body: (t.body || '').replace(/inphox Autograde\b/g, 'inphox Autograding') });
}
writes.set(path.join(out, 'glossary.json'), JSON.stringify(terms) + '\n');
// An address the content repository gives a page (its slug) that is not the page's address here is sent on to the page:
// writers and research tools read that repository and link to what it says. The list in vercel.json is generated here.
const vercel = path.join(root, 'vercel.json');
if (fs.existsSync(vercel)) {
  const v = JSON.parse(fs.readFileSync(vercel, 'utf8'));
  const moved = [...MOVED].filter(([from, to]) => from && from !== to).sort(([a], [b]) => a < b ? -1 : 1);
  const ours = new Set(moved.map(([from]) => from));
  const live = new Set(meta.map(m => m.path));
  const clash = moved.filter(([from]) => live.has(from)).map(([from]) => from);
  if (clash.length) throw new Error('an old address is also a live page: ' + clash.join(', '));
  v.redirects = [...(v.redirects || []).filter(r => !ours.has(r.source)), ...moved.map(([source, destination]) => ({ source, destination, permanent: true }))];
  writes.set(vercel, JSON.stringify(v, null, 2) + '\n');
}
// every check has passed: write, and take away a page that is no longer listed
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) if (f.endsWith('.md') && !writes.has(path.join(out, f))) fs.rmSync(path.join(out, f));
for (const [f, text] of writes) if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== text) fs.writeFileSync(f, text);
console.log(`imported ${meta.length} guides and ${terms.length} glossary terms; links left as text: ${[...dropped].sort().join(', ')}`);
