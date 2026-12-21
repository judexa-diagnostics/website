// /tools and the three tools. Everything runs in the browser; nothing typed here leaves the page. The prerendered
// HTML carries the explanation and the questions, so the page is useful (and indexable) before JavaScript runs.
import { useState } from 'react';
import { Crumbs, CtaBand, Faq, useReveal } from './ui.jsx';
import { TOOLS, inspectIdentifier, GRADE_QUESTIONS, gradeFrom, GRADE_MEANING, ERASURE_STEPS } from './tools.js';

function Shell({ page, kicker, h1, answer, children, faq, via }) {
  const ref = useReveal();
  return (
    <article className="nx" ref={ref}>
      <header className="nx-page-hero">
        <div className="nx-wrap">
          <Crumbs page={page} />
          <div className="nx-answer" style={{ paddingTop: '1.5rem' }}>
            <span className="nx-k">{kicker}</span>
            <h1 className="nx-h1">{h1}</h1>
            <div style={{ marginTop: '1.25rem' }}>{answer.map(a => <p key={a}>{a}</p>)}</div>
          </div>
        </div>
      </header>
      <div className="nx-wrap nx-sec"><div className="nx-tool">{children}</div></div>
      {faq ? <Faq items={faq} id={via + '-faq'} /> : null}
      <CtaBand via={via} />
    </article>
  );
}

export function ToolsIndex() {
  const ref = useReveal();
  return (
    <div className="nx" ref={ref}>
      <header className="nx-page-hero">
        <div className="nx-wrap">
          <Crumbs page="tools" />
          <div className="nx-answer" style={{ paddingTop: '1.5rem' }}>
            <span className="nx-k">Free tools</span>
            <h1 className="nx-h1">Free tools for people who buy and sell used phones.</h1>
            <div style={{ marginTop: '1.25rem' }}>
              <p>Three small tools for the counter and the bench. They run in your browser, need no account and send nothing anywhere.</p>
            </div>
          </div>
        </div>
      </header>
      <section className="nx-wrap nx-sec" aria-label="Tools">
        <ul className="lx-cards">
          {TOOLS.map(t => <li key={t.slug} data-rv=""><a className="lx-card" href={'/tools/' + t.slug}><small>Tool</small><b>{t.name}</b><span>{t.short}</span></a></li>)}
        </ul>
      </section>
      <CtaBand via="tools-close" />
    </div>
  );
}

