// Ledger b28-9 (Chris 2026-12-04: "put Draft in the Version line until the lawyer signs"). The Terms and Privacy are
// byte copies of the sign-in service's texts (inphox-id app/data/legal/); their line 3 "Status: Draft, needs ..."
// marks them as drafts, but the page showed its draft banner only when the Version line said Draft, so both read as
// in force. The website may not edit the copies (the legal sync pins them to inphox-id), so the page reads the Status
// line too: a draft shows the banner and "(Draft)" after its Version date, in English and in Spanish.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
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
const STATUS_LINE = /^Status: \S.{0,79}$/;
const STATUS_ANY_CASE = /^\s*status\s*:/i;
// What is wrong with a legal text's shape: line 1 "Version: <v>", line 2 "Title: <t>", line 3 empty or "Status: <words>",
// and no other line that looks like a Status line.
const legalShapeProblems = text => {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const problems = [];
  if (!/^Version: \S/.test(lines[0] || '')) problems.push('line 1 is not "Version: <v>"');
  if (!/^Title: \S/.test(lines[1] || '')) problems.push('line 2 is not "Title: <t>"');
  if ((lines[2] || '') !== '' && !STATUS_LINE.test(lines[2])) problems.push('line 3 is neither empty nor "Status: <words>"');
  lines.forEach((line, index) => {
    if (index !== 2 && STATUS_ANY_CASE.test(line)) problems.push(`line ${index + 1} looks like a Status line`);
  });
  return problems;
};

test('the shape check itself: it names a lower-case status, an empty Status, a Status off line 3 and a missing Title', () => {
  assert.deepEqual(legalShapeProblems('Version: 1\nTitle: T\nStatus: Draft\n\nOne.\n'), []);
  assert.deepEqual(legalShapeProblems('Version: 1\nTitle: T\n\nOne.\n'), []);
  assert.deepEqual(legalShapeProblems('Version: 1\nTitle: T\nstatus: Draft\n\nOne.\n'), ['line 3 is neither empty nor "Status: <words>"']);
  assert.deepEqual(legalShapeProblems('Version: 1\nTitle: T\nStatus:   \n\nOne.\n'), ['line 3 is neither empty nor "Status: <words>"']);
  assert.deepEqual(legalShapeProblems('Version: 1\nTitle: T\n\nStatus: Draft\n\nOne.\n'), ['line 4 looks like a Status line']);
  assert.deepEqual(legalShapeProblems('Version: 1\n\nOne.\n'), ['line 2 is not "Title: <t>"', 'line 3 is neither empty nor "Status: <words>"']);
});

// The hub reads only a Status line whose words fit in 80 characters (app/consent.py _STATUS); a longer one is body text
// there but a draft mark here, so a synced text may not carry one (review b78 Haiku #2).
test('the shape check names a Status line whose words are longer than the hub reads (80)', () => {
  assert.deepEqual(legalShapeProblems(`Version: 1\nTitle: T\nStatus: ${'x'.repeat(80)}\n\nOne.\n`), []);
  assert.deepEqual(legalShapeProblems(`Version: 1\nTitle: T\nStatus: ${'x'.repeat(81)}\n\nOne.\n`), ['line 3 is neither empty nor "Status: <words>"']);
});

