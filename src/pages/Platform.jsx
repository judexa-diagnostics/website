import { Fragment } from 'react';
import { PLATFORM_COPY } from '../platformCopy.js';
import Rich from '../components/Rich.jsx';
import { LazyMotion, MotionConfig, domMax, m } from 'motion/react';
import { FxScope } from '../redesign/fx/index.jsx';

const SEL = '#16130F';

export default function Platform({ v }) {
  const { plat, rec, ui } = v;
  const copy = PLATFORM_COPY[plat.lang];
  const P = { margin: "0", fontSize: "1rem", lineHeight: "1.6", color: "#3A342D" };
  // The picked category: its words lift back in, one after another.
  const cat = (plat.cats.find(c => c.bg === SEL) || {}).t || 'All';
  let hitIdx = 0;
  return (
    <LazyMotion features={domMax} strict>
    <MotionConfig reducedMotion="user">
    <FxScope>
      <section style={{ padding: "clamp(3rem,6vw,5rem) clamp(1rem,3vw,2.5rem) 0" }}>
        {/* The page header's brand mark (redesign brief 2026-11-09 §5): the inphox logo above the headline. */}
        <div className="plat-brand" data-fx="" style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
          <img src="/assets/inphox-logo-144.png" alt="inphox logo" width="48" height="48" style={{ width: "3rem", height: "3rem", flex: "none" }} />
          <span style={{ fontSize: "1.125rem", fontWeight: "700", letterSpacing: "-.01em" }}>inphox platform</span>
        </div>
        <h1 data-fx="" style={{ margin: "0", fontSize: "clamp(2rem,3.6vw,3.375rem)", lineHeight: "1.02", fontWeight: "650", fontStretch: "104%", letterSpacing: "-.02em", textWrap: "balance", maxWidth: "66.25rem" }}>One workflow, end to end. One record per device.</h1>
      </section>
      <section style={{ padding: "2rem clamp(1rem,3vw,2.5rem) 0" }}>
        <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap", paddingBottom: "1rem", borderBottom: "1px solid #16130F" }}>
          {plat.cats.map((c, j) => (
            <button key={j} className="fx-press" data-fx="" data-fx-gap="35" onClick={c.pick} style={{ position: "relative", height: "2rem", padding: "0 0.625rem", borderRadius: "2px", border: `1px solid ${c.bd}`, background: c.bg === SEL ? "#FFFFFF" : c.bg, color: c.fg, fontSize: "0.8125rem", fontWeight: "500", cursor: "pointer", transition: "color 250ms ease, border-color 250ms ease, transform 160ms ease" }}>
              {c.bg === SEL ? <m.span layoutId="plat-chip" transition={{ type: "spring", stiffness: 520, damping: 40 }} style={{ position: "absolute", inset: "-1px", background: SEL, borderRadius: "2px" }} /> : null}
              <span style={{ position: "relative" }}>{c.t}</span>
            </button>
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "0.25rem 0", padding: "1.5rem 0 1.75rem", borderBottom: "1px solid #D9D0C2" }}>
          {plat.items.map((i, j) => { const hit = i.fg === SEL && cat !== 'All'; const hk = hit ? hitIdx++ : 0; return (
            <span key={j} data-fx="" data-fx-gap="28" style={{ display: "inline-flex", alignItems: "baseline", gap: "0.375rem", paddingRight: "1.125rem", fontSize: "clamp(1.5rem,3vw,2.75rem)", lineHeight: "1.15", fontWeight: "600", fontStretch: "104%", letterSpacing: "-.015em", color: i.fg, transition: "color 300ms" }}>
              <span key={hit ? cat : 'base'} className={hit ? "fx-pop" : undefined} style={hit ? { "--i": hk } : undefined}>{i.n}</span>
              <sup style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.625rem", fontWeight: "500", letterSpacing: ".04em", color: i.sc, fontStretch: "100%", transition: "color 300ms" }}><span>{i.s}</span></sup>
              <span style={{ color: "#D9D0C2", fontWeight: "400" }}>/</span>
            </span>
          ); })}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: ui.c48, gap: "clamp(1rem,4vw,3rem)", padding: "1.5rem 0" }}>
          <span data-fx="" style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.6875rem", color: "#6B6257", lineHeight: "1.6" }}>BUILT IN = part of inphox today<br />ON REQUEST = set up with your shop when you need it</span>
          <div data-fx="" style={{ display: "flex", flexDirection: "column", gap: "0.875rem", maxWidth: "45rem" }}>
            <p style={{ margin: "0", fontSize: "1.0625rem", lineHeight: "1.6", color: "#3A342D" }}>
              We connect every stage from the station that tests a phone to the invoice that sells it around one record per device: the IMEI and everything that has happened to it.
            </p>
            <p style={P}>
              Because every module writes to that same record, an accepted offer reserves the device, the sales order prints the label and invoice, and a return goes straight back into testing with its history intact.
            </p>
            <p style={P}>
              We don't connect to much on purpose. When a shop needs payments, shipping, a marketplace or its books connected, we set that up with them. Tell us what you use and we'll be straight about what works today.
            </p>
          </div>
        </div>
      </section>
      {/* Each stage in words, with links to the product pages (written in both languages: src/platformCopy.js). */}
      <section lang={plat.lang} data-no-tr="" style={{ padding: "clamp(2.5rem,5vw,4rem) clamp(1rem,3vw,2.5rem)", borderTop: "2px solid #16130F" }}>
        <h2 style={{ margin: "0", fontSize: "clamp(1.5rem,2.3vw,2rem)", lineHeight: "1.1", fontWeight: "600" }}>{copy.h}</h2>
        <p style={{ ...P, marginTop: "0.75rem", maxWidth: "45rem" }}>{copy.intro}</p>
        <ol style={{ listStyle: "none", margin: "1.5rem 0 0", padding: "0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,22rem),1fr))", gap: "1.5rem clamp(1.5rem,3vw,2.5rem)" }}>
          {copy.stages.map(([h, p]) => (
            <li key={h} style={{ borderTop: "1px solid #D9D0C2", paddingTop: "0.875rem" }}>
              <h3 style={{ margin: "0 0 0.375rem", fontSize: "1.125rem", fontWeight: "600" }}>{h}</h3>
              <p style={P}><Rich text={p} lang={plat.lang} /></p>
            </li>
          ))}
        </ol>
        <h2 style={{ margin: "2.5rem 0 0", fontSize: "clamp(1.5rem,2.3vw,2rem)", lineHeight: "1.1", fontWeight: "600" }}>{copy.recordH}</h2>
        <ul style={{ ...P, margin: "0.75rem 0", paddingLeft: "1.25rem" }}>{copy.record.map(q => <li key={q}>{q}</li>)}</ul>
        <p style={{ ...P, maxWidth: "45rem" }}>{copy.recordP}</p>
      </section>
      <section style={{ padding: "clamp(3rem,6vw,5rem) clamp(1rem,3vw,2.5rem) clamp(3.5rem,7vw,6rem)", borderTop: "2px solid #16130F" }}>
        <div style={{ display: "grid", gridTemplateColumns: ui.c48, gap: "clamp(1rem,4vw,3rem)", marginBottom: "1.5rem" }}>
          <div data-fx="" style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
            <h2 style={{ margin: "0", fontSize: "clamp(1.5rem,2.3vw,2rem)", lineHeight: "1.1", fontWeight: "600", fontStretch: "102%", textWrap: "balance" }}>Every scan, test, repair and sale, in order.</h2>
            <p style={{ margin: "0", fontSize: "0.9375rem", lineHeight: "1.6", color: "#3A342D" }}>
              This is the audit trail buyers, insurers and compliance teams ask for, built as a side effect of normal work.
            </p>
          </div>
          <div data-fx="scale" style={{ background: "#FFFFFF", border: "1px solid #D9D0C2", borderRadius: "0.25rem", overflow: "hidden", minWidth: "0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap", padding: "0.875rem 1rem", borderBottom: "1px solid #D9D0C2" }}>
              <div>
                <div style={{ fontSize: "1.0625rem", fontWeight: "600", fontStretch: "100%" }}>iPhone 14 Pro · 256 GB · Deep Purple</div>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.75rem", color: "#6B6257" }}>IMEI 356798114520349 · SN F2LXK9QWPLJ7</div>
              </div>
              <span data-fx="fade" data-fx-delay="1400" style={{ alignSelf: "center", padding: "0.1875rem 0.5rem", borderRadius: "2px", background: "#E3F1E8", color: "#1E7A4A", fontSize: "0.75rem", fontWeight: "600" }}>Sold · shipped</span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: "40rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "7.5rem 1.6fr 1fr 5.625rem 1fr", gap: "0.625rem", padding: "0 1rem", height: "2rem", alignItems: "center", fontFamily: "'JetBrains Mono',monospace", fontSize: "0.65625rem", letterSpacing: ".06em", textTransform: "uppercase", color: "#6B6257", borderBottom: "1px solid #D9D0C2" }}>
                  <span>Time</span>
                  <span>Event</span>
                  <span>Source</span>
                  <span>User</span>
                  <span>Location</span>
                </div>
                {" "}
                {rec.map((r, j) => (
                  <Fragment key={j}>
                    {" "}
                    <div data-fx="type" data-fx-gap="150" data-fx-delay="250" style={{ display: "grid", gridTemplateColumns: "7.5rem 1.6fr 1fr 5.625rem 1fr", gap: "0.625rem", padding: "0 1rem", minHeight: "2.375rem", alignItems: "center", fontSize: "0.8125rem", borderBottom: "1px solid #EDE7DC" }}>
                      <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.71875rem", color: "#3A342D" }}><span>{r.t}</span></span>
                      <span style={{ fontWeight: "500" }}><span>{r.e}</span></span>
                      <span style={{ color: "#3A342D" }}><span>{r.s}</span></span>
                      <span style={{ color: "#3A342D" }}><span>{r.u}</span></span>
                      <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.71875rem" }}><span>{r.l}</span></span>
                    </div>
                    {" "}
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </FxScope>
    </MotionConfig>
    </LazyMotion>
  );
}
