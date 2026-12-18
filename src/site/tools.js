// The free tools under /tools: their metadata and the pure logic behind them (tests/site.test.js runs it directly).
// Everything runs in the visitor's browser; nothing typed into a tool is sent anywhere.

export const TOOLS = [
  { slug: 'imei-checker', name: 'IMEI format and check digit checker', short: 'Paste an IMEI, IMEISV or MEID and see whether it is well formed, which part is the TAC and whether the check digit matches.',
    title: 'IMEI checker: validate the format and check digit | inphox',
    description: 'Free IMEI checker that runs in your browser: validates 15-digit IMEIs with the Luhn check digit, splits out the TAC and serial, and spots IMEISV and MEID.' },
  { slug: 'cosmetic-grade-guide', name: 'Cosmetic grade guide', short: 'Answer a few questions about the screen, back, frame and function, and see which grade on the common A to D scale the phone fits.',
    title: 'Phone cosmetic grade guide: is it A, B, C or D? | inphox',
    description: 'Answer five questions about a used phone’s screen, back, frame, function and battery and see where it fits on the common A to D grading scale, and why.' },
  { slug: 'data-erasure-checklist', name: 'Data erasure checklist', short: 'Walk a phone from intake to certificate: accounts, locks, MDM, erase method, verification and the record you keep. Print it for the bench.',
    title: 'Phone data erasure checklist for resellers | inphox',
    description: 'A step-by-step checklist for erasing used phones before resale: sign-outs, locks, MDM, the erase method, verification and what the certificate should record.' }
];

/** Luhn check digit for a string of digits (the digit that would make digits+check pass). */
export function luhnCheckDigit(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = +digits[digits.length - 1 - i];
    if (i % 2 === 0) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return (10 - (sum % 10)) % 10;
}

/**
 * Reads what a person typed or pasted and says what kind of identifier it is and whether it is well formed.
 * Never says anything about the phone itself (blacklist, model, owner): that needs a real device check.
 */
export function inspectIdentifier(raw) {
  const input = String(raw || '').trim();
  const compact = input.replace(/[\s\-./]/g, '');
  if (!compact) return { kind: 'empty', ok: false, notes: [] };
  if (/^\d+$/.test(compact)) {
    if (compact.length === 15) {
      const body = compact.slice(0, 14), want = luhnCheckDigit(body), got = +compact[14];
      const notes = [];
      if (/^(\d)\1+$/.test(compact)) notes.push('Every digit is the same. Real IMEIs are not; this is almost certainly a placeholder.');
      if (compact.startsWith('00')) notes.push('A TAC starting with 00 is not used for consumer phones; check that the number was read correctly.');
      return { kind: 'imei', ok: want === got, tac: compact.slice(0, 8), serial: compact.slice(8, 14), check: got, expected: want, notes };
    }
    if (compact.length === 14) {
      return { kind: 'imei14', ok: true, tac: compact.slice(0, 8), serial: compact.slice(8, 14), expected: luhnCheckDigit(compact), notes: ['14 digits: an IMEI without its check digit, or a decimal MEID. The full IMEI would end in the digit shown.'] };
    }
    if (compact.length === 16) {
      return { kind: 'imeisv', ok: true, tac: compact.slice(0, 8), serial: compact.slice(8, 14), svn: compact.slice(14), notes: ['16 digits: an IMEISV (IMEI plus a 2-digit software version). It has no check digit; the IMEI is the first 14 digits plus a Luhn digit.'], imei: compact.slice(0, 14) + luhnCheckDigit(compact.slice(0, 14)) };
    }
    if (compact.length === 18) return { kind: 'meid-dec', ok: true, notes: ['18 digits: the decimal form of an MEID, used by older CDMA phones.'] };
    if (compact.length === 11 || compact.length === 8) return { kind: 'esn', ok: true, notes: ['An ESN (8 hex or 11 decimal digits) from an older CDMA phone. ESNs have no check digit.'] };
    return { kind: 'unknown', ok: false, notes: [`${compact.length} digits. An IMEI has 15 digits (14 plus a check digit).`] };
  }
  if (/^[0-9a-f]{14}$/i.test(compact)) return { kind: 'meid', ok: true, notes: ['14 hexadecimal characters: an MEID, used by older CDMA phones. Some MEIDs add a 15th check character.'] };
  if (/^[A-Z0-9]{10,12}$/i.test(compact)) return { kind: 'serial', ok: true, notes: ['10 to 12 letters and digits: the shape of a manufacturer serial number, not an IMEI. Serial formats differ by brand and have no public check digit.'] };
  return { kind: 'unknown', ok: false, notes: ['This does not look like an IMEI, IMEISV, MEID or serial number. Remove spaces and other characters and try again.'] };
}

/**
 * The cosmetic grade guide: the common A to D scale as the inphox grading window describes it (A looks new, B normal
 * light wear and fully working, C heavy wear and still fully working, D damaged or faulty), plus the battery rule
 * (under 80% health or not genuine: never better than B). Returns the grade and the reasons.
 */
