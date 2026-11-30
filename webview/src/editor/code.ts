// Syntax colors for fenced code blocks (Prism, MIT). Only adds spans around the code: the text,
// and with it caret and editing, stays exactly as written. Colors are in code.css.
import Prism from "prismjs";
// Core already knows html/xml, css, javascript. Order matters: "cpp" extends "c".
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-python";
import "prismjs/components/prism-java";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "prismjs/components/prism-csharp";
import "prismjs/components/prism-go";
import "prismjs/components/prism-rust";
import "prismjs/components/prism-json";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-yaml";
import "prismjs/components/prism-sql";
import "./code.css";
import { icons } from "../icons";
import type { VNode } from "./vdom";

/** Token kinds that code.css colors; others fall back to an alias ("function-variable" -> "function"). */
const colored = new Set([
  "comment", "prolog", "doctype", "keyword", "builtin", "class-name", "function", "string", "char",
  "regex", "number", "boolean", "constant", "operator", "tag", "attr-name", "attr-value", "property",
]);

/**
 * Colors the text of `parts` as one piece of code, so comments and strings may span lines. Other
 * nodes (line prefixes inside lists or quotes) stay where they are. `language` is the first word
 * of the info string ("ts", "python"); unknown or missing: unchanged.
 */
export function highlightCode(parts: VNode[], language: string | undefined): VNode[] {
  const grammar = language ? Prism.languages[language.toLowerCase()] : undefined;
  if (!grammar) return parts;
  const runs: { kind?: string; text: string }[] = [];
  try {
    flatten(Prism.tokenize(parts.filter((part) => typeof part === "string").join(""), grammar), undefined, runs);
  } catch {
    return parts;
  }
  // Cut the colored runs back along the text pieces.
  const result: VNode[] = [];
  let run = 0;
  let used = 0;
  for (const part of parts) {
    if (typeof part !== "string") {
      result.push(part);
      continue;
    }
    for (let rest = part.length; rest > 0; ) {
      const { kind, text } = runs[run];
      const piece = text.slice(used, used + rest);
      result.push(kind ? { type: `code-${kind}`, children: [piece] } : piece);
      used += piece.length;
      rest -= piece.length;
      if (used === text.length) {
        run++;
        used = 0;
      }
    }
  }
  return result;
}

/** Token tree -> flat runs; the innermost colored kind wins. */
function flatten(stream: Prism.TokenStream, kind: string | undefined, runs: { kind?: string; text: string }[]): void {
  if (typeof stream === "string") {
    if (stream) runs.push({ kind, text: stream });
  } else if (stream instanceof Prism.Token) {
    const own = colored.has(stream.type)
      ? stream.type
      : [stream.alias ?? []].flat().find((alias) => colored.has(alias));
    flatten(stream.content, own ?? kind, runs);
  } else {
    for (const item of stream) flatten(item, kind, runs);
  }
}

/**
 * On a hovered code block: its language small at the top left and a copy button at the top right.
 * Both live outside the editable text (like html-pen.ts), so they never end up in the Markdown.
 */
export function setupCodeTools(editor: HTMLElement, paper: HTMLElement): void {
  const tools = document.createElement("div");
  tools.className = "code-tools";
  tools.hidden = true;
  const label = document.createElement("span");
  label.className = "code-language";
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "code-copy";
  copy.title = "Copy code";
  copy.setAttribute("aria-label", "Copy code");
  copy.innerHTML = icons.copy;
  tools.append(label, copy);
  paper.append(tools);

  let block: HTMLElement | null = null;
  // Hidden when the pointer leaves the paper or the page scrolls (the position would be stale).
  const hide = () => (tools.hidden = true);

  paper.addEventListener("pointermove", (event) => {
    if (copy.contains(event.target as Node)) return;
    block =
      event.target instanceof Element && editor.contains(event.target)
        ? event.target.closest<HTMLElement>('[data-syntax="fenced_code_block"]')
        : null;
    if (!block) return hide();
    const box = block.getBoundingClientRect();
    tools.style.top = `${box.top}px`;
    tools.style.left = `${box.left}px`;
    tools.style.width = `${box.width}px`;
    // The opening line "```python": its first word after the fence.
    label.textContent = /(?:`{3,}|~{3,})[ \t]*([^\s`{]*)/.exec(block.textContent ?? "")?.[1] ?? "";
    // While a fence line shows its source, the label would cover it.
    label.hidden = !label.textContent || block.querySelector(":scope > [data-active]") !== null;
    tools.hidden = false;
  });
  paper.addEventListener("pointerleave", hide);
  window.addEventListener("scroll", hide, true);

  // mousedown is cancelled so the editor keeps its focus and caret.
  copy.addEventListener("mousedown", (event) => event.preventDefault());
  copy.addEventListener("click", () => {
    const content = block?.querySelector('[data-syntax="code_fence_content"]');
    // Without the hidden line prefixes of lists and quotes ("> ", indentation).
    const code = content?.cloneNode(true) as HTMLElement | undefined;
    code?.querySelectorAll('[data-syntax="marker"], [data-syntax="indent"]').forEach((prefix) => prefix.remove());
    void navigator.clipboard.writeText(code?.textContent?.replace(/\n$/, "") ?? "").then(() => {
      copy.innerHTML = icons.check;
      copy.title = "Copied";
      setTimeout(() => {
        copy.innerHTML = icons.copy;
        copy.title = "Copy code";
      }, 1200);
    });
  });
}
