// Word selection for the message box.
//
// A framed shell can swallow the browser's own double-click selection, so the
// gesture is completed here: a double click takes the word at the caret and a
// third click the whole message, while a selection the browser did make of its
// own is never touched.
//
// Nothing in this file touches the page. An earlier version laid the text out in
// an invisible copy of the field to work out the character under the pointer;
// that copy sat above the box at the top of the stack and could leave the field
// unclickable and impossible to paste into. It is gone, and no overlay of any
// kind may be put back: the field must always be the thing under the pointer.
const SEGMENTER =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "word" })
    : null;

export function selectUnderCaret(el, detail = 2) {
  // One click only places the caret — that is the browser's job, not ours.
  if (!el || detail < 2) return;
  const value = el.value || "";
  if (!value) return;

  // A third click means the whole message, the way it does everywhere else.
  if (detail >= 3) {
    el.setSelectionRange(0, value.length);
    return;
  }

  const start = el.selectionStart;
  const end = el.selectionEnd;
  if (start == null) return;
  // The browser selected something of its own — leave it be.
  if (start !== end) return;

  const [from, to] = wordRange(value, start);
  if (to > from) el.setSelectionRange(from, to);
}

// The word around a character, cut on the boundaries a browser uses — "didn't"
// and "well-known" stay whole, the comma after a word stays out of it.
function wordRange(value, at) {
  if (SEGMENTER) {
    for (const part of SEGMENTER.segment(value)) {
      if (part.isWordLike && part.index <= at && at < part.index + part.segment.length) {
        return [part.index, part.index + part.segment.length];
      }
    }
  }
  let from = at;
  let to = at;
  while (from > 0 && !/\s/.test(value[from - 1])) from -= 1;
  while (to < value.length && !/\s/.test(value[to])) to += 1;
  return [from, to];
}