// website#18 / LG-1: copy the current Terms and Privacy from the sign-in service (inphox-id app/data/legal on master)
// into src/legal, so the website never drifts from what people actually agree to, and write the pin
// (src/legal/source.json: the inphox-id commit and each file's sha256) that the tests and the CI check compare with.
//   LEGAL_SOURCE_DIR=../inphox-id node scripts/sync-legal.mjs   (a checkout, read at origin/master: fetch it first)
//   GH_TOKEN=<token that can read inphox-id> node scripts/sync-legal.mjs
// The copies and the pin are written together or not at all; a failed read leaves the committed copies in place.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { COPY_DIR, LEGAL_FILES, PIN_FILE, chooseSource, pinFor, readSource } from './legal-source.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = chooseSource(process.env);
if (!source) {
  console.error('sync-legal: no source. Set LEGAL_SOURCE_DIR to an inphox-id checkout, or GH_TOKEN to a token that can read inphox-id.');
  process.exit(1);
}

let read;
try {
  read = await readSource(source);
} catch (error) {
  console.error(`sync-legal: reading inphox-id failed (${error.message}); leaving the committed copies in place`);
  process.exit(1);
}

const pin = pinFor(read.commit, read.texts);
for (const name of Object.keys(LEGAL_FILES)) writeFileSync(join(root, COPY_DIR, `${name}.txt`), read.texts[name]);
writeFileSync(join(root, PIN_FILE), `${JSON.stringify(pin, null, 2)}\n`);
for (const [name, entry] of Object.entries(pin.files)) console.log(`sync-legal: ${name} = ${entry.version} (sha256 ${entry.sha256.slice(0, 12)})`);
console.log(`sync-legal: from ${pin.repo} ${pin.branch} ${pin.commit}`);
