// The Markdown editor core: renders the source with tree-sitter, maps DOM edits back to the
// Markdown text and keeps the extension host's document in sync.
import { postToHost, onHostMessage, showFatalError, type EditMessage } from "../host/host";
import { readEditorText, readSelection, restoreSelection, revealSyntax, sourceOffset } from "./selection";
import { patch } from "./vdom";
import { setupDetails } from "./details";
import { editTable, type TableEdit } from "../actions/table";
import { delays } from "../delays";
import type { EditorContext, EditorSelection } from "../actions/types";
import type { createMarkdown } from "./markdown";

type Markdown = Awaited<ReturnType<typeof createMarkdown>>;

/** Start of a list item: indentation, "-" / "+" / "*" or "1." / "1)", spacing, task box. */
const listItem = /^([ \t]*)(?:([-+*])|(\d{1,9})([.)]))([ \t]+)(\[[ xX]\][ \t]+)?/;

/**
 * Turns `editor` into the Markdown editor and returns the API the tool actions use.
 *
 * The editor's text is exactly the Markdown source (markers are spans that CSS hides), so a text
 * offset in the DOM is a source offset. The browser never edits the DOM itself: every input is
 * turned into a change of the source, which is then re-rendered.
 */
export function createEditor(editor: HTMLElement, markdown: Markdown): EditorContext {
  const details = setupDetails(editor);
  let health: "ready" | "failed" = "ready";
  let pendingSend: number | undefined;
  let pendingEdit: EditMessage | undefined;
  /** Texts sent to the host whose echo (a "document" message) has not come back yet. */
  const outgoingTexts: string[] = [];
  let currentSource = "";
  let documentVersion = 0;
  /** Start offset of the line that shows its markers (the caret's line), -1 for none. */
  let renderedActiveLine = -1;
  /** A table cell has the focus: the table keeps rendering, no line switches to its source. */
  let tableCellEditing = false;

  /** Removes the placeholders before a re-render (see ensureCaretPlaceholder). */
  function removeCaretPlaceholders(): void {
    for (const placeholder of editor.querySelectorAll("[data-caret-placeholder]")) {
      placeholder.remove();
    }
  }

  /**
   * An empty line has no text node the caret could sit in. A zero-width span (not part of the
   * source, see selection.ts) gives it one: at `offset`, or at the end after a final line break.
   */
  function ensureCaretPlaceholder(source: string, offset?: number): void {
    const position = offset ?? (source.endsWith("\n") ? source.length : undefined);
    if (position === undefined) return;
    const lineStart = source.lastIndexOf("\n", position - 1) + 1;
    const lineEndIndex = source.indexOf("\n", position);
    const lineEnd = lineEndIndex === -1 ? source.length : lineEndIndex;
    if (source.slice(lineStart, lineEnd).trim() !== "") return;

    let thematicBreak: HTMLElement | null = null;
    if (lineStart > 0 && lineEnd < source.length) {
      const previousLineEnd = lineStart - 1;
      const previousLineStart = source.lastIndexOf("\n", previousLineEnd - 1) + 1;
      const previousLine = source.slice(previousLineStart, previousLineEnd);
      if (/^[ \t]{0,3}(?:-[ \t]*){3,}$/.test(previousLine)) {
        thematicBreak =
          [...editor.querySelectorAll<HTMLElement>('[data-syntax="thematic_break"]')].find(
            (element) => {
              const range = document.createRange();
              range.selectNodeContents(editor);
              range.setEndBefore(element);
              return range.toString().length === previousLineStart;
            },
          ) ?? null;
      }
    }

    const placeholder = document.createElement("span");
    placeholder.dataset.caretPlaceholder = "";
    placeholder.dataset.caretOffset = String(position);
    placeholder.setAttribute("aria-hidden", "true");
    placeholder.textContent = "\u200b";

    if (thematicBreak?.parentNode) {
      placeholder.dataset.caretBlock = "";
      thematicBreak.parentNode.insertBefore(placeholder, thematicBreak.nextSibling);
      return;
    }

    if (position === source.length) {
      editor.append(placeholder);
      return;
    }

    let remaining = position;
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!(node instanceof Text)) continue;
      if (remaining > node.length) {
        remaining -= node.length;
        continue;
      }
      // At a line start: after the elements that end with that line break, or a code block (its
      // node includes the "\n" after the closing fence) would grow by the empty line. Elements
      // without text after it (empty indentation inside lists) don't count.
      let end: Node = node;
      const textFollows = (from: Node) => {
        for (let next = from.nextSibling; next; next = next.nextSibling) if (next.textContent) return true;
        return false;
      };
      if (remaining === node.length && node.data.endsWith("\n")) {
        while (!textFollows(end) && end.parentNode && end.parentNode !== editor) end = end.parentNode;
      }
      const before = remaining === node.length ? end.nextSibling : node.splitText(remaining);
      end.parentNode?.insertBefore(placeholder, before);
      return;
    }
    editor.append(placeholder);
  }

  /** Renders `source` (default: the editor's current text) and puts the selection back. */
  function update(source = readEditorText(editor), selection = readSelection(editor)): void {
    removeCaretPlaceholders();
    const activeOffset = document.activeElement === editor ? selection?.focus : undefined;
    patch(editor, markdown(source, activeOffset));
    details.sync();
    currentSource = source;
    ensureCaretPlaceholder(source, selection?.focus);
    if (selection) {
      selection = {
        anchor: Math.min(selection.anchor, source.length),
        focus: Math.min(selection.focus, source.length),
      };
      restoreSelection(editor, selection);
    }
    renderedActiveLine =
      activeOffset === undefined ? -1 : source.lastIndexOf("\n", activeOffset - 1) + 1;
    revealSyntax(editor);
    if (selection) restoreSelection(editor, selection);
  }

  /** Debounced: edits within `delays.editSend` become one message, based on the first one's text. */
  function sendEdit(previousText: string, text: string): void {
    if (pendingEdit) pendingEdit.text = text;
    else pendingEdit = { type: "edit", previousText, text };
    window.clearTimeout(pendingSend);
    pendingSend = window.setTimeout(() => {
      pendingSend = undefined;
      if (pendingEdit) {
        outgoingTexts.push(pendingEdit.text);
        postToHost(pendingEdit);
      }
      pendingEdit = undefined;
    }, delays.editSend);
  }

  /** A change made here: render it and send it to the host. */
  function localChange(source = readEditorText(editor), selection = readSelection(editor)): void {
    if (editor.contentEditable !== "true") return;
    const previousText = currentSource;
    if (source === previousText) return;
    update(source, selection);
    sendEdit(previousText, source);
  }

  /** Shows a fatal error instead of the document; editing stops. */
  function fail(error: unknown): void {
    health = "failed";
    showFatalError(editor, error, "Markdown editor failed.");
  }

  /** Replaces source[start, end) with `text` and puts the caret at `caret`. */
  function replaceText(start: number, end: number, text: string, caret = start + text.length): void {
    const source = currentSource;
    try {
      localChange(source.slice(0, start) + text + source.slice(end), {
        anchor: caret,
        focus: caret,
      });
    } catch (error) {
      fail(error);
    }
  }

  /** Replaces the selection with `text` (typing, pasting, deleting with ""). */
  function insertText(text: string): void {
    if (editor.contentEditable !== "true") return;
    const selection = readSelection(editor);
    if (!selection) return;
    const start = Math.min(selection.anchor, selection.focus);
    const end = Math.max(selection.anchor, selection.focus);
    replaceText(start, end, text);
  }

  /** Enter: continues a list item with the next marker, leaves quotes and empty list items. */
  function insertParagraph(): void {
    const selection = readSelection(editor);
    if (!selection) {
      insertText("\n");
      return;
    }

    const start = Math.min(selection.anchor, selection.focus);
    const end = Math.max(selection.anchor, selection.focus);
    const lineStart = currentSource.lastIndexOf("\n", start - 1) + 1;
    const nextLineBreak = currentSource.indexOf("\n", start);
    const lineEnd = nextLineBreak === -1 ? currentSource.length : nextLineBreak;
    const line = currentSource.slice(lineStart, lineEnd);
    // A quote is not continued: the new line starts outside of it.
    const quote = line.match(/^[ \t]{0,3}>/);
    if (quote && start >= lineStart + quote[0].length) {
      insertText("\n\n");
      return;
    }
    const item = line.match(listItem);
    // Not in a list item, or the caret is in front of its text: a plain new line.
    if (!item || start < lineStart + item[0].length) {
      insertText("\n");
      return;
    }
    // Enter in an empty item leaves the list: the marker goes.
    if (start === end && !line.slice(item[0].length).trim()) {
      autoItem = undefined;
      const blank = blankLineAbove(lineStart);
      replaceText(lineStart, lineEnd, blank, lineStart + blank.length);
      return;
    }
    // The next item: same indentation and marker, the next number, an open task box.
    const [, indent, bullet, number, delimiter, space, task] = item;
    const marker = bullet ?? `${Number(number) + 1}${delimiter}`;
    const prefix = `${indent}${marker}${space}${task ? "[ ] " : ""}`;
    replaceText(start, end, `\n${prefix}`);
    autoItem = { start: start + 1, prefix };
  }

  /** Item just made by Enter: removed again when the caret leaves it still empty. */
  let autoItem: { start: number; prefix: string } | undefined;
  /** Removes `autoItem` once the caret (at `caret`) has left it while it is still empty. */
  function dropEmptyAutoItem(caret: number | undefined): void {
    if (!autoItem) return;
    const { start, prefix } = autoItem;
    const lineEnd = currentSource.indexOf("\n", start);
    const line = currentSource.slice(start, lineEnd === -1 ? currentSource.length : lineEnd);
    // Still on that line, typing in it: keep watching.
    if (caret !== undefined && caret >= start && caret <= start + line.length) return;
    autoItem = undefined;
    if (line !== prefix || currentSource[start - 1] !== "\n") return;
    // Remove the line with its line break, the caret keeps its place in the text.
    const removed = prefix.length + 1;
    const next = currentSource.slice(0, start - 1) + currentSource.slice(start + prefix.length);
    const moved = caret === undefined ? undefined : caret > start ? caret - removed : caret;
    localChange(next, moved === undefined ? null : { anchor: moved, focus: moved });
  }

  /** Backspace right behind a list marker removes the whole marker: the line leaves the list. */
  function deleteListMarker(inputType: string): boolean {
    if (inputType !== "deleteContentBackward") return false;
    const selection = readSelection(editor);
    if (!selection || selection.anchor !== selection.focus) return false;
    const lineStart = currentSource.lastIndexOf("\n", selection.focus - 1) + 1;
    const item = currentSource.slice(lineStart, selection.focus).match(listItem);
    if (!item || lineStart + item[0].length !== selection.focus) return false;
    autoItem = undefined;
    const blank = blankLineAbove(lineStart);
    replaceText(lineStart, selection.focus, blank, lineStart + blank.length);
    return true;
  }

  /**
   * A line right under a list item or quote still belongs to it in Markdown ("lazy" line).
   * "\n" when the line above isn't blank: that blank line really takes this line out.
   */
  function blankLineAbove(lineStart: number): string {
    if (lineStart === 0) return "";
    const above = currentSource.slice(currentSource.lastIndexOf("\n", lineStart - 2) + 1, lineStart - 1);
    return above.trim() ? "\n" : "";
  }

  /**
   * Backspace right after / Delete right before a rendered image removes the whole image, like in
   * a word processor (the browser cannot delete into the preview and would do nothing).
   */
  function deleteAdjacentImage(inputType: string): boolean {
    const backward = inputType === "deleteContentBackward";
    if (!backward && inputType !== "deleteContentForward") return false;
    const selection = readSelection(editor);
    if (!selection || selection.anchor !== selection.focus) return false;
    for (const image of editor.querySelectorAll<HTMLElement>('[data-preview="image"]:not([data-active])')) {
      const before = document.createRange();
      before.selectNodeContents(editor);
      before.setEndBefore(image);
      const start = before.toString().length;
      const end = start + (image.textContent?.length ?? 0);
      if (selection.focus === (backward ? end : start)) {
        replaceText(start, end, "");
        return true;
      }
    }
    return false;
  }

  update("");
  editor.contentEditable = "true";
  editor.setAttribute("aria-readonly", "false");

  // The document from the host. An echo of an edit sent from here is skipped (typing may already
  // be ahead of it); any other text (undo, another editor, the file on disk) replaces the content.
  onHostMessage((message) => {
    if (message.type === "document") {
      if (message.version < documentVersion) return;
      documentVersion = message.version;
      document.documentElement.dataset.documentBase = message.baseUri;
      const acknowledgedIndex = outgoingTexts.indexOf(message.text);
      if (acknowledgedIndex !== -1) {
        outgoingTexts.splice(0, acknowledgedIndex + 1);
        return;
      }
      if (message.text === currentSource) return;
      outgoingTexts.length = 0;
      window.clearTimeout(pendingSend);
      pendingSend = undefined;
      pendingEdit = undefined;
      try {
        update(message.text);
      } catch (error) {
        fail(error);
      }
    }
  });
  postToHost({ type: "ready" });

  editor.addEventListener("input", (event: InputEvent) => {
    if (event.isComposing || health !== "ready") return;
    try {
      localChange();
    } catch (error) {
      fail(error);
    }
  });
  // Events from the table previews (preview.ts).
  // A cell got the focus: the active line goes back to rendered, so its source can't show.
  editor.addEventListener("table-cell-focus", () => {
    tableCellEditing = true;

    if (renderedActiveLine === -1) return;

    renderedActiveLine = -1;

    removeCaretPlaceholders();
    patch(editor, markdown(currentSource));
    details.sync();
    ensureCaretPlaceholder(currentSource);
    revealSyntax(editor);
  });
  editor.addEventListener("table-cell-blur", () => {
    tableCellEditing = false;
  });
  // Typing in a cell replaces that cell's source range. The table is not re-rendered (the caret
  // would leave the cell); instead the source ranges behind the cell are shifted.
  editor.addEventListener("table-cell-input", (event) => {
    const detail = (event as CustomEvent<{
      start: number;
      end: number;
      text: string;
    }>).detail;
    if (
      !Number.isInteger(detail?.start) ||
      !Number.isInteger(detail.end) ||
      detail.start < 0 ||
      detail.end < detail.start
    )
      return;
    tableCellEditing = true;
    // Pipes that are already escaped ("\|") stay as they are.
    const escape = (text: string) => text.replace(/(?<!\\)\|/g, "\\|").replaceAll("\n", " ");
    const host = event.target;
    if (!(host instanceof HTMLElement)) return;
    const tableStart = Number(host.dataset.sourceStart);
    const tableEnd = Number(host.dataset.sourceEnd);
    if (
      !Number.isInteger(tableStart) ||
      !Number.isInteger(tableEnd) ||
      detail.start < tableStart ||
      detail.end > tableEnd
    )
      return;
    const replacement = ` ${escape(detail.text.trim())} `;
    const previousText = currentSource;
    const nextSource =
      currentSource.slice(0, detail.start) + replacement + currentSource.slice(detail.end);
    const delta = replacement.length - (detail.end - detail.start);
    if (nextSource === previousText) return;

    const ranges = [
      ...editor.querySelectorAll<HTMLElement>("[data-source-start][data-source-end]"),
      ...(host.shadowRoot?.querySelectorAll<HTMLElement>(
        "[data-source-start][data-source-end]",
      ) ?? []),
    ];
    for (const range of ranges) {
      const start = Number(range.dataset.sourceStart);
      const end = Number(range.dataset.sourceEnd);
      if (start >= detail.end) {
        range.dataset.sourceStart = String(start + delta);
        range.dataset.sourceEnd = String(end + delta);
      } else if (end >= detail.end) {
        range.dataset.sourceEnd = String(end + delta);
      }
    }
    currentSource = nextSource;
    const updatedTableEnd = tableEnd + delta;
    host.dataset.sourceEnd = String(updatedTableEnd);
    host.textContent = currentSource.slice(tableStart, updatedTableEnd);
    sendEdit(previousText, currentSource);
  });
  // Table buttons (add/remove, align, sort): the table's source runs from its start through every
  // following line that starts with "|".
  editor.addEventListener("table-resize", (event) => {
    const detail = (event as CustomEvent<TableEdit>).detail;
    const target = event.target;
    if (
      !(target instanceof HTMLElement) ||
      !Number.isInteger(Number(target.dataset.sourceStart))
    )
      return;
    const start = Number(target.dataset.sourceStart);
    if (start < 0 || start >= currentSource.length) return;
    let end = start;
    while (end < currentSource.length) {
      const lineEnd = currentSource.indexOf("\n", end);
      const line = currentSource.slice(end, lineEnd === -1 ? currentSource.length : lineEnd);
      if (!/^[ \t]*\|/.test(line)) break;
      end = lineEnd === -1 ? currentSource.length : lineEnd + 1;
    }
    if (end === start) return;
    try {
      localChange(
        currentSource.slice(0, start) +
        editTable(currentSource.slice(start, end), detail) +
        currentSource.slice(end),
        null,
      );
    } catch (error) {
      fail(error);
    }
  });
  editor.addEventListener("compositionend", () => {
    try {
      localChange();
    } catch (error) {
      fail(error);
    }
  });
  // Typing, Enter and deleting are done on the source (see createEditor); formatting is blocked.
  editor.addEventListener("beforeinput", (event: InputEvent) => {
    if (editor.contentEditable !== "true") {
      event.preventDefault();
      return;
    }
    if (event.isComposing) return;
    if (event.inputType === "insertText" || event.inputType === "insertReplacementText") {
      event.preventDefault();
      insertText(event.data ?? "");
    } else if (event.inputType === "insertParagraph" || event.inputType === "insertLineBreak") {
      event.preventDefault();
      insertParagraph();
    } else if (event.inputType.startsWith("delete")) {
      if (deleteListMarker(event.inputType) || deleteAdjacentImage(event.inputType)) {
        event.preventDefault();
        return;
      }
      const range = event.getTargetRanges()[0];
      if (range) {
        event.preventDefault();
        window
          .getSelection()
          ?.setBaseAndExtent(
            range.startContainer,
            range.startOffset,
            range.endContainer,
            range.endOffset,
          );
        insertText("");
      }
    } else if (event.inputType.startsWith("format")) {
      event.preventDefault();
    }
  });
  // Copy and cut take the selected Markdown source only, not the text of previews (tables, math,
  // HTML, alignment bars) that the browser would put in as well. Inside a table cell: as usual.
  for (const type of ["copy", "cut"] as const) {
    editor.addEventListener(type, (event: ClipboardEvent) => {
      const selection = readSelection(editor);
      if (!selection || selection.anchor === selection.focus || !event.clipboardData) return;
      event.preventDefault();
      const start = Math.min(selection.anchor, selection.focus);
      const end = Math.max(selection.anchor, selection.focus);
      event.clipboardData.setData("text/plain", readEditorText(editor).slice(start, end));
      if (type === "cut") insertText("");
    });
  }
  // Only plain text is pasted: it becomes Markdown source as it is.
  editor.addEventListener("paste", (event: ClipboardEvent) => {
    event.preventDefault();
    insertText(event.clipboardData?.getData("text/plain").replaceAll("\r\n", "\n") ?? "");
  });
  editor.addEventListener(
    "pointerdown",
    (event) => {
      const isTableCell = event.composedPath().some(
        (target) =>
          target instanceof HTMLElement &&
          (target.matches("td[contenteditable='true']") ||
            target.matches("th[contenteditable='true']")),
      );

      tableCellEditing = isTableCell;
    },
    true,
  );
  editor.addEventListener("drop", (event) => event.preventDefault());
  // Ctrl/Cmd+A selects the document only, not the toolbar and menus around it.
  editor.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "a") {
      event.preventDefault();
      window.getSelection()?.setBaseAndExtent(editor, 0, editor, editor.childNodes.length);
    }
  });
  /** The caret's line shows its Markdown markers: re-renders when the caret moved to another line. */
  function syncActiveLine(): void {
    if (tableCellEditing) return;
    // Clicked or moved away from an item Enter just made, still empty: it goes again.
    if (autoItem) {
      const caret = document.activeElement === editor ? readSelection(editor)?.focus : undefined;
      dropEmptyAutoItem(caret);
    }
    const selection = readSelection(editor);
    const activeLine =
      document.activeElement === editor && selection
        ? currentSource.lastIndexOf("\n", selection.focus - 1) + 1
        : -1;
    if (activeLine === renderedActiveLine) {
      revealSyntax(editor);
      return;
    }

    renderedActiveLine = activeLine;
    const focus = activeLine === -1 ? undefined : selection?.focus;
    removeCaretPlaceholders();
    patch(editor, markdown(currentSource, focus));
    details.sync();
    ensureCaretPlaceholder(currentSource, selection?.focus);
    if (selection) restoreSelection(editor, selection);
    revealSyntax(editor);
    if (selection) restoreSelection(editor, selection);
  }

  // A "---" rule is drawn as a line: a click on it puts the caret into its text, at the clicked spot.
  editor.addEventListener("pointerdown", (event: PointerEvent) => {
    if (!(event.target instanceof Element)) return;
    const rule = event.target.closest<HTMLElement>('[data-syntax="thematic_break"]');
    if (!rule || !editor.contains(rule)) return;
    const text = document.createTreeWalker(rule, NodeFilter.SHOW_TEXT).nextNode();
    if (!(text instanceof Text)) return;

    event.preventDefault();
    editor.focus();
    const bounds = rule.getBoundingClientRect();
    const textRange = document.createRange();
    textRange.selectNodeContents(text);
    const textBounds = textRange.getBoundingClientRect();
    const width = textBounds.width || bounds.width;
    const left = textBounds.width ? textBounds.left : bounds.left;
    const position =
      width === 0
        ? 0
        : Math.round(
          (Math.max(0, Math.min(event.clientX - left, width)) / width) *
          text.length,
        );
    window.getSelection()?.setBaseAndExtent(text, position, text, position);
    syncActiveLine();
  });
  // Clicking a task checkbox toggles "[ ]" <-> "[x]" without moving the caret there.
  editor.addEventListener("mousedown", (event) => {
    if (event.button !== 0 || !(event.target instanceof Element)) return;
    const box = event.target.closest<HTMLElement>('[data-syntax^="task_list_marker_"]:not([data-active])');
    if (!box || !editor.contains(box)) return;
    event.preventDefault();
    const before = document.createRange();
    before.selectNodeContents(editor);
    before.setEndBefore(box);
    const start = before.toString().length;
    const checked = box.dataset.syntax === "task_list_marker_checked";
    const source = currentSource;
    if (!/^\[[ xX]\]$/.test(source.slice(start, start + 3))) return;
    localChange(source.slice(0, start) + (checked ? "[ ]" : "[x]") + source.slice(start + 3));
  });
  // Chromium moves a click on an empty line between two blocks (after a code block or <details>)
  // to the start of the next block: the caret goes to the clicked empty line instead.
  editor.addEventListener("click", (event) => {
    const selection = window.getSelection();
    const hit = document.caretRangeFromPoint(event.clientX, event.clientY);
    if (event.detail !== 1 || !selection?.isCollapsed || !hit || !editor.contains(hit.startContainer)) return;
    const clicked = sourceOffset(editor, hit.startContainer, hit.startOffset);
    const lineStart = currentSource.lastIndexOf("\n", clicked - 1) + 1;
    const lineBreak = currentSource.indexOf("\n", clicked);
    const lineEnd = lineBreak === -1 ? currentSource.length : lineBreak;
    const caret = readSelection(editor)?.focus;
    if (currentSource.slice(lineStart, lineEnd).trim() || (caret !== undefined && caret >= lineStart && caret <= lineEnd)) return;
    removeCaretPlaceholders();
    ensureCaretPlaceholder(currentSource, lineStart);
    restoreSelection(editor, { anchor: lineStart, focus: lineStart });
  });
  document.addEventListener("selectionchange", syncActiveLine);
  editor.addEventListener("focus", syncActiveLine);
  editor.addEventListener("blur", syncActiveLine);
  editor.addEventListener("keydown", (event) => {
    /*
    if (event.key === "Enter") {
      event.preventDefault();
      const selection = readSelection(editor);
      if (!selection) return;
      const start = Math.min(selection.anchor, selection.focus);
      const end = Math.max(selection.anchor, selection.focus);
      const lineStart = currentSource.lastIndexOf("\n", start - 1) + 1;
      const nextLineBreak = currentSource.indexOf("\n", end);
      const lineEnd = nextLineBreak === -1 ? currentSource.length : nextLineBreak;
      const line = currentSource.slice(lineStart, lineEnd);
      const list = line.match(/^([ \t]*)([-+*])[ \t]+/);
      if (!event.shiftKey && start === end && list && !line.slice(list[0].length).trim()) {
        const lineEnding = lineEnd < currentSource.length ? 1 : 0;
        replaceText(lineStart, lineEnd + lineEnding, "");
        return;
      }
      const continuation =
        !event.shiftKey && list && line.slice(list[0].length).trim()
          ? `\n${list[1]}${list[2]} `
          : "\n";
      replaceText(start, end, continuation);
      return;
    }
    */
    // Tab / Shift+Tab in a bullet list item indents / outdents it by two spaces.
    if (event.key !== "Tab") return;
    const selection = readSelection(editor);
    if (!selection || selection.anchor !== selection.focus) return;
    const offset = selection.focus;
    const lineStart = currentSource.lastIndexOf("\n", offset - 1) + 1;
    const lineEndIndex = currentSource.indexOf("\n", offset);
    const lineEnd = lineEndIndex === -1 ? currentSource.length : lineEndIndex;
    const line = currentSource.slice(lineStart, lineEnd);
    if (!/^([ \t]*)([-+*])[ \t]+/.test(line)) return;
    event.preventDefault();
    if (event.shiftKey) {
      const indentation = line.match(/^[ \t]*/)?.[0] ?? "";
      const remove = indentation.startsWith("\t") ? 1 : indentation.startsWith("  ") ? 2 : 0;
      if (remove) replaceText(lineStart, lineStart + remove, "", offset - remove);
    } else {
      replaceText(lineStart, lineStart, "  ", offset + 2);
    }
  });

  // ----- API for actions (tool menu) -----

  // Menus take focus away from the editor; remember where the caret was.
  let lastSelection: EditorSelection | null = null;
  document.addEventListener("selectionchange", () => {
    const selection = readSelection(editor);
    if (selection) lastSelection = selection;
  });

  return {
    source: () => currentSource,
    selection() {
      const selection = readSelection(editor) ?? lastSelection;
      if (!selection) return null;
      return {
        anchor: Math.min(selection.anchor, currentSource.length),
        focus: Math.min(selection.focus, currentSource.length),
      };
    },
    replace(start, end, text, caret) {
      if (document.activeElement !== editor) editor.focus({ preventScroll: true });
      replaceText(start, end, text, caret);
    },
  };
}
