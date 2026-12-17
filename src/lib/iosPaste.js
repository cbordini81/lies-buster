// The iPhone's clipboard, and the one route it always allows.
//
// A web page on iOS is never guaranteed a clipboard read. Safari asks the
// person's permission every single time and the app's own web view often
// refuses the read outright, so a control that depends on that read is a
// control that looks broken on an iPhone — which is exactly how it looked.
//
// The route iOS never takes away is its own edit menu: long-press a field and
// Paste is there. So the paste controls try the read first, and when the phone
// refuses, they open that menu instead of leaving the person at a dead end.
// Opening it has to happen inside the tap that started it, which is why the
// focus lives in this module and is called straight from the handler.

export function isIOSDevice() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  // An iPad on iPadOS 13 and later reports itself as a Mac. The number of touch
  // points is what gives it away.
  const iPadAsMac =
    /Macintosh/.test(ua) &&
    (navigator.maxTouchPoints || 0) > 1;
  return /iPad|iPhone|iPod/.test(ua) || iPadAsMac;
}

// Always resolves to a string. A refusal is not an error worth reporting: the
// caller moves on to the menu instead.
export async function readCopiedText() {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.readText) {
      const text = await navigator.clipboard.readText();
      return typeof text === "string" ? text : "";
    }
  } catch (e) {
    // Refused, or the system's own bubble was dismissed.
  }
  return "";
}

// Puts the caret in the message box and brings the keyboard up, so iOS's Paste
// menu appears over it. Called from inside a tap: a focus outside one would not
// raise the keyboard.
export function focusMessageBox(id = "message-text") {
  if (typeof document === "undefined") return false;
  const field = document.getElementById(id);
  if (!field) return false;
  // Scrolled into view on purpose: the keyboard rises over the bottom of the
  // screen, and a field left behind it would be focused but invisible.
  try {
    field.focus();
  } catch (e) {
    return false;
  }
  // At the end of what is already there, which is where a paste belongs.
  try {
    const end = field.value.length;
    field.setSelectionRange(end, end);
  } catch (_) { /* not every field supports a range */ }
  return true;
}