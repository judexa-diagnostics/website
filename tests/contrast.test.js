// Text contrast and focus rings (SMALL-REV website (12), 2026-12-04). WCAG 2.x: text needs 4.5:1 against what is behind
// it (1.4.3); a focus ring, like any control boundary, needs 3:1 (1.4.11) and must be visible (2.4.7). The ratios are
// computed here, not copied from a checker. The rendered pages were measured too (ops logs b17_web k00/k02).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MUTED_TEXT } from '../src/palette.js';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

const channel = value => {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = hex => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel(n >> 16) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
};
/** WCAG contrast ratio of two #RRGGBB colours. */
export const contrastRatio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const TEXT_MIN = 4.5;
const RING_MIN = 3;
// The light surfaces the site's grey text sits on: white, the page cream, the hero console's panels and the peach
// "Move selected" button.
const LIGHT_SURFACES = ['#FFFFFF', '#F6F2EA', '#F1E4D6', '#EDE6DA', '#EDE7DC'];
const OLD_GREY = '#8E857A';

test('the ratio is computed right: black on white is 21:1, a colour on itself 1:1', () => {
  assert.equal(Math.round(contrastRatio('#000000', '#FFFFFF') * 100) / 100, 21);
  assert.equal(contrastRatio('#6B6257', '#6B6257'), 1);
  assert.ok(contrastRatio(OLD_GREY, '#FFFFFF') < TEXT_MIN, 'the old grey really fails (3.6:1)');
});

test('the muted grey text is at least 4.5:1 on every light surface it sits on', () => {
  for (const surface of LIGHT_SURFACES) {
    const ratio = contrastRatio(MUTED_TEXT, surface);
    assert.ok(ratio >= TEXT_MIN, `${MUTED_TEXT} on ${surface} is ${ratio.toFixed(2)}:1`);
  }
});

test('the page values never colour text with the old 3.6:1 grey (ON REQUEST; Move selected and the story stages were removed as dead)', () => {
  const logic = read('src/SiteLogic.js');
  assert.doesNotMatch(logic, new RegExp(`(moveFg|fg|sc):[^,}]*'${OLD_GREY}'`, 'i'));
  // the Move selected / story-stage values were removed from SiteLogic as dead (main, web-dead-scroll-machinery-1207)
  assert.match(logic, /st === 'BUILT IN' \? '#1E7A4A' : MUTED_TEXT/);
});

const heroCss = () => read('src/redesign/heroConsole.css');
const heroVar = name => (heroCss().match(new RegExp(`--${name}:(#[0-9A-Fa-f]{6})`)) || [])[1];
const ruleOf = (css, selector) => (css.match(new RegExp(`(^|\\n)${selector.replace(/[.]/g, '\\.')}\\{([^}]*)\\}`)) || [])[2] || '';
const colourOf = rule => {
  const value = (rule.match(/(?:^|;)color:([^;]+)/) || [])[1] || '';
  const variable = value.match(/var\(--([\w-]+)\)/);
  return variable ? heroVar(variable[1]) : value.trim();
};

test('the hero console\'s grey words (Move selected, the move steps, the hint) are at least 4.5:1', () => {
  const css = heroCss();
  const move = ruleOf(css, '.hc-move');
  const moveBackground = (move.match(/background:(#[0-9A-Fa-f]{6})/) || [])[1];
  assert.ok(contrastRatio(colourOf(move), moveBackground) >= TEXT_MIN, `.hc-move ${colourOf(move)} on ${moveBackground}`);
  for (const selector of ['.hc-steps', '.hc-psst']) {
    const colour = colourOf(ruleOf(css, selector));
    for (const surface of LIGHT_SURFACES) {
      assert.ok(contrastRatio(colour, surface) >= TEXT_MIN, `${selector} ${colour} on ${surface}`);
    }
  }
  assert.doesNotMatch(ruleOf(css, '.hc-psst'), /opacity:/, 'a faded hint fails again');
});

test('text boxes show a focus ring (not only a border colour), in the brand outline, at least 3:1 on white and cream', () => {
  const tokens = read('src/tokens.css');
  const outline = (tokens.match(/--pmm-focus-outline:\s*var\(--pmm-brand\)/) && (tokens.match(/--pmm-brand:\s*(#[0-9A-Fa-f]{6})/) || [])[1]);
  assert.ok(outline, 'the focus outline token is the brand colour');
  for (const surface of ['#FFFFFF', '#F6F2EA']) assert.ok(contrastRatio(outline, surface) >= RING_MIN, `ring on ${surface}`);
  const ring = /outline:2px solid var\(--pmm-focus-outline\) !important;outline-offset:2px/;
  assert.match(ruleOf(read('src/interactions.css'), '.fc-9:focus-visible'), ring, 'Contact, Sign in and the features search');
  assert.match(ruleOf(heroCss(), '.hc-in:focus-visible'), ring, 'the hero console search box');
  assert.doesNotMatch(heroCss(), /:focus-visible\{[^}]*outline:none/, 'no focus style takes the outline away');
});