export const GRADE_QUESTIONS = [
  { id: 'screen', q: 'The screen', options: [['none', 'No marks you can see with the screen off'], ['light', 'Light hairline scratches, only visible at an angle'], ['heavy', 'Scratches you can feel with a fingernail, or many light ones'], ['crack', 'Cracked, chipped, or a display fault (lines, dead pixels, burn-in)']] },
  { id: 'back', q: 'The back', options: [['none', 'Like new'], ['light', 'Light scuffs or fine scratches'], ['heavy', 'Deep scratches or heavy scuffing'], ['crack', 'Cracked back glass']] },
  { id: 'frame', q: 'The frame and edges', options: [['none', 'Like new'], ['light', 'Small nicks or light wear on the corners'], ['heavy', 'Visible dents or many chips'], ['crack', 'Bent frame or a dent that affects buttons or the screen']] },
  { id: 'function', q: 'Does everything work?', options: [['yes', 'Yes: every test passes'], ['no', 'No: something fails (camera, Face ID, speaker, charging…)']] },
  { id: 'battery', q: 'Battery health', options: [['good', '80% or higher, genuine battery'], ['service', 'Under 80%, or a non-genuine battery message'], ['unknown', 'Not checked']] }
];
const RANK = { none: 0, light: 1, heavy: 2, crack: 3 };
const LETTER = ['A', 'B', 'C', 'D'];
export function gradeFrom(answers) {
  const a = answers || {}, reasons = [];
  let g = 0;
  for (const part of ['screen', 'back', 'frame']) {
    const r = RANK[a[part]];
    if (r == null) continue;
    if (r > g) g = r;
    if (r === 1) reasons.push(`${part === 'frame' ? 'Frame' : part[0].toUpperCase() + part.slice(1)}: light wear keeps it from an A.`);
    if (r === 2) reasons.push(`${part === 'frame' ? 'Frame' : part[0].toUpperCase() + part.slice(1)}: heavy wear puts it at C.`);
    if (r === 3) reasons.push(`${part === 'frame' ? 'Frame' : part[0].toUpperCase() + part.slice(1)}: damage puts it at D.`);
  }
  if (a.function === 'no') { g = 3; reasons.push('A failed function test puts it at D (damaged or faulty), whatever it looks like.'); }
  if (a.battery === 'service' && g < 1) { g = 1; reasons.push('Battery under 80% or not genuine: never better than B.'); }
  else if (a.battery === 'service') reasons.push('Battery needs service: note it on the listing.');
  if (a.battery === 'unknown') reasons.push('Battery not checked: check it before you sell, because it can cap the grade at B.');
  const answered = GRADE_QUESTIONS.filter(q => a[q.id]).length;
  return { grade: LETTER[g], complete: answered === GRADE_QUESTIONS.length, reasons };
}
export const GRADE_MEANING = {
  A: 'Looks new. No wear you notice at arm’s length, and everything works.',
  B: 'Normal light wear, fully working. Most used phones land here.',
  C: 'Heavy wear, still fully working.',
  D: 'Damaged or faulty: cracked glass, a display fault, a bent frame or a failed test.'
};

/** The erasure checklist, in the order the work happens at the bench. */
export const ERASURE_STEPS = [
  { id: 'id', group: 'Before you erase', t: 'Record the identifiers', d: 'Read the IMEI from the phone itself (dial *#06# or open Settings), plus the serial. Dual-SIM phones have two IMEIs: record both. Compare with the tray or label; a mismatch is a reason to stop.' },
  { id: 'signout', group: 'Before you erase', t: 'The owner signs out', d: 'Find My (Apple) must be off and the Google account removed, in front of you. An erase never removes Activation Lock or a Google account lock.' },
  { id: 'mdm', group: 'Before you erase', t: 'Check MDM and remote management', d: 'A phone enrolled in device management must be released by the organization that manages it. Erasing it does not release it.' },
  { id: 'blacklist', group: 'Before you erase', t: 'Check carrier and blacklist', d: 'Run the IMEI check so a reported phone is set aside before you spend time on it.' },
  { id: 'media', group: 'Before you erase', t: 'Remove removable media', d: 'Take out SIM cards and any memory card. Removable storage is not covered by erasing the phone.' },
  { id: 'method', group: 'Erase', t: 'Use a purge method, not just a reset', d: 'NIST SP 800-88 Rev. 2 describes cryptographic erase as a purge technique for devices with built-in encryption. A settings reset on a modern phone uses this mechanism, but you need a record that it ran and finished.' },
  { id: 'verify', group: 'Erase', t: 'Verify the result', d: 'Confirm the phone boots to the setup (Hello) screen with no user data, and that Find My and the Google account are off. Rev. 2 expects verification, not just the action.' },
  { id: 'cert', group: 'Record', t: 'Issue a certificate per device', d: 'At minimum: IMEI and serial, make and model, the method, the date and time, who or what ran it, the verification result and the lock and MDM status.' },
  { id: 'store', group: 'Record', t: 'Keep the certificate with the device record', d: 'Attach it to the device’s record and to the invoice when you sell, so a buyer or auditor can see it without asking.' },
  { id: 'fail', group: 'Record', t: 'Handle failures separately', d: 'A phone that will not erase or will not verify does not go to resale. Route it to repair, parts or physical destruction, and record which.' }
];
