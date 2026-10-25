async function waitForImages(node) {
  const imgs = Array.from(node.querySelectorAll("img"));
  await Promise.all(imgs.map((img) => img.complete ? Promise.resolve() : new Promise((resolve) => {
    img.addEventListener("load", resolve, { once: true });
    img.addEventListener("error", resolve, { once: true });
  })));
}

export async function buildShareImage(node, filename = "lies-buster-share.png") {
  if (!node) throw new Error("The share card is not ready.");
  // Loaded on the first share, not when the results screen opens.
  const { default: html2canvas } = await import("html2canvas");
  await document.fonts?.ready;
  await waitForImages(node);
  const width = node.offsetWidth || 1080;
  const height = node.scrollHeight || node.offsetHeight || 1080;
  const canvas = await html2canvas(node, {
    scale: 1, backgroundColor: null, useCORS: true, logging: false,
    width, height, windowWidth: width, windowHeight: height,
    scrollX: 0, scrollY: 0,
    onclone: (document, card) => {
      // Capture outside the offscreen wrapper and any animated/clipping ancestors.
      document.body.appendChild(card);
      Object.assign(card.style, { position: "fixed", left: "0", top: "0", margin: "0", transform: "none", visibility: "visible", opacity: "1" });
    },
  });
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("The browser could not create the image.");
  return new File([blob], filename, { type: "image/png" });
}

// Whether the phone's share menu can really take THIS picture. It is the only
// route by which Instagram and Facebook accept an image, and it is refused
// outright inside a frame without the web-share permission (the builder preview)
// and in most in-app webviews — so it is asked before it is promised, instead of
// being offered and then failing with nothing to show for it.
export function canSendToShareSheet(file) {
  if (typeof navigator === "undefined" || !file || typeof navigator.share !== "function") return false;
  return typeof navigator.canShare !== "function" || Boolean(navigator.canShare({ files: [file] }));
}

// Called directly from a fresh click, with an ALREADY prepared image.
// File-only sharing stops social apps preferring a title/link over the actual card.
export function shareImageCard(file) {
  return navigator.share({ files: [file] });
}