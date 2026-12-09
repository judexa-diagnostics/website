// The Contact form's lead: sent once, a 2xx is the only success, and a server that never answers does not hold the button forever.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sendLead, LEAD_WAIT_MS } from '../src/lead.js';

const URL_ = 'https://intake.inphox.test/billing/lead';
const body = new URLSearchParams({ name: 'Ana', email: 'ana@shop.test' });
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('a 2xx answer is the only success; the request carries the form, no cookies and an abort signal', async () => {
  let seen;
  const r = await sendLead(URL_, body, { fetchImpl: async (u, o) => { seen = [u, o]; return { ok: true, status: 204 }; } });
  assert.equal(r, 'sent');
  assert.equal(seen[0], URL_);
  assert.equal(seen[1].method, 'POST');
  assert.equal(seen[1].body, body);
  assert.equal(seen[1].credentials, 'omit');
  assert.ok(seen[1].signal && typeof seen[1].signal.aborted === 'boolean');
});

test('429, 500 and 503 answers are a failure (the form stays, the person may try again); 400 and 403 are a refusal (tests/contactFailureAndNoScript.test.js)', async () => {
  for (const status of [429, 500, 503]) {
    assert.equal(await sendLead(URL_, body, { fetchImpl: async () => ({ ok: false, status }) }), 'failed', String(status));
  }
  for (const status of [400, 403]) {
    assert.equal(await sendLead(URL_, body, { fetchImpl: async () => ({ ok: false, status }) }), 'refused', String(status));
  }
});

test('a network failure is a failure, not an exception', async () => {
  assert.equal(await sendLead(URL_, body, { fetchImpl: async () => { throw new TypeError('Failed to fetch'); } }), 'failed');
  assert.equal(await sendLead(URL_, body, { fetchImpl: () => { throw new Error('thrown before any promise') } }), 'failed');
});

test('a server that never answers: given up after the wait, so "Sending…" ends', async () => {
  const t0 = Date.now();
  const r = await sendLead(URL_, body, {
    fetchImpl: (u, o) => new Promise((_, rej) => o.signal.addEventListener('abort', () => rej(new Error('aborted')))),
    waitMs: 30
  });
  assert.equal(r, 'failed');
  assert.ok(Date.now() - t0 < 1000);
  assert.ok(LEAD_WAIT_MS >= 5000 && LEAD_WAIT_MS <= 30000, 'long enough for a slow phone, short enough to be an answer');
});

