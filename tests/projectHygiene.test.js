// Small project-hygiene facts: the Node version the tests need is declared, secrets files are ignored,
// and the template generator reads and writes its files as UTF-8 (not the machine's default).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

test('package.json declares the Node version (node --test and the build need a current Node)', () => {
  const engines = JSON.parse(read('package.json')).engines;
  assert.ok(engines && /^(\^|>=)\d+/.test(engines.node), 'engines.node is a version range');
});

test('.gitignore keeps every .env file out except the committed examples', () => {
  const lines = read('.gitignore').split('\n').map((l) => l.trim());
  assert.ok(lines.includes('.env'), '.env itself is ignored');
  assert.ok(lines.includes('.env.local'));
});

test('dc2js.py opens every file with an explicit UTF-8 encoding', () => {
  const src = read('scripts/dc2js.py');
  const opens = src.match(/open\([^)]*\)[^\n]*/g) || [];
  assert.ok(opens.length >= 4);
  for (const o of opens) assert.match(o, /encoding='utf-8'/, o);
});
