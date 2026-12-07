import React from 'react';
import { DCLogic } from './lib/dcLogic.jsx';
import { pricing, findPlan, planCard, compareRows, signupUrl, overageLine, trustLine, teaserPlans, SALES_HREF, START_FREE, CARD_PROMISE } from './pricing.js';
import { openSignup } from './hub.js';
import { sendLead } from './lead.js';
import { LOGIN_HREF, shopDomain, leadAction, hubUrl, signupOpen } from './config.js';
import { shopFromInput, shopLoginUrl, createThrottle, savedShop } from './shop.js';
import { textProblem, isEmail, isWebsite } from './formCheck.js';

import { PAGES, pathFor, pageFromPath, pageFromHash, routeFor, canonicalFor, langFromPath, hasSpanish, productOf } from './routes.js';
import { CHROME, agStartUrl, visitorRef } from './chrome.js';
import { pageViewed } from './analytics.js';
import { industryMeta } from './autograding/industryMeta.js';
// The last shop this browser signed in to, so Sign in is one click next time.
const LAST_SHOP_KEY = 'inphox_last_shop';
const readLastShop = () => { try { return savedShop(typeof localStorage !== 'undefined' && localStorage.getItem(LAST_SHOP_KEY), shopDomain); } catch (e) { return ''; } };
const saveLastShop = shop => { try { if (shop) localStorage.setItem(LAST_SHOP_KEY, shop); else localStorage.removeItem(LAST_SHOP_KEY); } catch (e) { /* private window */ } };
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const [FREE, BASICS, GROWTH, MAX] = ['free','basics','growth','max'].map(findPlan);
const LEAD_FIELDS = ['name','email','company','segment','volume']; // what POST /inphox/lead receives
// 2026-11-16: the Message box was never sent (people typed it, nobody read it); it posts as `message`.
const LEAD_MESSAGE_KEY = 'message', LEAD_MESSAGE_MAX = 2000, LEAD_LOCATIONS_KEY = 'locations';  // Locations was dropped too
// The visitor's own website (optional) posts as `company_website`: both lead doors treat a filled-in `website` key as
// their hidden spam trap and drop the lead, so the field must never be sent under that name.
export const LEAD_SITE_KEY = 'company_website';
// Layout is sized in rem; converts a design-pixel value (at a 16px root) to
// actual screen pixels at the current root font size.
const sc = px => px * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;

export default class SiteLogic extends DCLogic {
  state = {
    page: (this.props && this.props.initialPage) || (typeof location !== 'undefined' ? (pageFromHash(location.hash) || pageFromPath(location.pathname) || 'notfound') : 'home'),
    lang: ((this.props && this.props.initialLang) || (typeof location !== 'undefined' ? langFromPath(location.pathname) : 'en')) === 'es' ? 'ES' : 'EN',
    menu:false, langOpen:false, w: typeof window !== 'undefined' ? window.innerWidth : 1440, swipe:'',
    scene:0, phase:10, mode:'anim', walk:false,
    tenStage:[0,0,0,0,0,0,0,0,0,0],
    xfOn:false, ind:0, platMore:false, platCat:'All',
    fMod:'All', fQ:'',
    c:{name:'',email:'',company:'',site:'',locs:'',segment:'',volume:'',msg:''}, cRep:{}, cErr:{}, cSent:false, cSending:false, cSendErr:'',
    siShop:'', siErr:'', siLast: readLastShop()
  };
  wrapRef = React.createRef(); stageRef = React.createRef(); trackRef = React.createRef();
  moreRef = React.createRef(); xfRef = React.createRef(); walkRef = React.createRef();
  timers = [];

  caps = [
    ['Custom workflows','Intake, grading and routing steps that match how your floor actually runs.'],
    ['CRM for customers and vendors','Accounts, purchase history, terms and price lists for buyers and suppliers.'],
    ['Online listings','Graded stock is ready to list the moment it is graded. Marketplace connections are set up with you on request.'],
    ['Market data and price recommendations','Live secondary-market prices across channels, and recommended buy and resale prices for each model and grade.'],
    ['Returns','RMA intake that brings returned devices back into the test-and-grade flow.'],
    ['Auction and vendor marketplace','Sell lots to vetted buyers, or buy from vendors, without leaving inphox.'],
    ['Data insights','Dwell time, margin by model and grade, and technician throughput.'],
    ['Third-party routing','Send devices to outside repair or recycling partners and track them while they are out.'],
    ['Built in house','Testing, erasure, inventory, repairs and sales are one product we build ourselves, not a bundle of plug-ins.'],
    ['Exports','Any list, report or certificate comes out as CSV or PDF when your accountant or buyer asks.']
  ].map(([t,d]) => ({t,d}));
  xfRows = [
    ['Diagnostic results copied into a spreadsheet at the end of every shift','Results are written to the device record the moment testing finishes'],
    ['Hunting for erasure proof when a buyer asks for it','A certificate per IMEI, already attached to the invoice'],
    ['"Which shelf is it on?" shouted across the floor','Location down to the bin, with the last scan time and who scanned it'],
    ['Offers negotiated over DMs, texts and email','One queue, with your floor prices enforced'],
    ['Separate tools for repair, shipping and listings','One record from intake to ship-out']
  ];
  // Testimonials: none. The five quotes that were here had no source (one named the console mock's
  // made-up tenant), so they are off the site. TODO(Sri): put only verified quotes in src/home.js
  // VERIFIED_QUOTES, with the customer's OK; the home page shows the section only when it is not empty.

