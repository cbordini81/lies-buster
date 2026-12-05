// Selection that does not depend on the browser's own double-click gesture.
//
// In a framed shell — the builder preview, an in-app browser — the native word
// selection can be suppressed, and a double-click on a pasted message leaves a
// bare caret where a word should be highlighted. The caret still lands exactly
// where the click happened, so the word is picked out from it here instead of
// being asked for again from the browser.
//
// When the browser did select something, nothing is touched: this only fills in
// the case where the gesture produced nothing.
const SEGMENTER =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "word" })
    : null;

export function selectUnderCaret(el, detail = 2) {
  // One click only places the caret — that is the browser's job, not ours.
  if (!el || detail < 2) return;
  const value = el.value || "";
  const start = el.selectionStart;
  const end = el.selectionEnd;
  // A third click means the whole message, the way it does everywhere else.
  // Checked before the guard below, because the second click of the same
  // gesture has already left a word selected.
  if (detail >= 3) {
    el.setSelectionRange(0, value.length);
    return;
  }
  // A real selection is already there — the browser did its job.
  if (start == null || start !== end) return;
  // The word is cut on the same boundaries a browser uses — "didn't" and
  // "well-known" stay whole, the comma after a word stays out of it.
  if (SEGMENTER) {
    for (const part of SEGMENTER.segment(value)) {
      if (part.isWordLike && part.index <= start && start < part.index + part.segment.length) {
        el.setSelectionRange(part.index, part.index + part.segment.length);
        return;
      }
    }
  }
  let from = start;
  let to = start;
  while (from > 0 && !/\s/.test(value[from - 1])) from -= 1;
  while (to < value.length && !/\s/.test(value[to])) to += 1;
  if (to > from) el.setSelectionRange(from, to);
}