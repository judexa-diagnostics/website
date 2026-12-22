// Terms and Privacy: the same plain-text files the sign-in hub shows (line 1 "Version: ...", line 2 "Title: ...", then
// paragraphs split by blank lines). Copy changes from the hub's app/data/legal/ so both sites say the same thing.
const textLines = text => String(text || '').replace(/\r\n/g, '\n').split('\n');
const field = (line, key) => (line || '').startsWith(key + ':') ? line.slice(key.length + 1).trim() : '';
// Line 3 of a text: null when it is not a Status line, else the words after "Status:" ('' for spaces only). Like the hub
// (inphox-id app/consent.py _STATUS = ^Status:\s*(.{1,80})$), a line that ends right at "Status:" is not a Status line.
// The hub's 80-character limit is not copied: a longer line still marks a draft here (the safe side), and the shape
// test in tests/legalDraftShown.test.js keeps a synced text from carrying one.
const statusWords = lines => /^Status:./.test(lines[2] || '') ? field(lines[2], 'Status') : null;
// "Draft" as a word in the Version line (website#20 / odm#1333).
const DRAFT_IN_VERSION = /\bDraft\b/i;
const DRAFT_WORD = '(Draft)';

export function parseLegal(text) {
  const lines = textLines(text);
  const version = field(lines[0], 'Version');
  const title = field(lines[1], 'Title');
  // Optional line 3 "Status: ..." is the sign-in service's internal mark; the line is never shown, even when only
  // spaces follow the colon (inphox-id app/consent.py).
  const body = statusWords(lines) === null ? lines.slice(2) : lines.slice(3);
  const paragraphs = body.join('\n').split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
  return { version, title, paragraphs };
}

/** True while a legal text is a draft: its Version line says Draft, or it has a line-3 Status line with words in it.
 *  Ledger b28-9: the Terms and Privacy copies carry "Status: Draft, needs ..." until the lawyer signs, and the website
 *  may not edit them (they are byte copies of inphox-id's texts), so the Status line is what marks them. Its words are
 *  free text (inphox-id app/consent.py: "an internal mark"), so any words count (review b48 #4): the answer to FLAGS
 *  b28 is that the Status line is removed at the source when the lawyer has signed (done 2026-12-21, inphox-id ba07887). */
export function isDraftLegal(text) {
  const lines = textLines(text);
  return isDraftVersion(field(lines[0], 'Version')) || (statusWords(lines) || '') !== '';
}

/** True when a Version line itself says Draft (the page's first draft rule, website#20 / odm#1333). */
export function isDraftVersion(version) {
  return DRAFT_IN_VERSION.test(version || '');
}

/** The page's Version line: "Version <date>", plus "(Draft)" for a draft whose Version does not already say Draft
 *  (Chris 2026-12-04: Draft in the Version line until the lawyer signs). Words are joined by one space, so a text with
 *  no Version date gives "Version (Draft)", not two spaces. */
export function versionLine(version, draft) {
  const words = ['Version'];
  if (version) words.push(version);
  if (draft && !isDraftVersion(version)) words.push(DRAFT_WORD);
  return words.join(' ');
}
