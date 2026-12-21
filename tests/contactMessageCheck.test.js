// Ledger b28-12 (one of the lows): the Contact form's optional message was sent as typed, while name and company are
// checked for characters we refuse. The message is now checked the same way, before anything is sent, and the box says so.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('the Contact message box', () => {
  let server, envDir, SiteLogic, Layout, createElement, renderToStaticMarkup;
  before(async () => {
    const { createServer } = await import('vite');
    envDir = mkdtempSync(join(tmpdir(), 'inphox-env-'));
    server = await createServer({ root, envDir, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false } });
    ({ createElement } = await import('react'));
    ({ renderToStaticMarkup } = await import('react-dom/server'));
    SiteLogic = (await server.ssrLoadModule('/src/SiteLogic.js')).default;
    Layout = (await server.ssrLoadModule('/src/Layout.jsx')).default;
  });
  after(async () => { await server.close(); rmSync(envDir, { recursive: true, force: true }); });

  const GOOD_PERSON = { name: 'Ana', email: 'ana@shop.test', company: 'Ana Phones', volume: 'Under 100', site: '', locs: '', trap: '' };
  const submitWith = async msg => {
    const logic = new SiteLogic({});
    logic.state = { ...logic.state, page: 'contact', live: true, c: { ...logic.state.c, ...GOOD_PERSON, msg } };
    logic.setState = update => { logic.state = { ...logic.state, ...(typeof update === 'function' ? update(logic.state) : update) }; };
    const savedFetch = globalThis.fetch, savedWindow = globalThis.window;
    const sentBodies = [];
    globalThis.window = { scrollTo() {} };
    globalThis.fetch = async (_url, init) => { sentBodies.push(String(init.body)); return { ok: true, status: 200 }; };
    try {
      logic.renderVals().ct.submit({ preventDefault() {} });
      await new Promise(resolve => setTimeout(resolve, 0));
    } finally { globalThis.fetch = savedFetch; globalThis.window = savedWindow; }
    return { logic, sentBodies };
  };

  test('a message with markup or a control character is not sent, and the box says why', async () => {
    for (const msg of ['hello <script>x</script>', 'back`tick', 'curly {braces}', 'zero\u200bwidth']) {
      const { logic, sentBodies } = await submitWith(msg);
      assert.match(logic.state.cErr.msg || '', /has a character we can't use/, JSON.stringify(msg));
      assert.deepEqual(sentBodies, [], `${JSON.stringify(msg)} must not be sent`);
    }
  });

  test('a message of only punctuation is not sent', async () => {
    const { logic, sentBodies } = await submitWith('???');
    assert.ok(logic.state.cErr.msg, 'asks for words or an empty box');
    assert.deepEqual(sentBodies, []);
  });

  test('an ordinary message with line breaks is sent, and an empty one is sent without the key', async () => {
    const plain = await submitWith('We grade 300 phones a week.\nAnd track parts in a sheet.');
    assert.equal(plain.logic.state.cErr.msg, undefined);
    assert.equal(plain.sentBodies.length, 1);
    assert.match(plain.sentBodies[0], /message=We\+grade/);
    const empty = await submitWith('');
    assert.equal(empty.sentBodies.length, 1);
    assert.doesNotMatch(empty.sentBodies[0], /message=/);
  });

  test('the box points at its message and says aria-invalid when it has a problem', () => {
    const render = state => {
      const logic = new SiteLogic({});
      logic.state = { ...logic.state, page: 'contact', ...state };
      return renderToStaticMarkup(createElement(Layout, { v: logic.renderVals() }));
    };
    const bad = render({ cErr: { msg: 'Your message has a character we can\'t use.' } });
    const box = /<textarea[^>]*>/.exec(bad)[0];
    assert.match(box, /aria-invalid="true"/);
    const described = /aria-describedby="([^"]+)"/.exec(box);
    assert.ok(described, 'points at a message');
    assert.match(bad, new RegExp(`id="${described[1]}"`));
    assert.match(/<textarea[^>]*>/.exec(render({}))[0], /aria-invalid="false"/);
  });
});
