// Selection that does not depend on the browser's own double-click gesture.
//
// Inside a framed shell — the builder preview, an in-app browser — the native
// word selection can be swallowed, and the box is then left holding a bare caret
// where a word should be highlighted. Worse, such a shell can also stop the
// caret from moving at all, so the click position has to be worked out from the
// pointer itself rather than read off the field.
//
// So a double click is resolved in three steps: the browser's own selection is
// left alone when it made one; otherwise the word is taken at the caret when the
// click moved it; and when the caret never moved, the character under the
// pointer is found by measuring the text in a hidden copy of the field.
const SEGMENTER =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "word" })
    : null;

// Where the field stood before the gesture: it is what tells a real browser
// selection apart from one this code left behind on an earlier click.
const BEFORE = new WeakMap();

export function noteCaret(el) {
  if (el) BEFORE.set(el, [el.selectionStart, el.selectionEnd]);
}

export function selectUnderCaret(el, detail = 2, point = null) {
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

  const before = BEFORE.get(el);
  const moved = !before || before[0] !== start || before[1] !== end;
  // The browser selected something of its own this time — leave it be.
  if (start !== end && moved) return;

  let at = start;
  if (!moved && point) {
    const fromPoint = offsetAtPoint(el, point.x, point.y);
    if (fromPoint != null) at = fromPoint;
  }

  const [from, to] = wordRange(value, at);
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

// The character under the pointer. The field cannot answer this itself, so the
// text is laid out once in an invisible copy with the same measurements, the
// pointer is asked where it falls inside that copy, and the copy is thrown away
// before anything is painted.
function offsetAtPoint(el, x, y) {
  const fromPoint = document.caretRangeFromPoint || document.caretPositionFromPoint;
  if (!fromPoint) return null;
  const cs = getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  const mirror = document.createElement("div");
  const s = mirror.style;
  s.position = "fixed";
  s.left = `${rect.left}px`;
  s.top = `${rect.top}px`;
  s.width = `${el.clientWidth}px`;
  s.height = `${el.clientHeight}px`;
  s.overflow = "hidden";
  s.whiteSpace = "pre-wrap";
  s.wordWrap = "break-word";
  s.boxSizing = "border-box";
  s.borderWidth = cs.borderWidth;
  s.borderStyle = "solid";
  s.borderColor = "transparent";
  s.padding = cs.padding;
  s.fontFamily = cs.fontFamily;
  s.fontSize = cs.fontSize;
  s.fontWeight = cs.fontWeight;
  s.fontStyle = cs.fontStyle;
  s.lineHeight = cs.lineHeight;
  s.letterSpacing = cs.letterSpacing;
  s.textAlign = cs.textAlign;
  s.color = "transparent";
  s.background = "transparent";
  s.opacity = "0";
  s.zIndex = "2147483647";
  mirror.textContent = el.value;
  document.body.appendChild(mirror);
  mirror.scrollTop = el.scrollTop;
  let offset = null;
  const range = document.caretRangeFromPoint
    ? document.caretRangeFromPoint(x, y)
    : null;
  const position = !range && document.caretPositionFromPoint
    ? document.caretPositionFromPoint(x, y)
    : null;
  const node = range ? range.startContainer : position ? position.offsetNode : null;
  const at = range ? range.startOffset : position ? position.offset : null;
  if (node === mirror.firstChild && at != null) offset = at;
  document.body.removeChild(mirror);
  return offset;
}