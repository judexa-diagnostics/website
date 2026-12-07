// Ledger b28-3, b28-11 and the no-JavaScript rule (Chris 2026-12-05): the Contact form.
//  - A send that fails tells the person how else to reach us (email and phone), and a refusal that trying again
//    cannot fix (a 4xx other than "too many" / "too slow") does not say "try again".
//  - A box with a problem says so to a screen reader: aria-invalid, and the box points at its message.
//  - A visitor whose browser runs no script is told the form cannot send and given the email and phone.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sendLead, leadFailureNote } from '../src/lead.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const URL_ = 'https://intake.inphox.test/billing/lead';
const body = new URLSearchParams({ name: 'Ana' });
const CONTACT = { email: 'help@shop.test', phone: '555-0100' };
const answerWith = status => ({ fetchImpl: async () => ({ ok: false, status }) });

describe('sendLead tells a refusal from a failure', () => {
  test('400, 403, 404, 413 and 422 are refusals: sending the same thing again cannot work', async () => {
    for (const status of [400, 403, 404, 413, 422]) assert.equal(await sendLead(URL_, body, answerWith(status)), 'refused', String(status));
  });
  test('408 (too slow), 429 (too many), 5xx, a status written as text, and no status at all are failures: trying again later may work', async () => {
    for (const status of [408, 429, 500, 502, 503, '408', '429', undefined, NaN, 0, 'abc']) assert.equal(await sendLead(URL_, body, answerWith(status)), 'failed', String(status));
  });
  test('a network failure and silence stay failures; a 2xx stays the only success', async () => {
    assert.equal(await sendLead(URL_, body, { fetchImpl: async () => { throw new TypeError('Failed to fetch'); } }), 'failed');
    assert.equal(await sendLead(URL_, body, { fetchImpl: async () => ({ ok: true, status: 202 }) }), 'sent');
  });
});

describe('leadFailureNote', () => {
  test('a failure says try again and gives the email and the phone', () => {
    const note = leadFailureNote('failed', CONTACT);
    assert.match(note, /try again/i);
    assert.ok(note.includes(CONTACT.email) && note.includes(CONTACT.phone), note);
  });
  test('a refusal does not say try again, and gives the email and the phone', () => {
    const note = leadFailureNote('refused', CONTACT);
    assert.doesNotMatch(note, /try again/i);
    assert.ok(note.includes(CONTACT.email) && note.includes(CONTACT.phone), note);
  });
  test('any other outcome is worded as a failure (doubt never reads as sent)', () => {
    assert.equal(leadFailureNote('whatever', CONTACT), leadFailureNote('failed', CONTACT));
  });
});

describe('the Spanish page words the same notes (a note that matches no entry shows in English on /es)', () => {
  test('both failure notes, with the real email and phone, and the no-script pieces', async () => {
    const { tr } = await import('../src/i18n/translate.js');
    assert.match(tr(leadFailureNote('failed', CONTACT)), /^No se pudo enviar\. Inténtalo de nuevo en un momento, o escribe a help@shop\.test o llama al 555-0100\.$/);
    assert.match(tr(leadFailureNote('refused', CONTACT)), /^No pudimos aceptar esta solicitud\. Escribe a help@shop\.test o llama al 555-0100\.$/);
    assert.match(tr('This form needs JavaScript to send. Email '), /^Este formulario necesita JavaScript/);
    assert.equal(tr(' or call '), ' o llama al ', 'the spaces round the words are kept');
  });
});

