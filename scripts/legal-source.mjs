// The website's Terms and Privacy come from ONE place: the sign-in service, inphox-id app/data/legal/*.txt on its
// default branch (what people agree to when they sign up). This module holds the rules that keep the website's copies
// (src/legal/terms.txt, src/legal/privacy.txt) byte-identical to that source; scripts/sync-legal.mjs (writes the copies
// and the pin), scripts/check-legal-source.mjs (CI) and tests/legalSync.test.js + tests/legalSource.test.js use it.
//
// Why a pin with hashes (LG-1, 2026-12-04): the old drift test compared the website copy with a version string written
// by hand in this repo, so it only ever compared the copy with itself. inphox-id moved on (2026-11-17, 2026-11-30,
// 2026-12-02) and the website kept serving its 2026-11-15 copy with every test green. Now src/legal/source.json records
// the inphox-id commit and each file's sha256; a copy must hash to its pin (offline, every test run) and the pin must
// hash-match the source's current text (CI, with read access to inphox-id).
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseLegal } from '../src/legalDoc.js';

export const SOURCE_REPO = 'judexa-diagnostics/inphox-id';
export const SOURCE_BRANCH = 'master';
// A local inphox-id checkout is read at its remote-tracking default branch, never its working tree: whatever branch
// happens to be checked out there is not what people agree to.
// Fully qualified: a local branch or tag that happens to be named origin/master must never win (git prefers it).
export const SOURCE_GIT_REF = `refs/remotes/origin/${SOURCE_BRANCH}`;
export const LEGAL_FILES = Object.freeze({ terms: 'app/data/legal/terms.txt', privacy: 'app/data/legal/privacy.txt' });
export const COPY_DIR = 'src/legal';
export const PIN_FILE = 'src/legal/source.json';
// A hung GitHub request must fail the check, not hold the CI job until its 15-minute limit.
const FETCH_TIMEOUT_MS = 30_000;
const SYNC_HINT = 'Run `LEGAL_SOURCE_DIR=<inphox-id checkout> node scripts/sync-legal.mjs` (or with GH_TOKEN) to copy the current texts.';

// Hashes the exact bytes (a Buffer), or a string as UTF-8. The copies are read and written as Buffers so a BOM or
// any byte the text decoder would rewrite still counts as a difference.
export function sha256Hex(content) {
  return createHash('sha256').update(content).digest('hex');
}

const isContent = (content) => typeof content === 'string' || Buffer.isBuffer(content);

// Where the source texts can be read from, decided from the environment only (no I/O), so the choice is testable.
// A checkout comes first: it is exact and needs no network. inphox-id is a private repo, so the GitHub API needs a
// token that can read it; without either there is no source and the caller decides whether that is an error.
export function chooseSource(env) {
  if (env.LEGAL_SOURCE_DIR) {
    return { kind: 'git', dir: env.LEGAL_SOURCE_DIR, ref: env.LEGAL_SOURCE_REF || SOURCE_GIT_REF };
  }
  return chooseGitHubSource(env);
}

// The source for the build step (`npm run build`, b28-10): inphox-id master read from GitHub only. A checkout is never
// used there: nothing proves it is inphox-id or that it was fetched, so a stale or stand-in checkout would let a build
// ship old Terms or Privacy. LEGAL_SOURCE_TOKEN (the CI secret's name) is read too, after the other two: a host set
// up with the CI name had a token the build never saw (Chris 2026-12-18).
export function chooseGitHubSource(env) {
  const token = env.GH_TOKEN || env.GITHUB_TOKEN || env.LEGAL_SOURCE_TOKEN;
  if (token) return { kind: 'github', token };
  return null;
}

// The pin of a set of source texts: where they came from and what each one hashes to.
export function pinFor(commit, texts) {
  const files = {};
  for (const [name, path] of Object.entries(LEGAL_FILES)) {
    files[name] = { path, version: parseLegal(String(texts[name])).version, sha256: sha256Hex(texts[name]) };
  }
  return { repo: SOURCE_REPO, branch: SOURCE_BRANCH, commit, files };
}