export function ImeiTool() {
  const [val, setVal] = useState('');
  const r = inspectIdentifier(val);
  const digits = r.kind === 'imei' ? val.replace(/[\s\-./]/g, '').split('') : [];
  return (
    <Shell page="tools/imei-checker" kicker="Tool · IMEI" via="imei-tool"
      h1="IMEI checker: is this number well formed?"
      answer={['Paste an IMEI and this checks that it has 15 digits and that the last digit matches the Luhn check digit, then splits out the Type Allocation Code (the model) and the unit serial number. It also recognises an IMEISV, an MEID, an ESN and a serial-number shape.',
        'A valid check digit only proves the number was copied correctly. It says nothing about whether the phone is blacklisted, locked or financed: that takes a real device check.']}
      faq={[
        { q: 'Does this tool check the blacklist?', a: 'No. It checks the number’s format and check digit in your browser. Blacklist, Find My, carrier and MDM status need a device check against live databases, which inphox Diagnostics runs.' },
        { q: 'Why does a phone have two IMEIs?', a: 'Phones that can run two SIMs or SIM profiles at the same time need an IMEI for each. Record both and check both.' },
        { q: 'How is the check digit calculated?', a: 'With the Luhn formula over the first 14 digits: double every second digit from the left starting with the second, add the digits of any result over 9, sum everything, and the check digit brings the total to the next multiple of 10.' },
        { q: 'Is what I type sent anywhere?', a: 'No. The check runs in your browser and nothing is stored or sent.' }
      ]}>
      <div className="nx-field">
        <label htmlFor="imei-in">IMEI, IMEISV, MEID or serial</label>
        <input id="imei-in" className="nx-input" inputMode="text" autoComplete="off" spellCheck="false" placeholder="e.g. 350000112345679" value={val} onChange={e => setVal(e.target.value)} />
        <span className="nx-note">Dial *#06# on the phone to show its IMEI. The example above is made up and is not a real device.</span>
      </div>
      <div className={'nx-result' + (r.kind === 'empty' ? '' : r.ok ? ' is-ok' : ' is-bad')} aria-live="polite">
        {r.kind === 'empty' ? <p className="nx-p">Type or paste a number to check it.</p> : null}
        {r.kind === 'imei' ? (
          <>
            <p className="nx-h3">{r.ok ? 'Valid IMEI format: the check digit matches.' : `Check digit does not match: expected ${r.expected}, found ${r.check}.`}</p>
            <div className="nx-digits" aria-hidden="true">{digits.map((d, i) => <span key={i} className={i < 8 ? 'is-tac' : i < 14 ? 'is-snr' : 'is-cd'}>{d}</span>)}</div>
            <div className="nx-legend"><span>{'TAC (model): ' + r.tac}</span><span>{'Serial: ' + r.serial}</span><span>{'Check digit: ' + r.check}</span></div>
          </>
        ) : null}
        {r.kind === 'imei14' ? <p className="nx-h3">{'14 digits. With its check digit the IMEI would be ' + val.replace(/[\s\-./]/g, '') + r.expected + '.'}</p> : null}
        {r.kind === 'imeisv' ? <p className="nx-h3">{'IMEISV. The IMEI for this phone is ' + r.imei + '.'}</p> : null}
        {r.notes && r.notes.map(n => <p key={n} className="nx-p" style={{ marginTop: '.5rem' }}>{n}</p>)}
      </div>
      <section className="nx-sec" aria-labelledby="imei-how" style={{ paddingTop: '2.5rem' }}>
        <h2 id="imei-how" className="nx-h3">What the 15 digits mean</h2>
        <p className="nx-p">Digits 1 to 8 are the Type Allocation Code, which identifies the model. Digits 9 to 14 are the serial number of that unit. Digit 15 is the check digit, which exists so people and systems catch typos. Read more in <a className="nx-link" href="/learn/imei-explained">IMEI explained</a>, then run the real checks in <a className="nx-link" href="/diagnostics">inphox Diagnostics</a>.</p>
      </section>
    </Shell>
  );
}

export function GradeTool() {
  const [ans, setAns] = useState({});
  const r = gradeFrom(ans);
  return (
    <Shell page="tools/cosmetic-grade-guide" kicker="Tool · Grading" via="grade-tool"
      h1="Cosmetic grade guide: is this phone an A, B, C or D?"
      answer={['Answer five questions about the screen, the back, the frame, whether everything works and the battery, and see where the phone fits on the common A to D scale, with the reason for each step down.',
        'A looks new. B has normal light wear and works fully. C has heavy wear and still works fully. D is damaged or faulty. Your own standard and your buyers’ channels may draw the lines differently.']}
      faq={[
        { q: 'Is there an official phone grading standard?', a: 'There is no single legal standard. Industry bodies and marketplaces publish their own scales, and most businesses use an A to D scale with their own cut-offs.' },
        { q: 'Why does a weak battery cap the grade?', a: 'A battery under 80% health or showing a non-genuine message is a service item. In the inphox grading window it keeps the suggested grade at B or below; your own grade always wins.' },
        { q: 'Can this replace grading at the bench?', a: 'It is a guide for one phone at a time. For consistent grades across people and sites, inphox Autograding scores each side from photos against one versioned standard.' }
      ]}>
      <form onSubmit={e => e.preventDefault()}>
        {GRADE_QUESTIONS.map(q => (
          <fieldset key={q.id} className="nx-q">
            <legend>{q.q}</legend>
            <div className="nx-opts">
              {q.options.map(([val, label]) => (
                <label key={val} className="nx-opt"><input type="radio" name={q.id} value={val} checked={ans[q.id] === val} onChange={() => setAns(a => ({ ...a, [q.id]: val }))} /><span>{label}</span></label>
              ))}
            </div>
          </fieldset>
        ))}
      </form>
      <div className="nx-result" aria-live="polite">
        {Object.keys(ans).length === 0 ? <p className="nx-p">Pick an answer above to see the grade.</p> : (
          <div className="nx-two" style={{ alignItems: 'center', gridTemplateColumns: 'auto 1fr' }}>
            <span className="nx-bigletter">{r.grade}</span>
            <div>
              <p className="nx-h3">{GRADE_MEANING[r.grade]}</p>
              {r.reasons.length ? <ul className="nx-p" style={{ paddingLeft: '1.1rem' }}>{r.reasons.map(x => <li key={x}>{x}</li>)}</ul> : null}
              {!r.complete ? <p className="nx-note">Answer every question for a full result.</p> : null}
            </div>
          </div>
        )}
      </div>
      <section aria-labelledby="scale-h" style={{ paddingTop: '2.5rem' }}>
        <h2 id="scale-h" className="nx-h3">The scale at a glance</h2>
        <dl className="lx-gloss">{Object.entries(GRADE_MEANING).map(([g, d]) => <div key={g}><dt>{'Grade ' + g}</dt><dd>{d}</dd></div>)}</dl>
        <p className="nx-p" style={{ marginTop: '1.25rem' }}>Read the full <a className="nx-link" href="/learn/phone-grading-scale">phone grading scale guide</a>, or see how <a className="nx-link" href="/autograding">inphox Autograding</a> grades from photos.</p>
      </section>
    </Shell>
  );
}

