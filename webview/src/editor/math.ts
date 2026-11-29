// Math in Markdown: "$a^2$" in the text, "$$ ... $$" as a block, rendered with KaTeX (MIT).
// Finding it (markdown.ts) and drawing it (preview.ts) both live here.
import katex from "katex";
// Into the document: KaTeX's fonts (@font-face only works there, not in shadow roots) and the
// rules for the "$" markers in the text.
import "katex/dist/katex.min.css";
import "./math.css";
import katexStyle from "katex/dist/katex.min.css?inline";
import ownStyle from "./math.css?inline";
import type { VNode } from "./vdom";

/** CSS for inside a formula preview's shadow root (preview.ts). */
export const mathStyle = katexStyle + ownStyle;

/**
 * "$$...$$", or "$...$" by the rules of GitHub and Pandoc, so prices stay text ("10$ und 20$",
 * "$5 und $10"): no space right inside the dollars, no digit right after the closing one.
 * "\$" never counts: the parser makes it an escape node, so it is never part of the text here.
 * No "`" inside, and "`...`" is skipped as a whole: that is code ("$5 und `$code$`").
 */
const math = /`[^`\n]*`|\$\$([^$`]+?)\$\$|\$(?![\s$])([^$\n`]*?[^\s\\$`])\$(?!\d)/g;

/** Nodes whose text is never math. */
const noMath = new Set(["code_span", "html_inline", "inline_link"]);

/**
 * Text -> text with math nodes. The parser's own "latex_block" ignores the rules above
 * (it took "$ und 20$" for math), so markdown.ts hands those over as plain text.
 */
export function findMath(nodes: VNode[]): VNode[] {
  const merged: VNode[] = [];
  for (const node of nodes) {
    const last = merged.at(-1);
    if (typeof node === "string" && typeof last === "string") merged[merged.length - 1] = last + node;
    else merged.push(node);
  }
  return merged.flatMap((node): VNode[] => {
    if (typeof node !== "string") {
      if (!noMath.has(node.type) && !node.preview) node.children = findMath(node.children);
      return [node];
    }
    const parts: VNode[] = [];
    let offset = 0;
    for (const match of node.matchAll(math)) {
      // Code: stays text (it is part of the next text slice).
      if (match[0].startsWith("`")) continue;
      if (match.index > offset) parts.push(node.slice(offset, match.index));
      const display = match[1] !== undefined;
      const delimiter = display ? "$$" : "$";
      const tex = match[1] ?? match[2] ?? "";
      parts.push({
        type: "math",
        children: [
          { type: "marker", children: [delimiter] },
          tex,
          { type: "marker", children: [delimiter] },
        ],
        preview: { kind: "math", tex, display },
      });
      offset = match.index + match[0].length;
    }
    if (offset < node.length) parts.push(node.slice(offset));
    return parts;
  });
}

/**
 * Draws the formula. Fail-safe: anything KaTeX can't draw (a typo, an unknown command, text that
 * only looked like math) stays exactly as written, never a crash. The reason shows on hover.
 */
export function renderMath(output: HTMLElement, tex: string, display: boolean): void {
  try {
    katex.render(tex, output, { displayMode: display, throwOnError: true });
  } catch (error) {
    const delimiter = display ? "$$" : "$";
    output.replaceChildren(`${delimiter}${tex}${delimiter}`);
    output.classList.add("math-invalid");
    output.title = error instanceof Error ? error.message : String(error);
  }
}