function entryProblem(name, entry, text, whose) {
  if (!entry) return `${name}: the pin has no entry for it`;
  if (entry.path !== LEGAL_FILES[name]) return `${name}: the pin points at ${entry.path}, not ${LEGAL_FILES[name]}`;
  if (!isContent(text)) return `${name}: ${whose} has no text`;
  const version = parseLegal(String(text)).version || '(no Version line)';
  if (sha256Hex(text) !== entry.sha256) {
    return `${name}: ${whose} (Version ${version}) is not the pinned text (Version ${entry.version}). ${SYNC_HINT}`;
  }
  // The hash decides; the version field is for people, and a pin whose version disagrees with its own text would
  // mislead the next reader, so it is refused too.
  if (entry.version !== version) return `${name}: the pin says Version ${entry.version} but its text says ${version}`;
  return null;
}

// Every way `texts` (the website copies, or the source's current texts) differ from `pin`; [] when they match.
export function pinProblems(pin, texts, whose) {
  const problems = [];
  if (pin.repo !== SOURCE_REPO) problems.push(`the pin names ${pin.repo}, not ${SOURCE_REPO}`);
  if (pin.branch !== SOURCE_BRANCH) problems.push(`the pin names branch ${pin.branch}, not ${SOURCE_BRANCH}`);
  for (const name of Object.keys(LEGAL_FILES)) {
    const problem = entryProblem(name, pin.files?.[name], texts[name], whose);
    if (problem) problems.push(problem);
  }
  return problems;
}

export function readCopies(root) {
  const texts = {};
  for (const name of Object.keys(LEGAL_FILES)) texts[name] = readFileSync(join(root, COPY_DIR, `${name}.txt`));
  return texts;
}

export function readPin(root) {
  return JSON.parse(readFileSync(join(root, PIN_FILE), 'utf8'));
}

// A full git object name (SHA-1, or SHA-256 in a SHA-256 repository). Anything else in the pin is not passed to git.
const COMMIT_ID = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;
const GIT_SUCCEEDED = 0;

// Whether the checkout at `dir` knows `pinnedCommit` and `readCommit` is that commit or a descendant of it. Ledger
// b31-4: a checkout not fetched since the last sync is older than the pin, and the sync used to overwrite the newer
// copies and the pin with its older texts and exit 0. A malformed pinned commit, or one the checkout does not have
// (git exits 128), counts as "not newer": the caller refuses rather than guesses.
export function checkoutIsAtOrAfter(dir, pinnedCommit, readCommit) {
  if (typeof pinnedCommit !== 'string' || !COMMIT_ID.test(pinnedCommit)) return false;
  const run = spawnSync('git', ['-C', dir, 'merge-base', '--is-ancestor', pinnedCommit, readCommit], { stdio: 'ignore' });
  return run.status === GIT_SUCCEEDED;
}

// Whether a git remote address names SOURCE_REPO exactly: https://github.com/<repo>(.git) or git@github.com:<repo>(.git).
// A longer owner name ("xjudexa-diagnostics") or a path under the repo does not count.
const SOURCE_REPO_ADDRESSES = [`https://github.com/${SOURCE_REPO}`, `git@github.com:${SOURCE_REPO}`];
function isSourceRepoAddress(address) {
  const withoutDotGit = address.endsWith('.git') ? address.slice(0, -'.git'.length) : address;
  return SOURCE_REPO_ADDRESSES.includes(withoutDotGit);
}

// Why a checkout may not be copied from, or null. The commit check alone accepts a fork that contains the pinned commit
// (ledger b33-3), so the checkout's own origin must also be the inphox-id repository. This reads the remote's address
// from git config, so it stops a fork by accident, not a person who sets the address by hand.
function checkoutProblem(dir) {
  const run = spawnSync('git', ['-C', dir, 'remote', 'get-url', 'origin'], { encoding: 'utf8' });
  const address = run.status === GIT_SUCCEEDED ? run.stdout.trim() : '';
  if (isSourceRepoAddress(address)) return null;
  return `${dir} has origin ${address || '(none)'}, not ${SOURCE_REPO}; copy only from a checkout of that repository.`;
}

