// Terms and Privacy: the same plain-text files the sign-in hub shows (line 1 "Version: ...", line 2 "Title: ...", then
// paragraphs split by blank lines). Copy changes from the hub's app/data/legal/ so both sites say the same thing.
const textLines = text => String(text || '').replace(/\r\n/g, '\n').split('\n');
const field = (line, key) => (line || '').startsWith(key + ':') ? line.slice(key.length + 1).trim() : '';
// "Draft" as a word in the Version line (website#20 / odm#1333).
const DRAFT_IN_VERSION = /\bDraft\b/i;
const DRAFT_SUFFIX = ' (Draft)';

export function parseLegal(text) {
  const lines = textLines(text);
  const version = field(lines[0], 'Version');
  const title = field(lines[1], 'Title');
  // Optional line 3 "Status: ..." is the sign-in service's internal mark; its words are never shown (inphox-id app/consent.py).
  const body = field(lines[2], 'Status') ? lines.slice(3) : lines.slice(2);
  const paragraphs = body.join('\n').split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
  return { version, title, paragraphs };
}

/** True while a legal text is a draft: its Version line says Draft, or it has a line-3 Status line at all.
 *  Ledger b28-9: the Terms and Privacy copies carry "Status: Draft, needs ..." until the lawyer signs, and the website
 *  may not edit them (they are byte copies of inphox-id's texts), so the Status line is what marks them. Its words are
 *  free text (inphox-id app/consent.py: "an internal mark"), so any Status counts (review b48 #4): the answer to FLAGS
 *  b28 is that the Status line is removed at the source when the lawyer has signed. */
export function isDraftLegal(text) {
  const lines = textLines(text);
  return isDraftVersion(field(lines[0], 'Version')) || field(lines[2], 'Status') !== '';
}

/** True when a Version line itself says Draft (the page's first draft rule, website#20 / odm#1333). */
export function isDraftVersion(version) {
  return DRAFT_IN_VERSION.test(version || '');
}

/** The page's Version line: "Version <date>", plus " (Draft)" for a draft whose Version does not already say Draft
 *  (Chris 2026-12-04: Draft in the Version line until the lawyer signs). */
export function versionLine(version, draft) {
  const plain = 'Version ' + version;
  return draft && !isDraftVersion(version) ? plain + DRAFT_SUFFIX : plain;
}
