// The call to action at the end of an article: one per problem the article is about, so the reader is sent to the
// product that solves it. scripts/import-content.mjs puts the text before the FAQ and records the key in guides.js.
// Product sentences here are the approved ones in website-content's knowledge/capabilities.json, word for word, with
// the sentences each must be stated with. tests/articleCta.test.js keeps the rules below.
export const CTAS = {
  // cosmetic condition: try a grade. The site has one offer line (the $2.00 credit, tests/site.test.js); the free grade
  // without an account is not offered here until the owner settles that wording (website-content issue 3).
  ag: 'To see a grade with every visible flaw listed and banded to your own A to D cutoffs, try [inphox Autograding](/autograding). You get $2.00 in Autograding credit, added when you create your account. inphox Autograding is available to customers in the United States only.',
  // a guide to a tablet, watch or laptop: grading is offered for phones only (owner, 2026-12-22), so no offer to try it
  'ag-phones': 'inphox Autograding is a photo grading service for used phones. [See inphox Autograding](/autograding). inphox Autograding is available to customers in the United States only.',
  // cosmetic condition, for a reader who builds their own system
  'ag-api': 'To send photos from your own system and get the grade back, read the [inphox Autograding API docs](https://autograding.inphox.net/api/docs). inphox Autograding is available to customers in the United States only.',
  // locks, IMEI, functional tests, erasure
  diag: 'inphox Diagnostics runs the IMEI, carrier, blacklist, Find My and MDM checks in one pass and keeps them on one record per device. [See inphox Diagnostics](/diagnostics); the Always Free plan includes 25 device checks a month.',
  // a reader comparing tools: show it on their own devices
  'diag-demo': 'To see these checks run on your own devices, [ask for an inphox Diagnostics demo](/contact).'
};
// Articles on these topics are about what a photo cannot show, so they never end with a grading call to action.
export const NOT_GRADING = ['Locks and IMEI', 'Testing', 'Erasure', 'Compliance'];
export const allowed = (topic, key) => key in CTAS && !(NOT_GRADING.includes(topic) && key.startsWith('ag'));
