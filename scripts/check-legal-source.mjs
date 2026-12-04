// LG-1 CI gate: the website's Terms and Privacy are the sign-in service's CURRENT texts. Exit 0 when both the website
// copies and inphox-id master hash-match src/legal/source.json; 1 on any difference (re-run sync-legal.mjs and
// commit); 2 when no source is configured or it cannot be read. CI must not pass silently without a source: that silence is how the
// website served Privacy 2026-11-15 for weeks after inphox-id moved on. inphox-id is private, so CI needs a token
// that can read it (repository secret LEGAL_SOURCE_TOKEN, passed in as GH_TOKEN).
//   LEGAL_SOURCE_DIR=../inphox-id node scripts/check-legal-source.mjs
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SOURCE_REPO, chooseSource, pinProblems, readCopies, readPin, readSource } from './legal-source.mjs';

const EXIT_DIFFERENT = 1;
const EXIT_NO_SOURCE = 2;
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const source = chooseSource(process.env);
if (!source) {
  console.error('check-legal-source: no source. Set LEGAL_SOURCE_DIR to an inphox-id checkout,'
    + ` or GH_TOKEN to a token that can read ${SOURCE_REPO} (CI: the LEGAL_SOURCE_TOKEN secret).`);
  process.exit(EXIT_NO_SOURCE);
}

let pin;
try {
  pin = readPin(root);
} catch (error) {
  console.error(`check-legal-source: src/legal/source.json is missing or broken (${error.message}). Run sync-legal.mjs.`);
  process.exit(EXIT_DIFFERENT);
}
let read;
try {
  read = await readSource(source);
} catch (error) {
  // A source that cannot be read checks nothing: same exit as no source, never a pass.
  console.error(`check-legal-source: reading ${SOURCE_REPO} failed: ${error.message}`);
  process.exit(EXIT_NO_SOURCE);
}
const { commit, texts } = read;
const problems = [
  ...pinProblems(pin, readCopies(root), 'the website copy'),
  ...pinProblems(pin, texts, `${SOURCE_REPO} ${commit.slice(0, 12)}`),
];
if (problems.length) {
  for (const problem of problems) console.error(`check-legal-source: ${problem}`);
  process.exit(EXIT_DIFFERENT);
}
console.log(`check-legal-source: the website copies are ${SOURCE_REPO} ${commit.slice(0, 12)} (pinned at ${pin.commit.slice(0, 12)})`);
