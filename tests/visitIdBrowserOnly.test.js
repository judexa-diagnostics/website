// b17-19 (2026-12-04): the visit id (sid=) belongs to one browser tab. Node 21+ has a global `navigator` and Node 25+
// has Web Storage (`sessionStorage`) built in, so on a new Node the build's prerender looked like a browser that had
// not opted out: it made ONE random id and baked it into the links of every prerendered page, i.e. every visitor
// shared it. Only a real browser (a `window`) may make one. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agQuery, optedOut, visitId } from '../src/chrome.js';

const tags = q => Object.fromEntries(new URLSearchParams(q));

// The runtime the prerender runs in on Node >= 25, stubbed so the test means the same on every Node version.
async function withRuntime({ hasWindow }, fn) {
  const store = {};
  const saved = { navigator: Object.getOwnPropertyDescriptor(globalThis, 'navigator'), sessionStorage: Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage') };
  Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true, writable: true });
  Object.defineProperty(globalThis, 'sessionStorage', { value: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, configurable: true, writable: true });
  if (hasWindow) globalThis.window = {};
  try { return await fn(store); } finally {
    if (hasWindow) delete globalThis.window;
    for (const [name, descriptor] of Object.entries(saved)) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor); else delete globalThis[name];
    }
  }
}

test('the server render makes no visit id, even on a Node that has navigator and sessionStorage', async () => {
  await withRuntime({ hasWindow: false }, async (store) => {
    assert.equal(visitId(), '');
    assert.equal(tags(agQuery('hero', 'en', '', null)).sid, undefined, 'no sid baked into a prerendered link');
    assert.deepEqual(store, {}, 'nothing stored');
  });
});

test('a browser tab that has not opted out still gets one visit id for the visit', async () => {
  await withRuntime({ hasWindow: true }, async (store) => {
    const id = visitId();
    assert.match(id, /^[a-f0-9-]{36}$/);
    assert.equal(visitId(), id, 'the same id for the whole visit');
    assert.equal(store.inphox_sid, id);
    assert.equal(tags(agQuery('hero', 'en', '', null)).sid, id);
  });
});

test('a window without a navigator (an odd embedded runtime) counts as no browser and does not throw', () => {
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  delete globalThis.navigator;   // no such global at all: a bare `navigator` would throw a ReferenceError
  globalThis.window = {};
  try {
    assert.equal(optedOut(), true);
    assert.equal(visitId(), '');
  } finally {
    delete globalThis.window;
    if (saved) Object.defineProperty(globalThis, 'navigator', saved); else delete globalThis.navigator;
  }
});

test('a browser that signals Do Not Track only on window gets no visit id and nothing stored', async () => {
  await withRuntime({ hasWindow: true }, async (store) => {
    globalThis.window.doNotTrack = '1';
    assert.equal(optedOut(), true);
    assert.equal(visitId(), '');
    assert.equal(tags(agQuery('hero', 'en', '', null)).sid, undefined);
    assert.deepEqual(store, {});
  });
});
