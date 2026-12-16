// Printing inside the store app.
//
// A web view refuses window.open, so the four print modules — a natal chart, a
// full moon, a synastry, a twin flames reading — could not open the page they
// compose, and the person was told to "allow popups" in an app that has no such
// setting. The shells print the finished document themselves: the iOS shell
// injects window.LiesBusterPrint, native/bridge.js builds the same object for
// Android, and each hands the HTML to the phone's own print sheet — AirPrint, a
// printer on the network, or Save as PDF.
//
// The website has no such object, so printHtml answers false there and every
// module keeps its popup exactly as it was.
export function printHtml(html) {
  if (typeof window === "undefined" || !html) return false;
  const bridge = window.LiesBusterPrint;
  if (!bridge || typeof bridge.html !== "function") return false;
  try {
    return bridge.html(html) !== false;
  } catch (e) {
    return false;
  }
}