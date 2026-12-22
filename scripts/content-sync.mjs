// Brings the reviewed pages of judexa-diagnostics/website-content into this site: gets the content, runs the importer
// (scripts/import-content.mjs) and moves the sitemap dates of the pages whose words changed (scripts/lastmod.mjs).
// It only changes files in this checkout. It never commits, pushes or deploys: a person reads the diff in a pull request.
//
// Where the content comes from, first match:
//   CONTENT_SOURCE_DIR   a checkout of website-content on this machine
//   CONTENT_READ_TOKEN   a token that can only read website-content (a fine-grained token, Contents: read, that one
//                        repository). The repository is cloned to a temporary folder that is deleted afterwards. The
//                        token is passed to git in a header through the environment: never in the address, never printed.
// With neither it stops with exit code 2 and changes nothing: a sync that guesses its source would publish old pages.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const SOURCE_REPO = 'judexa-diagnostics/website-content';

/** Decided from the environment only (no I/O), so the choice is testable. */
export function chooseSource(env) {
  if (env.CONTENT_SOURCE_DIR) return { kind: 'dir', dir: env.CONTENT_SOURCE_DIR };
  if (env.CONTENT_READ_TOKEN) return { kind: 'github', token: env.CONTENT_READ_TOKEN };
  return null;
}

/** What git is given to clone with the token: in its environment, so it is in no command line and no log. */
export function cloneEnv(env, token) {
  return { ...env, GIT_TERMINAL_PROMPT: '0', GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
    GIT_CONFIG_VALUE_0: 'Authorization: Basic ' + Buffer.from('x-access-token:' + token).toString('base64') };
}

function main() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const source = chooseSource(process.env);
  if (!source) {
    console.error('content-sync: no content source. Set CONTENT_SOURCE_DIR (a checkout of ' + SOURCE_REPO + ') or CONTENT_READ_TOKEN (read-only). Nothing was changed.');
    process.exit(2);
  }
  let dir = source.dir, tmp = null;
  try {
    if (source.kind === 'github') {
      tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'content-'));
      dir = path.join(tmp, 'content');
      const r = spawnSync('git', ['clone', '--quiet', '--depth', '1', `https://github.com/${SOURCE_REPO}.git`, dir], { env: cloneEnv(process.env, source.token), encoding: 'utf8' });
      if (r.status !== 0) {
        console.error('content-sync: ' + SOURCE_REPO + ' could not be read with CONTENT_READ_TOKEN (missing, expired or without read access to it). Nothing was changed.');
        process.exit(2);
      }
    }
    if (!fs.existsSync(path.join(dir, 'pages'))) {
      console.error('content-sync: ' + dir + ' is not a checkout of ' + SOURCE_REPO + ' (it has no pages folder). Nothing was changed.');
      process.exit(2);
    }
    execFileSync(process.execPath, [path.join(here, 'import-content.mjs'), dir], { stdio: 'inherit' });
    if (!process.env.IMPORT_ROOT) execFileSync(process.execPath, [path.join(here, 'lastmod.mjs'), '--write'], { stdio: 'inherit' });
  } finally {
    if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main();
