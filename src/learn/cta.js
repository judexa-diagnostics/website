// The call to action at the end of an article: one per problem the article is about, so the reader is sent to the
// product that solves it. scripts/import-content.mjs puts the text before the FAQ and records the key in guides.js.
// Product sentences here are the approved ones in website-content's knowledge/capabilities.json, word for word, with
// the sentences each must be stated with. tests/articleCta.test.js keeps the rules below.
import { FREE_CHECKS } from '../pricing.js';
import { AG_FREE } from '../autograding/faq.js';

export const CTAS = {
  // cosmetic condition: the free grade first, with when it is not available and who can use it; the sign-up credit second
  // (owner, 2026-12-22). tests/site.test.js allows the free-grade sentence only with those two conditions beside it.
  ag: 'You can grade one device free without an account. [Try inphox Autograding](/autograding). The free grade without an account can be paused when the daily trial budget is used up. inphox Autograding is available to customers in the United States only. New Autograding accounts get a one-time $2.00 credit.',
  // cosmetic condition, for a reader who builds their own system: approved sentences only, the link's own words included
  // (2026-12-22: "To send photos from your own system and get the grade back" matched no approved claim, and neither does
  // a label like "Evaluate the API"). A test key returns simulated results, so nothing here promises a real grade.
  'ag-api': 'inphox Autograding has an API for uploads, grades, batches and webhooks. Test API keys are free and return simulated results. [The API documentation is public.](https://autograding.inphox.net/api/docs) inphox Autograding is available to customers in the United States only.',
  // locks, IMEI, functional tests, erasure
  diag: `For lock, IMEI and functional checks, see [inphox Diagnostics](/diagnostics). The Always Free plan includes ${FREE_CHECKS} device checks a month. A credit or debit card is required to open it.`,
  // a reader comparing tools: show it on their own devices
  'diag-demo': 'To see these checks run on your own devices, [ask for an inphox Diagnostics demo](/contact).'
};
// The same offer as a box above the article (owner, 2026-12-22: the shortest way to a first grade), on every guide whose
// call to action is 'ag'. Its sentences are the ones CTAS.ag states (autograding/faq.js AG_FREE); its button opens the free grade in the app itself.
export const TRY_FREE = { ...AG_FREE.en, button: 'Try it on one device' };
// The API offer as a box right after the opening of a guide whose call to action is 'ag-api' (2026-12-22: on an article
// for developers the offer was only a text link before the FAQ). Every sentence, the button's label included, is one
// CTAS['ag-api'] states, word for word (registry AG-API and AG-US-ONLY); the button opens the API documentation.
export const API_BOX = {
  offer: 'inphox Autograding has an API for uploads, grades, batches and webhooks.',
  terms: 'Test API keys are free and return simulated results. inphox Autograding is available to customers in the United States only.',
  button: 'The API documentation is public.'
};
// Articles on these topics are about what a photo cannot show, so they never end with a grading call to action.
export const NOT_GRADING = ['Locks and IMEI', 'Testing', 'Erasure', 'Compliance'];
export const allowed = (topic, key) => key in CTAS && !(NOT_GRADING.includes(topic) && key.startsWith('ag'));
