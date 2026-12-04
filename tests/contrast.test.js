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

// Review b17 (contrast): the home walkthrough (src/redesign/story) was missed: the device record's field labels sat in
// the old grey on the record's paper, and four kinds of walkthrough button use all:unset (no browser ring) with no
// focus style of their own. Also the checks above read only the first matching rule: these read every rule.
const storyCss = () => read('src/redesign/story/story.css');
const rulesWith = (css, selector) => [...css.matchAll(/(^|\n)([^{}\n@]+)\{([^}]*)\}/g)]
  .filter(m => m[2].split(',').some(s => s.trim() === selector || s.trim().startsWith(selector + ' ') || s.trim().startsWith(selector + ':')))
  .map(m => ({ selector: m[2].trim(), body: m[3] }));
const hexOf = (body, property) => (body.match(new RegExp(`(?:^|;)${property}:(#[0-9A-Fa-f]{6})`)) || [])[1];

test('the walkthrough\'s record labels are at least 4.5:1 on the record\'s paper', () => {
  const css = storyCss();
  const paper = hexOf(rulesWith(css, '.sx-record .paper')[0].body, 'background-color');
  for (const rule of rulesWith(css, '.sx-record .row .k')) {
    const colour = hexOf(rule.body, 'color');
    if (colour) assert.ok(contrastRatio(colour, paper) >= TEXT_MIN, `${rule.selector} ${colour} on ${paper}`);
  }
});

test('every walkthrough button that drops the browser\'s ring (all:unset) draws its own, at least 3:1 where it sits', () => {
  const css = storyCss();
  const dark = hexOf(rulesWith(css, '.sx-root')[0].body, 'background');
  const surfaces = { '.sx-rail button': dark, '.sx-foot button': dark, '.sx-locs button': dark, '.sx-phone .cta': '#F6F2EA' };
  for (const [selector, surface] of Object.entries(surfaces)) {
    const ring = rulesWith(css, selector).find(r => r.selector.split(',').some(s => s.trim() === `${selector}:focus-visible`));
    assert.ok(ring, `${selector}:focus-visible`);
    const colour = (ring.body.match(/outline:2px solid (#[0-9A-Fa-f]{6})/) || [])[1];
    assert.ok(colour && contrastRatio(colour, surface) >= RING_MIN, `${selector} ring ${colour} on ${surface}`);
  }
});

test('no focus style anywhere in the site\'s CSS takes the outline away (none, 0, transparent, zero width)', () => {
  const files = ['src/interactions.css', 'src/redesign/heroConsole.css', 'src/redesign/story/story.css', 'src/redesign/fx/fx.css',
    'src/tokens.css', 'src/home.css', 'src/plans.css', 'src/index.css'];
  for (const file of files) {
    for (const [, selector, body] of read(file).matchAll(/([^{}\n]*:focus(?:-visible)?[^{}\n]*)\{([^}]*)\}/g)) {
      assert.doesNotMatch(body, /outline(-style)?:\s*(none|0)(\s*!important)?\s*(;|$)|outline-width:\s*0|outline-color:\s*transparent/, `${file} ${selector}`);
    }
  }
});

test('the hero console\'s grey words stay readable in every rule that styles them (no m3 grey, no fading, also on the parent)', () => {
  const css = heroCss();
  for (const selector of ['.hc-move', '.hc-steps', '.hc-psst', '.hc-caption']) {
    for (const rule of rulesWith(css, selector).concat(rulesWith(css, '.hc-btn' + selector))) {
      assert.doesNotMatch(rule.body, /color:var\(--hc-m3\)|#8E857A|opacity:\s*0?\.\d/i, rule.selector);
    }
  }
});

test('the old grey stays only where it is not text on a light surface', () => {
  const logic = read('src/SiteLogic.js');
  const uses = logic.split('\n').filter(line => /8E857A/i.test(line));
  assert.equal(uses.length, 2, uses.join('\n'));
  assert.ok(uses.some(l => /bodies = \[/.test(l)) && uses.some(l => /bFill:/.test(l)), 'phone body colours and an unrendered fill');
  assert.doesNotMatch(read('src/pages/Platform.jsx'), /8E857A/i);
});

test('the Sign in box\'s ring is drawn inside it, so it does not cut the https:// prefix or the wrapper\'s border', () => {
  assert.match(read('src/pages/Signin.jsx'), /<span className="fc-wrap" style=/);
  assert.match(ruleOf(read('src/interactions.css'), '.fc-wrap .fc-9:focus-visible'), /outline-offset:-2px !important/);
});
