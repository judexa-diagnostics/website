// Put text into a page without letting the text change meaning.
// String.replace reads "$&", "$'", "$`" and "$$" inside its replacement text as instructions; page words that
// contain a dollar sign must be inserted exactly as written, so the replacement is given as a function.

/** `text` with the first match of `pattern` replaced by `value`, exactly as written. */
export const replaceFirst = (text, pattern, value) => text.replace(pattern, () => value);
