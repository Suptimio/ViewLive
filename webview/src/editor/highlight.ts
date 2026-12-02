// Syntax colors for fenced code blocks (Lezer, MIT). Only adds spans around the code: the text,
// and with it caret and editing, stays exactly as written. Colors are in code.css.
import type { Parser } from "@lezer/common";
import { highlightTree, tagHighlighter, tags as t } from "@lezer/highlight";
import { parser as cppParser } from "@lezer/cpp";
import { parser as cssParser } from "@lezer/css";
import { parser as goParser } from "@lezer/go";
import { parser as htmlParser } from "@lezer/html";
import { parser as javaParser } from "@lezer/java";
import { parser as jsParser } from "@lezer/javascript";
import { parser as jsonParser } from "@lezer/json";
import { parser as pythonParser } from "@lezer/python";
import { parser as rustParser } from "@lezer/rust";
import { parser as xmlParser } from "@lezer/xml";
import { parser as yamlParser } from "@lezer/yaml";
// Without a Lezer grammar of their own: CodeMirror's SQL grammar and its stream modes (all MIT).
import { StandardSQL } from "@codemirror/lang-sql";
import { StreamLanguage } from "@codemirror/language";
import { csharp } from "@codemirror/legacy-modes/mode/clike";
import { shell } from "@codemirror/legacy-modes/mode/shell";
import type { VNode } from "./vdom";

const tsParser = jsParser.configure({ dialect: "ts" });
const bashParser = StreamLanguage.define(shell).parser;
const csharpParser = StreamLanguage.define(csharp).parser;

/** Info string word ("ts", "python") -> parser. C has no grammar of its own; C++ covers it. */
const parsers: Record<string, Parser> = {
  html: htmlParser,
  xml: xmlParser,
  svg: xmlParser,
  css: cssParser,
  javascript: jsParser,
  js: jsParser,
  typescript: tsParser,
  ts: tsParser,
  python: pythonParser,
  py: pythonParser,
  java: javaParser,
  c: cppParser,
  cpp: cppParser,
  csharp: csharpParser,
  cs: csharpParser,
  go: goParser,
  rust: rustParser,
  json: jsonParser,
  bash: bashParser,
  sh: bashParser,
  shell: bashParser,
  yaml: yamlParser,
  yml: yamlParser,
  sql: StandardSQL.language.parser,
};

/** Lezer tags -> the token kinds code.css colors (a tag also matches its more specific ones). */
const highlighter = tagHighlighter([
  { tag: t.comment, class: "comment" },
  { tag: [t.documentMeta, t.processingInstruction], class: "doctype" },
  { tag: t.keyword, class: "keyword" },
  { tag: [t.tagName, t.angleBracket], class: "tag" },
  { tag: t.string, class: "string" },
  { tag: t.regexp, class: "regex" },
  { tag: t.attributeValue, class: "attr-value" },
  { tag: t.attributeName, class: "attr-name" },
  { tag: t.number, class: "number" },
  { tag: t.bool, class: "boolean" },
  { tag: [t.null, t.atom, t.constant(t.name)], class: "constant" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], class: "function" },
  { tag: t.propertyName, class: "property" },
  { tag: [t.typeName, t.className, t.namespace], class: "class-name" },
  { tag: t.standard(t.name), class: "builtin" },
  { tag: t.operator, class: "operator" },
]);

/**
 * Colors the text of `parts` as one piece of code, so comments and strings may span lines. Other
 * nodes (line prefixes inside lists or quotes) stay where they are. `language` is the first word
 * of the info string ("ts", "python"); unknown or missing: unchanged.
 */
export function highlightCode(parts: VNode[], language: string | undefined): VNode[] {
  const parser = language ? parsers[language.toLowerCase()] : undefined;
  if (!parser) return parts;
  const code = parts.filter((part) => typeof part === "string").join("");
  // Colored ranges in order; the gaps between them stay plain text.
  const runs: { kind?: string; text: string }[] = [];
  let end = 0;
  highlightTree(parser.parse(code), highlighter, (from, to, classes) => {
    if (from > end) runs.push({ text: code.slice(end, from) });
    runs.push({ kind: classes.split(" ")[0], text: code.slice(from, to) });
    end = to;
  });
  if (end < code.length) runs.push({ text: code.slice(end) });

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