test('the form uses it: no bare fetch of the lead in the page logic, and no made-up request number on the success card', () => {
  const logic = read('src/SiteLogic.js');
  assert.match(logic, /sendLead\(leadAction/);
  assert.doesNotMatch(logic, /fetch\(leadAction/);
  assert.doesNotMatch(read('src/pages/Contact.jsx'), /REQ-/, 'the number was made from the email length: nobody could look it up');
  assert.doesNotMatch(logic, /ref: String\(4100/);
});

test('every box a person fills in on Contact is sent (2026-11-16: the Message box was typed and thrown away)', () => {
  const logic = read('src/SiteLogic.js');
  const page = read('src/pages/Contact.jsx');
  const boxes = [...page.matchAll(/value=\{ct\.v\.(\w+)\}/g)].map(m => m[1]);
  assert.ok(boxes.includes('msg'), 'the Message box is on the page');
  const fields = (logic.match(/const LEAD_FIELDS = \[([^\]]*)\]/) || [])[1] || '';
  const sentKeys = new Set([...fields.matchAll(/'(\w+)'/g)].map(m => m[1]));
  if (/body\.set\(LEAD_SITE_KEY, c\.site/.test(logic)) sentKeys.add('site');
  if (/body\.set\(LEAD_MESSAGE_KEY, c\.msg/.test(logic)) sentKeys.add('msg');
  if (/body\.set\(LEAD_LOCATIONS_KEY, c\.locs/.test(logic)) sentKeys.add('locs');
  if (/body\.set\(LEAD_TRAP_KEY, c\.trap/.test(logic)) sentKeys.add('trap');
  const lost = boxes.filter(b => !sentKeys.has(b));
  assert.deepEqual(lost, [], 'boxes on the page that are never sent: ' + lost.join(', '));
});

// SMALL-REV website (11), 2026-12-04: the lead service (phone-intake POST /billing/lead) drops any lead whose `website`
// field is filled in (its hidden spam trap), but the form never had that field, so a bot filling every box was never
// caught. The trap is a real input a person never sees, reaches or has filled in for them.
test('the Contact form carries the hidden spam trap: off screen, out of the tab order, hidden from screen readers, never autofilled', () => {
  const page = read('src/pages/Contact.jsx');
  const trap = (page.match(/<div aria-hidden="true"[^>]*>\s*<label[^>]*>[^<]*<input [^>]*\/>/) || [])[0];
  assert.ok(trap, 'an input inside an aria-hidden wrapper');
  assert.match(trap, /tabIndex=\{-1\}/);
  assert.match(trap, /autoComplete="off"/);
  assert.match(trap, /value=\{ct\.v\.trap\}/);
  assert.match(trap, /onChange=\{ct\.set\.trap\}/);
  assert.match(trap, /clipPath: "inset\(50%\)"/, 'visually hidden without moving the layout');
  assert.match(trap, /position: "absolute"/);
});

test('a filled-in trap goes to the lead service as `website` (it drops that lead); a person\'s own website still goes as company_website', () => {
  const logic = read('src/SiteLogic.js');
  assert.match(logic, /export const LEAD_TRAP_KEY = 'website';/);
  assert.match(logic, /if \(\(c\.trap \|\| ''\)\.trim\(\)\) body\.set\(LEAD_TRAP_KEY, c\.trap\.trim\(\)\);/);
  assert.match(logic, /export const LEAD_SITE_KEY = 'company_website';/);
});

test('the trap starts empty and is emptied with the rest of the form', () => {
  const logic = read('src/SiteLogic.js');
  const empties = logic.match(/c:\{name:'',email:'',company:'',site:'',locs:'',segment:'',volume:'',msg:'',trap:''\}/g) || [];
  assert.equal(empties.length, 2, 'the first state and "Send another request"');
  assert.match(logic, /trap: setC\('trap'\)/);
});

// Review b17 (lead) #1 #4: a box named or labelled "website" is what Safari contact AutoFill and password-manager
// identities fill, which would drop a real person's lead without a trace. The trap's name and words mean nothing to
// autofill; the request still carries it as `website` (LEAD_TRAP_KEY). And the trap must really be in the form.
const AUTOFILL_WORDS = /^(website|url|homepage|home-?page|web|site|name|fname|lname|first|last|email|e-mail|tel|phone|fax|company|organization|org|address|street|city|zip|postal|country|nickname|username|user)$/i;

test('the trap\'s name and words mean nothing to autofill (a real person\'s lead is never dropped by it)', () => {
  const page = read('src/pages/Contact.jsx');
  const trap = (page.match(/<div aria-hidden="true"[^>]*>\s*<label[^>]*>([^<]*)<input [^>]*\/>/) || []);
  assert.ok(trap[0], 'the trap');
  const name = (trap[0].match(/ name="([^"]*)"/) || [])[1];
  assert.ok(name && !AUTOFILL_WORDS.test(name), `trap name ${name}`);
  assert.doesNotMatch(trap[1], /web|site|url|name|mail|phone|company/i, 'the trap\'s label');
  assert.match(trap[1], /Leave this box empty/);
});

test('the trap is inside the form, always rendered, never display:none (bots skip hidden boxes)', () => {
  const page = read('src/pages/Contact.jsx');
  const form = page.slice(page.indexOf('<form '), page.indexOf('</form>'));
  const at = form.indexOf('<div aria-hidden="true"');
  assert.ok(at > 0, 'inside <form>...</form>');
  const before = form.slice(Math.max(0, at - 200), at);
  assert.doesNotMatch(before, /&&\s*\(?\s*$|\?\s*\(?\s*$/, 'not behind a condition');
  assert.doesNotMatch(form.slice(at, form.indexOf('</div>', at)), /display:\s*"none"|visibility:\s*"hidden"/);
});

test('the real boxes carry their own autofill names, so the trap is not the only named box', () => {
  const page = read('src/pages/Contact.jsx');
  for (const [box, autofill] of [['name', 'name'], ['email', 'email'], ['company', 'organization'], ['site', 'url']]) {
    assert.match(page, new RegExp(`value=\\{ct\\.v\\.${box}\\}[^>]*autoComplete="${autofill}"|autoComplete="${autofill}"[^>]*value=\\{ct\\.v\\.${box}\\}`), box);
  }
});

test('a 2xx that arrived after a followed redirect is NOT a sent lead (the form may have landed on another page)', async () => {
  assert.equal(await sendLead(URL_, body, { fetchImpl: async () => ({ ok: true, status: 200, redirected: true }) }), 'failed');
});
