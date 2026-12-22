// Brings the reviewed pages of judexa-diagnostics/website-content into this site: gets the content, runs the importer
// (scripts/import-content.mjs). It does not move the sitemap dates: those are read from the built site, so they are
// moved after a build of the imported pages (npm run build:site, then node scripts/lastmod.mjs --write, then build again).
// It only changes files in this checkout. It never commits, pushes or deploys: a person reads the diff in a pull request.
//
// Where the content comes from, first match:
//   CONTENT_SOURCE_DIR   a checkout of website-content on this machine
//   CONTENT_READ_TOKEN   a token that can only read website-content (a fine-grained token, Contents: read, that one
//                        repository). The repository is cloned to a temporary folder that is deleted afterwards. The
//                        token is passed to git in a header through the environment: never in the address, never printed.
// It also copies the social card pictures and videos (social/cards/*.jpg and *.mp4 there) to public/assets/social/ here, so that each has a
// public address: Instagram, TikTok and YouTube take a picture or video only from one. Only plainly named JPEG files under
// 8 MB and MP4 files under 20 MB are copied,
// nothing is ever removed (a published post keeps pointing at its picture), and a file that is already here with other
// bytes stops the sync: a card's name holds its content version, so one name never means two pictures.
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

/** Copies the card pictures. Returns the names newly written; throws when a name would change its picture. */
export function copyCards(contentDir, siteRoot) {
  const from = path.join(contentDir, 'social', 'cards'), to = path.join(siteRoot, 'public', 'assets', 'social');
  if (!fs.existsSync(from)) return [];
  const made = [];
  for (const name of fs.readdirSync(from).sort()) {
    const file = path.join(from, name), st = fs.lstatSync(file);
    const video = name.endsWith('.mp4');   // YouTube takes video only: the same cards joined into one short video
    if (!/^[A-Za-z0-9][A-Za-z0-9-]{0,80}\.(jpg|mp4)$/.test(name) || !st.isFile() || st.size > (video ? 20e6 : 8e6)) continue;
    const bytes = fs.readFileSync(file);
    // not what its name says: a JPEG starts FF D8, an MP4 holds "ftyp" at its fifth byte
    if (video ? bytes.subarray(4, 8).toString('latin1') !== 'ftyp' : (bytes[0] !== 0xff || bytes[1] !== 0xd8)) continue;
    const there = path.join(to, name);
    if (fs.existsSync(there)) {
      if (!fs.readFileSync(there).equals(bytes)) throw new Error('content-sync: ' + name + ' is already published as another picture. Nothing was copied over it.');
      continue;
    }
    fs.mkdirSync(to, { recursive: true });
    fs.writeFileSync(there, bytes);
    made.push(name);
  }
  return made;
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
    const cards = copyCards(dir, path.resolve(process.env.IMPORT_ROOT || '.'));
    if (cards.length) console.log('content-sync: ' + cards.length + ' social card picture(s) copied to public/assets/social/');
  } finally {
    if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main();