// The sign-in service's Status line is "an internal mark" (inphox-id app/consent.py) with no fixed words; the answer to
// FLAGS b28 was to keep the texts marked until the lawyer signs, when the Status line is removed at the source. So any
// Status line marks a draft (review b48 #4: "Status: In legal review" must not read as in force).
test('a text with a Status line on line 3 is a draft, whatever the Status says (the Terms and Privacy until 2026-12-21)', () => {
  assert.equal(isDraftLegal('Version: 2026-11-21\nTitle: T\nStatus: Draft, needs a lawyer\n\nOne.\n'), true);
  assert.equal(isDraftLegal('Version: 2026-11-21\r\nTitle: T\r\nStatus: draft\r\n\r\nOne.\r\n'), true, 'CRLF and lower case');
  assert.equal(isDraftLegal('Version: 2026-11-21\nTitle: T\nStatus: In legal review\n\nOne.\n'), true, 'other words');
  assert.equal(isDraftLegal('Version: 2026-11-21\nTitle: T\nStatus: Not a draft\n\nOne.\n'), true, 'only removing the words (or the line) at the source ends the draft');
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

// Ledger b48-2: three odd shapes no synced text has today, so none of them may read wrongly the day one has.
test('an empty Version line still gets one space between the words, never two', () => {
  assert.equal(versionLine('', true), 'Version (Draft)');
  assert.equal(versionLine('', false), 'Version');
});

test('Spanish: a Version that already says Draft, and a draft with no Version date, are translated too', () => {
  assert.equal(tr('Version 2026-11-14 Draft'), 'Versión 2026-11-14 (borrador)');
  assert.equal(tr('Version 2026-11-14 draft'), 'Versión 2026-11-14 (borrador)');
  assert.equal(tr('Version (Draft)'), 'Versión (borrador)');
  assert.equal(tr('Version Draft'), 'Versión (borrador)');
  assert.equal(tr('Version 2026-11-14 Drafting'), 'Versión 2026-11-14 Drafting', 'only the word Draft at the end');
});

test('a Status line with only spaces after the colon is hidden like any other Status line, and marks nothing', () => {
  for (const status of ['Status: ', 'Status:   ', 'Status:\t']) {
    const text = `Version: 2026-11-14\nTitle: T\n${status}\n\nOne.\n`;
    assert.deepEqual(legalDoc.parseLegal(text).paragraphs, ['One.'], JSON.stringify(status));
    assert.equal(isDraftLegal(text), false, JSON.stringify(status));
  }
});

// The hub (inphox-id app/consent.py _STATUS = ^Status:\s*(.{1,80})$) needs a character after the colon: a line that
// ends at "Status:" is body text there, so it is here (the two sites must show the same page).
test('a line that is only "Status:", or only starts with the letters Status, is text, as on the hub', () => {
  assert.deepEqual(legalDoc.parseLegal('Version: 1\nTitle: T\nStatus:\n\nOne.\n').paragraphs, ['Status:', 'One.']);
  assert.equal(isDraftLegal('Version: 1\nTitle: T\nStatus:\n\nOne.\n'), false);
  assert.deepEqual(legalDoc.parseLegal('Version: 1\nTitle: T\nStatus words\n\nOne.\n').paragraphs, ['Status words', 'One.']);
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
  // text must pass here unchanged). The Terms and Privacy are final since 2026-12-21 (inphox-id ba07887: no Status line).
  const LEGAL_DOCS = ['terms', 'privacy', 'refunds', 'copyright', 'law-enforcement', 'subprocessors', 'erasure', 'cookies', 'accessibility'];
  test('every legal text, English and Spanish, has the shape both sites parse (review b48-2 #1)', () => {
    // The hub (inphox-id app/consent.py) and legalDoc.js both read line 1 Version, line 2 Title and an optional line-3
    // "Status: <words>" with exact case; a synced text with a lower-case "status:", a blank or extra line before it, or
    // an empty Status would be read differently (a draft shown as in force, or "Status:" shown as a paragraph).
    for (const dir of ['src/legal', 'src/legal/es']) {
      for (const file of readdirSync(join(root, dir)).filter(name => name.endsWith('.txt'))) {
        assert.deepEqual(legalShapeProblems(read(`${dir}/${file}`)), [], `${dir}/${file}`);
      }
    }
  });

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
      assert.equal(html.includes(`Versión ${version}<`), !draft, `Versión ${version} with nothing after it`);
      assert.ok(!html.includes(BANNER_EN), 'no English banner on the Spanish page');
    });
  }
});
