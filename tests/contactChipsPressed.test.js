// Ledger b48-4: the Contact form's answer chips (segment, devices a month, "What are you using today?") are buttons
// whose picked look is only a colour. A screen-reader user could not tell which answers were picked (and, since
// b28-2, sent). Each chip now says aria-pressed="true" or "false", the same rule that paints it.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('the Contact form chips say which answers are picked', () => {
  let server, envDir, SiteLogic, renderContact;
  before(async () => {
    const { createServer } = await import('vite');
    envDir = mkdtempSync(join(tmpdir(), 'inphox-env-'));
    server = await createServer({ root, envDir, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false } });
    const { createElement } = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    SiteLogic = (await server.ssrLoadModule('/src/SiteLogic.js')).default;
    const { default: Layout } = await server.ssrLoadModule('/src/Layout.jsx');
    renderContact = state => {
      const logic = new SiteLogic({});
      logic.state = { ...logic.state, page: 'contact', ...state };
      return { html: renderToStaticMarkup(createElement(Layout, { v: logic.renderVals() })), chips: logic.renderVals().ct };
    };
  });
  after(async () => { await server.close(); rmSync(envDir, { recursive: true, force: true }); });

  // Every chip button in the page as [label, aria-pressed value or null], in page order.
  const chipButtons = html => [...html.matchAll(/<button type="button" class="fx-press"([^>]*)><span>([^<]*)<\/span><\/button>/g)]
    .map(match => [match[2].replace(/&amp;/g, '&'), (/aria-pressed="(true|false)"/.exec(match[1]) || [])[1] ?? null]);
  const labelsOf = chips => [...chips.segments, ...chips.volumes, ...chips.reps].map(chip => chip.t);

  test('before anything is picked, every chip says it is not pressed', () => {
    const { html, chips } = renderContact({});
    const buttons = chipButtons(html);
    assert.deepEqual(buttons.map(([label]) => label), labelsOf(chips), 'the page has the segment, volume and "using today" chips, in that order');
    assert.ok(buttons.length >= 10, `chips found: ${buttons.length}`);
    assert.deepEqual(buttons.filter(([, pressed]) => pressed !== 'false'), []);
  });

  test('a picked segment, a picked volume and two picked "using today" answers are the only chips that say true', () => {
    const base = renderContact({});
    const segment = base.chips.segments[1].t, volume = base.chips.volumes[2].t;
    const [first, second] = [base.chips.reps[0].t, base.chips.reps[3].t];
    const { html } = renderContact({ c: { ...new SiteLogic({}).state.c, segment, volume }, cRep: { [first]: true, [second]: true, [base.chips.reps[1].t]: false } });
    const pressed = chipButtons(html).filter(([, value]) => value === 'true').map(([label]) => label);
    assert.deepEqual(pressed, [segment, volume, first, second]);
    assert.deepEqual(chipButtons(html).filter(([, value]) => value === null), [], 'every chip carries the attribute');
  });

  test('the attribute and the colour come from one rule (the chip object says sel, bg follows it)', () => {
    const { chips } = renderContact({ cRep: { [new SiteLogic({}).renderVals().ct.reps[0].t]: true } });
    assert.equal(chips.reps[0].sel, true);
    assert.equal(chips.reps[0].bg, '#16130F');
    assert.equal(chips.reps[1].sel, false);
    assert.equal(chips.reps[1].bg, '#FFFFFF');
  });
});
