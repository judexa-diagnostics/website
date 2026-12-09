import { FxScope } from '../redesign/fx/index.jsx';
import ObfuscatedEmail from '../components/ObfuscatedEmail.jsx';
import { FOUNDER_NAME, FOUNDER_TITLE, FOUNDER_EMAIL, COMPANY_POSTAL_ADDRESS, COMPANY_PHONE } from '../config.js';

// T3-10 (iPhone): the Locations list and the two answer-button rows sit between the person and this box, and the phone's
// next/previous arrows skip buttons, so the box could stay under the keyboard. On focus, bring the whole box to the middle.
function showWholeBox(event) {
  if (event.currentTarget && typeof event.currentTarget.scrollIntoView === "function") {
    event.currentTarget.scrollIntoView({ block: "center", behavior: "smooth" });
  }
}

export default function Contact({ v }) {
  const { ct, goTrial, startLabel, ui } = v;
  return (
    <FxScope>
    <section style={{ padding: "clamp(3rem,6vw,5rem) clamp(1rem,3vw,2.5rem) clamp(3.5rem,7vw,6rem)", display: "grid", gridTemplateColumns: ui.c57, gap: "clamp(2rem,5vw,5rem)", alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "1.125rem" }}>
        <h1 data-fx="" style={{ margin: "0", fontSize: "clamp(2rem,3.2vw,3rem)", lineHeight: "1.04", fontWeight: "650", fontStretch: "104%", letterSpacing: "-.02em", textWrap: "balance" }}>Tell us how your floor runs. We'll show you inphox on it.</h1>
        <p data-fx="" style={{ margin: "0", fontSize: "1rem", lineHeight: "1.6", color: "#3A342D" }}>
          A 20-minute walkthrough with someone who knows refurb and repair, built around your device mix and the number of locations you run.
        </p>
        <div style={{ borderTop: "1px solid #16130F", marginTop: "0.5rem" }}>
          <div data-fx="" data-fx-gap="80" style={{ display: "grid", gridTemplateColumns: "7.5rem 1fr", gap: "0.75rem", padding: "0.75rem 0", borderBottom: "1px solid #D9D0C2", fontSize: "0.875rem" }}>
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.6875rem", letterSpacing: ".06em", textTransform: "uppercase", color: "#6B6257", paddingTop: "2px" }}>Reply</span>
            <span>Within one business day</span>
          </div>
          <div data-fx="" data-fx-gap="80" style={{ display: "grid", gridTemplateColumns: "7.5rem 1fr", gap: "0.75rem", padding: "0.75rem 0", borderBottom: "1px solid #D9D0C2", fontSize: "0.875rem" }}>
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.6875rem", letterSpacing: ".06em", textTransform: "uppercase", color: "#6B6257", paddingTop: "2px" }}>Email</span>
            <ObfuscatedEmail style={{ color: "#16130F" }} />
          </div>
          <div data-fx="" data-fx-gap="80" style={{ display: "grid", gridTemplateColumns: "7.5rem 1fr", gap: "0.75rem", padding: "0.75rem 0", borderBottom: "1px solid #D9D0C2", fontSize: "0.875rem" }}>
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.6875rem", letterSpacing: ".06em", textTransform: "uppercase", color: "#6B6257", paddingTop: "2px" }}>Support</span>
            <span>Existing customers: use Help inside the app</span>
          </div>
          <div data-fx="" data-fx-gap="80" style={{ display: "grid", gridTemplateColumns: "7.5rem 1fr", gap: "0.75rem", padding: "0.75rem 0", borderBottom: "1px solid #D9D0C2", fontSize: "0.875rem" }}>
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.6875rem", letterSpacing: ".06em", textTransform: "uppercase", color: "#6B6257", paddingTop: "2px" }}>Founder</span>
            <span>{FOUNDER_NAME}, {FOUNDER_TITLE} · <a href={`mailto:${FOUNDER_EMAIL}`} style={{ color: "#16130F", textDecoration: "underline" }}>{FOUNDER_EMAIL}</a></span>
          </div>
          <div data-fx="" data-fx-gap="80" style={{ display: "grid", gridTemplateColumns: "7.5rem 1fr", gap: "0.75rem", padding: "0.75rem 0", borderBottom: "1px solid #D9D0C2", fontSize: "0.875rem" }}>
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.6875rem", letterSpacing: ".06em", textTransform: "uppercase", color: "#6B6257", paddingTop: "2px" }}>Office</span>
            <span>{COMPANY_POSTAL_ADDRESS} · {COMPANY_PHONE}</span>
          </div>
        </div>
      </div>
      {ct.sent ? (
        <div className="fx-mount" style={{ background: "#FFFFFF", border: "1px solid #16130F", borderRadius: "0.25rem", padding: "1.75rem", display: "flex", flexDirection: "column", gap: "0.875rem" }}>
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.6875rem", letterSpacing: ".02em", color: "#1E7A4A" }}>Request received</span>
          <span style={{ fontSize: "1.5rem", fontWeight: "600", fontStretch: "102%" }}>{"Thanks, "}<span>{ct.first}</span>. We'll be in touch within a business day.</span>
          <span style={{ fontSize: "0.9375rem", lineHeight: "1.6", color: "#3A342D" }}>
            {"We'll email "}<span>{ct.email}</span>{" with a few times for a walkthrough. Meanwhile, you can create your account and connect a station."}
          </span>
          <div style={{ display: "flex", gap: "0.625rem", flexWrap: "wrap", marginTop: "0.375rem" }}>
            <button type="button" className="ix-btn is-primary" onClick={goTrial}>{startLabel}</button>
            <button onClick={ct.reset} style={{ height: "2.75rem", padding: "0 1.125rem", background: "transparent", color: "#16130F", border: "1px solid #16130F", borderRadius: "2px", fontSize: "0.875rem", fontWeight: "600", cursor: "pointer" }}>Send another request</button>
          </div>
        </div>
      ) : null}
      {ct.form ? (
        <form className="fx-form" data-fx="" data-fx-delay="160" onSubmit={ct.submit} style={{ background: "#FFFFFF", border: "1px solid #D9D0C2", borderRadius: "0.25rem", padding: "clamp(1.125rem,2.5vw,1.75rem)", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(13.75rem,1fr))", gap: "1rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: "0.375rem", fontSize: "0.8125rem", fontWeight: "600" }}>
              {"Full name "}
              <input className="fc-9" name="name" aria-invalid={ct.e.name ? "true" : "false"} aria-describedby={ct.e.name ? "contact-err-name" : undefined} autoComplete="name" value={ct.v.name} onChange={ct.set.name} style={{ height: "2.75rem", padding: "0 0.75rem", border: `1px solid ${ct.bd.name}`, borderRadius: "2px", fontSize: "0.9375rem", fontWeight: "400", color: "#16130F", outline: "none", background: "#FFFFFF" }} />
            </label>
            <span id="contact-err-name" style={{ fontSize: "0.75rem", fontWeight: "400", color: "#B3261E" }}><span key={ct.e.name} className="fx-err">{ct.e.name}</span></span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: "0.375rem", fontSize: "0.8125rem", fontWeight: "600" }}>
              {"Work email "}
              <input className="fc-9" name="email" aria-invalid={ct.e.email ? "true" : "false"} aria-describedby={ct.e.email ? "contact-err-email" : undefined} autoComplete="email" value={ct.v.email} onChange={ct.set.email} type="email" style={{ height: "2.75rem", padding: "0 0.75rem", border: `1px solid ${ct.bd.email}`, borderRadius: "2px", fontSize: "0.9375rem", fontWeight: "400", color: "#16130F", outline: "none", background: "#FFFFFF" }} />
            </label>
            <span id="contact-err-email" style={{ fontSize: "0.75rem", fontWeight: "400", color: "#B3261E" }}><span key={ct.e.email} className="fx-err">{ct.e.email}</span></span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: "0.375rem", fontSize: "0.8125rem", fontWeight: "600" }}>
              {"Company "}
              <input className="fc-9" name="company" aria-invalid={ct.e.company ? "true" : "false"} aria-describedby={ct.e.company ? "contact-err-company" : undefined} autoComplete="organization" value={ct.v.company} onChange={ct.set.company} style={{ height: "2.75rem", padding: "0 0.75rem", border: `1px solid ${ct.bd.company}`, borderRadius: "2px", fontSize: "0.9375rem", fontWeight: "400", color: "#16130F", outline: "none", background: "#FFFFFF" }} />
            </label>
            <span id="contact-err-company" style={{ fontSize: "0.75rem", fontWeight: "400", color: "#B3261E" }}><span key={ct.e.company} className="fx-err">{ct.e.company}</span></span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: "0.375rem", fontSize: "0.8125rem", fontWeight: "600" }}>
              <span>{"Company website "}<span style={{ fontWeight: "400", color: "#6B6257" }}>Optional</span></span>
              <input className="fc-9" name="company_website" aria-invalid={ct.e.site ? "true" : "false"} aria-describedby={ct.e.site ? "contact-err-site" : undefined} value={ct.v.site} onChange={ct.set.site} type="text" inputMode="url" autoComplete="url" placeholder="yourshop.com" style={{ height: "2.75rem", padding: "0 0.75rem", border: `1px solid ${ct.bd.site}`, borderRadius: "2px", fontSize: "1rem", fontWeight: "400", color: "#16130F", outline: "none", background: "#FFFFFF" }} />
            </label>
            <span id="contact-err-site" style={{ fontSize: "0.75rem", fontWeight: "400", color: "#B3261E" }}><span key={ct.e.site} className="fx-err">{ct.e.site}</span></span>
          </div>
          <label style={{ display: "flex", flexDirection: "column", gap: "0.375rem", fontSize: "0.8125rem", fontWeight: "600" }}>
            {"Locations "}
            <select value={ct.v.locs} onChange={ct.set.locs} style={{ height: "2.75rem", padding: "0 0.625rem", border: "1px solid #D9D0C2", borderRadius: "2px", fontSize: "0.9375rem", fontWeight: "400", color: "#16130F", background: "#FFFFFF" }}>
              {" "}
              <option value="">Select…</option>
              <option>1</option>
              <option>2–3</option>
              <option>4–10</option>
              <option>11–40</option>
              <option>40+</option>
              {" "}
            </select>
            <span style={{ fontSize: "0.75rem" }} />
          </label>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem", fontSize: "0.8125rem", fontWeight: "600", gridColumn: "1 / -1" }}>
            {"What kind of business? "}
            <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
              {ct.segments.map((o, j) => (
                <button key={j} type="button" className="fx-press" aria-pressed={o.sel} onClick={o.pick} style={{ transition: "background-color 200ms ease, color 200ms ease, border-color 200ms ease, transform 160ms ease", height: "2.25rem", padding: "0 0.75rem", borderRadius: "2px", border: `1px solid ${o.bd}`, background: o.bg, color: o.fg, fontSize: "0.8125rem", fontWeight: "500", cursor: "pointer" }}><span>{o.t}</span></button>
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby="contact-volume-label" aria-describedby={ct.e.volume ? "contact-err-volume" : undefined} style={{ display: "flex", flexDirection: "column", gap: "0.375rem", fontSize: "0.8125rem", fontWeight: "600", gridColumn: "1 / -1" }}>
            <span id="contact-volume-label">{"Devices processed per month "}</span>
            <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
              {ct.volumes.map((o, j) => (
                <button key={j} type="button" className="fx-press" aria-pressed={o.sel} aria-describedby={ct.e.volume ? "contact-err-volume" : undefined} onClick={o.pick} style={{ transition: "background-color 200ms ease, color 200ms ease, border-color 200ms ease, transform 160ms ease", height: "2.5rem", padding: "0 0.875rem", borderRadius: "2px", border: `1px solid ${o.bd}`, background: o.bg, color: o.fg, fontFamily: "'JetBrains Mono',monospace", fontSize: "0.78125rem", cursor: "pointer" }}><span>{o.t}</span></button>
              ))}
            </div>
            <span id="contact-err-volume" style={{ fontSize: "0.75rem", fontWeight: "400", color: "#B3261E" }}><span key={ct.e.volume} className="fx-err">{ct.e.volume}</span></span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem", fontSize: "0.8125rem", fontWeight: "600", gridColumn: "1 / -1" }}>
            {"What are you using today? "}
            <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
              {ct.reps.map((o, j) => (
                <button key={j} type="button" className="fx-press" aria-pressed={o.sel} onClick={o.pick} style={{ transition: "background-color 200ms ease, color 200ms ease, border-color 200ms ease, transform 160ms ease", height: "2.25rem", padding: "0 0.75rem", borderRadius: "2px", border: `1px solid ${o.bd}`, background: o.bg, color: o.fg, fontSize: "0.8125rem", fontWeight: "500", cursor: "pointer" }}><span>{o.t}</span></button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem", gridColumn: "1 / -1" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: "0.375rem", fontSize: "0.8125rem", fontWeight: "600" }}>
              {"Anything we should know? "}
              <span style={{ fontWeight: "400", color: "#6B6257" }}>Optional</span>
              <textarea className="fc-9" aria-invalid={ct.e.msg ? "true" : "false"} aria-describedby={ct.e.msg ? "contact-err-msg" : undefined} value={ct.v.msg} onChange={ct.set.msg} onFocus={showWholeBox} rows="4" placeholder="e.g. We grade 300 iPhones a week and track parts in a spreadsheet." style={{ padding: "0.625rem 0.75rem", border: `1px solid ${ct.bd.msg}`, borderRadius: "2px", fontSize: "0.9375rem", fontWeight: "400", color: "#16130F", outline: "none", resize: "vertical", background: "#FFFFFF" }} />
            </label>
            <span id="contact-err-msg" style={{ fontSize: "0.75rem", fontWeight: "400", color: "#B3261E" }}><span key={ct.e.msg} className="fx-err">{ct.e.msg}</span></span>
          </div>
          {/* Spam trap (SiteLogic LEAD_TRAP_KEY): people never see, reach or autofill it (its name and words mean nothing to
              autofill: a box called "website" gets filled from a contact card); a bot filling every box fills it too. */}
          <div aria-hidden="true" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" }}>
            <label>Leave this box empty <input name="lq7" type="text" tabIndex={-1} autoComplete="off" value={ct.v.trap} onChange={ct.set.trap} /></label>
          </div>
          {/* Visitors whose browser runs no script: the Send button stays off until the page's code runs (SiteLogic `blocked`), so
              say so and give the other ways in. */}
          <noscript style={{ gridColumn: "1 / -1" }}>
            <p style={{ margin: "0", fontSize: "0.875rem", lineHeight: 1.5, color: "#B3261E" }}>
              This form needs JavaScript to send. Email <a href={`mailto:${FOUNDER_EMAIL}`} style={{ color: "#B3261E", textDecoration: "underline" }}>{FOUNDER_EMAIL}</a> or call {COMPANY_PHONE}.
            </p>
          </noscript>
          <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", paddingTop: "0.25rem" }}>
            <span aria-live="polite" style={{ fontSize: "0.75rem", color: ct.noteFg }}><span key={ct.note} className="fx-err">{ct.note}</span></span>
            <button className="hv-2 fx-press" type="submit" disabled={ct.blocked} style={{ height: "3rem", padding: "0 1.375rem", background: "#EB5E12", color: "#16130F", border: "0", borderRadius: "2px", fontSize: "0.9375rem", fontWeight: "600", cursor: "pointer" }}><span>{ct.submitLabel}</span></button>
          </div>
          <p style={{ gridColumn: "1 / -1", margin: "0.25rem 0 0", fontSize: "0.75rem", lineHeight: 1.5, color: "#6B6257" }}>
            We use what you send only to reply to you. See our <a href="/privacy" style={{ color: "#C2470A" }}>Privacy Policy</a>.
          </p>
        </form>
      ) : null}
    </section>
    </FxScope>
  );
}
