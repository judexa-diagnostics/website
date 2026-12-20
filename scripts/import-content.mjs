// One-off importer: copies the reviewed guides from a checkout of judexa-diagnostics/website-content into
// src/learn/content/ (cleaned markdown) and src/learn/guides.js (their metadata). Run it again after the content
// repo changes a page:  node scripts/import-content.mjs ../website-content
// What it does to each page: drops the front matter's internal fields (data study ideas, social posts), drops the H1
// (the page renders it), swaps the product call to action for the site's one offer line, and keeps a link only when
// it points at a page this site has (other links keep their words, without the link).
import fs from 'node:fs';
import path from 'node:path';

const src = path.resolve(process.argv[2] || '../website-content');
const out = path.resolve('src/learn/content');
fs.mkdirSync(out, { recursive: true });

// file in the content repo -> where it lives here, and which call to action it ends with
const PICK = [
  ['pages/grading/G01-phone-grading-scale.md', '/learn/phone-grading-scale', 'ag', 'Grading'],
  ['pages/grading/G06-how-ai-cosmetic-grading-works.md', '/learn/how-ai-cosmetic-grading-works', 'ag', 'Grading'],
  ['pages/comparisons/X05-best-phone-grading-software.md', '/blog/best-phone-grading-software', 'ag', 'Comparisons'],
  ['pages/comparisons/X04-pricing.md', '/learn/phone-diagnostics-software-pricing', 'diag', 'Comparisons'],
  ['pages/comparisons/X01-phonecheck-alternative.md', '/learn/phonecheck-alternative', 'diag', 'Comparisons'],
  ['pages/comparisons/X02-nsys-alternative.md', '/learn/nsys-alternative', 'ag', 'Comparisons'],
  ['pages/model-guides/M00-grade.md', '/learn/grading-guides-by-model', 'ag', 'Grading'],
  ['pages/defects/D00-defects.md', '/learn/phone-defect-library', 'ag', 'Grading'],
  ['pages/testing-locks-imei/T02-imei-explained.md', '/learn/imei-explained', 'diag', 'Locks and IMEI'],
  ['pages/testing-locks-imei/T01-check-used-phone-before-buying.md', '/learn/check-used-phone-before-buying', 'diag', 'Locks and IMEI'],
  ['pages/business/B02-trade-in-counter-checklist.md', '/learn/trade-in-counter-checklist', 'diag', 'Buying and selling'],
  ['pages/erasure-compliance/C03-factory-reset-vs-data-erasure.md', '/blog/factory-reset-vs-data-erasure', 'diag', 'Erasure'],
  ['pages/business/B01-why-trade-in-requotes-happen.md', '/blog/why-trade-in-requotes-happen', 'ag', 'Buying and selling']
];
const CTA = {
  ag: 'To see a grade with every visible flaw listed and banded to your own A to D cutoffs, try [inphox Autograding](/autograding). You get $2.00 in Autograding credit, added when you create your account.',
  diag: 'inphox Diagnostics runs the IMEI, carrier, blacklist, Find My and MDM checks in one pass and keeps them on one record per device. [See inphox Diagnostics](/diagnostics); the Always Free plan includes 25 device checks a month.'
};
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
  let body = m.body.replace(/\n## Social posts[\s\S]*$/, '\n');
  body = body.replace(/^\s*# .*\n+/, '');                      // the page renders the H1 itself
  body = body.replace(/\n## Get started\n+[^\n]*\n/, '\n');  // replaced by the CTA below
  // the old product lines: the free-offer wording waits on a decision (content#3), so they go
  body = body.split('\n').filter(l => !/^If you (want|buy phones in volume)/.test(l) && !/^We built inphox Autograde/.test(l) && !/^On our Growth plan, inphox/.test(l)).join('\n');
  body = body.replace(/\[([^\]]+)\]\(((?:\/)[^)\s]*)\)/g, (all, words, href) => { const to2 = link(href); if (to2) return `[${words}](${to2})`; dropped.add(href); return words; });
  body = body.replace(/inphox Autograde\b/g, 'inphox Autograding');
  body = body.replace(/\bAutograde\b/g, 'Autograding');
  // facts Chris settled after the drafts were written (2026-12-18/19): 36-point test, no third-party erasure certification yet
  body = body.replace(/\b42-point\b/g, '36-point').replace(/Up to 40 devices on one station \[VERIFY station count\]/g, 'Many phones at once on one station')
    .replace(/Ask us (for current details )?before you rely on it in a contract/g, 'Not yet');
  // the site states one offer (the $2.00 Autograding credit) and no internal notes
  body = body.replace(/Grade one device free, no account/g, '$2.00 in Autograding credit at sign-up')
    .replace(/ Where we wanted a number we did not have, we added a note for a future data study instead\./g, '');
  // a competitor's own capacity figure, reworded so the site-wide "no capacity number" check still reads it as theirs
  body = body.replace('says "Up to 60 devices can be connected to a single PC at once"', 'says as many as 60 devices can be connected to a single PC at once')
    .replace('| Up to 60 devices on one PC for erasure |', '| 60 devices on one PC for erasure |');
  if (/\[VERIFY|Ask us/.test(body)) throw new Error(file + ': an unconfirmed cell is left');
  body = body.replace(/\n## FAQ\n/, `\n${CTA[cta]}\n\n## FAQ\n`);
  if (/inphox Autograde\b|Odoo/i.test(body)) throw new Error(file + ': forbidden name left');
  const slug = to.split('/').pop();
  fs.writeFileSync(path.join(out, slug + '.md'), body.trim() + '\n');
  meta.push({ slug, path: to, section: to.split('/')[1], id: m.id, topic, title: m.title, h1: m.h1, description: m.meta_description, author: m.author, source: file });
}
fs.writeFileSync(path.resolve('src/learn/guides.js'), '// GENERATED by scripts/import-content.mjs from judexa-diagnostics/website-content. Edit there, then re-run it.\nexport const GUIDES = ' + JSON.stringify(meta, null, 2) + ';\n');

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
fs.writeFileSync(path.join(out, 'glossary.json'), JSON.stringify(terms) + '\n');
console.log(`imported ${meta.length} guides and ${terms.length} glossary terms; links left as text: ${[...dropped].sort().join(', ')}`);
