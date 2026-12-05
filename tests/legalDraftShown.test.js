// Ledger b28-9 (Chris 2026-12-04: "put Draft in the Version line until the lawyer signs"). The Terms and Privacy are
// byte copies of the sign-in service's texts (inphox-id app/data/legal/); their line 3 "Status: Draft, needs ..."
// marks them as drafts, but the page showed its draft banner only when the Version line said Draft, so both read as
// in force. The website may not edit the copies (the legal sync pins them to inphox-id), so the page reads the Status
// line too: a draft shows the banner and "(Draft)" after its Version date, in English and in Spanish.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as legalDoc from '../src/legalDoc.js';
import { tr, translateHtml } from '../src/i18n/translate.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(root, f), 'utf8');
const BANNER_EN = 'This page is a draft and may change before it takes effect.';
const BANNER_ES = 'Esta página es un borrador y puede cambiar antes de entrar en vigor.';
const isDraftLegal = text => {
  assert.equal(typeof legalDoc.isDraftLegal, 'function', 'legalDoc.js exports isDraftLegal(text)');
  return legalDoc.isDraftLegal(text);
};
const versionLine = (version, draft) => {
  assert.equal(typeof legalDoc.versionLine, 'function', 'legalDoc.js exports versionLine(version, draft)');
  return legalDoc.versionLine(version, draft);
};

// The sign-in service's Status line is "an internal mark" (inphox-id app/consent.py) with no fixed words; the answer to
// FLAGS b28 was to keep the texts marked until the lawyer signs, when the Status line is removed at the source. So any
// Status line marks a draft (review b48 #4: "Status: In legal review" must not read as in force).
test('a text with a Status line on line 3 is a draft, whatever the Status says (the Terms and Privacy today)', () => {
  assert.equal(isDraftLegal('Version: 2026-11-21\nTitle: T\nStatus: Draft, needs a lawyer\n\nOne.\n'), true);
  assert.equal(isDraftLegal('Version: 2026-11-21\r\nTitle: T\r\nStatus: draft\r\n\r\nOne.\r\n'), true, 'CRLF and lower case');
  assert.equal(isDraftLegal('Version: 2026-11-21\nTitle: T\nStatus: In legal review\n\nOne.\n'), true, 'other words');
  assert.equal(isDraftLegal('Version: 2026-11-21\nTitle: T\nStatus: Not a draft\n\nOne.\n'), true, 'removing the line is the only way out');
});

test('a text whose Version line says Draft is still a draft (the rule the page already had)', () => {
  assert.equal(isDraftLegal('Version: 2026-11-14 Draft\nTitle: T\n\nOne.\n'), true);
});

test('a published text is not a draft: no Status line, or Draft only in the title or body', () => {
  assert.equal(isDraftLegal('Version: 2026-11-14\nTitle: T\n\nOne.\n'), false, 'no Status line');
  assert.equal(isDraftLegal('Version: 2026-11-14\nTitle: Drafting rules\n\nDraft your listing first.\n'), false, 'title and body');
  assert.equal(isDraftLegal('Version: 2026-11-14\nTitle: T\n\nStatus: Draft, a body paragraph\n'), false, 'a Status line below line 3 is body text');
  assert.equal(isDraftLegal('Version: 2026-11-14\nTitle: T\nStatus:\n\nOne.\n'), false, 'an empty Status line marks nothing');
  assert.equal(isDraftLegal(''), false, 'empty');
});

test('the Version line says "(Draft)" once for a draft and nothing extra for a published text', () => {
  assert.equal(versionLine('2026-11-21', true), 'Version 2026-11-21 (Draft)');
  assert.equal(versionLine('2026-11-21', false), 'Version 2026-11-21');
  assert.equal(versionLine('2026-11-14 Draft', true), 'Version 2026-11-14 Draft', 'a Version that already says Draft is not doubled');
});

test('the parsed text keeps its plain Version date (the Spanish copy must carry the same Version as the English)', () => {
  const d = legalDoc.parseLegal('Version: 2026-11-21\nTitle: T\nStatus: Draft, needs a lawyer\n\nOne.\n');
  assert.equal(d.version, '2026-11-21');
  assert.deepEqual(d.paragraphs, ['One.'], 'the Status line is still never shown as text');
});

test('Spanish: the draft Version line and the banner have a translation', () => {
  assert.equal(tr('Version 2026-11-21 (Draft)'), 'Versión 2026-11-21 (borrador)');
  assert.equal(tr('Version 2026-11-21'), 'Versión 2026-11-21', 'a published Version line is unchanged');
  assert.equal(tr(BANNER_EN), BANNER_ES);
});

describe('the legal pages as rendered', () => {
  let server, envDir, renderLegal;
  before(async () => {
    const { createServer } = await import('vite');
    envDir = mkdtempSync(join(tmpdir(), 'inphox-env-'));
    server = await createServer({ root, envDir, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false } });
    const { createElement } = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { default: Legal } = await server.ssrLoadModule('/src/pages/Legal.jsx');
    renderLegal = (doc, lang) => renderToStaticMarkup(createElement(Legal, { doc, lang }));
  });
  after(async () => { await server.close(); rmSync(envDir, { recursive: true, force: true }); });

  // Each page against its own English text (review b48 #2: once the lawyer signs and the Status line goes, the synced
  // text must pass here unchanged). Today the Terms and Privacy are the drafts.
  const LEGAL_DOCS = ['terms', 'privacy', 'refunds', 'copyright', 'law-enforcement', 'subprocessors', 'erasure', 'cookies', 'accessibility'];
  for (const doc of LEGAL_DOCS) {
    test(`/${doc} shows the draft banner and "(Draft)" after its Version date exactly when its text is a draft`, () => {
      const text = read(`src/legal/${doc}.txt`);
      const { version } = legalDoc.parseLegal(text);
      const draft = isDraftLegal(text);
      const html = renderLegal(doc, 'en');
      assert.equal(html.includes(BANNER_EN), draft, draft ? 'the draft banner' : 'no draft banner');
      assert.equal(html.includes(`Version ${version} (Draft)<`), draft, `Version ${version} (Draft)`);
      assert.equal(html.includes(`Version ${version}<`), !draft, `Version ${version} with nothing after it`);
    });

    test(`/es/${doc} follows the English text it translates (a draft in Spanish exactly when the English is one)`, () => {
      const text = read(`src/legal/${doc}.txt`);
      const { version } = legalDoc.parseLegal(text);
      const draft = isDraftLegal(text);
      const html = translateHtml(renderLegal(doc, 'es'));
      assert.equal(html.includes(BANNER_ES), draft, draft ? 'the Spanish draft banner' : 'no draft banner');
      assert.equal(html.includes(`Versión ${version} (borrador)<`), draft, `Versión ${version} (borrador)`);
      assert.ok(!html.includes(BANNER_EN), 'no English banner on the Spanish page');
    });
  }
});
