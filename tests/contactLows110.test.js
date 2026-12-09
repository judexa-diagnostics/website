// Ledger lb2-1 (the three lows an Opus review of the Contact form left): the Contact form.
//  (a) a box's error text is not inside its <label>, so a screen reader does not read it twice (once in the box's name,
//      once as its description);
//  (b) a failed check does not jump to the top of the page (the script's own scroll is gone; moving the cursor to the
//      first box with a problem is tested in contactFailureAndNoScript.test.js and scrolls there);
//  (c) before the page's code runs (the prerendered page, or a bundle that never loaded) Send is off and the page says
//      why, with the email and phone, and the button looks off (not just is off).
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageNotReadyNote } from '../src/lead.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTACT = { email: 'help@shop.test', phone: '555-0100' };

describe('pageNotReadyNote', () => {
  test('says the button may stay greyed out, and gives the email and the phone', () => {
    const note = pageNotReadyNote(CONTACT);
    assert.match(note, /greyed out/);
    assert.ok(note.includes(CONTACT.email) && note.includes(CONTACT.phone), note);
  });
  test('has a Spanish wording with the real email and phone', async () => {
    const { tr } = await import('../src/i18n/translate.js');
    const spanish = tr(pageNotReadyNote(CONTACT));
    assert.ok(spanish && spanish.includes(CONTACT.email) && spanish.includes(CONTACT.phone), spanish);
    assert.doesNotMatch(spanish, /greyed out/);
  });
});

describe('the Contact page (lb2-1)', () => {
  let server, envDir, SiteLogic, Layout, config, createElement, renderToStaticMarkup;
  before(async () => {
    const { createServer } = await import('vite');
    envDir = mkdtempSync(join(tmpdir(), 'inphox-env-'));
    server = await createServer({ root, envDir, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false } });
    ({ createElement } = await import('react'));
    ({ renderToStaticMarkup } = await import('react-dom/server'));
    SiteLogic = (await server.ssrLoadModule('/src/SiteLogic.js')).default;
    Layout = (await server.ssrLoadModule('/src/Layout.jsx')).default;
    config = await server.ssrLoadModule('/src/config.js');
  });
  after(async () => { await server.close(); rmSync(envDir, { recursive: true, force: true }); });

  const render = state => {
    const logic = new SiteLogic({});
    logic.state = { ...logic.state, page: 'contact', ...state };
    return renderToStaticMarkup(createElement(Layout, { v: logic.renderVals() }));
  };
  const ALL_PROBLEMS = { cErr: { name: 'Enter your name.', email: 'Enter a valid work email.', company: 'Enter your company name.', site: 'Enter a website like yourshop.com, or leave it empty.', msg: 'Write a few words, or leave this box empty.' } };

  test('(a) no error text sits inside a <label>', () => {
    const html = render(ALL_PROBLEMS);
    const labels = [...html.matchAll(/<label[^>]*>(.*?)<\/label>/gs)].map(m => m[1]);
    assert.ok(labels.length >= 6, 'the form has its labels');
    for (const message of Object.values(ALL_PROBLEMS.cErr)) {
      for (const label of labels) assert.ok(!label.includes(message), `"${message}" is inside a label`);
      assert.ok(html.includes(message), `"${message}" is still on the page`);
    }
  });

  test('(a) each box still points at its message', () => {
    const html = render(ALL_PROBLEMS);
    for (const id of ['contact-err-name', 'contact-err-email', 'contact-err-company', 'contact-err-site', 'contact-err-msg']) {
      assert.match(html, new RegExp(`aria-describedby="${id}"`), id);
      assert.match(html, new RegExp(` id="${id}"`), id);
    }
  });

  test('(b) a failed check does not scroll the page to the top', () => {
    const logic = new SiteLogic({});
    logic.state = { ...logic.state, page: 'contact', live: true };
    logic.setState = (update, then) => { logic.state = { ...logic.state, ...(typeof update === 'function' ? update(logic.state) : update) }; if (then) then(); };
    const scrolls = [];
    const savedWindow = globalThis.window;
    globalThis.window = { scrollTo: (...args) => scrolls.push(args) };
    try { logic.renderVals().ct.submit({ preventDefault() {} }); } finally { globalThis.window = savedWindow; }
    assert.ok(logic.state.cErr.name, 'the check ran and failed');
    assert.deepEqual(scrolls, []);
  });

  test('(c) before the page code runs the note says why Send is off and gives the email and phone; once it runs the usual note shows', () => {
    const waiting = render({ live: false });
    assert.ok(waiting.includes('greyed out'), 'the not-yet-loaded note');
    assert.ok(waiting.includes(config.FOUNDER_EMAIL) && waiting.includes(config.COMPANY_PHONE));
    const running = render({ live: true });
    assert.ok(!running.includes('greyed out'));
    assert.ok(running.includes('only use this to follow up'));
  });

  test('(c) a note that says the button may "stay off" is true only when it looks off: a disabled Send is dimmed, not-allowed and does not change on hover', () => {
    const css = readFileSync(join(root, 'src/interactions.css'), 'utf8');
    const rule = /\.hv-2:disabled\s*\{([^}]*)\}/.exec(css);
    assert.ok(rule, 'a .hv-2:disabled rule');
    assert.match(rule[1], /opacity:\s*\.?\d/);
    assert.match(rule[1], /cursor:\s*not-allowed\s*!important/);
    assert.match(rule[1], /background:\s*#EB5E12\s*!important/);
  });

  test('(c) the note is true with the script off too: it does not promise the button will turn on', () => {
    const note = pageNotReadyNote(CONTACT);
    assert.doesNotMatch(note, /turns on/);
    assert.match(note, /greyed out/);
  });

  test('(c) a failed send keeps its own note while the page runs', () => {
    assert.ok(render({ live: true, cSendErr: 'That did not work.' }).includes('That did not work.'));
  });
});
