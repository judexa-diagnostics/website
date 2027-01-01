// The guide texts and the glossary are big, so the browser fetches each one only on its own page (one chunk per
// guide). The build prerender fills the cache up front (entry-server.jsx), and main.jsx waits for the chunk when a
// visitor opens a guide directly, so the prerendered words never flash away.
const guides = import.meta.glob('./content/*.md', { query: '?raw', import: 'default' });
const cache = {};
export const cachedGuide = slug => cache[slug];
export async function loadGuide(slug) {
  const key = `./content/${slug}.md`;
  if (cache[slug] == null && guides[key]) cache[slug] = await guides[key]();
  return cache[slug];
}
export const putGuides = map => { for (const [k, v] of Object.entries(map)) cache[k.split('/').pop().replace(/\.md$/, '')] = v; };

let glossary = null;
export const cachedGlossary = () => glossary;
export async function loadGlossary() { if (!glossary) glossary = (await import('./content/glossary.json')).default; return glossary; }
export const putGlossary = g => { glossary = g; };

// The short videos' words (/learn/videos): the same way, fetched only on that page.
let shorts = null;
export const cachedShorts = () => shorts;
export async function loadShorts() { if (!shorts) shorts = (await import('./shorts.json')).default; return shorts; }
export const putShorts = v => { shorts = v; };
