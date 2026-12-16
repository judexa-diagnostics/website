import { Fragment } from 'react';
import { esHref } from '../i18n/translate.js';

/** A line of written copy where [words](/path) is a link. For copy kept in both languages (data-no-tr), so the link
 *  words and the address stay in the sentence; on a Spanish page the address is the Spanish page's. */
export default function Rich({ text, lang = 'en' }) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!m) return <Fragment key={i}>{part}</Fragment>;
    return <a key={i} href={(lang === 'es' && esHref(m[2])) || m[2]}>{m[1]}</a>;
  });
}
