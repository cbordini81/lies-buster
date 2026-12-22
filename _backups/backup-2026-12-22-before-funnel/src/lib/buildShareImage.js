async function waitForImages(node) {
  const imgs = Array.from(node.querySelectorAll("img"));
  await Promise.all(imgs.map((img) => img.complete ? Promise.resolve() : new Promise((resolve) => {
    img.addEventListener("load", resolve, { once: true });
    img.addEventListener("error", resolve, { once: true });
  })));
}

// Where the rendered card actually ends. A card can grow well past the square it
// starts from — a whole reading, not a headline — so the height to capture is
// MEASURED from the layout rather than taken from the card's own box: the box,
// the content that scrolls through it and the deepest visible descendant are all
// weighed, and the tallest wins. The last line of a brief therefore always falls
// inside the picture, never past its bottom edge.
function renderedHeight(node) {
  const box = node.getBoundingClientRect();
  let bottom = box.bottom;
  node.querySelectorAll("*").forEach((child) => {
    const rect = child.getBoundingClientRect();
    if (rect.height > 0 && rect.bottom > bottom) bottom = rect.bottom;
  });
  return Math.ceil(Math.max(box.height, node.scrollHeight, bottom - box.top));
}

export async function buildShareImage(node, filename = "lies-buster-share.png") {
  if (!node) throw new Error("The share card is not ready.");
  // Loaded on the first share, not when the results screen opens.
  const { default: html2canvas } = await import("html2canvas");
  await document.fonts?.ready;
  await waitForImages(node);
  const width = node.offsetWidth || 1080;
  const height = renderedHeight(node) || node.offsetHeight || 1080;
  const canvas = await html2canvas(node, {
    scale: 1, backgroundColor: null, useCORS: true, logging: false,
    width, height, windowWidth: width, windowHeight: height,
    x: 0, y: 0, scrollX: 0, scrollY: 0,
    onclone: (document, card) => {
      // Capture outside the offscreen wrapper and any animated/clipping ancestor,
      // at the top left of the capture window. The card is then pinned to exactly
      // the measured box, so its background covers all of it and its last line
      // sits inside the canvas instead of past the edge.
      document.body.appendChild(card);
      Object.assign(card.style, {
        position: "absolute", left: "0", top: "0", margin: "0",
        width: `${width}px`, height: `${height}px`, minHeight: "0",
        overflow: "visible", transform: "none", visibility: "visible", opacity: "1",
      });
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