  componentDidMount() {
    // Pages are real paths (/about). An old '#/about' link lands on '/' with a hash: swap it for the path in place.
    const legacy = pageFromHash(location.hash);
    if (legacy) history.replaceState(null, '', pathFor(legacy));
    this.setHead(this.readPage(), this.readLang());
    this.onHash = () => { const p = pageFromHash(location.hash); if (p) { history.replaceState(null, '', pathFor(p)); this.show(p); } };
    this.onPop = () => this.show(this.readPage(), langFromPath(location.pathname));
    // In-site links are plain <a href="/pricing">: crawlers follow them, and here they switch page without a reload.
    this.onLink = e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.getAttribute('href'), location.href);
      if (url.origin !== location.origin) return;
      const p = pageFromPath(url.pathname);
      if (!p || url.hash.length > 1) return;
      e.preventDefault();
      // Links keep the visitor's language: from a Spanish page, /pricing opens /es/pricing (the picker switches back).
      this.goto(p, null, langFromPath(url.pathname) === 'es' || this.state.lang === 'ES' ? 'es' : 'en');
    };
    window.addEventListener('popstate', this.onPop);
    document.addEventListener('click', this.onLink);
    this.onResize = () => this.setState({ w: window.innerWidth });
    this.onScroll = () => this.handleScroll();
    window.addEventListener('hashchange', this.onHash);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('scroll', this.onScroll, { passive:true });
    let saved = null; try { saved = localStorage.getItem('inphox-motion'); } catch(e) {}
    const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pref = this.props.startMode === 'Slideshow' ? 'slides' : null;
    const mode = saved || pref || (rm || window.innerWidth < 980 ? 'slides' : 'anim');
    // The walkthrough plays unless the visitor turned it off here or asks for reduced motion.
    let walkPref = null; try { walkPref = localStorage.getItem('inphox-walk'); } catch(e) {}
    const walk = walkPref ? walkPref === 'on' : !rm;
    this.setState({ page: this.readPage(), lang: this.readLang() === 'es' ? 'ES' : 'EN', w: window.innerWidth, mode, walk }, () => { if (mode === 'anim') this.playScene(0); setTimeout(this.onScroll, 60); });
  }
  componentWillUnmount() {
    window.removeEventListener('hashchange', this.onHash);
    window.removeEventListener('popstate', this.onPop);
    document.removeEventListener('click', this.onLink);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('scroll', this.onScroll);
    this.timers.forEach(clearTimeout);
    this.stopTen();
  }
  readPage() { return pageFromHash(location.hash) || pageFromPath(location.pathname) || 'notfound'; }
  readLang() { return langFromPath(location.pathname); }
  show(p, lang = 'en') {
    this.stopTen();
    // Moving between the two products slides the page in from the side it sits on (Inventory left, Autograding right).
    const from = productOf(this.state.page), to = productOf(p);
    const swipe = from === to ? '' : (to === 'ag' ? 'fx-swipe-l' : 'fx-swipe-r');
    this.setState({ page: p, lang: lang === 'es' && hasSpanish(p) ? 'ES' : 'EN', swipe, menu:false, langOpen:false });
    window.scrollTo(0,0);
    this.setHead(p, lang);
  }
  // The tab title, description and canonical follow the page (the prerendered HTML already has them for crawlers).
  setHead(p, lang = 'en') {
    if (p === 'notfound') { document.title = 'Page not found | inphox'; return; }
    const l = lang === 'es' && hasSpanish(p) ? 'es' : 'en';
    const r = routeFor(p, l);
    pageViewed(p, l);   // first-party, anonymous; nothing with Do Not Track / GPC (analytics.js)
    document.title = r.title;
    document.documentElement.lang = l;
    const set = (sel, attr, val) => { const el = document.head.querySelector(sel); if (el) el.setAttribute(attr, val); };
    set('meta[name="description"]', 'content', r.description);
    set('link[rel="canonical"]', 'href', canonicalFor(p, l));
    set('meta[property="og:title"]', 'content', r.title);
    set('meta[property="og:description"]', 'content', r.description);
    set('meta[property="og:url"]', 'content', canonicalFor(p, l));
    set('meta[property="og:locale"]', 'content', l === 'es' ? 'es_LA' : 'en_US');
    set('meta[name="twitter:title"]', 'content', r.title);
    set('meta[name="twitter:description"]', 'content', r.description);
  }
  goto(p, extra, lang = 'en') {
    if (extra) this.setState(extra);
    if (!PAGES.includes(p)) p = 'home';
    const to = pathFor(p, lang);
    if (location.pathname !== to) history.pushState(null, '', to);
    this.show(p, lang);
  }
  tenRes = [['PASS','#1E7A4A'],['PASS','#1E7A4A'],['PASS','#1E7A4A'],['LOCKED','#16130F'],['PASS','#1E7A4A'],['FAIL','#B3261E'],['PASS','#1E7A4A'],['PASS','#1E7A4A'],['PASS','#1E7A4A'],['PASS','#1E7A4A']];
  tenTimers = [];
  startTen() {
    if (this.tenRun) return; this.tenRun = true;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { this.setState({ tenStage: Array(10).fill(4) }); return; }
    this.tenCycle();
  }
  tenCycle() {
    this.tenTimers.forEach(clearTimeout); this.tenTimers = [];
    this.setState({ tenStage: Array(10).fill(0) });
    for (let k = 0; k < 10; k++) {
      const base = 500 + k * 650;
      [[0,1],[350,2],[1000,3],[2400,4]].forEach(([d, st]) => this.tenTimers.push(setTimeout(() => this.setState(s => { const a = s.tenStage.slice(); a[k] = st; return { tenStage: a }; }), base + d)));
    }
    this.tenTimers.push(setTimeout(() => this.tenCycle(), 500 + 9 * 650 + 2400 + 3000));
  }
  stopTen() { this.tenRun = false; this.tenTimers.forEach(clearTimeout); this.tenTimers = []; }
  carryCfg = {
    2: { kind:'phone', start:null, end:[22,40], fade:true, life:950 },
    3: { kind:'phone', start:[20,36], end:[34,62], fade:true, life:950 },
    4: { kind:'phone', start:[34,62], end:null, fade:false, life:1450 },
    5: { kind:'box', start:[54,36], end:[22,15], fade:true, life:950 },
    6: { kind:'plane', start:[26,26], end:[64,64], fade:true, life:950 }
  };
  startCarry(from, to) {
    const cfg = this.carryCfg[to], st = this.stageRef.current; if (!cfg || !st) return false;
    const src = st.querySelector('[data-carry-src="' + from + '"]'), dst = st.querySelector('[data-carry-dst="' + to + '"]');
    if (!src || !dst) return false;
    const sr = st.getBoundingClientRect(), a = src.getBoundingClientRect(), b = dst.getBoundingClientRect(), W = window.innerWidth * (to - from);
    const box = (r, size, shift) => { const cx = r.left + r.width / 2 - sr.left - shift, cy = r.top + r.height / 2 - sr.top, w = size ? sc(size[0]) : r.width, hh = size ? sc(size[1]) : r.height; return { x: cx - w / 2, y: cy - hh / 2, w, h: hh }; };
    const A = box(a, cfg.start, 0), B = box(b, cfg.end, W);
    const ang = Math.atan2((B.y + B.h / 2) - (A.y + A.h / 2), (B.x + B.w / 2) - (A.x + A.w / 2)) * 180 / Math.PI + 90;
    clearTimeout(this.carryT);
    this.setState({ carry: { ...cfg, A, B, ang, go:false } });
    requestAnimationFrame(() => requestAnimationFrame(() => this.setState(s => s.carry ? { carry: { ...s.carry, go:true } } : null)));
    this.carryT = setTimeout(() => this.setState({ carry:null }), cfg.life);
    return true;
  }
  playScene(i) {
    const prev = this.state.scene;
    const delay = this.state.mode === 'anim' && i === prev + 1 && this.startCarry(prev, i) ? 650 : 0;
    this.timers.forEach(clearTimeout); this.timers = [];
    this.setState({ scene:i, phase:0 });
    [200, 650, 1100, 1550, 2000, 2450, 2900, 3350, 4000].forEach((t,k) => this.timers.push(setTimeout(() => this.setState({ phase:k+1 }), t + delay)));
  }
  handleScroll() {
    const s = this.state, vh = window.innerHeight;
    if (s.page === 'home') {
      const mr = this.moreRef.current;
      const w = this.wrapRef.current;
      if (w && s.mode === 'anim') {
        const r = w.getBoundingClientRect(), total = r.height - (vh - sc(64));
        const prog = Math.min(.9999, Math.max(0, (sc(64) - r.top) / total));
        const idx = Math.floor(prog * 7);
        if (idx !== s.scene) this.playScene(idx);
      }
      if (mr) { const r = mr.getBoundingClientRect(), vis = r.top < vh && r.bottom > 0; if (vis && !this.tenRun) this.startTen(); else if (!vis && this.tenRun) this.stopTen(); }
      const x = this.xfRef.current;
      if (x && !s.xfOn && x.getBoundingClientRect().top < vh * .7) this.setState({ xfOn:true });
    }
    if (s.page === 'industries') {
      const els = document.querySelectorAll('[data-ind]'); let a = 0;
      els.forEach((el,i) => { if (el.getBoundingClientRect().top < vh * .45) a = i; });
      if (a !== s.ind) this.setState({ ind:a });
    }
  }
  jumpScene(i) {
    const s = this.state;
    if (s.mode === 'anim') {
      const w = this.wrapRef.current; if (!w) return;
      const r = w.getBoundingClientRect(), total = r.height - (window.innerHeight - sc(64));
      window.scrollTo({ top: window.scrollY + r.top - sc(64) + ((i + .5) / 7) * total, behavior:'smooth' });
    } else {
      const t = this.trackRef.current; if (!t) return;
      const inner = t.firstElementChild, slide = inner && inner.children[i];
      if (slide) t.scrollTo({ left: slide.offsetLeft - inner.offsetLeft, behavior:'smooth' });
      this.setState({ scene:i });
    }
  }
  saveWalk(v) { try { localStorage.setItem('inphox-walk', v); } catch(e) {} }
  setMode(m) {
    try { localStorage.setItem('inphox-motion', m); } catch(e) {}
    this.timers.forEach(clearTimeout);
    this.setState({ mode:m, phase:10, carry:null }, () => { if (m === 'anim') this.jumpScene(this.state.scene); else this.jumpScene(this.state.scene); });
  }

  renderVals() {
    const s = this.state, wide = s.w >= 980;
    const ui = {
      wideFlex: wide ? 'flex' : 'none', wideBlock: wide ? 'block' : 'none',
      // The Autograding header has longer, product-named links; below 1240px they move into the menu.
      xwideFlex: s.w >= 1240 ? 'flex' : 'none',
      // Under 400px the menu button is its icon alone (its label stays as aria-label), so Spanish fits at 320px.
      tinyHide: s.w < 400 ? 'none' : 'inline',
      hero: wide ? 'minmax(0,3fr) minmax(0,7fr)' : 'minmax(0,1fr)',
      c48: wide ? 'minmax(0,4fr) minmax(0,8fr)' : 'minmax(0,1fr)',
      c75: wide ? 'minmax(0,7fr) minmax(0,5fr)' : 'minmax(0,1fr)',
      c57: wide ? 'minmax(0,5fr) minmax(0,7fr)' : 'minmax(0,1fr)',
      c39: wide ? '16.25rem minmax(0,1fr)' : 'minmax(0,1fr)',
      ruleR: wide ? '1px solid var(--pmm-border-soft)' : '0'
    };
    const is = {}; PAGES.forEach(p => is[p] = s.page === p); is.notfound = s.page === 'notfound';
    const nav = { pricing: s.page === 'pricing' ? 'var(--pmm-brand)' : 'transparent', about: s.page === 'about' ? 'var(--pmm-brand)' : 'transparent' };
    // Languages: every page is in English and Spanish (src/i18n); the URL carries the language (/es/...).
    const langs = [['EN','English'],['ES','Español']];
    const lc = s.lang === 'ES' && hasSpanish(s.page) ? 'es' : 'en', cw = CHROME[lc];
    const product = productOf(s.page), isAg = product === 'ag';
    const agRef = isAg ? visitorRef() : '';
    const im = industryMeta(s.page), spot = x => (im ? `${im.slug}-${x}` : x);
    const chrome = {
      c: cw, lc, product, isAg, showLang: hasSpanish(s.page), swipe: s.swipe,
      switcher: [
        { key: 'inv', label: cw.inv, long: cw.invLong, desc: cw.invDesc, href: pathFor('home', lc), on: !isAg },
        { key: 'ag', label: cw.ag, long: cw.agLong, desc: cw.agDesc, href: pathFor('autograding', lc), on: isAg }
      ],
      // via names the page too on an industry page (buyback-header), so Admin's "By website page" credits the right page
      agStart: agStartUrl(spot('header'), lc, agRef), agStartMenu: agStartUrl(spot('menu'), lc, agRef), agStartFooter: agStartUrl(spot('footer'), lc, agRef)
    };

    const xf = this.xfRows.map(([b,a], i) => ({ b, a, on: s.xfOn, d: (i * 180) + 'ms', d2: (i * 180 + 250) + 'ms' }));

    return {
      ui, is, nav,
      menuOpen: s.menu, menuLabel: s.menu ? cw.close : cw.menu, menuBtnBg: s.menu ? 'var(--pmm-text)' : 'transparent', menuBtnFg: s.menu ? 'var(--pmm-bg)' : 'var(--pmm-text)',
      toggleMenu: () => this.setState({ menu: !s.menu, langOpen:false }),
      chrome,
      menuItems: isAg ? cw.agMenu.map(([label, href, desc]) => { const ext = /^https?:/.test(href); return { label, desc, href, ext, path: ext ? new URL(href).host : href, bg: !ext && href === pathFor('autograding', lc) ? 'var(--pmm-brand-soft)' : 'var(--pmm-surface)' }; }) : [['Industries','industries','Refurbishers, repair shops, buy and sell shops, retail chains, individual operators'],['Features','features','Every module, listed plainly'],['Pricing','pricing',`${FREE.name}, ${BASICS.name}, ${GROWTH.name}, ${MAX.name} and Enterprise`],['Contact','contact','Talk to sales about volume and locations'],['Learn more','platform','How it is built and the device record'],['About us','about','Who we are, our founders and our team'],['Security','security','Encryption, access, erasure and how long data is kept']]
        .map(([label,p,desc]) => ({ label, desc, href: pathFor(p), path: pathFor(p), bg: s.page === p ? 'var(--pmm-brand-soft)' : 'var(--pmm-surface)' })),
      langOpen: s.langOpen, langCode: s.lang, langName: (langs.find(l => l[0] === s.lang) || langs[0])[1],
      toggleLang: () => this.setState({ langOpen: !s.langOpen }),
      langs: langs.map(([code,name]) => ({ code, name, bg: code === s.lang ? 'var(--pmm-brand-soft)' : 'var(--pmm-surface)', pick: () => { this.setState({ langOpen:false }); if (code !== s.lang) this.goto(s.page, null, code.toLowerCase()); } })),
      goTrial: e => { if (e && e.preventDefault) e.preventDefault(); if (!signupOpen) { this.goto('contact', { menu:false }); return; } this.setState({ menu:false }); openSignup(signupUrl('free', hubUrl)); },
      startLabel: START_FREE, // the one label of every goTrial button
      loginUrl: LOGIN_HREF, // the hub's sign-in once it is public, else "Sign in to your shop"
      moreRef: this.moreRef, xfRef: this.xfRef, walkRef: this.walkRef,
      caps: this.caps, xf,
      // Home page: the trust line and the plan cards come from pricing.js, like the Plans page.
      home: {
        trust: trustLine(),
        plans: teaserPlans().map(p => this.planTile(p)),
        walk: s.walk,
        openWalk: () => { this.saveWalk('on'); this.setState({ walk:true }, () => { const el = this.walkRef.current; if (el && el.scrollIntoView) el.scrollIntoView({ behavior:'smooth', block:'start' }); }); },
        closeWalk: () => { this.saveWalk('off'); this.setState({ walk:false }, () => { const el = document.getElementById('how'); if (el && el.scrollIntoView) el.scrollIntoView({ block:'start' }); }); }
      },
      tenPhones: this.tenRes.map(([t,c], k) => { const st = s.tenStage[k]; return {
        t, c, scr: st >= 2 ? '#F6F2EA' : '#0B0907', bd: st >= 1 ? '#B9AE9E' : '#6B6257',
        cableS: st >= 1 ? 1 : .25, cable: st >= 1 ? '#B9AE9E' : '#6B6257',
        bootO: st >= 2 && st < 4 ? 1 : 0, logoS: st >= 2 ? 1 : .6, barO: st >= 3 ? 1 : 0,
        barW: st >= 3 ? '100%' : '0%', barTr: st >= 3 ? 'width 1400ms linear' : 'none', resO: st >= 4 ? 1 : 0 }; }),
      tenSum: (() => { const d = s.tenStage.filter(x => x >= 4).length, pass = this.tenRes.filter((r, k) => s.tenStage[k] >= 4 && r[0] === 'PASS').length, run = s.tenStage.filter(x => x >= 1 && x < 4).length; return d === 10 ? `10 of 10 complete · ${pass} passed · ${10 - pass} flagged` : `${d} of 10 complete · ${run} testing`; })(),
      ledger: [['10/01','iPh 13 128 blk','B','shelf 4?',0],['10/01','S22 Ultra 256','A-','bin C-12',0],['10/01','iPh 12 64 blue','B','sold??',1],['10/02','Pixel 7 obsid.','A','Elm st',0],['10/02','iPh 14 Pro 256','?','repair — Mike',1],['10/02','iPh 11 64 wht','B','kiosk / WH?',0],['10/03','S23 lavender','A','—',1]].map(([d,m,g,l,x]) => ({ d, m, g, l, struck: !!x })),
      ...this.pageVals(s, ui)
    };
  }
  industries = [
    ['Refurbishers & ITAD','High volume in, certified stock out.','Run hundreds of devices a day through test, erasure and grading, with a certificate for every IMEI your buyers will ask about.',['Receive lot and scan the manifest','Bulk-diagnose on stations','Certified erasure','Grade and photograph','Route to sale, repair or recycling'],['Diagnostics','Erasure','Grading','Inventory','Sales orders'],MAX.name],
    ['Independent repair shops','Know every part and every device on the bench.','Check in customer devices, log the fault, pull the part with its serial and retest before handing it back. The customer history stays with the device.',['Check in the customer device','Diagnose the fault','Pull the part and log its serial','Repair and retest','Notify the customer and hand back'],['Repair suite','Parts inventory','Retest','Invoices'],BASICS.name],
    ['Buy, sell & trade-in shops','Price lots quickly, and pay only for what arrived.','Verify every unit against the manifest on arrival, flag discrepancies automatically, and counter offers using rules instead of gut feel.',['Accept an offer or send a quote','Receive and verify against the manifest','Flag discrepancies to the vendor','Grade','Resell in lots'],['Offers & auto-counter','Diagnostics','Vendor CRM','Auction marketplace'],GROWTH.name],
    ['Multi-location retail','Every store, every shelf, one count.','Trade-ins at the counter, transfers to a refurb hub and restocking by demand, with staff roles and live stock for every location.',['Take the trade-in at the counter','Transfer to the refurb hub','Restock stores by demand','Sell in store or online'],['Locations & transfers','Roles & permissions','Listings','Data insights'],MAX.name],
    ['Individual operators & online sellers','List what\'s graded, ship what sold.','Graded stock is ready to list the moment it is graded, with marketplace connections set up with you on request. Orders print labels, and returns come back into testing.',['Source devices','Test and grade','List to marketplaces','Pick, pack and label','Handle returns'],['Listings','Shipping & labels','Returns','Exports'],GROWTH.name]
  ];
  ladder = [['One bench','A single technician testing and repairing.',`${FREE.name} · ${money(FREE.price)}/mo`],['One store','Counter trade-ins, repairs and retail stock.',`${BASICS.name} · ${money(BASICS.price)}/mo`],['A few locations','Transfers, staff roles and shared stock.',`${GROWTH.name} · ${money(GROWTH.price)}/mo`],['A network','Refurb hubs, many stores and insights.',`${MAX.name} · ${money(MAX.price)}/mo`]];
  features = [
    ['Diagnostics','Bulk port diagnostics','Test up to 40 devices per station in parallel'],
    ['Diagnostics','42-point functional test','Screen, touch, cameras, speakers, sensors, charging and more'],
    ['Diagnostics','IMEI, carrier & blacklist check','Runs automatically as soon as a device is connected'],
    ['Diagnostics','iCloud / FRP lock detection','Locked devices are flagged before anyone works on them'],
    ['Diagnostics','Battery health','Capacity and cycle count recorded on the device'],
    ['Erasure','Certified erasure','Cryptographic erase following NIST SP 800-88, with a certificate per device'],
    ['Erasure','Erasure certificates','A PDF per IMEI, attachable to invoices'],
    ['Grading','Cosmetic grading','Grades A–D with photo capture'],
    ['Grading','Grade rules by model','Define what counts as A or B for each model'],
    ['Inventory','Bin-level locations','Track devices to warehouse, aisle and bin'],
    ['Inventory','Scan history','Every scan with time, user and location'],
    ['Inventory','Transfers & move carts','Move stock between locations'],
    ['Inventory','Dwell & aging','How long each device has been sitting'],
    ['Repair','Repair tickets','Customer and internal repairs with status'],
    ['Repair','Parts inventory','Parts stock with part serials linked to devices'],
    ['Repair','Retest after repair','Automatic retest before a device returns to stock'],
    ['Shipping','Carrier labels','Buy and print labels from the order'],
    ['Shipping','Pick lists & packing slips','Generated from sales orders'],
    ['Shipping','Outbound tracking','Shipment status shown on the order'],
    ['Sales','Quotes, sales orders & invoices','Quote, convert, invoice'],
    ['Sales','Offers queue','Customer and vendor offers in one place'],
    ['Sales','Market data','Live secondary-market prices across major channels'],
    ['Sales','Price recommendations','Recommended buy and resale prices by model, grade and specs'],
    ['Sales','Auto-counter rules','Counter below-floor offers automatically'],
    ['Sales','Auction & vendor marketplace','Sell lots or buy from vendors'],
    ['Listings','Marketplace listings','Graded stock ready to list; connections on request'],
    ['CRM','Customer & vendor accounts','History, terms and contacts'],
    ['CRM','Price lists','Per-customer pricing by model and grade'],
    ['Insights','Margin by model & grade','Cost, repair and sale rolled up'],
    ['Insights','Technician throughput','Devices tested and repaired per tech'],
    ['Platform','Roles & permissions','Control who can grade, price or ship'],
    ['Platform','Exports','CSV and PDF from any list or report'],
    ['Platform','Connections on request','Tell us what your shop needs connected']
  ];
  integrations = [['Diagnostics','Devices','BUILT IN'],['Erasure certificates','Devices','BUILT IN'],['Grading','Devices','BUILT IN'],['Repairs & parts','Devices','BUILT IN'],['Inventory & locations','Stock','BUILT IN'],['Transfers','Stock','BUILT IN'],['Offers','Sales','BUILT IN'],['Sales orders & invoices','Sales','BUILT IN'],['Customer portal','Sales','BUILT IN'],['Reports','Stock','BUILT IN'],['CSV & PDF export','Connections','BUILT IN'],['Payments','Connections','ON REQUEST'],['Shipping labels','Connections','ON REQUEST'],['Marketplaces','Connections','ON REQUEST'],['Accounting','Connections','ON REQUEST']];
  record = [['Oct 2 · 08:14','Received in lot L-0418','Manifest scan','D. Chen','WH-A · Dock 2'],['08:31','Connected · port 17','Station B-04','D. Chen','WH-A'],['08:33','Functional test 41/42 · rear camera','inphox Diagnostics','—','Station B-04'],['08:34','Erasure certified · NIST 800-88','inphox Diagnostics','—','Station B-04'],['09:02','Repair RT-2207 · rear camera replaced','Repair suite','M. Ortiz','Bench R-2'],['09:24','Retest 42/42 · graded A-','inphox Diagnostics','M. Ortiz','Bench R-2'],['09:30','Shelved','Handheld scan','Sam P.','C-14-03'],['Oct 3 · 10:02','Offer accepted at $869','Offers','—','—'],['14:47','Sold · label printed','Sales order SO-10422','Sam P.','Dock 1']];

  // One plan card's values (Plans page and home page): pricing.js planCard() plus where its button goes.
  // The site takes no payment and has no sign-up form: a plan button is a link to the hub's sign-up
  // with the plan's code; Enterprise goes to the sales contact.
  planTile(p) {
    // Until the hub's sign-up is public (config.js signupOpen), every plan button goes to Contact.
    const planAction = p => p.talkToSales || !signupOpen ? { href: SALES_HREF } : { href: signupUrl(p.code, hubUrl), hub: true };
    return { ...planCard(p), hi: !!p.highlight, act: planAction(p) };
  }
  pickChips(list, cur, on, multi) {
    return list.map(t => { const sel = multi ? !!cur[t] : cur === t; return { t, bg: sel ? '#16130F' : '#FFFFFF', fg: sel ? '#F6F2EA' : '#16130F', bd: sel ? '#16130F' : '#D9D0C2', pick: () => on(t) }; });
  }
  pageVals(s) {
    const ind = {
      nav: this.industries.map((r,i) => ({ k:'0'+(i+1), name:r[0], href:'/industries', fg: i === s.ind ? '#16130F' : '#6B6257', num: i === s.ind ? '#EB5E12' : '#B9AE9E', fw: i === s.ind ? '600' : '500',
        go: e => { e.preventDefault(); const el = document.querySelectorAll('[data-ind]')[i]; if (el) window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - sc(72), behavior:'smooth' }); } })),
      panels: this.industries.map(([name,h,b,flow,mods,plan],i) => ({ k:'0'+(i+1), name, h, b, plan, flow: flow.map((t,j) => ({ t, n:'0'+(j+1) })), mods: mods.map(t => ({t})) })),
      ladder: this.ladder.map(([t,d,p],i) => ({ k:'0'+(i+1), t, d, p }))
    };

    const mods = ['All', ...Array.from(new Set(this.features.map(f => f[0])))];
    // The feature list (search and module filter); which plan has what is the pricing ladder (src/pricing.js), never this.
    const fq = s.fQ.trim().toLowerCase();
    const frows = this.features.filter(f => (s.fMod === 'All' || f[0] === s.fMod) && (!fq || (f[0]+' '+f[1]+' '+f[2]).toLowerCase().includes(fq)));
    const feat = {
      q: s.fQ, count: frows.length, total: this.features.length, empty: frows.length === 0,
      setQ: e => this.setState({ fQ: e.target.value }),
      clear: () => this.setState({ fQ:'', fMod:'All' }),
      mods: mods.map(m => { const sel = m === s.fMod; return { t:m, n: m === 'All' ? this.features.length : this.features.filter(f => f[0] === m).length, bg: sel ? '#16130F' : '#FFFFFF', fg: sel ? '#F6F2EA' : '#16130F', bd: sel ? '#16130F' : '#D9D0C2', pick: () => this.setState({ fMod:m }) }; }),
      rows: frows.map(([m,f,d]) => ({ m, f, d }))
    };

    // Pricing: every plan card comes from planTile() (see there).
    const pr = {
      intro: 'Start free. Every plan includes device checks. Prepaid and overage plans available.',
      tiers: pricing.plans.map(p => this.planTile(p)),
      planNames: pricing.plans.map(p => p.name),
      compare: compareRows().map(([l, ...cells]) => ({ l, cells })),
      packs: pricing.packs.show ? pricing.packs.line : '',
      faq: pricing.faq,
      overage: overageLine
    };

    const vols = ['Under 100','100–500','500–2,500','2,500–10,000','10,000+'];
    const segs = [...this.industries.map(r => r[0]), 'Other'];
    const reps = ['Spreadsheets','Separate diagnostics app','Another inventory system','Paper / whiteboard','Nothing yet'];
    const setC = k => e => this.setState(st => ({ c: { ...st.c, [k]: e.target.value }, cErr: { ...st.cErr, [k]: '' } }));
    const ce = s.cErr;
    const sent = () => { this.setState({ cSending:false, cSent:true }); window.scrollTo(0,0); };
    const ct = {
      sent: s.cSent, form: !s.cSent, v: s.c, e: { name: ce.name || '', email: ce.email || '', company: ce.company || '', site: ce.site || '', volume: ce.volume || '' },
      bd: { name: ce.name ? '#B3261E' : '#D9D0C2', email: ce.email ? '#B3261E' : '#D9D0C2', company: ce.company ? '#B3261E' : '#D9D0C2', site: ce.site ? '#B3261E' : '#D9D0C2' },
      set: { name: setC('name'), email: setC('email'), company: setC('company'), site: setC('site'), locs: setC('locs'), msg: setC('msg') },
      segments: this.pickChips(segs, s.c.segment, t => this.setState(st => ({ c: { ...st.c, segment:t } }))),
      volumes: this.pickChips(vols, s.c.volume, t => this.setState(st => ({ c: { ...st.c, volume:t }, cErr: { ...st.cErr, volume:'' } }))),
      reps: this.pickChips(reps, s.cRep, t => this.setState(st => ({ cRep: { ...st.cRep, [t]: !st.cRep[t] } })), true),
      first: (s.c.name.trim().split(' ')[0] || 'there'), email: s.c.email,
      sending: s.cSending, submitLabel: s.cSending ? 'Sending…' : 'Request a walkthrough',
      note: s.cSendErr || "We'll only use this to follow up on your request.", noteFg: s.cSendErr ? '#B3261E' : '#6B6257',
      reset: () => this.setState({ cSent:false, cSendErr:'', c:{name:'',email:'',company:'',site:'',locs:'',segment:'',volume:'',msg:''}, cRep:{} }),
      submit: e => { e.preventDefault(); if (s.cSending) return; const c = s.c, er = {};
        const cn = textProblem(c.name, 'Your name', true, 'Enter your name.'), cc = textProblem(c.company, 'Company name', true, 'Enter your company name.');
        if (cn) er.name = cn;
        if (!isEmail(c.email)) er.email = 'Enter a valid work email.';
        if (cc) er.company = cc;
        if ((c.site || '').trim() && !isWebsite(c.site)) er.site = 'Enter a website like yourshop.com, or leave it empty.';
        if (!c.volume) er.volume = 'Pick your monthly volume.';
        if (Object.keys(er).length) { this.setState({ cErr: er, cSent:false }); window.scrollTo(0,0); return; }
        // Platform turned off (VITE_PLATFORM_URL=off): client-side only, no network request.
        if (!leadAction) { this.setState({ cErr:{} }); sent(); return; }
        // Send the lead form-encoded to the platform; show the success card only on a 2xx.
        this.setState({ cErr:{}, cSending:true, cSendErr:'' });
        const body = new URLSearchParams(LEAD_FIELDS.map(k => [k, (c[k] || '').trim()]));
        if ((c.site || '').trim()) body.set(LEAD_SITE_KEY, c.site.trim());
        if ((c.msg || '').trim()) body.set(LEAD_MESSAGE_KEY, c.msg.trim().slice(0, LEAD_MESSAGE_MAX));
        if ((c.locs || '').trim()) body.set(LEAD_LOCATIONS_KEY, c.locs.trim());
        sendLead(leadAction, body).then(r => r === 'sent' ? sent()
          : this.setState({ cSending:false, cSendErr:"That didn't go through. Please try again in a moment." })); }
    };

    const cats = ['All', ...Array.from(new Set(this.integrations.map(i => i[1])))];
    const plat = {
      cats: cats.map(c => { const sel = c === s.platCat; return { t:c, bg: sel ? '#16130F' : '#FFFFFF', fg: sel ? '#F6F2EA' : '#16130F', bd: sel ? '#16130F' : '#D9D0C2', pick: () => this.setState({ platCat:c }) }; }),
      items: this.integrations.map(([n,c,st]) => { const hit = s.platCat === 'All' || s.platCat === c; return { n, s: st, fg: hit ? '#16130F' : '#D9D0C2', sc: !hit ? '#D9D0C2' : st === 'BUILT IN' ? '#1E7A4A' : '#8E857A' }; }),
      more: s.platMore, moreLabel: s.platMore ? 'Read less ▴' : 'Read more ▾', toggle: () => this.setState({ platMore: !s.platMore })
    };
    const rec = this.record.map(([t,e,src,u,l]) => ({ t, e, s:src, u, l }));

    // Create account: sign-up lives at the hub. This page lists the plans and sends each to the hub.
    const st = {
      loginUrl: LOGIN_HREF,
      headline: 'Create your inphox account.',
      sub: 'Pick a plan to continue to sign-up. Always Free starts with 25 device checks a month.',
      card: CARD_PROMISE,
      plans: pricing.plans.map(p => { const c = planCard(p); return { name: p.name, d: c.checks, o: c.overage, price: c.priceStr + (c.per ? ' ' + c.per : ''), cta: c.cta, act: this.planTile(p).act }; })
    };
    // Sign in to your shop: each shop's inphox app lives at <shop>.<shopDomain>.
    // At most 5 tries a minute, so the box cannot be used to run through names.
    const throttle = this.siThrottle || (this.siThrottle = createThrottle());
    const goShop = shop => {
      const t = throttle.try();
      if (!t.ok) { this.setState({ siErr: `Please wait a moment (${t.wait}s) before trying again.` }); return; }
      saveLastShop(shop); location.assign(shopLoginUrl(shop, shopDomain));
    };
    const si = {
      domain: shopDomain, value: s.siShop, err: s.siErr, bd: s.siErr ? '#B3261E' : '#D9D0C2',
      last: s.siLast, lastHost: s.siLast ? `${s.siLast}.${shopDomain}` : '',
      set: e => this.setState({ siShop: e.target.value, siErr: '' }),
      submit: e => { if (e && e.preventDefault) e.preventDefault();
        const r = shopFromInput(s.siShop, shopDomain);
        if (r.error) { this.setState({ siErr: r.error }); return; }
        goShop(r.shop); },
      continueLast: () => goShop(s.siLast),
      forget: () => { saveLastShop(''); this.setState({ siLast: '' }); },
      goTrial: e => { if (e && e.preventDefault) e.preventDefault(); if (!signupOpen) { this.goto('contact', { menu:false }); return; } this.setState({ menu:false }); openSignup(signupUrl('free', hubUrl)); },
      startLabel: START_FREE
    };
    return { ind, feat, pr, ct, plat, rec, st, si };
  }
}