export function ErasureTool() {
  const [done, setDone] = useState({});
  const n = ERASURE_STEPS.filter(s => done[s.id]).length;
  const groups = [...new Set(ERASURE_STEPS.map(s => s.group))];
  return (
    <Shell page="tools/data-erasure-checklist" kicker="Tool · Erasure" via="erasure-tool"
      h1="Data erasure checklist for used phones"
      answer={['Before a used phone is resold, the owner’s accounts must be off it, it must not be locked or managed, its data must be destroyed by a purge method, and you need a record that proves it. This checklist walks one phone through those steps in the order the work happens.',
        'Tick each step as you go, or print the page for the bench. Nothing is saved or sent. This is a summary, not legal advice.']}
      faq={[
        { q: 'Is a factory reset enough?', a: 'On modern phones a full reset destroys the encryption keys, which NIST SP 800-88 Rev. 2 treats as cryptographic erase. What a reset does not give you is a record that it ran, finished and was verified, which is what buyers and auditors ask for.' },
        { q: 'Does erasing remove Activation Lock or MDM?', a: 'No. Activation Lock and Google account locks come off only when the owner signs out, and a managed device must be released by the organization that manages it.' },
        { q: 'What should an erasure certificate include?', a: 'At least the IMEI and serial, make and model, the method, the date and time, who or what ran it, the verification result and the lock and MDM status.' }
      ]}>
      <p className="nx-p" aria-live="polite">{`${n} of ${ERASURE_STEPS.length} steps done`}</p>
      <div className="nx-bar" aria-hidden="true"><i style={{ width: (100 * n / ERASURE_STEPS.length) + '%' }} /></div>
      {groups.map(g => (
        <section key={g} aria-labelledby={'g-' + g.replace(/\W+/g, '-')} style={{ marginBottom: '1.75rem' }}>
          <h2 id={'g-' + g.replace(/\W+/g, '-')} className="nx-h3">{g}</h2>
          <ul className="nx-check">
            {ERASURE_STEPS.filter(s => s.group === g).map(s => (
              <li key={s.id}><label><input type="checkbox" checked={!!done[s.id]} onChange={() => setDone(d => ({ ...d, [s.id]: !d[s.id] }))} /><span><b>{s.t}</b><span>{s.d}</span></span></label></li>
            ))}
          </ul>
        </section>
      ))}
      <div className="nx-btns">
        <button type="button" className="ix-btn" onClick={() => typeof window !== 'undefined' && window.print()}>Print this checklist</button>
        <button type="button" className="ix-btn" onClick={() => setDone({})}>Start over</button>
      </div>
      <p className="nx-p" style={{ marginTop: '1.5rem' }}>Read <a className="nx-link" href="/blog/factory-reset-vs-data-erasure">factory reset vs data erasure</a> and what an <a className="nx-link" href="/erasure">inphox erasure certificate</a> records.</p>
    </Shell>
  );
}
