import html2canvas from "html2canvas";

// Captures an offscreen DOM node to a PNG File for social sharing.
export async function buildShareImage(node, filename = "lies-buster-share.png") {
  const canvas = await html2canvas(node, { scale: 1, backgroundColor: null, useCORS: true });
  const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
  return new File([blob], filename, { type: "image/png" });
}

// Shares an image File via the native share sheet when supported (mobile),
// otherwise downloads it and opens the given social site (desktop fallback).
// Returns a user-facing hint string for the fallback case, or null if shared natively.
export async function shareImageCard(file, { text, title, fallbackUrl, fallbackHint }) {
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({ files: [file], text, title });
    return null;
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  URL.revokeObjectURL(url);
  window.open(fallbackUrl, "_blank", "noopener");
  return fallbackHint;
}