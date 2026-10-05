import React from "react";
import ItalianSurface from "@/components/ItalianSurface";
export default function localize(children) {
  return React.createElement(ItalianSurface, null, children);
}