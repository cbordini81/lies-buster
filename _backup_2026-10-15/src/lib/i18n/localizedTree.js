import React from "react";
const normalize = (text) => text.replace(/\s+/g, " ").trim();
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
let lastCatalog;
let templates = [];
export function translateDisplay(text, catalog, depth = 0) {
  if (typeof text !== "string" || !catalog) return text;
  const key = normalize(text);
  const exact = catalog[key];
  if (exact) return text.replace(text.trim(), exact);
  if (lastCatalog !== catalog) {
    lastCatalog = catalog;
    templates = Object.entries(catalog).filter(([source]) => /\{\{v\d+\}\}/.test(source) && source.replace(/\{\{v\d+\}\}/g, "").length > 12).map(([source, target]) => {
      const slots = [...source.matchAll(/\{\{v(\d+)\}\}/g)].map((match) => match[1]);
      const pattern = source.split(/\{\{v\d+\}\}/g).map(escape).join("(.+?)");
      return { regex: new RegExp(`^${pattern}$`), target, slots };
    });
  }
  if (depth < 3) for (const { regex, target, slots } of templates) {
    const match = key.match(regex);
    if (match) return target.replace(/\{\{v(\d+)\}\}/g, (_, slot) => translateDisplay(match[slots.indexOf(slot) + 1], catalog, depth + 1));
  }
  return text;
}
export default function localizedTree(node, catalog) {
  if (typeof node === "string") return translateDisplay(node, catalog);
  if (Array.isArray(node)) return node.map((child) => localizedTree(child, catalog));
  if (!React.isValidElement(node) || node.props["data-no-translate"]) return node;
  const props = {};
  for (const key of ["title", "subtitle", "label", "placeholder", "alt", "aria-label"]) if (typeof node.props[key] === "string") props[key] = translateDisplay(node.props[key], catalog);
  for (const [key, value] of Object.entries(node.props)) if (React.isValidElement(value) || Array.isArray(value)) props[key] = localizedTree(value, catalog);
  if (node.props.children !== undefined) props.children = localizedTree(node.props.children, catalog);
  return React.cloneElement(node, props);
}