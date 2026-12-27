// /learn/videos: the short videos posted to social networks, each with its words written out. A video on a social
// network cannot be read by a search or answer engine; the same words on a page can. The list is src/learn/shorts.json,
// kept by scripts/content-sync.mjs from the content repository (only videos drawn from a post's reviewed text).
import { useEffect, useRef, useState } from 'react';
import { Crumbs, CtaBand, useReveal } from '../site/ui.jsx';
import { GUIDES } from './guides.js';
import { cachedShorts, loadShorts } from './store.js';
import '../site/site.css';

const file = name => '/assets/social/' + name;
/** The guide a video points to (its article id), or null. */
export const guideOf = s => (s.article && GUIDES.find(g => g.id === s.article)) || null;
/** The site a source is on, for the link's words: "support.apple.com". */
export const hostOf = url => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
// A line many videos share (what the product is, the terms of the free grade) is still shown with each one, smaller:
// it belongs to the reviewed text, but it is not what this video is about.
export function sharedLines(list) {
  const uses = new Map();
  for (const s of list) for (const p of new Set(s.paragraphs)) uses.set(p, (uses.get(p) || 0) + 1);
  return new Set([...uses].filter(([, n]) => n >= 3).map(([p]) => p));
}
/** What the video says, as one text (the page data's transcript). */
export const wordsOf = s => s.paragraphs.join(' ');

function Short({ s, shared }) {
  const [playing, setPlaying] = useState(false);
  const video = useRef(null);
  // the link that was pressed is gone once the video shows: put the keyboard on the video
  useEffect(() => { if (playing && video.current) video.current.focus(); }, [playing]);
  const guide = guideOf(s), host = s.source ? hostOf(s.source) : '';
  return (
    <article className="lx-short" id={s.id.toLowerCase()}>
      <div className="lx-short-pic">
        {playing ? (
          <video ref={video} src={file(s.video)} poster={file(s.poster)} controls autoPlay playsInline width="1080" height="1350" aria-label={s.title} />
        ) : (
          // a link to the video file: it plays here when scripts run, and opens the file when they do not
          <a href={file(s.video)} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); setPlaying(true); }} aria-label={'Play the video: ' + s.title}>
            <img src={file(s.poster)} alt={'First frame of the video: ' + s.title} width="1080" height="1350" loading="lazy" decoding="async" />
            <span aria-hidden="true">Play</span>
          </a>
        )}
      </div>
      <div className="lx-short-words">
        <h2 className="nx-h3">{s.title}</h2>
        {s.paragraphs.filter(p => p !== s.title).map((p, i) => (shared.has(p) ? <p key={i}><small>{p}</small></p> : <p key={i}>{p}</p>))}
        <p className="lx-short-more">
          {host ? <span>{'Source: '}<a href={s.source} rel="noopener">{host}</a></span> : null}
          {guide ? <a href={guide.path}>{'Read the guide: ' + guide.title.split(':')[0]}</a> : null}
          {!guide && s.link ? <a href={s.link}>{'See how it works'}</a> : null}
        </p>
      </div>
    </article>
  );
}

export function ShortsPage() {
  const [list, setList] = useState(() => cachedShorts());
  useEffect(() => { if (!list) loadShorts().then(setList); }, [list]);
  const ref = useReveal();
  const shared = list ? sharedLines(list) : null;
  return (
    <div className="nx" ref={ref}>
      <header className="nx-page-hero">
        <div className="nx-wrap">
          <Crumbs page="learn/videos" />
          <div className="nx-answer" style={{ paddingTop: '1.5rem' }}>
            <span className="nx-k">Short videos</span>
            <h1 className="nx-h1">Short videos for people who buy, grade and resell used devices.</h1>
            <p className="nx-lead">One point each, with the words written out beside the video and the source it rests on. The guides in Learn go deeper.</p>
          </div>
        </div>
      </header>
      <section className="nx-wrap nx-sec lx-shorts" aria-label="Videos">
        {list ? list.map(s => <Short key={s.id} s={s} shared={shared} />) : <div style={{ minHeight: '100vh' }} />}
      </section>
      <CtaBand via="videos-close" />
    </div>
  );
}
