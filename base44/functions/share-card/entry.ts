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
// who opens the post lands here. Nothing but the card, its caption and the
// app's own address is ever echoed back.

const APP_FALLBACK = "https://liesbuster.com";
const LOGO = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/efa7fb120_logo.png";
const DESCRIPTION = "Every message read for what it really says — 25 parameters, one honest verdict.";
// Only the app's own storage may be named as the preview image, so this page can
// never be used to lend a Facebook post someone else's artwork.
const ALLOWED_HOSTS = ["base44.com", "wixstatic.com", "liesbuster.com"];

function escapeHtml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function allowedImage(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && ALLOWED_HOSTS.some((host) => parsed.hostname === host || parsed.hostname.endsWith("." + host));
  } catch {
    return false;
  }
}

function pageUrl(origin, image, title) {
  return origin + "/functions/share-card?image=" + encodeURIComponent(image) + "&title=" + encodeURIComponent(title.slice(0, 140));
}

export default async function (req) {
  try {
    const origin = (req.headers.get("X-Base44-App-Url") || APP_FALLBACK).replace(/\/+$/, "");
    const requestUrl = new URL(req.url);
    let image = (requestUrl.searchParams.get("image") || "").trim();
    let title = (requestUrl.searchParams.get("title") || "").trim();

    // Called by the app: hand back the address of the page, ready for Facebook.
    if (req.method !== "GET") {
      const body = await req.json().catch(() => ({}));
      image = String(body.image || "").trim();
      title = String(body.title || "").trim();
      if (!allowedImage(image)) return Response.json({ error: "A card image is required." }, { status: 400 });
      return Response.json({ url: pageUrl(origin, image, title) });
    }

    // Called by Facebook's crawler, or by whoever opens the post.
    if (!allowedImage(image)) return new Response("Not found", { status: 404 });

    const safeTitle = escapeHtml(title.slice(0, 140) || "Lies Buster");
    const safeImage = escapeHtml(image);
    const safeOrigin = escapeHtml(origin);
    const canonical = escapeHtml(pageUrl(origin, image, title));

    const page = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
      + '<meta name="viewport" content="width=device-width, initial-scale=1">'
      + '<title>' + safeTitle + '</title>'
      + '<meta property="og:type" content="article">'
      + '<meta property="og:site_name" content="Lies Buster">'
      + '<meta property="og:title" content="' + safeTitle + '">'
      + '<meta property="og:description" content="' + DESCRIPTION + '">'
      + '<meta property="og:image" content="' + safeImage + '">'
      + '<meta property="og:url" content="' + canonical + '">'
      + '<meta name="twitter:card" content="summary_large_image">'
      + '<meta name="twitter:title" content="' + safeTitle + '">'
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
      + '<img class="card" src="' + safeImage + '" alt="' + safeTitle + '">'
      + '<h1>' + safeTitle + '</h1><p>' + DESCRIPTION + '</p>'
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