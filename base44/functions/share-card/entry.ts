// The card a reader wants to put on Facebook, served as a page Facebook can read.
//
// Instagram and Facebook accept a picture from a web page only through the
// phone's own share menu — and that menu is refused in most in-app browsers
// (Chromium does not expose it in Android WebView at all, and the builder
// preview runs inside a frame without the web-share permission). Facebook has a
// second road that needs no menu: a link whose page carries og:image becomes a
// post that SHOWS that picture. So the card is uploaded, this page names it as
// its preview image, and Facebook's own share dialog is pointed at this page —
// the post carries the card itself, on any device.
//
// Public on purpose: Facebook's crawler fetches it with no session, and anyone
// who opens the post lands here. Because the page answers on the app's own
// address, nothing on it is taken from the link: the picture must come from this
// app's own storage folder, and the caption is fixed here. A stranger can
// therefore never make this address show wording or artwork of their choosing.

const APP_FALLBACK = "https://liesbuster.com";
const LOGO = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/efa7fb120_logo.png";
const DESCRIPTION = "Every message read for what it really says — and the wording behind each marker.";
// The caption is server-defined, never read from the query string: a page
// served on the app's own address must not carry wording a stranger chose.
const CAPTION = "Lies Buster — the honest read on any message";
// This app's own storage, and only inside this app's own folder. Uploaded cards
// land under the app id (base44.app/.../apps/<id>/files/..., or the older
// media.base44.com/images/public/<id>/ shape), so requiring the id in the path
// rules out another app's files and every third-party CDN.
const APP_ID = "6aafd5c24c489833c29eef62";
// The platform's own storage hosts only. The app id in the path below is what
// actually pins the picture to this app; this list just keeps the picture off
// every other site.
const OWN_HOSTS = ["base44.app", "base44.com"];

function escapeHtml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function allowedImage(value) {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") return false;
    if (!OWN_HOSTS.includes(parsed.hostname)) return false;
    return parsed.pathname.split("/").includes(APP_ID);
  } catch {
    return false;
  }
}

function pageUrl(origin, image) {
  return origin + "/functions/share-card?image=" + encodeURIComponent(image);
}

export default async function (req) {
  try {
    const origin = (req.headers.get("X-Base44-App-Url") || APP_FALLBACK).replace(/\/+$/, "");
    const requestUrl = new URL(req.url);
    let image = (requestUrl.searchParams.get("image") || "").trim();

    // Called by the app: hand back the address of the page, ready for Facebook.
    if (req.method !== "GET") {
      const body = await req.json().catch(() => ({}));
      image = String(body.image || "").trim();
      if (!allowedImage(image)) return Response.json({ error: "A card image is required." }, { status: 400 });
      return Response.json({ url: pageUrl(origin, image) });
    }

    // Called by Facebook's crawler, or by whoever opens the post.
    if (!allowedImage(image)) return new Response("Not found", { status: 404 });

    const safeCaption = escapeHtml(CAPTION);
    const safeImage = escapeHtml(image);
    const safeOrigin = escapeHtml(origin);
    const canonical = escapeHtml(pageUrl(origin, image));

    const page = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
      + '<meta name="viewport" content="width=device-width, initial-scale=1">'
      + '<title>' + safeCaption + '</title>'
      + '<meta property="og:type" content="article">'
      + '<meta property="og:site_name" content="Lies Buster">'
      + '<meta property="og:title" content="' + safeCaption + '">'
      + '<meta property="og:description" content="' + DESCRIPTION + '">'
      + '<meta property="og:image" content="' + safeImage + '">'
      + '<meta property="og:url" content="' + canonical + '">'
      + '<meta name="twitter:card" content="summary_large_image">'
      + '<meta name="twitter:title" content="' + safeCaption + '">'
      + '<meta name="twitter:description" content="' + DESCRIPTION + '">'
      + '<meta name="twitter:image" content="' + safeImage + '">'
      + '<style>body{margin:0;background:#fff;color:#0a0a0a;font-family:Arial,Helvetica,sans-serif;'
      + 'display:flex;justify-content:center;padding:28px 16px 48px}main{width:100%;max-width:460px;text-align:center}'
      + 'img.logo{width:132px;height:auto;margin:0 auto 18px;display:block}'
      + 'img.card{width:100%;border:1px solid #e5e7eb;border-radius:6px;display:block}'
      + 'h1{font-size:20px;line-height:1.3;margin:18px 0 6px}'
      + 'p{color:#737373;font-size:15px;line-height:1.6;margin:0 0 22px}'
      + 'a.cta{display:inline-block;background:#0a0a0a;color:#fff;text-decoration:none;font-weight:700;'
      + 'padding:14px 26px;border-radius:6px}</style></head><body><main>'
      + '<img class="logo" src="' + LOGO + '" alt="Lies Buster">'
      + '<img class="card" src="' + safeImage + '" alt="Lies Buster share card">'
      + '<h1>' + safeCaption + '</h1><p>' + DESCRIPTION + '</p>'
      + '<a class="cta" href="' + safeOrigin + '">Open Lies Buster</a>'
      + '</main></body></html>';

    return new Response(page, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=600" },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}