describe('the Contact page', () => {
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
  const BAD_PERSON = { cErr: { name: 'Enter your name.', email: 'Enter a valid work email.', company: 'Enter your company name.', site: 'Enter a website like yourshop.com, or leave it empty.', volume: 'Pick your monthly volume.' } };

  test('a box with a problem says aria-invalid="true" and points at its message', () => {
    const html = render(BAD_PERSON);
    for (const [name, message] of [['name', BAD_PERSON.cErr.name], ['email', BAD_PERSON.cErr.email], ['company', BAD_PERSON.cErr.company], ['company_website', BAD_PERSON.cErr.site]]) {
      const input = new RegExp(`<input[^>]*name="${name}"[^>]*>`).exec(html);
      assert.ok(input, `the ${name} box`);
      assert.match(input[0], /aria-invalid="true"/, name);
      const described = /aria-describedby="([^"]+)"/.exec(input[0]);
      assert.ok(described, `${name} points at a message`);
      assert.match(html, new RegExp(`id="${described[1]}"[^>]*>(<span[^>]*>)?${message.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`), `${name}: the message has that id`);
    }
  });

  test('a box with no problem says aria-invalid="false"', () => {
    const html = render({});
    for (const name of ['name', 'email', 'company', 'company_website']) {
      assert.match(new RegExp(`<input[^>]*name="${name}"[^>]*>`).exec(html)[0], /aria-invalid="false"/, name);
    }
  });

  test('the monthly-volume chips are a labelled group that points at its message when none is picked', () => {
    const html = render(BAD_PERSON);
    const group = /<div role="group" aria-labelledby="([^"]+)" aria-describedby="([^"]+)"/.exec(html);
    assert.ok(group, 'the volume group points at the message');
    assert.match(html, new RegExp(`id="${group[1]}"[^>]*>Devices processed per month`));
    assert.match(html, new RegExp(`id="${group[2]}"[^>]*>(<span[^>]*>)?Pick your monthly volume`));
  });

  test('the volume chips point at the message too, and the no-script note spans the whole form row', () => {
    const html = render(BAD_PERSON);
    const volumeChips = [...html.matchAll(/<button type="button" class="fx-press"([^>]*)><span>(Under 100|100–500|500–2,500|2,500–10,000|10,000\+)</g)];
    assert.equal(volumeChips.length, 5);
    for (const chip of volumeChips) assert.match(chip[1], /aria-describedby="contact-err-volume"/);
    assert.match(render({ live: false }), /<noscript style="grid-column:1 \/ -1">/);
  });

  test('every id on the form is used once', () => {
    const ids = [...render(BAD_PERSON).matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
  });

  test('without script: a note with the email and phone inside <noscript>, and Send stays off', () => {
    const html = render({ live: false });
    const note = /<noscript[^>]*>(.*?)<\/noscript>/s.exec(html);
    assert.ok(note, 'a noscript note on the Contact page');
    assert.ok(note[1].includes(`mailto:${config.FOUNDER_EMAIL}`) && note[1].includes(config.COMPANY_PHONE), note[1]);
    assert.match(note[1], /needs JavaScript/i);
    assert.match(/<button[^>]*type="submit"[^>]*>/.exec(html)[0], /disabled/);
  });

  test('the page logic words a failed send with leadFailureNote and the real email and phone', async () => {
    const logic = new SiteLogic({});
    logic.state = { ...logic.state, page: 'contact', live: true, c: { ...logic.state.c, name: 'Ana', email: 'ana@shop.test', company: 'Ana Phones', volume: 'Under 100' } };
    logic.setState = update => { logic.state = { ...logic.state, ...(typeof update === 'function' ? update(logic.state) : update) }; };
    const savedFetch = globalThis.fetch, savedWindow = globalThis.window;
    globalThis.window = { scrollTo() {} };
    globalThis.fetch = async () => ({ ok: false, status: 403 });
    try {
      logic.renderVals().ct.submit({ preventDefault() {} });
      await new Promise(resolve => setTimeout(resolve, 0));
    } finally { globalThis.fetch = savedFetch; globalThis.window = savedWindow; }
    assert.equal(logic.state.cSendErr, leadFailureNote('refused', { email: config.FOUNDER_EMAIL, phone: config.COMPANY_PHONE }));
  });
  test('a failed check puts the cursor in the first box with a problem (and does nothing when there is no page)', () => {
    const logic = new SiteLogic({});
    logic.state = { ...logic.state, page: 'contact', live: true };
    logic.setState = (update, then) => { logic.state = { ...logic.state, ...(typeof update === 'function' ? update(logic.state) : update) }; if (then) then(); };
    const savedWindow = globalThis.window, savedDocument = globalThis.document;
    const asked = [];
    let focused = 0;
    globalThis.window = { scrollTo() {} };
    try {
      logic.renderVals().ct.submit({ preventDefault() {} });
      assert.ok(logic.state.cErr.name, 'no document: the check still ran and nothing broke');
      globalThis.document = { querySelector: selector => { asked.push(selector); return { focus: () => { focused += 1; } }; } };
      logic.renderVals().ct.submit({ preventDefault() {} });
    } finally { globalThis.window = savedWindow; globalThis.document = savedDocument; }
    assert.equal(focused, 1);
    assert.match(asked[0], /aria-invalid="true"/);
    assert.match(asked[0], /role="group"/);
  });
});
