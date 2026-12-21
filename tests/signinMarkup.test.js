// The sign-in page's error box and its no-JavaScript note (ledger b110-1), plus one dead span on the Contact page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const signin = readFileSync(new URL('../src/pages/Signin.jsx', import.meta.url), 'utf8');
const contact = readFileSync(new URL('../src/pages/Contact.jsx', import.meta.url), 'utf8');

test('the error text is not inside the address label (a screen reader would read it twice)', () => {
  const label = signin.slice(signin.indexOf('<label'), signin.indexOf('</label>'));
  assert.ok(!label.includes('role="alert"'), 'role=alert must sit after </label>');
  assert.match(signin, /<\/label>\s*<span id="si-error" role="alert"/);
});

test('the address box says it is invalid while there is an error, and points at the error text', () => {
  assert.match(signin, /aria-invalid=\{si\.err \? "true" : undefined\}/);
  assert.match(signin, /aria-describedby=\{si\.err \? "si-suffix si-error" : "si-suffix"\}/);
});

test('with scripts off the page says so and tells the visitor where to go', () => {
  assert.match(signin, /<noscript>[\s\S]*needs JavaScript[\s\S]*welcome email[\s\S]*lang="es"[\s\S]*correo de bienvenida[\s\S]*<\/noscript>/);   // the translator skips noscript, so the Spanish is written in
});

test('the Contact page has no empty placeholder span for an error that never existed', () => {
  assert.ok(!/<span style=\{\{ fontSize: "0\.75rem" \}\} \/>/.test(contact));
});