function readFromGit({ dir, ref }) {
  // No encoding: `git show` returns the blob's exact bytes as a Buffer.
  const git = (...args) => execFileSync('git', ['-C', dir, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
  // Resolve the ref once and read every file at that commit (never the working tree), so the commit in the pin and
  // the texts always agree.
  const commit = git('rev-parse', '--verify', `${ref}^{commit}`).toString('utf8').trim();
  const texts = {};
  for (const [name, path] of Object.entries(LEGAL_FILES)) texts[name] = git('show', `${commit}:${path}`);
  return { commit, texts };
}

async function fetchOk(url, token, accept, what) {
  const res = await fetch(url, { headers: { Accept: accept, Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${what}: GitHub answered ${res.status} (does the token read ${SOURCE_REPO}?)`);
  return Buffer.from(await res.arrayBuffer());
}

async function readFromGitHub({ token }) {
  const api = `https://api.github.com/repos/${SOURCE_REPO}`;
  const commit = (await fetchOk(`${api}/commits/${SOURCE_BRANCH}`, token, 'application/vnd.github.sha', 'the branch commit')).toString('utf8').trim();
  // Only a full commit id is put into the later URLs.
  if (!COMMIT_ID.test(commit)) throw new Error(`GitHub's answer for the ${SOURCE_BRANCH} commit is not a full commit id`);
  const texts = {};
  for (const [name, path] of Object.entries(LEGAL_FILES)) {
    texts[name] = await fetchOk(`${api}/contents/${path}?ref=${commit}`, token, 'application/vnd.github.raw', name);
  }
  return { commit, texts };
}

// The source's current texts and the commit they were read at.
export async function readSource(source) {
  if (source.kind === 'git') return readFromGit(source);
  if (source.kind === 'github') return readFromGitHub(source);
  throw new Error(`unknown legal source kind ${source.kind}`);
}

const notNewerThanPin = (where, readCommit, pinnedCommit) => `${where} (${readCommit.slice(0, 12)}) is not the pinned commit or newer `
  + `(pin: ${String(pinnedCommit).slice(0, 12)}). It is older, on another line of history, or the pin is not a full commit id. `
  + 'For a checkout: `git -C <dir> fetch origin` (with --unshallow for a shallow clone), then sync again. '
  + 'For GitHub: inphox-id master moved back or sideways, which needs a person to decide. Nothing was written.';

const GITHUB_COMPARE_OK = new Set(['identical', 'ahead']);

// Whether GitHub says `readCommit` is the pinned commit or a descendant of it: true or false; null when GitHub gave no
// usable answer (an error status, a body that is not JSON, no network). A status this code does not know is false.
// The caller refuses on false and on null, with a different message for each.
async function githubIsAtOrAfter(token, pinnedCommit, readCommit) {
  if (typeof pinnedCommit !== 'string' || !COMMIT_ID.test(pinnedCommit)) return false;
  const url = `https://api.github.com/repos/${SOURCE_REPO}/compare/${pinnedCommit}...${readCommit}?per_page=1`;
  try {
    const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!res.ok) return null;
    return GITHUB_COMPARE_OK.has((await res.json()).status);
  } catch {
    return null;
  }
}

// May the sync copy from `source` (already read as `read`)? Null means yes; otherwise the reason, worded for the person
// running the sync. The first sync has no pin to be older than, but still has to come from the right repository.
export async function sourceProblem(source, read, pinnedCommit, { firstSync = false } = {}) {
  if (source.kind === 'git') {
    const problem = checkoutProblem(source.dir);
    if (problem) return problem;
    if (!firstSync && !checkoutIsAtOrAfter(source.dir, pinnedCommit, read.commit)) return notNewerThanPin(`${source.dir} at ${source.ref}`, read.commit, pinnedCommit);
    return null;
  }
  if (firstSync) return null;
  const newer = await githubIsAtOrAfter(source.token, pinnedCommit, read.commit);
  if (newer === null) return `could not compare ${SOURCE_REPO} ${read.commit.slice(0, 12)} with the pin on GitHub; check the token and the network; a 404 on a good token means GitHub no longer has the pinned commit (a force-push), which needs a person to decide.`;
  return newer ? null : notNewerThanPin(`${SOURCE_REPO} on GitHub`, read.commit, pinnedCommit);
}
