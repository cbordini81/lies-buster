import React from "react";
// Render-layer localization (ItalianSurface/localizedTree) was too expensive —
// it walked and cloned the entire React tree on every render of every component,
// freezing the app. localize() is now a pass-through; use t() from useLanguage()
// for string translations instead.
export default function localize(children) {
  return children;
}