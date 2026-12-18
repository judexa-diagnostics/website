import { useEffect, useState } from 'react';
import { POSTS, BLOG_PAGE_SIZE, postsOnListPage } from '../routes.js';
import { bodyOf, loadBody } from '../blog/bodies.js';
import { StartButtons } from './ProductPage.jsx';
import '../content.css';

// The blog (English only). Posts are Markdown files in content/blog/ (see PUBLISHING.md); scripts/blog.mjs checks
// them and turns them into HTML at build time, so these pages only show what the build made.
const dateLabel = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
// Each tag names the product page a post ends with a link to (content/tags.yml).
const TAG_LINKS = {
  grading: ['cosmetic grading from photos', '/autograding'], inventory: ['phone inventory by IMEI', '/inventory'],
  buying: ['phone inventory by IMEI', '/inventory'], repairs: ['repair tickets tied to the device', '/repairs'],
  sales: ['sales orders, invoices and shipping', '/sales'], 'shop-operations': ['every inphox feature', '/features']
};

function Meta({ p }) {
  return (
    <p className="ct-meta">
      <time dateTime={p.date}>{dateLabel(p.date)}</time>
      {p.updated ? <> · updated <time dateTime={p.updated}>{dateLabel(p.updated)}</time></> : null}
      {' · '}{p.author.name}{' · '}{p.minutes} min read
    </p>
  );
}

export function BlogIndex({ n = 1 }) {
  const posts = postsOnListPage(n);
  const pages = Math.max(1, Math.ceil(POSTS.length / BLOG_PAGE_SIZE));
  return (
    <div className="ct">
      <header className="ct-head">
        <span className="ct-kicker">inphox blog</span>
        <h1>{n > 1 ? `Blog, page ${n}` : 'Guides for shops that buy, fix and resell phones'}</h1>
        <p className="ct-lead">Inventory by IMEI, grading, repairs, pricing and selling to dealers, written by the people who build inphox.</p>
      </header>
      {posts.length ? (
        <ul className="ct-posts">
          {posts.map(p => (
            <li key={p.slug} className="ct-post">
              {p.preview ? <span className="ct-draft">{p.draft ? 'Draft' : 'Scheduled'}: only on preview links</span> : null}
              <h2><a href={'/blog/' + p.slug}>{p.title}</a></h2>
              <Meta p={p} />
              <p>{p.description}</p>
            </li>
          ))}
        </ul>
      ) : <p className="ct-intro">The first posts are on their way.</p>}
      {pages > 1 ? (
        <nav className="ct-pager" aria-label="Blog pages">
          {n > 1 ? <a href={n === 2 ? '/blog' : '/blog/page/' + (n - 1)}>Newer posts</a> : null}
          {n < pages ? <a href={'/blog/page/' + (n + 1)}>Older posts</a> : null}
        </nav>
      ) : null}
    </div>
  );
}

export function BlogPost({ v, slug }) {
  const p = POSTS.find(x => x.slug === slug);
  const [html, setHtml] = useState(() => bodyOf(slug));
  useEffect(() => { if (html === undefined) loadBody(slug).then(setHtml, () => {}); }, [slug, html]);
  if (!p) return null;
  const related = [...new Map(p.tags.map(t => TAG_LINKS[t]).filter(Boolean).map(l => [l[1], l])).values()];
  return (
    <article className="ct">
      <header className="ct-head">
        {p.preview ? <span className="ct-draft">{p.draft ? 'Draft' : 'Scheduled for ' + dateLabel(p.date)}: this page is only on preview links and is not indexed</span> : null}
        <a className="ct-kicker" href="/blog">inphox blog</a>
        <h1>{p.title}</h1>
        <Meta p={p} />
      </header>
      {p.image ? <img src={p.image} alt={p.imageAlt} style={{ maxWidth: '100%', height: 'auto', marginTop: '1.5rem', borderRadius: 'var(--pmm-radius-card)' }} /> : null}
      {/* Built from Markdown at build time by scripts/blog.mjs: raw HTML in a post is escaped there, links and images
          are checked there. Nothing here comes from a visitor or from the network. */}
      {html !== undefined ? <div className="ct-body" dangerouslySetInnerHTML={{ __html: html }} /> : <div className="ct-body"><p>{p.description}</p></div>}
      {related.length ? (
        <nav className="ct-related" aria-label="Related pages">
          <h2>Related pages</h2>
          <ul>{related.map(([label, href]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
        </nav>
      ) : null}
      <div className="ct-author">
        {p.author.image ? <img src={p.author.image} alt={'Photo of ' + p.author.name} width="56" height="56" loading="lazy" /> : null}
        <div>
          <b>{p.author.name}</b>{p.author.role ? <span className="ct-meta"> · {p.author.role}</span> : null}
          {p.author.bio ? <p>{p.author.bio}</p> : null}
        </div>
      </div>
      <section className="ct-close">
        <h2>Try inphox on your own phones.</h2>
        <p>Start free, plug in a few devices and see each one get its own record.</p>
        <StartButtons v={v} lc="en" />
      </section>
    </article>
  );
}
