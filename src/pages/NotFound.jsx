// Shown for any path the site does not have. The server answers it with a real 404 (dist/404.html).
// A small joke for the people who land here: the page "fails its device check".
import '../site/site.css';

export default function NotFound() {
  return (
    <section className="nx nx-404" style={{ maxWidth: '40rem', margin: '0 auto', padding: 'clamp(3rem,8vw,6rem) 1rem', minWidth: 0 }}>
      <div className="nx-k">Error 404</div>
      <h1 className="nx-h1" style={{ fontSize: 'clamp(2rem,5vw,3rem)' }}>This page failed its device check.</h1>
      <ul className="nx-checks" aria-label="Device check for this page">
        <li>{'IMEI ......... '}<b>not found</b></li>
        <li>{'Find My ...... '}<em>off (we looked everywhere)</em></li>
        <li>{'Blacklist .... '}<em>clean</em></li>
        <li>{'Grade ........ '}<b>404 · for parts only</b></li>
      </ul>
      <p className="nx-p" style={{ marginBottom: '1.5rem' }}>The link may be old or mistyped. These pages passed every test:</p>
      <p style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem 1.25rem', margin: 0 }}>
        <a className="nx-link" href="/">Home</a>
        <a className="nx-link" href="/diagnostics">Diagnostics</a>
        <a className="nx-link" href="/autograding">Autograding</a>
        <a className="nx-link" href="/industries">Industries</a>
        <a className="nx-link" href="/pricing">Pricing</a>
        <a className="nx-link" href="/learn">Guides</a>
        <a className="nx-link" href="/contact">Contact</a>
      </p>
    </section>
  );
}
