import { base44 } from "@/api/base44Client";

// Facebook takes a picture from a web page two ways: through the phone's own
// share menu, or as the preview image of a link. The menu is refused in most
// in-app browsers — Chromium does not expose it in Android WebView at all, and
// the builder preview runs inside a frame without the web-share permission — so
// this second road is what puts the picture in the post on every device: the
// card is uploaded, a page names it as its preview image, and Facebook's own
// share dialog is pointed at that page.
//
// The blank tab is opened inside the tap, before anything is awaited: after the
// upload and the round trip the browser would no longer count this as the
// reader's own click and would block it.
export async function shareCardToFacebook(file, title = "") {
  const tab = window.open("", "_blank");
  if (tab) tab.opener = null;

  try {
    // Stored publicly, so Facebook's crawler can fetch it: anyone with the link
    // can open the card, which is the point of posting it.
    const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
    // Only the picture is named: the page's caption is fixed server-side, so a
    // shared link can never carry wording chosen for the app's own address.
    const { data } = await base44.functions.invoke("share-card", { image: file_url });
    if (!data?.url) throw new Error("The card page could not be prepared.");
    const target = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(data.url)}`;
    if (tab) tab.location.replace(target);
    else window.location.assign(target);
    return target;
  } catch (error) {
    tab?.close();
    throw error;
  }
}