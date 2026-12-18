// Each blog post's HTML body is its own small file (generated/blog/posts/<slug>.js), so the site's script does not
// grow with every post. The browser fetches only the post it shows; the build prerender hands in all of them at once
// (entry-server.jsx), so every post's words are in its prerendered HTML.
const slugOfFile = f => f.split('/').pop().replace(/\.js$/, '');
const bySlug = files => Object.fromEntries(Object.entries(files).map(([f, x]) => [slugOfFile(f), x]));
const lazy = bySlug(import.meta.glob('../../generated/blog/posts/*.js', { import: 'default' }));
let loaded = {};

/** The build prerender: every body, already loaded ({ file path: html }). */
export const setEagerBodies = files => { loaded = bySlug(files); };
/** The body of a post if it is here already, else undefined. */
export const bodyOf = slug => loaded[slug];
/** Fetches a post's body (a static file next to the site's script, never an API). */
export function loadBody(slug) {
  if (loaded[slug] !== undefined || !lazy[slug]) return Promise.resolve(loaded[slug]);
  return lazy[slug]().then(html => (loaded[slug] = html));
}
