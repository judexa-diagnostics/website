// Sending the Contact form's lead. A plain function with an injectable fetch, so `npm test` runs it without a browser.
// The request is cut off after LEAD_WAIT_MS: a server that never answers must not leave the button on "Sending…" for good.
export const LEAD_WAIT_MS = 15000;

// A 4xx answer other than these two says "this request is wrong or not allowed": sending it again cannot work.
const RETRY_MAY_WORK_STATUSES = [408, 429];

/** 'sent' only for a 2xx answer that did not come through a redirect. 'refused' for a 4xx answer that sending the same thing again cannot fix;
 *  'failed' for any other status, a network failure or silence past `waitMs`. */
export async function sendLead(url, body, { fetchImpl = globalThis.fetch, waitMs = LEAD_WAIT_MS } = {}) {
  if (typeof fetchImpl !== 'function') return 'failed';
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), waitMs) : null;
  try {
    const res = await fetchImpl(url, { method: 'POST', headers: { Accept: 'application/json' }, body, credentials: 'omit', signal: ctl && ctl.signal });
    // A 2xx that arrived after a redirect was answered by some other page (a sign-in or portal page), not by our intake.
    if (res && res.ok && !res.redirected) return 'sent';
    const status = Number(res && res.status);
    const isRefusal = status >= 400 && status < 500 && !RETRY_MAY_WORK_STATUSES.includes(status);
    return isRefusal ? 'refused' : 'failed';
  } catch (e) {
    return 'failed';
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** What the form says when the send did not work: always another way to reach us; "try again" only when it may help.
 *  Any outcome but 'refused' is worded as a failure: doubt never reads as sent. */
export function leadFailureNote(outcome, { email, phone }) {
  const otherWays = `email ${email} or call ${phone}`;
  if (outcome === 'refused') return `We could not accept this request. Please ${otherWays}.`;
  return `That didn't go through. Please try again in a moment, or ${otherWays}.`;
}

/** What the form says while its Send button is off because the page's code has not run (the prerendered page, a browser
 *  with scripts off, or a bundle that never loaded). True in each of those cases; always another way to reach us. */
export function pageNotReadyNote({ email, phone }) {
  return `Sending needs this page's script. If the request button stays greyed out, email ${email} or call ${phone}.`;
}
