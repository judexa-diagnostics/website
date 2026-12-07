// website#18 / LG-1: copy the current Terms and Privacy from the sign-in service (inphox-id app/data/legal on master)
// into src/legal, so the website never drifts from what people actually agree to, and write the pin
// (src/legal/source.json: the inphox-id commit and each file's sha256) that the tests and the CI check compare with.
//   LEGAL_SOURCE_DIR=../inphox-id node scripts/sync-legal.mjs   (a checkout, read at origin/master: fetch it first)
//   GH_TOKEN=<token that can read inphox-id> node scripts/sync-legal.mjs
// A failed read writes nothing, and so does a source that is older than the pin or not inphox-id's: a checkout that is
// behind (fetch it first) or whose origin is another repository, or a GitHub master that moved back or sideways. The
// first sync (no pin file) skips only the older-than-pin test. The three files are then written one after another; if
// a write fails half-way,
// `npm test` fails (a copy no longer hashes to its pin) until the sync is re-run.
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  COPY_DIR, LEGAL_FILES, PIN_FILE, SOURCE_GIT_REF, chooseSource, pinFor, readPin, readSource, sourceProblem,
} from './legal-source.mjs';

const EXIT_FAILED = 1;

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = chooseSource(process.env);
if (!source) {
  console.error('sync-legal: no source. Set LEGAL_SOURCE_DIR to an inphox-id checkout, or GH_TOKEN to a token that can read inphox-id.');
  process.exit(EXIT_FAILED);
}
// The pin says the texts are the default branch's; LEGAL_SOURCE_REF exists for the checker's tests, never for a sync.
if (source.kind === 'git' && source.ref !== SOURCE_GIT_REF) {
  console.error(`sync-legal: refusing to copy from ${source.ref}; the website copies only ${SOURCE_GIT_REF}. Unset LEGAL_SOURCE_REF.`);
  process.exit(EXIT_FAILED);
}

let read;
try {
  read = await readSource(source);
} catch (error) {
  console.error(`sync-legal: reading inphox-id failed (${error.message}); leaving the committed copies in place`);
  process.exit(EXIT_FAILED);
}

// The first sync has no pin to protect; every later one must not move the pin back (b31-4), whether the source is a
// checkout or GitHub (b33-3). A pin file whose commit was blanked is not a first sync: sourceProblem refuses it.
const hasPin = existsSync(join(root, PIN_FILE));
const pinnedCommit = hasPin ? readPin(root).commit : null;
const problem = await sourceProblem(source, read, pinnedCommit, { firstSync: !hasPin });
if (problem) {
  console.error(`sync-legal: ${problem}`);
  process.exit(EXIT_FAILED);
}

const pin = pinFor(read.commit, read.texts);
for (const name of Object.keys(LEGAL_FILES)) writeFileSync(join(root, COPY_DIR, `${name}.txt`), read.texts[name]);
writeFileSync(join(root, PIN_FILE), `${JSON.stringify(pin, null, 2)}\n`);
for (const [name, entry] of Object.entries(pin.files)) console.log(`sync-legal: ${name} = ${entry.version} (sha256 ${entry.sha256.slice(0, 12)})`);
console.log(`sync-legal: from ${pin.repo} ${pin.branch} ${pin.commit}`);
