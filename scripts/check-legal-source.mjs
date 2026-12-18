// LG-1 gate, in CI and (b28-10) as the first step of `npm run build`: the website's Terms and Privacy are the sign-in
// service's CURRENT texts. Exit 0 when both the website copies and inphox-id master hash-match src/legal/source.json; 1
// on any difference (re-run sync-legal.mjs and commit); 2 when no source is configured or it cannot be read. It must not
// pass silently without a source: that silence is how the website served Privacy 2026-11-15 for weeks after inphox-id
// moved on. inphox-id is private, so CI needs a token that can read it (repository secret LEGAL_SOURCE_TOKEN, passed in
// as GH_TOKEN), and so does the host that builds the site (GH_TOKEN, or LEGAL_SOURCE_TOKEN as in CI). A Vercel preview
// build (VERCEL_ENV=preview) never stops here: it says what it could not check and the build goes on.
// With --build (the build step) only GitHub is read, never LEGAL_SOURCE_DIR (legal-source.mjs chooseGitHubSource).
//   LEGAL_SOURCE_DIR=../inphox-id node scripts/check-legal-source.mjs      (the checkout's last-fetched origin/master)
//   GH_TOKEN=<token> node scripts/check-legal-source.mjs --build
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SOURCE_REPO, chooseGitHubSource, chooseSource, pinProblems, readCopies, readPin, readSource }
  from './legal-source.mjs';

const EXIT_DIFFERENT = 1;
const EXIT_NO_SOURCE = 2;
const BUILD_STEP_ARG = '--build';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const buildStep = process.argv.slice(2).includes(BUILD_STEP_ARG);
// Chris 2026-12-18 ("skip check"): a Vercel preview build never stops here. Previews sit behind Vercel's sign-in and are
// never the public site; production (VERCEL_ENV=production, the main branch) and every other host still stop. The
// check still runs on a preview when it can, and says what it found.
const previewBuild = buildStep && process.env.VERCEL_ENV === 'preview';
const stop = (code, ...lines) => {
  if (previewBuild) {
    const why = lines.map((line) => line.replace(/^check-legal-source: /, '')).join(' ');
    console.error(`check-legal-source: preview build, Terms and Privacy not checked: ${why}`);
    process.exit(0);
  }
  for (const line of lines) console.error(line);
  process.exit(code);
};

const source = buildStep ? chooseGitHubSource(process.env) : chooseSource(process.env);
if (!source) {
  stop(EXIT_NO_SOURCE, buildStep
    ? `check-legal-source: no source. The build reads ${SOURCE_REPO} from GitHub only: set GH_TOKEN to a token that `
      + 'can read it in the build settings (production and preview).'
    : 'check-legal-source: no source. Set LEGAL_SOURCE_DIR to an inphox-id checkout,'
      + ` or GH_TOKEN to a token that can read ${SOURCE_REPO} (CI: the LEGAL_SOURCE_TOKEN secret).`);
}

let pin;
try {
  pin = readPin(root);
} catch (error) {
  stop(EXIT_DIFFERENT, `check-legal-source: src/legal/source.json is missing or broken (${error.message}). Run sync-legal.mjs.`);
}
let read;
try {
  read = await readSource(source);
} catch (error) {
  // A source that cannot be read checks nothing: same exit as no source, never a pass.
  stop(EXIT_NO_SOURCE, `check-legal-source: reading ${SOURCE_REPO} failed: ${error.message}`);
}
const { commit, texts } = read;
const problems = [
  ...pinProblems(pin, readCopies(root), 'the website copy'),
  ...pinProblems(pin, texts, `${SOURCE_REPO} ${commit.slice(0, 12)}`),
];
if (problems.length) stop(EXIT_DIFFERENT, ...problems.map((problem) => `check-legal-source: ${problem}`));
console.log(`check-legal-source: the website copies are ${SOURCE_REPO} ${commit.slice(0, 12)} (pinned at ${pin.commit.slice(0, 12)})`);
