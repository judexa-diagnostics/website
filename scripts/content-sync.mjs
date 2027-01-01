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
import crypto from 'node:crypto';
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
  if (!isText(r.title, 300) || !Array.isArray(r.paragraphs) || r.paragraphs.length < 1 || r.paragraphs.length > 10 || !r.paragraphs.every(p => isText(p, 1200))) return null;
  if (!VIDEO_NAME.test(r.video || '') || !r.video.startsWith(r.id + '-') || !have(r.video)) return null;
  if (!Array.isArray(r.cards) || !r.cards.length || !r.cards.every(c => CARD_NAME.test(c) && c.startsWith(r.id + '-') && have(c))) return null;
  const out = { id: r.id, title: r.title.trim(), paragraphs: r.paragraphs.map(p => p.trim()), video: r.video, poster: r.cards[0] };
  if (Number.isInteger(r.seconds) && r.seconds > 0 && r.seconds < 600) out.seconds = r.seconds;
  if (typeof r.source === 'string') { try { const u = new URL(r.source); if (u.protocol === 'https:' && !u.username && !/[<>"'\s]/.test(r.source)) out.source = r.source; } catch (e) { /* no source shown */ } }
  if (/^[A-Z]\d{2}$/.test(r.article || '')) out.article = r.article;
  if (typeof r.link === 'string' && /^\/[a-z0-9/-]*$/.test(r.link) && !r.link.includes('//')) out.link = r.link;
  return out;
}

// The content version of a post, exactly as the content repository computes it (build/social_schedule.py version():
// sha256 of Python's json.dumps of these six fields with sorted keys, first 12 hex digits). A card's and a video's file
// name holds it, so a file whose name matches was drawn from the post's text as it is now.
const pyJson = v => (v === null || v === undefined ? 'null' : Array.isArray(v) ? '[' + v.map(pyJson).join(', ') + ']'
  : typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ': ' + pyJson(v[k])).join(', ') + '}' : JSON.stringify(v));
export const postVersion = q => crypto.createHash('sha256').update(pyJson({ text: q.text, article: q.article, link: q.link, platforms: q.platforms, voice: q.voice, action: q.action })).digest('hex').slice(0, 12);

const oneLine = t => String(t || '').split(/\s+/).filter(Boolean).join(' ');
/** A post of the content repository's queue as a video record, before the check (shortRecord): its paragraphs (one per
 *  card), its heading (the post's own advice when the text says it, else its first sentence) and its file names. */
export function shortFromPost(q) {
  if (!q || typeof q !== 'object' || typeof q.text !== 'string' || typeof q.id !== 'string') return null;
  const paragraphs = q.text.split(/\n\s*\n/).map(oneLine).filter(Boolean);
  if (!paragraphs.length) return null;
  const whole = paragraphs.join(' '), take = oneLine(q.take), version = postVersion(q), base = q.id + '-' + version;
  // about 2.5 words a second on screen, three seconds at least and fourteen at most for a card (as the video was cut)
  const seconds = paragraphs.reduce((n, p) => n + Math.max(3, Math.min(14, Math.round(p.split(' ').length / 2.5))), 0);
  const evidence = q.evidence && typeof q.evidence === 'object' ? q.evidence : {};
  return { id: q.id, title: take && whole.includes(take) ? take : paragraphs[0].split(/(?<=[.!?])\s/)[0], paragraphs, video: base + '.mp4',
    cards: paragraphs.map((_, i) => base + '-' + (i + 1) + '.jpg'), seconds,
    source: evidence.kind === 'source' ? evidence.ref : undefined, article: q.article, link: q.link };
}

const VIDEO_PLATFORMS = ['instagram', 'tiktok', 'youtube'];
const DAY = /^\d{4}-\d{2}-\d{2}/;
// a day that exists (2026-02-31 does not), as YYYY-MM-DD
const realDay = d => { try { return DAY.test(d) && new Date(d.slice(0, 10) + 'T00:00:00Z').toISOString().slice(0, 10) === d.slice(0, 10); } catch (e) { return false; } };
// statuses of a schedule entry that take a post back: with one of these and no `published` entry left, a listed video goes
// where a public post lives, per network: the readback must name an address there
const PERMALINK_HOSTS = { instagram: ['www.instagram.com', 'instagram.com'], tiktok: ['www.tiktok.com', 'tiktok.com'], youtube: ['www.youtube.com', 'youtube.com', 'youtu.be'] };
const permalinkOk = e => { try { const u = new URL(e.permalink); return u.protocol === 'https:' && !u.username && (PERMALINK_HOSTS[e.platform] || []).includes(u.hostname) && u.pathname.length > 1 && !/[<>"'\s]/.test(e.permalink); } catch (x) { return false; } };
const WITHDRAWN = ['cancelled', 'withdrawn', 'removed', 'held', 'failed'];

/**
 * The day a post's video became public, or null. Default deny: having the file is not being released.
 * A post counts as released only when the content repository's schedule (manifest/social-schedule.json) holds an entry
 * that is all of: this post (source "queue:<id>"), this exact content version, on a network that takes the video,
 * approved (`reviewed` names the pull request), recorded as `published` (never `scheduled`, `held` or `failed`), and
 * carrying `published_at`: a real moment, not after `now`. The planned time (`schedule_at`) is never taken for it: a
 * plan is not a publication. It must also carry the readback's proof that this file is what went out: `permalink`, the
 * post's own public address on that network, and `media_sha256`, the hash of the video that was published, equal to the
 * hash of the file here (`mediaHash(name)`; without a way to hash, nothing is released). The day is the day written in
 * `published_at`. The earliest such day wins.
 * @param now        a Date or an ISO moment
 * @param mediaHash  name of a file in public/assets/social -> its sha256 in hex, or null
 */
export function releasedOn(q, schedule, now, mediaHash) {
  if (!q || typeof q.id !== 'string' || !Array.isArray(schedule)) return null;
  const version = postVersion(q), at = new Date(now).getTime();
  if (!Number.isFinite(at)) return null;
  const mine = typeof mediaHash === 'function' ? mediaHash(q.id + '-' + version + '.mp4') : null;
  if (!mine) return null;
  const days = schedule.filter(e => e && e.source === 'queue:' + q.id && e.version === version && VIDEO_PLATFORMS.includes(e.platform)
    && Number.isInteger(e.reviewed) && e.reviewed > 0 && e.status === 'published' && typeof e.published_at === 'string' && realDay(e.published_at)
    && typeof e.permalink === 'string' && permalinkOk(e) && typeof e.media_sha256 === 'string' && e.media_sha256.toLowerCase() === mine)
    .filter(e => { const t = Date.parse(e.published_at); return Number.isFinite(t) && t <= at; })
    .map(e => e.published_at.slice(0, 10)).sort();
  return days[0] || null;
}

/** True when the schedule takes a post back: an entry for it on a video network is cancelled, withdrawn, removed, held
 *  or failed, and none is `published` any more. */
export const withdrawn = (id, schedule) => {
  const mine = schedule.filter(e => e && e.source === 'queue:' + id && VIDEO_PLATFORMS.includes(e.platform));
  return mine.some(e => WITHDRAWN.includes(e.status)) && !mine.some(e => e.status === 'published');
};

/**
 * Keeps src/learn/shorts.json (the short videos with their words, for /learn/videos) and src/learn/shortsMeta.json
 * (how many there are: the page exists only when there is at least one). It reads the content repository's
 * social/queue.json and manifest/social-schedule.json as data and runs nothing from that repository.
 * A post is added only when it is released (releasedOn), the video and every card named after its current text are in
 * public/assets/social/, and its record passes shortRecord. Its date is the day it became public.
 * A video already listed stays listed with its date: what was public stays public, and a later edit of the post, a
 * missing queue or a bad day never removes or empties anything. It leaves the list only when the schedule takes the post
 * back (withdrawn), when its files are gone, or when its record no longer passes the check every record passes (so an
 * entry altered by hand is not kept on trust). No queue or schedule that can be read: nothing is changed (returns
 * null). A list file that is there and cannot be read is an error, never an empty list. Returns { kept, added, waiting,
 * removed } otherwise; `waiting` names posts not listed (not released, or a field failed its check).
 * @param now  a Date or an ISO moment
 */
export function importShorts(contentDir, siteRoot, now) {
  const read = f => { try { return JSON.parse(fs.readFileSync(path.join(contentDir, f), 'utf8')); } catch (e) { return null; } };
  const posts = read(path.join('social', 'queue.json')), plan = read(path.join('manifest', 'social-schedule.json'));
  if (!Array.isArray(posts) || !plan || !Array.isArray(plan.scheduled)) return null;
  const file = path.join(siteRoot, 'src', 'learn', 'shorts.json'), social = path.join(siteRoot, 'public', 'assets', 'social');
  const have = name => fs.existsSync(path.join(social, name));
  const mediaHash = name => { try { return crypto.createHash('sha256').update(fs.readFileSync(path.join(social, name))).digest('hex'); } catch (e) { return null; } };
  const today = new Date(now).toISOString().slice(0, 10);
  let before = [];
  if (fs.existsSync(file)) {                       // only a missing file is a first run
    before = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(before)) throw new Error('src/learn/shorts.json is not a list');
  }
  const out = [], removed = [];
  for (const x of before) {
    const rec = x && typeof x === 'object' ? shortRecord({ ...x, cards: [x.poster] }, have) : null;
    const day = rec && typeof x.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && realDay(x.date) && x.date <= today ? x.date : null;
    if (rec && day && !withdrawn(rec.id, plan.scheduled)) out.push({ ...rec, date: day });
    else removed.push(String((x && x.id) || '?').slice(0, 60));
  }
  const listed = new Set(out.map(x => x.video)), ids = new Set(out.map(x => x.id)), waiting = [];
  let added = 0;
  for (const q of posts) {
    const day = releasedOn(q, plan.scheduled, now, mediaHash), rec = day ? shortRecord(shortFromPost(q), have) : null;
    if (rec && listed.has(rec.video)) continue;
    if (!rec || ids.has(rec.id)) { if (!(q && ids.has(q.id))) waiting.push(String((q && q.id) || '?').slice(0, 60)); continue; }
    listed.add(rec.video); ids.add(rec.id); added++;
    out.push({ ...rec, date: day });
  }
  // each file is written whole beside itself and then moved into place: a stopped run leaves the old one, never half of one
  const put = (f, text) => { fs.writeFileSync(f + '.tmp', text); fs.renameSync(f + '.tmp', f); };
  put(file, JSON.stringify(out, null, 1) + '\n');
  put(path.join(siteRoot, 'src', 'learn', 'shortsMeta.json'), JSON.stringify({ count: out.length }) + '\n');
  return { kept: out.length, added, waiting, removed };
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
    // the video list never stops the pages from publishing: on any trouble the last good list stays
    try {
      const shorts = importShorts(dir, path.resolve(process.env.IMPORT_ROOT || '.'), new Date());
      if (shorts) console.log('content-sync: ' + shorts.kept + ' released short video(s) on /learn/videos (' + shorts.added + ' new, ' + shorts.removed.length + ' taken off); not released or not listable: ' + shorts.waiting.length);
      else console.log('content-sync: the post queue or the schedule could not be read; the video list is left as it is');
    } catch (e) { console.error('content-sync: the video list was left as it is: ' + e.message); }
  } finally {
    if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main();
