// The blog's build step. Reads every post in content/blog/*.md, checks it, turns its Markdown into HTML and writes
// generated/blog/ (git-ignored):
//   generated/blog/index.js         POSTS: every post's frontmatter, newest first (src/routes.js reads it)
//   generated/blog/posts/<slug>.js  that post's HTML body (the page loads only the one it shows)
// Runs before `npm run dev`, `npm test` and `npm run build:site`, so a broken post stops the build with its file name
// and what is wrong. See PUBLISHING.md for how a post is written and published.
//
//   node scripts/blog.mjs            published posts only (production)
//   node scripts/blog.mjs --drafts   drafts and future-dated posts too, marked noindex (npm run dev, Vercel previews)
//   node scripts/blog.mjs --check    only check the posts; with GITHUB_STEP_SUMMARY set, write the report there
//
// Vercel preview builds (VERCEL_ENV=preview) include drafts on their own, so a pull request's preview link shows
// the post before it is published. Production never does.
//
// Safety: posts are Markdown only. Raw HTML in a post is printed as text, never run; links may only be http(s),
// mailto or site paths; images must be files under public/blog/<slug>/ (the site's Content-Security-Policy allows
// only its own images). Nothing here runs in the browser and nothing is fetched at run time.
import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import YAML from 'yaml';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CONTENT = path.join(root, 'content');
const BLOG_DIR = path.join(CONTENT, 'blog');
const OUT = path.join(root, 'generated', 'blog');

const args = new Set(process.argv.slice(2));
const CHECK_ONLY = args.has('--check');
const WITH_DRAFTS = args.has('--drafts') || process.env.VERCEL_ENV === 'preview';
const TODAY = process.env.BLOG_TODAY || new Date().toISOString().slice(0, 10);

const KEYS = ['title', 'description', 'slug', 'date', 'updated', 'author', 'tags', 'primaryKeyword', 'image', 'imageAlt', 'draft'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
// The same claims tests/marketingClaims.test.js keeps out of the site (FTC guardrails, 2026-12-14).
const FORBIDDEN = fs.readFileSync(path.join(CONTENT, 'claims-not-allowed.txt'), 'utf8').split('\n')
  .map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => new RegExp(l, 'i'));
// Copy warnings (not errors): the site's writing rules.
const WARN_WORDS = ['seamless', 'seamlessly', 'robust', 'leverage', 'streamline', 'unlock', 'empower', 'delve', 'utilize',
  'cutting-edge', 'game-changing', 'transform', 'revolutionize'];

const readYaml = f => YAML.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8'));
const authors = readYaml('authors.yml') || {};
const tags = readYaml('tags.yml') || {};

const errors = [], warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);

const validDate = s => typeof s === 'string' && DATE.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));
const headingId = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const escAttr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escText = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const safeHref = h => /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(h);

/** Markdown to HTML for one post. Problems are reported against the file. */
function render(file, slug, md) {
  const seen = new Map();
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      // Raw HTML is never passed through: it shows as text, so it can not run.
      html({ text }) { warn(file, 'raw HTML is shown as text, use Markdown instead'); return escText(text); },
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        if (depth === 1) err(file, 'use ## for sections; the title is the only H1');
        let id = headingId(inner) || 'section';
        const n = seen.get(id) || 0; seen.set(id, n + 1);
        if (n) id += '-' + n;
        return `<h${depth} id="${id}">${inner}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        if (!safeHref(href)) { err(file, `link "${href}" is not allowed (use https://, mailto: or a site path like /pricing)`); return inner; }
        const external = /^https?:\/\//i.test(href) && !/^https:\/\/www\.inphox\.net(\/|$)/i.test(href);
        return `<a href="${escAttr(href)}"${title ? ` title="${escAttr(title)}"` : ''}${external ? ' rel="noopener"' : ''}>${inner}</a>`;
      },
      image({ href, title, text }) {
        if (!href.startsWith(`/blog/${slug}/`)) err(file, `image "${href}" must be a file in public/blog/${slug}/`);
        else if (!fs.existsSync(path.join(root, 'public', href))) err(file, `image "${href}" is not in public${href}`);
        if (!text.trim()) err(file, `image "${href}" needs alt text: ![what the picture shows](${href})`);
        return `<img src="${escAttr(href)}" alt="${escAttr(text)}"${title ? ` title="${escAttr(title)}"` : ''} loading="lazy">`;
      }
    }
  });
  return marked.parse(md);
}

