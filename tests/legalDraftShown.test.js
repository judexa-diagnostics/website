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

test('a text whose Status line says Draft is a draft (the Terms and Privacy today)', () => {
  assert.equal(isDraftLegal('Version: 2026-11-21\nTitle: T\nStatus: Draft, needs a lawyer\n\nOne.\n'), true);
  assert.equal(isDraftLegal('Version: 2026-11-21\r\nTitle: T\r\nStatus: draft\r\n\r\nOne.\r\n'), true, 'CRLF and lower case');
  assert.equal(isDraftLegal(read('src/legal/terms.txt')), true, 'terms.txt');
  assert.equal(isDraftLegal(read('src/legal/privacy.txt')), true, 'privacy.txt');
});

test('a text whose Version line says Draft is still a draft (the rule the page already had)', () => {
  assert.equal(isDraftLegal('Version: 2026-11-14 Draft\nTitle: T\n\nOne.\n'), true);
});

test('a published text is not a draft: no Status line, a Status that is not Draft, or Draft only in the title or body', () => {
  assert.equal(isDraftLegal('Version: 2026-11-14\nTitle: T\n\nOne.\n'), false, 'no Status line');
  assert.equal(isDraftLegal('Version: 2026-11-14\nTitle: T\nStatus: Final\n\nOne.\n'), false, 'Status: Final');
  assert.equal(isDraftLegal('Version: 2026-11-14\nTitle: T\nStatus: Not a draft\n\nOne.\n'), false, 'Status must start with Draft');
  assert.equal(isDraftLegal('Version: 2026-11-14\nTitle: Drafting rules\n\nDraft your listing first.\n'), false, 'title and body');
  assert.equal(isDraftLegal('Version: 2026-11-14\nTitle: T\n\nStatus: Draft, a body paragraph\n'), false, 'a Status line below line 3 is body text');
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

  for (const doc of ['terms', 'privacy']) {
    test(`/${doc} (a draft) shows the draft banner and "(Draft)" after its Version date`, () => {
      const { version } = legalDoc.parseLegal(read(`src/legal/${doc}.txt`));
      const html = renderLegal(doc, 'en');
      assert.ok(html.includes(BANNER_EN), 'the draft banner');
      assert.ok(html.includes(`Version ${version} (Draft)`), `Version ${version} (Draft)`);
    });

    test(`/es/${doc} follows the English text it translates: a draft in Spanish too`, () => {
      const { version } = legalDoc.parseLegal(read(`src/legal/${doc}.txt`));
      const html = translateHtml(renderLegal(doc, 'es'));
      assert.ok(html.includes(BANNER_ES), 'the Spanish draft banner');
      assert.ok(html.includes(`Versión ${version} (borrador)`), `Versión ${version} (borrador)`);
      assert.ok(!html.includes(BANNER_EN), 'no English banner left on the Spanish page');
    });
  }

  test('/refunds (published: no Status line) shows no banner and a plain Version date', () => {
    const { version } = legalDoc.parseLegal(read('src/legal/refunds.txt'));
    const html = renderLegal('refunds', 'en');
    assert.ok(!html.includes(BANNER_EN), 'no draft banner');
    assert.ok(html.includes(`Version ${version}<`), `Version ${version} with nothing after it`);
    assert.ok(!html.includes('(Draft)'));
  });
});
