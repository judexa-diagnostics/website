// Finding a guide on /learn and /blog: search words, one topic, an order. Plain functions, no React, so the tests
// (tests/learnFind.test.js) and the page use the same code.

// The order a newcomer would read the topics in: how grading works, the checks before money changes hands, then the
// business around it, then the two reference libraries (one page per defect, one per model). A topic not listed here
// (a new one from the content repository) goes after these, in the order it first appears.
export const TOPIC_ORDER = ['Grading', 'Locks and IMEI', 'Testing', 'Erasure', 'Buying and selling', 'Compliance', 'Comparisons', 'Defects', 'Grading by model'];

export const SORTS = [['topic', 'By topic'], ['new', 'Newest first'], ['az', 'A to Z']];
const SORT_KEYS = SORTS.map(s => s[0]);

const rank = t => { const i = TOPIC_ORDER.indexOf(t); return i < 0 ? TOPIC_ORDER.length : i; };
// "G01" before "G02" before "G10"; a guide with no id keeps its place in the list
const idKey = g => { const m = /^([A-Z]+)(\d+)$/.exec(g.id || ''); return m ? [m[1], Number(m[2])] : null; };

/** The topics of a list, in reading order, each with how many guides it has. */
export function topicsOf(items) {
  const seen = [];
  for (const g of items) if (!seen.includes(g.topic)) seen.push(g.topic);
  return seen
    .map((t, i) => ({ topic: t, count: items.filter(g => g.topic === t).length, i }))
    .sort((a, b) => rank(a.topic) - rank(b.topic) || a.i - b.i)
    .map(({ topic, count }) => ({ topic, count }));
}

/** The default order: topic by topic, and inside a topic by the guide's number (model guide M01 before M02). */
export function inOrder(items) {
  const first = new Map();
  items.forEach((g, i) => { if (!first.has(g.topic)) first.set(g.topic, i); });
  return items.map((g, i) => ({ g, i })).sort((a, b) => {
    const t = rank(a.g.topic) - rank(b.g.topic) || first.get(a.g.topic) - first.get(b.g.topic);
    if (t) return t;
    const x = idKey(a.g), y = idKey(b.g);
    if (x && y) return x[0].localeCompare(y[0]) || x[1] - y[1] || a.i - b.i;
    return a.i - b.i;
  }).map(x => x.g);
}

export const plain = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9+#*]+/g, ' ').trim();
/** The words of a search, lower case, at most eight (a pasted paragraph is not a search). */
export const wordsOf = q => plain(q).split(' ').filter(Boolean).slice(0, 8);

// How well a guide answers the words: every word must start a word somewhere in it ("crack" finds "cracked", "se" does
// not find "resale"). A word of one or two letters must be the whole word ("wi-fi" is "wi" and "fi": it must not find
// "with" and "first"; "se" finds "iPhone SE" and not "serial"). A word in the title counts most, then the description
// and topic, then the guide's own text (`body`: its distinct words, from words.js; absent until the index has loaded).
function score(g, words, body) {
  const title = ' ' + plain(g.title) + ' ' + plain(g.h1) + ' ', rest = ' ' + plain(g.description) + ' ' + plain(g.topic) + ' ';
  let s = 0;
  for (const w of words) {
    const start = ' ' + w + (w.length < 3 ? ' ' : '');
    if (title.includes(' ' + w + ' ')) s += 8;
    else if (title.includes(start)) s += 6;
    else if (rest.includes(start)) s += 2;
    else if (body && body.includes(start)) s += 1;
    else return 0;
  }
  return s;
}

/**
 * The guides to show, in the order to show them.
 * @param items  the guides of this page (all of /learn, or all of /blog)
 * @param state  { q, topic, sort }: search text, one topic or '', and 'topic' | 'new' | 'az'
 * @param dates  path -> [published, updated] (src/learn/dates.json); a guide with no date sorts last under 'new'
 * @param index  slug -> the guide's words (words.js), or nothing: then only titles, descriptions and topics are searched
 */
export function find(items, state = {}, dates = {}, index = null) {
  const words = wordsOf(state.q), sort = SORT_KEYS.includes(state.sort) ? state.sort : 'topic';
  // something was typed but none of it is a word we can look for ("!!!", another script): that matches nothing
  if (String(state.q || '').trim() && !words.length) return [];
  let list = inOrder(items);
  if (state.topic) list = list.filter(g => g.topic === state.topic);
  const pos = new Map(list.map((g, i) => [g, i]));
  let scores = null;
  if (words.length) {
    scores = new Map(list.map(g => [g, score(g, words, index && index[g.slug])]));
    list = list.filter(g => scores.get(g) > 0);
  }
  const day = g => (dates[g.path] && (dates[g.path][0] || dates[g.path][1])) || '';
  if (sort === 'new') list.sort((a, b) => (day(b) > day(a) ? 1 : day(b) < day(a) ? -1 : 0) || pos.get(a) - pos.get(b));
  else if (sort === 'az') list.sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base', numeric: true }));
  else if (scores) list.sort((a, b) => scores.get(b) - scores.get(a) || pos.get(a) - pos.get(b));
  return list;
}

/**
 * What the page shows for a state: 'plain' (everything under topic headings), 'list' (the matches), 'searching' (nothing
 * in the titles yet and the articles' words are still on their way: not "nothing matches") or 'none'.
 * @param words  'idle' | 'loading' | 'ready' | 'failed': where the fetch of the articles' words stands
 */
export function view(items, state, dates, index, words) {
  const shown = find(items, state, dates, index);
  const kind = isDefault(state) ? 'plain' : shown.length ? 'list' : (wordsOf(state.q).length && words === 'loading') ? 'searching' : 'none';
  return { kind, shown, titlesOnly: words === 'failed' && wordsOf(state.q).length > 0 };
}

/** Pressing a topic: it becomes the one topic; pressing it again, or All (''), shows every topic. Search and order stay. */
export const pickTopic = (state, topic) => ({ ...state, topic: topic && state.topic !== topic ? topic : '' });
/** The plain page again. */
export const CLEARED = { q: '', topic: '', sort: 'topic' };

/** True when the page shows the plain default: everything, topic by topic, under topic headings. */
export const isDefault = state => !String(state.q || '').trim() && !state.topic && (!state.sort || state.sort === 'topic');

/** The state a link carries (?q=cracked+screen&topic=Defects&sort=new). Anything unknown is dropped, never shown. */
export function readQuery(search, items) {
  const p = new URLSearchParams(search || '');
  const topic = p.get('topic') || '', sort = p.get('sort') || '';
  return {
    q: (p.get('q') || '').slice(0, 80),
    topic: items.some(g => g.topic === topic) ? topic : '',
    sort: SORT_KEYS.includes(sort) ? sort : 'topic'
  };
}

/** The query string for a state: '' for the default, so the plain address stays plain. */
export function writeQuery(state) {
  const p = new URLSearchParams();
  if (state.q && state.q.trim()) p.set('q', state.q.trim());
  if (state.topic) p.set('topic', state.topic);
  if (state.sort && state.sort !== 'topic') p.set('sort', state.sort);
  const s = p.toString();
  return s ? '?' + s : '';
}
