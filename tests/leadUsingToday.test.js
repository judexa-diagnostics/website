// Ledger b28-2 (Chris 2026-12-04: SEND the chips; the lead service stores the key). The Contact form asks "What are
// you using today?" with pick-any chips, kept them in state (cRep) and never put them in the lead: a question the
// visitor answered and nobody received. They now go as one key, `using_today`: the picked answers in the order the
// form shows them, joined by ", ", in English on every page (the chips' English labels are the state keys; the Spanish
// page translates only what is shown).
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHOICES = ['Spreadsheets', 'Separate diagnostics app', 'Another inventory system', 'Paper / whiteboard', 'Nothing yet'];
const PERSON = { name: 'Ana Diaz', email: 'ana@shop.test', company: 'Ana Phones', volume: 'Under 100' };

describe('the Contact form sends "What are you using today?"', () => {
  let server, envDir, SiteLogic, siteLogicModule;
  const savedFetch = globalThis.fetch, savedWindow = globalThis.window;
  before(async () => {
    const { createServer } = await import('vite');
    envDir = mkdtempSync(join(tmpdir(), 'inphox-env-'));
    server = await createServer({ root, envDir, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false } });
    siteLogicModule = await server.ssrLoadModule('/src/SiteLogic.js');
    SiteLogic = siteLogicModule.default;
    globalThis.window = { scrollTo() {} };
  });
  after(async () => {
    globalThis.fetch = savedFetch;
    globalThis.window = savedWindow;
    await server.close();
    rmSync(envDir, { recursive: true, force: true });
  });

  // A form outside React: setState applies at once, so each step reads the state the person left.
  const openForm = () => {
    const logic = new SiteLogic({});
    logic.state = { ...logic.state, page: 'contact', live: true };
    logic.setState = update => { logic.state = { ...logic.state, ...(typeof update === 'function' ? update(logic.state) : update) }; };
    logic.setState(st => ({ c: { ...st.c, ...PERSON } }));
    return logic;
  };
  const contact = logic => logic.renderVals().ct;
  const pick = (logic, label) => {
    const chip = contact(logic).reps.find(r => r.t === label);
    assert.ok(chip, `a chip "${label}"`);
    chip.pick();
  };
  const sendAndCapture = async logic => {
    let sentBody = null;
    globalThis.fetch = async (_url, options) => { sentBody = options.body; return { ok: true, status: 202 }; };
    contact(logic).submit({ preventDefault() {} });
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.ok(sentBody, 'the lead was sent');
    return sentBody;
  };

  test('the key is using_today', () => {
    assert.equal(siteLogicModule.LEAD_USING_TODAY_KEY, 'using_today');
  });

  test('the picked answers go as using_today, in the order the form shows them (not the order they were picked)', async () => {
    const logic = openForm();
    pick(logic, 'Paper / whiteboard');
    pick(logic, 'Spreadsheets');
    const body = await sendAndCapture(logic);
    assert.equal(body.get('using_today'), 'Spreadsheets, Paper / whiteboard');
  });

  test('a chip picked twice is un-picked: only what is picked when Send is pressed goes', async () => {
    const logic = openForm();
    pick(logic, 'Spreadsheets');
    pick(logic, 'Nothing yet');
    pick(logic, 'Spreadsheets');
    const body = await sendAndCapture(logic);
    assert.equal(body.get('using_today'), 'Nothing yet');
  });

  test('every answer the form offers can be sent, each once', async () => {
    const logic = openForm();
    assert.deepEqual(contact(logic).reps.map(r => r.t), CHOICES, 'the chips the form shows');
    for (const label of CHOICES) pick(logic, label);
    const body = await sendAndCapture(logic);
    assert.equal(body.get('using_today'), CHOICES.join(', '));
    assert.deepEqual(body.getAll('using_today').length, 1, 'one key, not one per answer');
  });

  test('nothing picked: no using_today key at all (like the other optional boxes)', async () => {
    const body = await sendAndCapture(openForm());
    assert.equal(body.has('using_today'), false);
    assert.equal(body.get('name'), PERSON.name, 'the rest of the lead still goes');
  });

  test('a new request after "send another" starts with nothing picked', async () => {
    const logic = openForm();
    pick(logic, 'Spreadsheets');
    contact(logic).reset();
    logic.setState(st => ({ c: { ...st.c, ...PERSON } }));
    const body = await sendAndCapture(logic);
    assert.equal(body.has('using_today'), false);
  });

  test('usingTodayValue: the picked labels in the form\'s order, each once, joined by ", "', () => {
    const { usingTodayValue } = siteLogicModule;
    assert.equal(usingTodayValue({ 'Nothing yet': true, Spreadsheets: true }), 'Spreadsheets, Nothing yet');
    assert.equal(usingTodayValue(Object.fromEntries(CHOICES.map(label => [label, true]))), CHOICES.join(', '));
  });

  test('usingTodayValue: nothing picked, un-picked chips, or labels the form does not offer give ""', () => {
    const { usingTodayValue } = siteLogicModule;
    assert.equal(usingTodayValue({}), '');
    assert.equal(usingTodayValue(undefined), '', 'no state yet');
    assert.equal(usingTodayValue({ Spreadsheets: false, 'Paper / whiteboard': false }), '', 'picked, then un-picked');
    assert.equal(usingTodayValue({ 'Hojas de cálculo': true, 'A tool we never offered': true }), '', 'only the form\'s own English labels');
    assert.equal(usingTodayValue({ Spreadsheets: 'yes', 'Nothing yet': 1 }), '', 'only true is a pick (the state holds booleans)');
  });
});
