// The words of every guide's text, for the full-text search on /learn and /blog (find.js). Built when the site is built
// (vite.config.js serves it as the module "virtual:learn-words"), from whatever is in src/learn/content/ at that moment:
// a guide the content sync adds is searchable from the next build with nothing to list by hand.
// Per guide: its distinct words, lower case, in one string that starts and ends with a space, so " crack" finds the
// start of a word. About a third of the size of the texts themselves, and fetched only when someone searches.
import { plain } from './find.js';

/** The distinct words of one guide's Markdown, as " word word word ". Only what a reader sees: the front matter, web
 * addresses and where a link points ("](/learn/some-guide)") are dropped. A single letter is not a word; a digit is. */
export function bodyWords(md) {
  const text = String(md || '').replace(/^---\n[\s\S]*?\n---\n/, ' ').replace(/\]\([^)\s]*\)/g, '] ').replace(/https?:\/\/\S+/g, ' ');
  const words = [...new Set(plain(text).split(' ').filter(w => w.length > 1 || /\d/.test(w)))].sort();
  return words.length ? ' ' + words.join(' ') + ' ' : ' ';
}

/** { slug: words } for a map of file name or path -> Markdown. */
export function wordsIndex(files) {
  const out = {};
  for (const [name, md] of Object.entries(files)) out[name.split('/').pop().replace(/\.md$/, '')] = bodyWords(md);
  return out;
}