function readPost(name) {
  const file = 'content/blog/' + name;
  const raw = fs.readFileSync(path.join(BLOG_DIR, name), 'utf8').replace(/\r\n/g, '\n');
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw);
  if (!m) { err(file, 'must start with frontmatter between two --- lines (copy content/blog/_template.md)'); return null; }
  let fm;
  try { fm = YAML.parse(m[1]) || {}; } catch (e) { err(file, 'frontmatter is not valid YAML: ' + e.message.split('\n')[0]); return null; }
  // HTML comments are notes for the writer (TODO(inphox) ...); they never reach the page.
  const notes = [...m[2].matchAll(/<!--([\s\S]*?)-->/g)].map(x => x[1].trim());
  const body = m[2].replace(/<!--[\s\S]*?-->/g, '');
  const before = errors.length;

  for (const k of Object.keys(fm)) if (!KEYS.includes(k)) err(file, `unknown field "${k}" (allowed: ${KEYS.join(', ')})`);
  const str = k => typeof fm[k] === 'string' && fm[k].trim() !== '';
  for (const k of ['title', 'description', 'slug', 'date', 'author', 'primaryKeyword']) if (!str(k)) err(file, `"${k}" is required`);
  if (str('title') && (fm.title.length < 30 || fm.title.length > 65)) err(file, `title is ${fm.title.length} characters, needs 30 to 65`);
  if (str('description') && (fm.description.length < 120 || fm.description.length > 160)) err(file, `description is ${fm.description.length} characters, needs 120 to 160`);
  if (str('slug')) {
    if (!SLUG.test(fm.slug)) err(file, `slug "${fm.slug}" may use only lowercase letters, digits and single hyphens`);
    if (fm.slug + '.md' !== name) err(file, `file name must be the slug: content/blog/${fm.slug}.md`);
  }
  if (fm.date != null && !validDate(fm.date)) err(file, `date "${fm.date}" must be YYYY-MM-DD`);
  if (fm.updated != null && !validDate(fm.updated)) err(file, `updated "${fm.updated}" must be YYYY-MM-DD`);
  if (validDate(fm.date) && validDate(fm.updated) && fm.updated < fm.date) err(file, 'updated is before date');
  if (str('author') && !authors[fm.author]) err(file, `author "${fm.author}" is not in content/authors.yml (${Object.keys(authors).join(', ')})`);
  if (fm.tags != null && !Array.isArray(fm.tags)) err(file, 'tags must be a list, like [grading, inventory]');
  for (const t of fm.tags || []) if (!tags[t]) err(file, `tag "${t}" is not in content/tags.yml (${Object.keys(tags).join(', ')})`);
  if (fm.image != null) {
    if (typeof fm.image !== 'string' || !fm.image.startsWith(`/blog/${fm.slug}/`)) err(file, `image must be a file in public/blog/${fm.slug}/`);
    else if (!fs.existsSync(path.join(root, 'public', fm.image))) err(file, `image ${fm.image} is not in public${fm.image}`);
    if (!str('imageAlt')) err(file, 'imageAlt is required when image is set');
  }
  if (fm.draft != null && typeof fm.draft !== 'boolean') err(file, 'draft must be true or false');

  const all = m[1] + '\n' + body;
  for (const x of all.match(/inphox/gi) || []) if (x !== 'inphox') err(file, `"${x}": the brand is always lowercase "inphox"`);
  for (const re of FORBIDDEN) if (re.test(all)) err(file, `claim not allowed on the site: ${re}`);
  const draft = fm.draft === true;
  if (!draft) for (const n of notes) if (/TODO/i.test(n)) err(file, `unresolved note in a published post: <!-- ${n.slice(0, 80)} -->`);
  if (/\u2014/.test(all)) warn(file, 'em dashes (—): the site uses few or none');
  if (/;/.test(body.replace(/&[a-z#0-9]+;/gi, ''))) warn(file, 'semicolons: prefer two sentences');
  if (/!(?!\[)/.test(body)) warn(file, 'exclamation points');
  for (const w of WARN_WORDS) if (new RegExp(`\\b${w}\\b`, 'i').test(all)) warn(file, `word to avoid: "${w}"`);
  if (str('primaryKeyword') && !body.toLowerCase().includes(fm.primaryKeyword.toLowerCase())) warn(file, `primaryKeyword "${fm.primaryKeyword}" does not appear in the body`);

  const html = render(file, fm.slug, body);
  if (errors.length > before) return null;
  const words = body.replace(/[#*_`>\[\]()!-]/g, ' ').split(/\s+/).filter(Boolean).length;
  const future = fm.date > TODAY;
  return {
    slug: fm.slug, title: fm.title, description: fm.description, date: fm.date, updated: fm.updated || null,
    author: { id: fm.author, ...authors[fm.author] }, tags: fm.tags || [], primaryKeyword: fm.primaryKeyword,
    image: fm.image || null, imageAlt: fm.imageAlt || null, draft, future, words,
    minutes: Math.max(1, Math.round(words / 225)), html
  };
}

const files = fs.existsSync(BLOG_DIR) ? fs.readdirSync(BLOG_DIR).filter(f => f.endsWith('.md') && !f.startsWith('_')).sort() : [];
const posts = files.map(readPost).filter(Boolean);
const bySlug = new Map();
for (const p of posts) { if (bySlug.has(p.slug)) err('content/blog', `slug "${p.slug}" is used twice`); bySlug.set(p.slug, p); }
for (const [id, a] of Object.entries(authors)) if (!a || !a.name) err('content/authors.yml', `${id} needs a name`);

const shown = posts.filter(p => WITH_DRAFTS || (!p.draft && !p.future))
  .map(p => ({ ...p, preview: p.draft || p.future }))
  .sort((a, b) => (b.date + b.slug).localeCompare(a.date + a.slug));

// The report: printed, and in CI written to the job summary.
const report = [
  `blog: ${files.length} post file(s), ${posts.filter(p => !p.draft && !p.future).length} published, ${posts.filter(p => p.draft).length} draft, ${posts.filter(p => !p.draft && p.future).length} scheduled`,
  ...posts.map(p => `  ${p.draft ? 'draft    ' : p.future ? 'scheduled' : 'published'}  /blog/${p.slug}  (${p.words} words, ${p.date})`),
  ...(errors.length ? ['', `ERRORS (${errors.length}), the build stops until these are fixed:`, ...errors.map(e => '  ' + e)] : []),
  ...(warnings.length ? ['', `Warnings (${warnings.length}), worth a look but not blocking:`, ...warnings.map(w => '  ' + w)] : [])
].join('\n');
if (CHECK_ONLY && process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '## Blog posts\n\n```\n' + report + '\n```\n');
(errors.length ? console.error : console.log)(report);
if (errors.length) process.exit(1);
if (CHECK_ONLY) process.exit(0);

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'posts'), { recursive: true });
const head = '// GENERATED by scripts/blog.mjs from content/blog/. Edit the Markdown, not this file.\n';
const meta = shown.map(({ html, ...p }) => p);
fs.writeFileSync(path.join(OUT, 'index.js'), head + `export const POSTS = ${JSON.stringify(meta, null, 1)};\n`);
for (const p of shown) fs.writeFileSync(path.join(OUT, 'posts', p.slug + '.js'), head + `export default ${JSON.stringify(p.html)};\n`);
