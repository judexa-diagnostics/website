import './redesign/fx/fx.css';
import Header from './components/Header.jsx';
import SiteMenu from './components/SiteMenu.jsx';
import HomeA from './site/HomeA.jsx';
import HomeB from './site/HomeB.jsx';
import ProductPage from './site/ProductPage.jsx';
import IndustryPage from './site/IndustryPage.jsx';
import { ToolsIndex, ImeiTool, GradeTool, ErasureTool } from './site/Tools.jsx';
import { LearnIndex, BlogIndex, GuidePage, GlossaryPage } from './learn/Learn.jsx';
import Konami from './site/Konami.jsx';
import { PRODUCT_PAGES } from './site/products.js';
import { routeFor } from './routes.js';
import './site/site.css';
import Industries from './pages/Industries.jsx';
import Pricing from './pages/Pricing.jsx';
import Contact from './pages/Contact.jsx';
import About from './pages/About.jsx';
import Start from './pages/Start.jsx';
import Signin from './pages/Signin.jsx';
import SignupBusy from './pages/SignupBusy.jsx';
import Security from './pages/Security.jsx';
import NotFound from './pages/NotFound.jsx';
import Footer from './components/Footer.jsx';
import { Suspense, useLayoutEffect, useRef } from 'react';
import * as slots from './pages/pageSlots.js';
import * as agSlot from './pages/autogradingSlot.js';
import { isIndustryPage } from './autograding/industryMeta.js';

// The pages added in the Dec 2026 redesign (src/site, src/learn), by their page name in src/routes.js.
function sitePage(page, v) {
  if (PRODUCT_PAGES.includes(page)) return <ProductPage page={page} />;
  if (page.startsWith('industries/')) return <IndustryPage page={page} />;
  if (page === 'tools') return <ToolsIndex />;
  if (page === 'tools/imei-checker') return <ImeiTool />;
  if (page === 'tools/cosmetic-grade-guide') return <GradeTool />;
  if (page === 'tools/data-erasure-checklist') return <ErasureTool />;
  if (page === 'learn') return <LearnIndex />;
  if (page === 'blog') return <BlogIndex />;
  if (page === 'learn/glossary') return <GlossaryPage />;
  if (page === 'preview/home-a') return <HomeA v={v} preview />;
  if (page === 'preview/home-b') return <HomeB v={v} />;
  if (routeFor(page).guide && routeFor(page).path === '/' + page) return <GuidePage page={page} />;
  return null;
}

export default function Layout({ v }) {
  const { is, menuOpen } = v;
  const page = Object.keys(is).find(k => is[k]) || 'home';
  const lc = v.chrome.lc;
  const root = useRef(null);
  // Spanish pages: translate before the first paint and keep translating as the page changes. Keyed by language, so
  // going back to English mounts a fresh, untranslated page.
  useLayoutEffect(() => {
    if (lc !== 'es' || !root.current) return undefined;
    const t = slots.getTranslator();
    if (t) return t.translateLive(root.current);
    let stop = null, gone = false;
    slots.loadTranslator().then(m => { if (!gone && root.current) stop = m.translateLive(root.current); });
    return () => { gone = true; if (stop) stop(); };
  }, [lc]);
  return (
    <div key={lc} ref={root} lang={lc} style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <a href="#main" className="fx-skip-link" style={{ position: "absolute", left: "-9999px", top: 0, zIndex: 1000, padding: "0.5rem 1rem", background: "var(--pmm-brand)", color: "white", borderRadius: "0 0 0.25rem 0" }} onFocus={(e)=>{e.target.style.left="0";}} onBlur={(e)=>{e.target.style.left="-9999px";}}>Skip to main content</a>
      <Header v={v} />
      {menuOpen ? <SiteMenu v={v} /> : null}
      <main id="main" key={page} className={"fx-page" + (v.chrome.swipe ? " " + v.chrome.swipe : "")} style={{ flex: "1" }}>
        {is.home ? <HomeA v={v} /> : null}
        {sitePage(page, v)}
        {/* Its own chunk: the browser fetches Autograding only on /autograding (agSlot is a live binding, so the build
            prerender can hand in the page itself). */}
        {is.autograding ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><agSlot.AutogradingPage v={v} /></Suspense> : null}
        {isIndustryPage(page) ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><agSlot.IndustryPage v={v} page={page} /></Suspense> : null}
        {is.industries ? <Industries v={v} /> : null}
        {is.features ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><slots.SlotPages.features v={v} /></Suspense> : null}
        {is.pricing ? <Pricing v={v} /> : null}
        {is.contact ? <Contact v={v} /> : null}
        {is.platform ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><slots.SlotPages.platform v={v} /></Suspense> : null}
        {is.about ? <About v={v} /> : null}
        {is.careers ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><slots.SlotPages.careers v={v} /></Suspense> : null}
        {is.start ? <Start v={v} /> : null}
        {is.signin ? <Signin v={v} /> : null}
        {is['signup-busy'] ? <SignupBusy /> : null}
        {is.terms ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><slots.SlotPages.legal doc="terms" lang={lc} /></Suspense> : null}
        {is.privacy ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><slots.SlotPages.legal doc="privacy" lang={lc} /></Suspense> : null}
        {is.refunds ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><slots.SlotPages.legal doc="refunds" lang={lc} /></Suspense> : null}
        {is.copyright ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><slots.SlotPages.legal doc="copyright" lang={lc} /></Suspense> : null}
        {is['law-enforcement'] ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><slots.SlotPages.legal doc="law-enforcement" lang={lc} /></Suspense> : null}
        {is.subprocessors ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><slots.SlotPages.legal doc="subprocessors" lang={lc} /></Suspense> : null}
        {is.erasure ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><slots.SlotPages.legal doc="erasure" lang={lc} /></Suspense> : null}
        {is.cookies ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><slots.SlotPages.legal doc="cookies" lang={lc} /></Suspense> : null}
        {is.accessibility ? <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><slots.SlotPages.legal doc="accessibility" lang={lc} /></Suspense> : null}
        {is.security ? <Security /> : null}
        {is.notfound ? <NotFound /> : null}
      </main>
      <Footer v={v} />
      <Konami />
    </div>
  );
}
