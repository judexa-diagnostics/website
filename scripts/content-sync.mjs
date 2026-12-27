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
// It also keeps the list of those videos with their words (src/learn/shorts.json, for /learn/videos): see importShorts.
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

const CARD_NAME = /^[A-Za-z0-9][A-Za-z0-9-]{0,80}\.jpg$/, VIDEO_NAME = /^[A-Za-z0-9][A-Za-z0-9-]{0,80}\.mp4$/;
const isText = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max && !/[<>]/.test(v);

/** One record of the content repository's video list, checked field by field, or null. Nothing is passed through unread:
 *  the page builds addresses and markup from these values. `have(name)` says whether public/assets/social has the file. */
export function shortRecord(r, have) {
  if (!r || typeof r !== 'object' || !/^[A-Za-z0-9][A-Za-z0-9-]{0,60}$/.test(r.id || '')) return null;
  if (!isText(r.title, 120) || !Array.isArray(r.paragraphs) || r.paragraphs.length < 1 || r.paragraphs.length > 8 || !r.paragraphs.every(p => isText(p, 1200))) return null;
  if (!VIDEO_NAME.test(r.video || '') || !r.video.startsWith(r.id + '-') || !have(r.video)) return null;
  if (!Array.isArray(r.cards) || !r.cards.length || !r.cards.every(c => CARD_NAME.test(c) && c.startsWith(r.id + '-') && have(c))) return null;
  const out = { id: r.id, title: r.title.trim(), paragraphs: r.paragraphs.map(p => p.trim()), video: r.video, poster: r.cards[0] };
  if (Number.isInteger(r.seconds) && r.seconds > 0 && r.seconds < 600) out.seconds = r.seconds;
  if (typeof r.source === 'string') { try { const u = new URL(r.source); if (u.protocol === 'https:' && !u.username && !/[<>"'\s]/.test(r.source)) out.source = r.source; } catch (e) { /* no source shown */ } }
  if (/^[A-Z]\d{2}$/.test(r.article || '')) out.article = r.article;
  if (typeof r.link === 'string' && /^\/[a-z0-9/-]*$/.test(r.link) && !r.link.includes('//')) out.link = r.link;
  return out;
}

/**
 * Keeps src/learn/shorts.json: the short videos with their words, for the /learn/videos page. The list comes from the
 * content repository's own build/shorts.py (only videos drawn from a post's current, reviewed text). Each record is
 * checked here again, must name files that are in public/assets/social/, and keeps the day it first appeared (`date`,
 * which the page gives as the video's upload date). A content checkout without that script changes nothing.
 * Returns the number of videos written, or null when nothing was read.
 */
export function importShorts(contentDir, siteRoot, today, run = spawnSync) {
  const script = path.join(contentDir, 'build', 'shorts.py');
  if (!fs.existsSync(script)) return null;
  const r = run('python3', [script], { cwd: contentDir, encoding: 'utf8', maxBuffer: 20e6 });
  if (r.status !== 0) throw new Error('content-sync: build/shorts.py failed, the video list was not changed. ' + String(r.stderr || '').slice(0, 300));
  let list;
  try { list = JSON.parse(r.stdout); } catch (e) { throw new Error('content-sync: build/shorts.py did not print a list, the video list was not changed.'); }
  if (!Array.isArray(list)) throw new Error('content-sync: build/shorts.py did not print a list, the video list was not changed.');
  const file = path.join(siteRoot, 'src', 'learn', 'shorts.json'), social = path.join(siteRoot, 'public', 'assets', 'social');
  const before = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const dates = new Map(before.map(x => [x.video, x.date]));
  const seen = new Set(), out = [];
  for (const raw of list) {
    const rec = shortRecord(raw, name => fs.existsSync(path.join(social, name)));
    if (!rec || seen.has(rec.id)) continue;
    seen.add(rec.id);
    out.push({ ...rec, date: dates.get(rec.video) || today });
  }
  fs.writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
  return out.length;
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
    const shorts = importShorts(dir, path.resolve(process.env.IMPORT_ROOT || '.'), new Date().toISOString().slice(0, 10));
    if (shorts != null) console.log('content-sync: ' + shorts + ' short video(s) listed in src/learn/shorts.json');
  } finally {
    if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main();
