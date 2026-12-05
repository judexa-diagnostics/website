// Ledger b28-1: the build writes the Contact form into contact.html. Until the page's own code is running, a press of
// Send (or Enter in a box) would be the browser's own GET to /contact?name=..&email=..: the lead goes nowhere and the
// person's details land in the address bar, history and request logs. A disabled submit button stops both.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('the Contact form before and after the page is live', () => {
  let server, envDir, renderContact;
  before(async () => {
    const { createServer } = await import('vite');
    envDir = mkdtempSync(join(tmpdir(), 'inphox-env-'));
    server = await createServer({ root, envDir, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false } });
    const { createElement } = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { default: SiteLogic } = await server.ssrLoadModule('/src/SiteLogic.js');
    const { default: Layout } = await server.ssrLoadModule('/src/Layout.jsx');
    renderContact = state => {
      const logic = new SiteLogic({});
      logic.state = { ...logic.state, page: 'contact', ...state };
      return renderToStaticMarkup(createElement(Layout, { v: logic.renderVals() }));
    };
  });
  after(async () => { await server.close(); rmSync(envDir, { recursive: true, force: true }); });

  const submitButton = html => (html.match(/<button[^>]*type="submit"[^>]*>/g) || []);

  test('the prerendered page cannot be submitted: its one submit button is disabled', () => {
    const buttons = submitButton(renderContact({}));
    assert.equal(buttons.length, 1);
    assert.match(buttons[0], / disabled=""/);
  });

  test('once the page is live the button works, and it is disabled again only while sending', () => {
    assert.doesNotMatch(submitButton(renderContact({ live: true }))[0], / disabled=""/);
    assert.match(submitButton(renderContact({ live: true, cSending: true }))[0], / disabled=""/);
  });

  test('the page declares itself live when it mounts in the browser', () => {
    const logic = readFileSync(join(root, 'src/SiteLogic.js'), 'utf8');
    const mount = logic.slice(logic.indexOf('componentDidMount()'), logic.indexOf('componentWillUnmount()'));
    assert.match(mount, /this\.setState\(\{ live: true,/);
  });
});
