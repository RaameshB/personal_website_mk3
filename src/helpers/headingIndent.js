const { parse } = require("node-html-parser");

// Matches Obsidian heading-level-indent plugin config (h1..h6 in px)
const INDENT_PX = [0, 30, 50, 70, 90, 110];

function addMarginLeft(el, px) {
  if (px <= 0) return;
  const prev = el.getAttribute("style");
  const rule = `margin-left:calc(${px}px * var(--h-indent-scale,1))`;
  el.setAttribute("style", prev ? `${prev.replace(/;?\s*$/, ";")}${rule}` : rule);
}

/**
 * Indent headings and their following sibling blocks inside <main class="content">
 * using treatHighestPresentHeadingAsH1, unless opted out via `no-heading-indent`
 * or `canvas-page`.
 */
function applyHeadingIndent(html) {
  if (!html || !html.includes("<main")) return html;
  const root = parse(html);
  const main = root.querySelector("main.content");
  if (!main) return html;

  const cls = main.getAttribute("class") || "";
  if (/\b(no-heading-indent|canvas-page)\b/.test(cls)) return html;

  const children = main.childNodes.filter(
    (node) => node.nodeType === 1 && node.tagName !== "HEADER"
  );

  let highestLevel = Infinity;
  for (const el of children) {
    const m = /^H([1-6])$/i.exec(el.tagName || "");
    if (m) highestLevel = Math.min(highestLevel, Number(m[1]));
  }
  if (!Number.isFinite(highestLevel)) return html;

  let currentIndent = 0;
  for (const el of children) {
    const m = /^H([1-6])$/i.exec(el.tagName || "");
    if (m) {
      const effectiveLevel = Math.max(1, Math.min(6, Number(m[1]) - (highestLevel - 1)));
      const headingIndent = INDENT_PX[effectiveLevel - 2] ?? 0;
      currentIndent = INDENT_PX[effectiveLevel - 1] ?? 0;
      addMarginLeft(el, headingIndent);
    } else {
      addMarginLeft(el, currentIndent);
    }
  }

  return root.toString();
}

module.exports = { applyHeadingIndent };
