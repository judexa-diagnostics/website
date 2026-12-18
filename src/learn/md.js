// A small Markdown-to-HTML converter for the guides in src/learn/content (the subset they use: ## and ### headings,
// paragraphs, - and 1. lists, pipe tables, > quotes, **bold**, *italic*, `code`, [links](...) and bare https links).
// No dependency, and it escapes everything it does not convert, so a guide can never inject markup.
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slugify = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function inline(text) {
  let s = esc(text);
  const links = [];
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, w, href) => {
    const ext = /^https?:/.test(href);
    links.push(`<a href="${href}"${ext ? ' rel="noopener"' : ''}>${w}</a>`);
    return `\u0000${links.length - 1}\u0000`;
  });
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s)<]+[^\s)<.,;])/g, (_, pre, url) => { links.push(`<a href="${url}" rel="noopener">${url}</a>`); return `${pre}\u0000${links.length - 1}\u0000`; });
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([A-Za-z][^*]*?[A-Za-z.])\*(?=[\s.,;:)]|$)/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => links[+i]);
}

/** Markdown -> { html, toc: [{ id, text }], faq: [{ q, a }] }. FAQ = the ### questions under "## FAQ". */
export function renderMarkdown(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  const out = [], toc = [], faq = [];
  let i = 0, inFaq = false;
  const ids = new Set();
  const uid = t => { let id = slugify(t) || 'section', n = 2; while (ids.has(id)) id = slugify(t) + '-' + n++; ids.add(id); return id; };
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = /^(#{2,4})\s+(.*)$/.exec(l))) {
      const level = m[1].length, text = m[2].trim(), id = uid(text);
      if (level === 2) { toc.push({ id, text }); inFaq = /^FAQ$/i.test(text); }
      if (level === 3 && inFaq) {
        const ans = [];
        let j = i + 1;
        while (j < lines.length && !/^#{2,4}\s/.test(lines[j])) { if (lines[j].trim()) ans.push(lines[j].trim()); j++; }
        faq.push({ q: text, a: ans.join(' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '') });
      }
      out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      i++; continue;
    }
    if (/^\|/.test(l)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const head = cells(rows[0]), body = rows.slice(2).map(cells);
      out.push(`<div class="lx-table"><table><thead><tr>${head.map(c => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map((c, k) => k === 0 ? `<th scope="row">${inline(c)}</th>` : `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^\s*[-*]\s+/.test(l) || /^\s*\d+\.\s+/.test(l)) {
      const ordered = /^\s*\d+\.\s+/.test(l), items = [];
      const re = ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/;
      while (i < lines.length && re.test(lines[i])) {
        let item = lines[i].replace(re, ''); i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !re.test(lines[i])) item += ' ' + lines[i++].trim();
        items.push(`<li>${inline(item)}</li>`);
      }
      out.push(ordered ? `<ol>${items.join('')}</ol>` : `<ul>${items.join('')}</ul>`);
      continue;
    }
    if (/^>\s?/.test(l)) {
      const q = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote><p>${inline(q.join(' '))}</p></blockquote>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,4}\s|\||>\s?|\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i])) para.push(lines[i++].trim());
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return { html: out.join('\n'), toc, faq };
}

/** Words in a piece of Markdown (for reading time and the audit). */
export const wordCount = md => md.replace(/[#*|`>\[\]()-]/g, ' ').split(/\s+/).filter(w => /\w/.test(w)).length;
